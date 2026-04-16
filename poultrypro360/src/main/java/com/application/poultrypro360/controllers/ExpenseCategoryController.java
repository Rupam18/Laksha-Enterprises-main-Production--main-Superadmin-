package com.application.poultrypro360.controllers;

import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.dto.ExpenseCategoryDTO;
import com.application.poultrypro360.services.ExpenseCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/expense-categories")
@CrossOrigin(origins = "*")
public class ExpenseCategoryController {

    @Autowired
    private ExpenseCategoryService expenseCategoryService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<ExpenseCategoryDTO>> createExpenseCategory(@RequestBody ExpenseCategoryDTO expenseCategoryDTO) {
        ExpenseCategoryDTO createdCategory = expenseCategoryService.createExpenseCategory(expenseCategoryDTO);
        ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Expense category created successfully")
                .responseData(createdCategory)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ExpenseCategoryDTO>> getExpenseCategoryById(@PathVariable Long id) {
        Optional<ExpenseCategoryDTO> category = expenseCategoryService.getExpenseCategoryById(id);
        if (category.isPresent()) {
            ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Expense category retrieved successfully")
                    .responseData(category.get())
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Expense category not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<List<ExpenseCategoryDTO>>> getAllExpenseCategories() {
        List<ExpenseCategoryDTO> categories = expenseCategoryService.getAllExpenseCategories();
        ApiResponse<List<ExpenseCategoryDTO>> resp = ApiResponse.<List<ExpenseCategoryDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense categories retrieved successfully")
                .responseData(categories)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<List<ExpenseCategoryDTO>>> getActiveExpenseCategories() {
        List<ExpenseCategoryDTO> activeCategories = expenseCategoryService.getActiveExpenseCategories();
        ApiResponse<List<ExpenseCategoryDTO>> resp = ApiResponse.<List<ExpenseCategoryDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Active expense categories retrieved successfully")
                .responseData(activeCategories)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<ExpenseCategoryDTO>> updateExpenseCategory(@PathVariable Long id, @RequestBody ExpenseCategoryDTO expenseCategoryDTO) {
        ExpenseCategoryDTO updatedCategory = expenseCategoryService.updateExpenseCategory(id, expenseCategoryDTO);
        ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense category updated successfully")
                .responseData(updatedCategory)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteExpenseCategory(@PathVariable Long id) {
        expenseCategoryService.deleteExpenseCategory(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense category deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Void>> activateExpenseCategory(@PathVariable Long id) {
        expenseCategoryService.activateExpenseCategory(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense category activated successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Void>> deactivateExpenseCategory(@PathVariable Long id) {
        expenseCategoryService.deactivateExpenseCategory(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense category deactivated successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/check-name/{categoryName}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Boolean>> checkCategoryNameExists(@PathVariable String categoryName) {
        boolean exists = expenseCategoryService.existsByName(categoryName);
        ApiResponse<Boolean> resp = ApiResponse.<Boolean>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Category name check completed")
                .responseData(exists)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/by-name/{categoryName}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<ExpenseCategoryDTO>> getExpenseCategoryByName(@PathVariable String categoryName) {
        Optional<ExpenseCategoryDTO> category = expenseCategoryService.findByName(categoryName);
        if (category.isPresent()) {
            ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Expense category retrieved successfully")
                    .responseData(category.get())
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<ExpenseCategoryDTO> resp = ApiResponse.<ExpenseCategoryDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Expense category not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }
}
