package com.gurupeeth.panchakarma.repository;

import com.gurupeeth.panchakarma.entity.CaseExamination;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CaseExaminationRepository extends JpaRepository<CaseExamination, Long> {
    List<CaseExamination> findByCasePaperId(Long casePaperId);
}
