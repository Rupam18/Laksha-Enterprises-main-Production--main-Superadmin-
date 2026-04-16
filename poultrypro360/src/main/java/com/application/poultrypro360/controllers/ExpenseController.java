package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.ExpenseDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;
import java.io.File;
import java.io.IOException;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    @Autowired
    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseDTO>> createExpense(@Valid @RequestBody ExpenseDTO expenseDTO) {
        ExpenseDTO createdExpense = expenseService.createExpense(expenseDTO);
        ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense created successfully")
                .responseData(createdExpense)
                .build();
        return ResponseEntity.ok(response);
    }

    @PostMapping(path = "/upload", consumes = { "multipart/form-data" })
    public ResponseEntity<ApiResponse<ExpenseDTO>> createExpenseMultipart(
            @Valid @RequestPart("payload") ExpenseDTO expenseDTO,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        // Persist uploaded file if present
        if (file != null && !file.isEmpty()) {
            String original = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "receipt");
            String uploadsDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "expenses";
            File dir = new File(uploadsDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }
            String storedName = System.currentTimeMillis() + "_" + original;
            File destination = new File(dir, storedName);
            try {
                file.transferTo(destination);
                String relativePath = "uploads/expenses/" + storedName;
                expenseDTO.setReceiptPath(relativePath);
            } catch (IOException e) {
                // If upload fails, continue without file
            }
        }
        ExpenseDTO createdExpense = expenseService.createExpense(expenseDTO);
        ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense created successfully")
                .responseData(createdExpense)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseDTO>> getExpenseById(@PathVariable Long id) {
        Optional<ExpenseDTO> expense = expenseService.getExpenseById(id);
        if (expense.isPresent()) {
            ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Expense retrieved successfully")
                    .responseData(expense.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Expense not found")
                    .errorCode("EXPENSE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExpenseDTO>>> getAllExpenses() {
        List<ExpenseDTO> expenses = expenseService.getAllExpenses();
        ApiResponse<List<ExpenseDTO>> response = ApiResponse.<List<ExpenseDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expenses retrieved successfully")
                .responseData(expenses)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseDTO>> updateExpense(@PathVariable Long id, @Valid @RequestBody ExpenseDTO expenseDTO) {
        ExpenseDTO updatedExpense = expenseService.updateExpense(id, expenseDTO);
        if (updatedExpense != null) {
            ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Expense updated successfully")
                    .responseData(updatedExpense)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<ExpenseDTO> response = ApiResponse.<ExpenseDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Expense not found")
                    .errorCode("EXPENSE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(@PathVariable Long id) {
        boolean deleted = expenseService.deleteExpense(id);
        if (deleted) {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NO_CONTENT.value())
                    .responseMessage("Expense deleted successfully")
                    .build();
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Expense not found")
                    .errorCode("EXPENSE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
}
