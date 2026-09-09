package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.dto.BookingDetailRequest;
import com.gurupeeth.panchakarma.dto.BookingRequest;
import com.gurupeeth.panchakarma.entity.*;
import com.gurupeeth.panchakarma.enums.BookingStatus;
import com.gurupeeth.panchakarma.exception.BadRequestException;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PanchakarmaBookingService {

    private final PanchakarmaBookingRepository bookingRepository;
    private final PatientRepository patientRepository;
    private final RoomRepository roomRepository;
    private final TreatmentMasterRepository treatmentMasterRepository;

    @Transactional(readOnly = true)
    public List<PanchakarmaBooking> findAll() {
        return bookingRepository.findAll();
    }

    @Transactional(readOnly = true)
    public PanchakarmaBooking findById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<PanchakarmaBooking> findByPatient(Long patientId) {
        return bookingRepository.findByPatientId(patientId);
    }

    @Transactional
    public PanchakarmaBooking create(BookingRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.getPatientId()));

        Room room = null;
        if (request.getRoomId() != null) {
            room = roomRepository.findById(request.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));
        }

        PanchakarmaBooking booking = PanchakarmaBooking.builder()
                .patient(patient)
                .bookingDate(request.getBookingDate() != null ? request.getBookingDate() : LocalDate.now())
                .room(room)
                .roomDays(request.getRoomDays())
                .meal(request.getMeal())
                .status(BookingStatus.ACTIVE)
                .build();

        attachDetails(booking, request.getDetails());
        recalculateTotal(booking);

        PanchakarmaBooking savedBooking = bookingRepository.save(booking);
        savedBooking.setBookingNo(String.valueOf(savedBooking.getId()));
        return bookingRepository.save(savedBooking);
    }

    @Transactional
    public PanchakarmaBooking update(Long id, BookingRequest request) {
        PanchakarmaBooking existing = findById(id);

        if (request.getPatientId() != null) {
            Patient patient = patientRepository.findById(request.getPatientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + request.getPatientId()));
            existing.setPatient(patient);
        }
        if (request.getRoomId() != null) {
            Room room = roomRepository.findById(request.getRoomId())
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + request.getRoomId()));
            existing.setRoom(room);
        }
        existing.setBookingDate(request.getBookingDate() != null ? request.getBookingDate() : existing.getBookingDate());
        existing.setRoomDays(request.getRoomDays());
        existing.setMeal(request.getMeal());

        existing.getDetails().clear();
        attachDetails(existing, request.getDetails());
        recalculateTotal(existing);

        return bookingRepository.save(existing);
    }

    @Transactional
    public PanchakarmaBooking updateStatus(Long id, BookingStatus status) {
        PanchakarmaBooking existing = findById(id);
        existing.setStatus(status);
        return bookingRepository.save(existing);
    }

    private void attachDetails(PanchakarmaBooking booking, List<BookingDetailRequest> detailRequests) {
        if (detailRequests != null) {
            for (BookingDetailRequest dr : detailRequests) {
                TreatmentMaster treatment = treatmentMasterRepository.findById(dr.getTreatmentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Treatment not found with id: " + dr.getTreatmentId()));

                int days = dr.getDays() != null ? dr.getDays() : 1;
                if (days < 1) {
                    throw new BadRequestException("days must be >= 1 for treatment " + treatment.getName());
                }

                double amount = dr.getAmount() != null
                        ? dr.getAmount()
                        : (treatment.getDefaultRate() != null ? treatment.getDefaultRate() * days : 0d);

                booking.getDetails().add(BookingDetail.builder()
                        .booking(booking)
                        .treatment(treatment)
                        .days(days)
                        .amount(amount)
                        .build());
            }
        }
    }

    private void recalculateTotal(PanchakarmaBooking booking) {
        double treatmentTotal = booking.getDetails().stream()
                .mapToDouble(BookingDetail::getAmount)
                .sum();

        double roomTotal = 0d;
        if (booking.getRoom() != null && booking.getRoomDays() != null && booking.getRoom().getRatePerDay() != null) {
            roomTotal = booking.getRoom().getRatePerDay() * booking.getRoomDays();
        }

        booking.setTotalAmount(treatmentTotal + roomTotal);
    }

    @Transactional
    public void delete(Long id) {
        PanchakarmaBooking existing = findById(id);
        bookingRepository.delete(existing);
    }
}
