package com.gurupeeth.panchakarma.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "case_papers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CasePaper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "case_no", unique = true, length = 30)
    private String caseNo;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    @ToString.Exclude
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    @ToString.Exclude
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Doctor doctor;

    @Builder.Default
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Column(name = "visit_date", nullable = false)
    private LocalDate visitDate = LocalDate.now();

    // डॉक्टर's overall Rx notes
    @Column(name = "rx_notes", length = 1000)
    private String rxNotes;

    @Builder.Default
    @OneToMany(mappedBy = "casePaper", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    private List<CaseExamination> examinations = new ArrayList<>();
}
