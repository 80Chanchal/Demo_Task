package com.gurupeeth.panchakarma.entity;

import com.gurupeeth.panchakarma.enums.RoomType;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "rooms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true, length = 30)
    private RoomType roomType;

    @NotNull
    @Column(name = "rate_per_day", nullable = false)
    private Double ratePerDay;

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;
}
