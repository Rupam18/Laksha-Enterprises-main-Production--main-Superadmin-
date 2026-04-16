package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.BankAccountDTO;

import java.util.List;
import java.util.Optional;

public interface BankAccountService {
    BankAccountDTO createBankAccount(BankAccountDTO bankAccountDTO);
    Optional<BankAccountDTO> getBankAccountById(Long id);
    List<BankAccountDTO> getAllBankAccounts();
    List<BankAccountDTO> getActiveBankAccounts();
    BankAccountDTO updateBankAccount(Long id, BankAccountDTO bankAccountDTO);
    void deleteBankAccount(Long id);
    void deactivateBankAccount(Long id);
}
