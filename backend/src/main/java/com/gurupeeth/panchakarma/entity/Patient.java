package com.gurupeeth.panchakarma.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.gurupeeth.panchakarma.enums.Gender;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "patients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Patient name is required")
    @Column(nullable = false, length = 150)
    private String name; 

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Gender gender;

    @Min(0)
    private Integer age;

    private Double weightKg;

    private Double heightCm;

    @Column(length = 20)
    private String phone;

    @Column(length = 300)
    private String address;

    @Builder.Default
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Column(name = "registration_date")
    private LocalDate registrationDate = LocalDate.now();

    @Builder.Default
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    @ToString.Exclude
    @JsonIgnore
    private List<CasePaper> casePapers = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    @ToString.Exclude
    @JsonIgnore
    private List<PanchakarmaBooking> bookings = new ArrayList<>();
}
