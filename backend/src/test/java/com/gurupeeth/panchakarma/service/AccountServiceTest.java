package com.gurupeeth.panchakarma.service;

import com.gurupeeth.panchakarma.entity.AppUser;
import com.gurupeeth.panchakarma.enums.AccountRole;
import com.gurupeeth.panchakarma.exception.BadRequestException;
import com.gurupeeth.panchakarma.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AppUserRepository users;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AccountService accountService;

    @BeforeEach
    void setUp() {
        accountService = new AccountService(users, passwordEncoder);
    }

    @Test
    void registrationNormalizesEmailHashesPasswordAndRequiresApproval() {
        when(users.existsByEmailIgnoreCase("staff@example.com")).thenReturn(false);
        when(passwordEncoder.encode("long-enough-password")).thenReturn("bcrypt-hash");
        when(users.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AppUser account = accountService.register(" Clinic Staff ", " STAFF@Example.com ", "long-enough-password");

        assertEquals("Clinic Staff", account.getFullName());
        assertEquals("staff@example.com", account.getEmail());
        assertEquals("bcrypt-hash", account.getPasswordHash());
        assertEquals(AccountRole.STAFF, account.getRole());
        assertFalse(account.isApproved());
        verify(passwordEncoder).encode("long-enough-password");
    }

    @Test
    void registrationRejectsAnExistingEmail() {
        when(users.existsByEmailIgnoreCase("staff@example.com")).thenReturn(true);

        assertThrows(BadRequestException.class,
                () -> accountService.register("Clinic Staff", "staff@example.com", "long-enough-password"));
        verify(users, never()).save(any(AppUser.class));
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void registrationRejectsPasswordsThatExceedBcryptByteLimit() {
        when(users.existsByEmailIgnoreCase("staff@example.com")).thenReturn(false);
        String password = "é".repeat(37);

        assertThrows(BadRequestException.class,
                () -> accountService.register("Clinic Staff", "staff@example.com", password));
        verify(users, never()).save(any(AppUser.class));
    }
}
