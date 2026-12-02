package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.AppUser;
import com.gurupeeth.panchakarma.enums.AccountRole;
import com.gurupeeth.panchakarma.exception.BadRequestException;
import com.gurupeeth.panchakarma.exception.ResourceNotFoundException;
import com.gurupeeth.panchakarma.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

@Service
public class AccountService {

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;

    public AccountService(AppUserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AppUser register(String fullName, String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        if (users.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }
        validatePasswordBytes(password);

        return users.save(AppUser.builder()
                .fullName(fullName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(password))
                .role(AccountRole.STAFF)
                .approved(false)
                .build());
    }

    @Transactional
    public AppUser createBootstrapAdmin(String fullName, String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        validatePasswordBytes(password);
        AppUser existing = users.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (existing != null) {
            if (existing.getRole() != AccountRole.ADMIN || !existing.isApproved()) {
                throw new IllegalStateException("The configured bootstrap email belongs to a non-admin account");
            }
            return existing;
        }

        return users.save(AppUser.builder()
                .fullName(fullName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(password))
                .role(AccountRole.ADMIN)
                .approved(true)
                .build());
    }

    @Transactional(readOnly = true)
    public List<AppUser> findPendingAccounts() {
        return users.findByApprovedFalseOrderByCreatedAtAsc();
    }

    @Transactional
    public AppUser approve(Long id) {
        AppUser account = users.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with id " + id));
        account.setApproved(true);
        return users.save(account);
    }

    @Transactional(readOnly = true)
    public AppUser findByEmail(String email) {
        return users.findByEmailIgnoreCase(normalizeEmail(email))
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void validatePasswordBytes(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BadRequestException("Password must be 72 UTF-8 bytes or fewer");
        }
    }
}
