package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.ExpenseCategoryDTO;
import com.application.poultrypro360.entities.ExpenseCategory;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.ExpenseCategoryMapper;
import com.application.poultrypro360.repositories.ExpenseCategoryRepository;
import com.application.poultrypro360.services.ExpenseCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class ExpenseCategoryServiceImpl implements ExpenseCategoryService {

    @Autowired
    private ExpenseCategoryRepository expenseCategoryRepository;

    @Autowired
    private ExpenseCategoryMapper expenseCategoryMapper;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public ExpenseCategoryDTO createExpenseCategory(ExpenseCategoryDTO expenseCategoryDTO) {
        ExpenseCategory expenseCategory = expenseCategoryMapper.toEntity(expenseCategoryDTO);
        expenseCategory.setCompany(getCurrentUser().getCompany());
        expenseCategory.setIsActive(true);
        ExpenseCategory savedCategory = expenseCategoryRepository.save(expenseCategory);
        return expenseCategoryMapper.toDTO(savedCategory);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<ExpenseCategoryDTO> getExpenseCategoryById(Long id) {
        return expenseCategoryRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(expenseCategoryMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseCategoryDTO> getAllExpenseCategories() {
        return expenseCategoryRepository.findByCompanyId(getCurrentUser().getCompany().getId())
                .stream()
                .map(expenseCategoryMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseCategoryDTO> getActiveExpenseCategories() {
        return expenseCategoryRepository.findByIsActiveTrueAndCompanyId(getCurrentUser().getCompany().getId())
                .stream()
                .map(expenseCategoryMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ExpenseCategoryDTO updateExpenseCategory(Long id, ExpenseCategoryDTO expenseCategoryDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        ExpenseCategory existingCategory = expenseCategoryRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense category not found with id: " + id));

        existingCategory.setCategoryName(expenseCategoryDTO.getCategoryName());
        existingCategory.setDescription(expenseCategoryDTO.getDescription());
        existingCategory.setIsActive(expenseCategoryDTO.getIsActive());

        ExpenseCategory updatedCategory = expenseCategoryRepository.save(existingCategory);
        return expenseCategoryMapper.toDTO(updatedCategory);
    }

    @Override
    public void deleteExpenseCategory(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (!expenseCategoryRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            throw new ResourceNotFoundException("Expense category not found with id: " + id);
        }
        expenseCategoryRepository.deleteById(id);
    }

    @Override
    public void activateExpenseCategory(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        ExpenseCategory category = expenseCategoryRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense category not found with id: " + id));
        category.setIsActive(true);
        expenseCategoryRepository.save(category);
    }

    @Override
    public void deactivateExpenseCategory(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        ExpenseCategory category = expenseCategoryRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense category not found with id: " + id));
        category.setIsActive(false);
        expenseCategoryRepository.save(category);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByName(String categoryName) {
        return expenseCategoryRepository.existsByCategoryNameAndCompanyId(categoryName, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<ExpenseCategoryDTO> findByName(String categoryName) {
        return expenseCategoryRepository.findByCategoryNameAndCompanyId(categoryName, getCurrentUser().getCompany().getId())
                .map(expenseCategoryMapper::toDTO);
    }
}
