package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.BankAccountDTO;
import com.application.poultrypro360.entities.BankAccount;
import com.application.poultrypro360.mappers.BankAccountMapper;
import com.application.poultrypro360.repositories.BankAccountRepository;
import com.application.poultrypro360.services.BankAccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class BankAccountServiceImpl implements BankAccountService {

    @Autowired
    private BankAccountRepository bankAccountRepository;

    @Autowired
    private BankAccountMapper bankAccountMapper;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public BankAccountDTO createBankAccount(BankAccountDTO bankAccountDTO) {
        BankAccount bankAccount = bankAccountMapper.toEntity(bankAccountDTO);
        bankAccount.setIsActive(true);
        bankAccount.setCompany(getCurrentUser().getCompany());
        BankAccount savedBankAccount = bankAccountRepository.save(bankAccount);
        return bankAccountMapper.toDTO(savedBankAccount);
    }

    @Override
    public Optional<BankAccountDTO> getBankAccountById(Long id) {
        return bankAccountRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(bankAccountMapper::toDTO);
    }

    @Override
    public List<BankAccountDTO> getAllBankAccounts() {
        return bankAccountRepository.findByCompanyId(getCurrentUser().getCompany().getId()).stream()
                .map(bankAccountMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<BankAccountDTO> getActiveBankAccounts() {
        return bankAccountRepository.findByIsActiveTrueAndCompanyIdOrderByAccountNameAsc(getCurrentUser().getCompany().getId()).stream()
                .map(bankAccountMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public BankAccountDTO updateBankAccount(Long id, BankAccountDTO bankAccountDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        BankAccount existingBankAccount = bankAccountRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new RuntimeException("Bank account not found or unauthorized"));

        existingBankAccount.setAccountName(bankAccountDTO.getAccountName());
        existingBankAccount.setAccountNumber(bankAccountDTO.getAccountNumber());
        existingBankAccount.setBankName(bankAccountDTO.getBankName());
        existingBankAccount.setIfscCode(bankAccountDTO.getIfscCode());
        existingBankAccount.setAccountType(bankAccountDTO.getAccountType());
        existingBankAccount.setCompany(getCurrentUser().getCompany());

        BankAccount updatedBankAccount = bankAccountRepository.save(existingBankAccount);
        return bankAccountMapper.toDTO(updatedBankAccount);
    }

    @Override
    public void deleteBankAccount(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (bankAccountRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            bankAccountRepository.deleteById(id);
        }
    }

    @Override
    public void deactivateBankAccount(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        BankAccount bankAccount = bankAccountRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new RuntimeException("Bank account not found or unauthorized"));
        bankAccount.setIsActive(false);
        bankAccountRepository.save(bankAccount);
    }
}
