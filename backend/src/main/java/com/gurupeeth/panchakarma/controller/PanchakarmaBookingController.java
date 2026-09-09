package com.gurupeeth.panchakarma.controller;

import com.gurupeeth.panchakarma.dto.BookingRequest;
import com.gurupeeth.panchakarma.entity.PanchakarmaBooking;
import com.gurupeeth.panchakarma.enums.BookingStatus;
import com.gurupeeth.panchakarma.service.PanchakarmaBookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class PanchakarmaBookingController {

    private final PanchakarmaBookingService bookingService;

    @GetMapping
    public List<PanchakarmaBooking> getAll(@RequestParam(required = false) Long patientId) {
        if (patientId != null) {
            return bookingService.findByPatient(patientId);
        }
        return bookingService.findAll();
    }

    @GetMapping("/{id}")
    public PanchakarmaBooking getById(@PathVariable Long id) {
        return bookingService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PanchakarmaBooking create(@Valid @RequestBody BookingRequest request) {
        return bookingService.create(request);
    }

    @PutMapping("/{id}")
    public PanchakarmaBooking update(@PathVariable Long id, @Valid @RequestBody BookingRequest request) {
        return bookingService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public PanchakarmaBooking updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        BookingStatus status = BookingStatus.valueOf(body.get("status").toUpperCase());
        return bookingService.updateStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
