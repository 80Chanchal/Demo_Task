package com.gurupeeth.panchakarma.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "doctors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Doctor name is required")
    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 150)
    private String qualification; // e.g. BAMS, MD (Ayurveda)

    @Column(length = 150)
    private String specialization;

    @Column(length = 20)
    private String phone;

    @Builder.Default
    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL)
    @ToString.Exclude
    @JsonIgnore
    private List<CasePaper> casePapers = new ArrayList<>();
}
