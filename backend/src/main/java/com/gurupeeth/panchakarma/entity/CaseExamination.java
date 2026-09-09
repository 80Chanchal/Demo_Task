package com.gurupeeth.panchakarma.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.gurupeeth.panchakarma.enums.ExaminationParameter;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "case_examinations", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"case_paper_id", "parameter"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseExamination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "case_paper_id", nullable = false)
    @ToString.Exclude
    @JsonIgnore
    private CasePaper casePaper;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ExaminationParameter parameter; // one of the 14 rows

    @Column(name = "lakshane", length = 500)
    private String lakshane; // रूग्ण लक्षणे (symptoms found)

    @Column(name = "chikitsa", length = 500)
    private String chikitsa; // चिकित्सा (treatment given for this finding)
}
