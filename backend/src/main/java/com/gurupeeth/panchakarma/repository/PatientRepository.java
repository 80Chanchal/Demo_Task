package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    List<Patient> findByNameContainingIgnoreCase(String name);
    List<Patient> findByPhoneContaining(String phone);
}
