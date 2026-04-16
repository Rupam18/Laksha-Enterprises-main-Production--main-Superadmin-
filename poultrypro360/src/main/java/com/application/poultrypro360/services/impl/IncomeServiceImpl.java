package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.IncomeDTO;
import com.application.poultrypro360.entities.Income;
import com.application.poultrypro360.mappers.IncomeMapper;
import com.application.poultrypro360.repositories.IncomeRepository;
import com.application.poultrypro360.services.IncomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class IncomeServiceImpl implements IncomeService {

    private final IncomeRepository repo;
    private final IncomeMapper mapper;

    @Autowired
    public IncomeServiceImpl(IncomeRepository repo, IncomeMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public IncomeDTO create(IncomeDTO dto) {
        Income entity = mapper.toEntity(dto);
        if (entity.getIncomeDate() == null) entity.setIncomeDate(LocalDateTime.now());
        entity.setCompany(getCurrentUser().getCompany());
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        return mapper.toDto(repo.save(entity));
    }

    @Override
    public Optional<IncomeDTO> getById(Long id) {
        return repo.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId()).map(mapper::toDto);
    }

    @Override
    public List<IncomeDTO> getAll() {
        return repo.findByCompanyId(getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).toList();
    }

    @Override
    public IncomeDTO update(Long id, IncomeDTO dto) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (repo.findByIdAndCompanyId(id, companyId).isEmpty()) return null;
        Income entity = mapper.toEntity(dto);
        entity.setId(id);
        entity.setCompany(getCurrentUser().getCompany());
        entity.setUpdatedAt(LocalDateTime.now());
        return mapper.toDto(repo.save(entity));
    }

    @Override
    public void delete(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (repo.findByIdAndCompanyId(id, companyId).isPresent()) {
            repo.deleteById(id);
        } else {
            throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Income entry not found with id: " + id);
        }
    }

    @Override
    public Double sumByDateRange(LocalDateTime start, LocalDateTime end) {
        Double v = repo.sumByDateRangeAndCompanyId(start, end, getCurrentUser().getCompany().getId());
        return v != null ? v : 0.0;
    }
}



