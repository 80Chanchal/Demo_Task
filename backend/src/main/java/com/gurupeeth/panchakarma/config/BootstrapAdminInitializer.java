package com.gurupeeth.panchakarma.config;

import com.gurupeeth.panchakarma.service.AccountService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class BootstrapAdminInitializer implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(BootstrapAdminInitializer.class);

    private final AccountService accounts;
    private final String email;
    private final String password;
    private final String fullName;

    public BootstrapAdminInitializer(
            AccountService accounts,
            @Value("${app.auth.bootstrap-admin.email:}") String email,
            @Value("${app.auth.bootstrap-admin.password:}") String password,
            @Value("${app.auth.bootstrap-admin.full-name:Hospital Administrator}") String fullName
    ) {
        this.accounts = accounts;
        this.email = email;
        this.password = password;
        this.fullName = fullName;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() && password.isBlank()) {
            logger.warn("No bootstrap admin configured. Set AUTH_BOOTSTRAP_ADMIN_EMAIL and AUTH_BOOTSTRAP_ADMIN_PASSWORD to approve registrations.");
            return;
        }
        if (email.isBlank() || password.isBlank() || password.length() < 12 || password.length() > 64) {
            throw new IllegalStateException("Configure both bootstrap admin variables and use a password between 12 and 64 characters");
        }

        accounts.createBootstrapAdmin(fullName, email, password);
    }
}
