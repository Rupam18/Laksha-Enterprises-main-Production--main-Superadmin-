package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.ExpenseDTO;

import java.util.List;
import java.util.Optional;

public interface ExpenseService {

    ExpenseDTO createExpense(ExpenseDTO expenseDTO);

    Optional<ExpenseDTO> getExpenseById(Long id);

    List<ExpenseDTO> getAllExpenses();

    ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO);

    boolean deleteExpense(Long id);
}
