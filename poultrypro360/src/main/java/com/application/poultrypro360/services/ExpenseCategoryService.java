package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.ExpenseCategoryDTO;
import java.util.List;
import java.util.Optional;

public interface ExpenseCategoryService {
    
    ExpenseCategoryDTO createExpenseCategory(ExpenseCategoryDTO expenseCategoryDTO);
    
    Optional<ExpenseCategoryDTO> getExpenseCategoryById(Long id);
    
    List<ExpenseCategoryDTO> getAllExpenseCategories();
    
    List<ExpenseCategoryDTO> getActiveExpenseCategories();
    
    ExpenseCategoryDTO updateExpenseCategory(Long id, ExpenseCategoryDTO expenseCategoryDTO);
    
    void deleteExpenseCategory(Long id);
    
    void activateExpenseCategory(Long id);
    
    void deactivateExpenseCategory(Long id);
    
    boolean existsByName(String categoryName);
    
    Optional<ExpenseCategoryDTO> findByName(String categoryName);
}
