package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.TreatmentMaster;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TreatmentMasterRepository extends JpaRepository<TreatmentMaster, Long> {
    List<TreatmentMaster> findByActiveTrue();
}
