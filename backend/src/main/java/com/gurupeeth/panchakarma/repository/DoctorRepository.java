package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
}
