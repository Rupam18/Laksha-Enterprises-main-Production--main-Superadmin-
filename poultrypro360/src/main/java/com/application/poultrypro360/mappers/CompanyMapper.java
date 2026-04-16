package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.CompanyDTO;
import com.application.poultrypro360.entities.Company;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CompanyMapper {
    CompanyDTO toDTO(Company company);
    Company toEntity(CompanyDTO companyDTO);
}
