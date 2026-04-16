package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.IncomeCategoryDTO;
import com.application.poultrypro360.entities.IncomeCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface IncomeCategoryMapper {

    IncomeCategoryDTO toDTO(IncomeCategory entity);

    @Mapping(target = "id", ignore = true)
    IncomeCategory toEntity(IncomeCategoryDTO dto);
}


