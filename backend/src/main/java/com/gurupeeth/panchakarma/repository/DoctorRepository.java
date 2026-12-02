package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    @Query("""
            SELECT d FROM Doctor d
            WHERE LOWER(d.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(COALESCE(d.phone, '')) LIKE LOWER(CONCAT('%', :search, '%'))
            """)
    List<Doctor> searchByNameOrPhone(@Param("search") String search);
}
