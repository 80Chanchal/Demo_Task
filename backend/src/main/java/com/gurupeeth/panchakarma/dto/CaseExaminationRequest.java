package com.gurupeeth.panchakarma.dto;

import com.gurupeeth.panchakarma.enums.ExaminationParameter;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CaseExaminationRequest {
    @NotNull(message = "parameter is required")
    private ExaminationParameter parameter;

    private String lakshane;
    private String chikitsa;
}
