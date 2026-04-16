package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.BankAccountDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.BankAccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bank-accounts")
@CrossOrigin(origins = "*")
public class BankAccountController {

    @Autowired
    private BankAccountService bankAccountService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<BankAccountDTO>> createBankAccount(@RequestBody BankAccountDTO bankAccountDTO) {
        BankAccountDTO createdBankAccount = bankAccountService.createBankAccount(bankAccountDTO);
        ApiResponse<BankAccountDTO> response = ApiResponse.<BankAccountDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Bank account created successfully")
                .responseData(createdBankAccount)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<BankAccountDTO>> getBankAccountById(@PathVariable Long id) {
        Optional<BankAccountDTO> bankAccount = bankAccountService.getBankAccountById(id);
        if (bankAccount.isPresent()) {
            ApiResponse<BankAccountDTO> response = ApiResponse.<BankAccountDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Bank account retrieved successfully")
                    .responseData(bankAccount.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<BankAccountDTO> response = ApiResponse.<BankAccountDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Bank account not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<BankAccountDTO>>> getAllBankAccounts() {
        List<BankAccountDTO> bankAccounts = bankAccountService.getAllBankAccounts();
        ApiResponse<List<BankAccountDTO>> response = ApiResponse.<List<BankAccountDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Bank accounts retrieved successfully")
                .responseData(bankAccounts)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<BankAccountDTO>>> getActiveBankAccounts() {
        List<BankAccountDTO> bankAccounts = bankAccountService.getActiveBankAccounts();
        ApiResponse<List<BankAccountDTO>> response = ApiResponse.<List<BankAccountDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Active bank accounts retrieved successfully")
                .responseData(bankAccounts)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<BankAccountDTO>> updateBankAccount(@PathVariable Long id, @RequestBody BankAccountDTO bankAccountDTO) {
        BankAccountDTO updatedBankAccount = bankAccountService.updateBankAccount(id, bankAccountDTO);
        ApiResponse<BankAccountDTO> response = ApiResponse.<BankAccountDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Bank account updated successfully")
                .responseData(updatedBankAccount)
                .build();
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBankAccount(@PathVariable Long id) {
        bankAccountService.deleteBankAccount(id);
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Bank account deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateBankAccount(@PathVariable Long id) {
        bankAccountService.deactivateBankAccount(id);
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Bank account deactivated successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(response);
    }
}
