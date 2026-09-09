package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.PanchakarmaBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PanchakarmaBookingRepository extends JpaRepository<PanchakarmaBooking, Long> {
    List<PanchakarmaBooking> findByPatientId(Long patientId);
}
