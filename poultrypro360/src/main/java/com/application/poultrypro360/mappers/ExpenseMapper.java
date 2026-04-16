package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.ExpenseDTO;
import com.application.poultrypro360.entities.Expense;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface ExpenseMapper {

    @Mapping(source = "purchase.id", target = "purchaseId")
    @Mapping(source = "category.id", target = "categoryId")
    @Mapping(source = "category.categoryName", target = "categoryName")
    @Mapping(source = "accountType", target = "accountType")
    @Mapping(source = "note", target = "note")
    ExpenseDTO toDto(Expense expense);

    // Avoid creating transient associated entities when ids are null
    @Mapping(target = "purchase", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "accountType", ignore = true)
    Expense toEntity(ExpenseDTO dto);

    @AfterMapping
    default void linkAssociations(ExpenseDTO dto, @MappingTarget Expense entity) {
        if (dto.getAccountType() != null) {
            try {
                entity.setAccountType(com.application.poultrypro360.entities.AccountType.valueOf(dto.getAccountType().toUpperCase()));
            } catch (Exception ignored) {}
        }
        entity.setNote(dto.getNote());
        if (dto.getPurchaseId() != null) {
            com.application.poultrypro360.entities.Purchase p = new com.application.poultrypro360.entities.Purchase();
            p.setId(dto.getPurchaseId());
            entity.setPurchase(p);
        }
        if (dto.getCategoryId() != null) {
            com.application.poultrypro360.entities.ExpenseCategory c = new com.application.poultrypro360.entities.ExpenseCategory();
            c.setId(dto.getCategoryId());
            entity.setCategory(c);
        }
    }
}
