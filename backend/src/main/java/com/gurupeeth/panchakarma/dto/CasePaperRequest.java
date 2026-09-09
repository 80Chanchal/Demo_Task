package com.gurupeeth.panchakarma.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class CasePaperRequest {
    private String caseNo;

    @NotNull(message = "patientId is required")
    private Long patientId;

    private Long doctorId;

    private LocalDate visitDate;

    private String rxNotes;

    @Valid
    private List<CaseExaminationRequest> examinations;
}
