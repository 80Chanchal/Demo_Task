package com.gurupeeth.panchakarma.dto;

import com.gurupeeth.panchakarma.entity.AppUser;

import java.time.LocalDateTime;

public record AccountResponse(
        Long id,
        String fullName,
        String email,
        String role,
        boolean approved,
        LocalDateTime createdAt
) {
    public static AccountResponse from(AppUser user) {
        return new AccountResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.isApproved(),
                user.getCreatedAt()
        );
    }
}
