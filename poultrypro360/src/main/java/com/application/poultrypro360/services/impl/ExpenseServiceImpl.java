package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.ExpenseDTO;
import com.application.poultrypro360.entities.Expense;
import com.application.poultrypro360.entities.ExpenseCategory;
import com.application.poultrypro360.mappers.ExpenseMapper;
import com.application.poultrypro360.repositories.ExpenseRepository;
import com.application.poultrypro360.repositories.ExpenseCategoryRepository;
import com.application.poultrypro360.services.ExpenseService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import com.application.poultrypro360.entities.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseCategoryRepository expenseCategoryRepository;
    private final ExpenseMapper expenseMapper;

    @Autowired
    public ExpenseServiceImpl(ExpenseRepository expenseRepository,
                              ExpenseCategoryRepository expenseCategoryRepository,
                              ExpenseMapper expenseMapper) {
        this.expenseRepository = expenseRepository;
        this.expenseCategoryRepository = expenseCategoryRepository;
        this.expenseMapper = expenseMapper;
    }
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public ExpenseDTO createExpense(ExpenseDTO expenseDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        // Find the category for the expense - scope it by company
        Optional<ExpenseCategory> expenseCategory = expenseCategoryRepository.findByIdAndCompanyId(expenseDTO.getCategoryId(), companyId);

        if (expenseCategory.isPresent()) {
            Expense expense = expenseMapper.toEntity(expenseDTO);
            expense.setCreatedBy(getCurrentUser());
            expense.setCompany(getCurrentUser().getCompany());
            expense.setExpenseDate(expenseDTO.getExpenseDate() != null ? expenseDTO.getExpenseDate() : java.time.LocalDateTime.now());
            expense.setCategory(expenseCategory.get()); // Set the category reference
            Expense savedExpense = expenseRepository.save(expense);
            return expenseMapper.toDto(savedExpense);
        } else {
            throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Expense category not found with id: " + expenseDTO.getCategoryId());
        }
    }

    @Override
    public Optional<ExpenseDTO> getExpenseById(Long id) {
        return expenseRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(expenseMapper::toDto);
    }

    @Override
    public List<ExpenseDTO> getAllExpenses() {
        List<Expense> expenses = expenseRepository.findByCompanyId(getCurrentUser().getCompany().getId());
        return expenses.stream()
                .map(expenseMapper::toDto)
                .toList();
    }

    @Override
    public ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        Expense existingExpense = expenseRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Expense not found with id: " + id));
        
        if (!existingExpense.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to access this expense");
        }
        
        Optional<ExpenseCategory> expenseCategory = expenseCategoryRepository.findByIdAndCompanyId(expenseDTO.getCategoryId(), companyId);
        if (expenseCategory.isPresent()) {
            Expense expense = expenseMapper.toEntity(expenseDTO);
            expense.setId(id);
            expense.setCompany(existingExpense.getCompany());
            expense.setCategory(expenseCategory.get());
            if (expense.getExpenseDate() == null) expense.setExpenseDate(existingExpense.getExpenseDate());
            return expenseMapper.toDto(expenseRepository.save(expense));
        } else {
            throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Expense category not found with id: " + expenseDTO.getCategoryId());
        }
    }

    @Override
    public boolean deleteExpense(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Expense not found with id: " + id));
        
        if (!expense.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to delete this expense");
        }
        
        expenseRepository.deleteById(id);
        return true;
    }
}
