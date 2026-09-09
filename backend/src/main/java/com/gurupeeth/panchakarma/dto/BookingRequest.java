package com.gurupeeth.panchakarma.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class BookingRequest {
    private String bookingNo;

    @NotNull(message = "patientId is required")
    private Long patientId;

    private LocalDate bookingDate;

    private Long roomId;      // nullable - room details are optional
    private Integer roomDays;
    private String meal;

    @Valid
    private List<BookingDetailRequest> details;
}
