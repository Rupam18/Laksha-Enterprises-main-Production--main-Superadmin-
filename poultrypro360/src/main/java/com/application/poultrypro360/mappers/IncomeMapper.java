package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.IncomeDTO;
import com.application.poultrypro360.entities.AccountType;
import com.application.poultrypro360.entities.Income;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface IncomeMapper {

    @Mapping(source = "accountType", target = "accountType")
    IncomeDTO toDto(Income entity);

    @Mapping(target = "accountType", ignore = true)
    Income toEntity(IncomeDTO dto);

    @AfterMapping
    default void link(IncomeDTO dto, @MappingTarget Income entity) {
        if (dto.getAccountType() != null) {
            try {
                entity.setAccountType(AccountType.valueOf(dto.getAccountType().toUpperCase()));
            } catch (Exception ignored) {}
        }
    }
}



