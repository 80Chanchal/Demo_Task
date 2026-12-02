package com.gurupeeth.panchakarma.controller;

import com.gurupeeth.panchakarma.dto.AccountResponse;
import com.gurupeeth.panchakarma.service.AccountService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/accounts")
public class AdminAccountController {

    private final AccountService accounts;

    public AdminAccountController(AccountService accounts) {
        this.accounts = accounts;
    }

    @GetMapping("/pending")
    public List<AccountResponse> pendingAccounts() {
        return accounts.findPendingAccounts().stream().map(AccountResponse::from).toList();
    }

    @PatchMapping("/{id}/approve")
    public AccountResponse approve(@PathVariable Long id) {
        return AccountResponse.from(accounts.approve(id));
    }
}
