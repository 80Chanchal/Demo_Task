package com.gurupeeth.panchakarma.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingDetailRequest {
    @NotNull(message = "treatmentId is required")
    private Long treatmentId;

    @Min(value = 1, message = "days must be >= 1")
    private Integer days;

    private Double amount; // optional - if null, computed from treatment.defaultRate * days
}
