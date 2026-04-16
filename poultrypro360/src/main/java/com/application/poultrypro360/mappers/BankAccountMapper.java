package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.BankAccountDTO;
import com.application.poultrypro360.entities.BankAccount;
import org.springframework.stereotype.Component;

@Component
public class BankAccountMapper {

    public BankAccountDTO toDTO(BankAccount entity) {
        if (entity == null) {
            return null;
        }

        BankAccountDTO dto = new BankAccountDTO();
        dto.setId(entity.getId());
        dto.setAccountName(entity.getAccountName());
        dto.setAccountNumber(entity.getAccountNumber());
        dto.setBankName(entity.getBankName());
        dto.setIfscCode(entity.getIfscCode());
        dto.setAccountType(entity.getAccountType());
        dto.setIsActive(entity.getIsActive());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());

        return dto;
    }

    public BankAccount toEntity(BankAccountDTO dto) {
        if (dto == null) {
            return null;
        }

        BankAccount entity = new BankAccount();
        entity.setId(dto.getId());
        entity.setAccountName(dto.getAccountName());
        entity.setAccountNumber(dto.getAccountNumber());
        entity.setBankName(dto.getBankName());
        entity.setIfscCode(dto.getIfscCode());
        entity.setAccountType(dto.getAccountType());
        entity.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);

        return entity;
    }
}
