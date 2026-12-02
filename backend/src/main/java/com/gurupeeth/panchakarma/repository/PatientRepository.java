package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    @Query("""
            SELECT p FROM Patient p
            WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(p.phone, '')) LIKE LOWER(CONCAT('%', :search, '%'))
               OR (:age IS NOT NULL AND p.age = :age)
            """)
    List<Patient> searchByNamePhoneOrAge(
            @Param("search") String search,
            @Param("age") Integer age
    );
}
