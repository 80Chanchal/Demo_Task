package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.CasePaper;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CasePaperRepository extends JpaRepository<CasePaper, Long> {
    List<CasePaper> findByPatientId(Long patientId);
}
