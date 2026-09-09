package com.gurupeeth.panchakarma.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "treatment_master")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TreatmentMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true, length = 150)
    private String name; // e.g. Abhyang, Swedan, Vaman, Virechan, Basti (Niruh/Anuvasan) ...

    @Column(length = 100)
    private String nameMarathi;

    @Column(length = 500)
    private String description;

    @Column(name = "default_rate")
    private Double defaultRate; // default रक्कम per day, editable per booking line

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;
}
