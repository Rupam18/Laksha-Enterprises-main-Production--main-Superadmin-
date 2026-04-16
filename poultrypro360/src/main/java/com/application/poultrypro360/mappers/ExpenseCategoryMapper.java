package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.ExpenseCategoryDTO;
import com.application.poultrypro360.entities.ExpenseCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ExpenseCategoryMapper {

    ExpenseCategoryDTO toDTO(ExpenseCategory expenseCategory);

    @Mapping(target = "id", ignore = true)
    ExpenseCategory toEntity(ExpenseCategoryDTO expenseCategoryDTO);
}
