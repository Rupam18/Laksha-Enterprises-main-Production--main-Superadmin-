package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.BankAccount;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BankAccountDTO {
    private Long id;
    private String accountName;
    private String accountNumber;
    private String bankName;
    private String ifscCode;
    private BankAccount.AccountType accountType;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
