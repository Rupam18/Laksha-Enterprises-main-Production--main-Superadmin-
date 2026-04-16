package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.IncomeCategoryDTO;
import com.application.poultrypro360.entities.IncomeCategory;
import com.application.poultrypro360.mappers.IncomeCategoryMapper;
import com.application.poultrypro360.repositories.IncomeCategoryRepository;
import com.application.poultrypro360.services.IncomeCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class IncomeCategoryServiceImpl implements IncomeCategoryService {

    @Autowired
    private IncomeCategoryRepository repository;

    @Autowired
    private IncomeCategoryMapper mapper;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public IncomeCategoryDTO create(IncomeCategoryDTO dto) {
        IncomeCategory entity = mapper.toEntity(dto);
        entity.setIsActive(true);
        entity.setCompany(getCurrentUser().getCompany());
        return mapper.toDTO(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<IncomeCategoryDTO> getById(Long id) {
        return repository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId()).map(mapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<IncomeCategoryDTO> getAll() {
        return repository.findByCompanyId(getCurrentUser().getCompany().getId()).stream().map(mapper::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<IncomeCategoryDTO> getActive() {
        return repository.findByIsActiveTrueAndCompanyId(getCurrentUser().getCompany().getId()).stream().map(mapper::toDTO).collect(Collectors.toList());
    }

    @Override
    public IncomeCategoryDTO update(Long id, IncomeCategoryDTO dto) {
        Long companyId = getCurrentUser().getCompany().getId();
        IncomeCategory existing = repository.findByIdAndCompanyId(id, companyId).orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Income category not found"));
        existing.setCategoryName(dto.getCategoryName());
        existing.setDescription(dto.getDescription());
        if (dto.getIsActive() != null) existing.setIsActive(dto.getIsActive());
        return mapper.toDTO(repository.save(existing));
    }

    @Override
    public void delete(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (repository.findByIdAndCompanyId(id, companyId).isPresent()) {
            repository.deleteById(id);
        }
    }

    @Override
    public void activate(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        repository.findByIdAndCompanyId(id, companyId).ifPresent(c -> { c.setIsActive(true); repository.save(c); });
    }

    @Override
    public void deactivate(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        repository.findByIdAndCompanyId(id, companyId).ifPresent(c -> { c.setIsActive(false); repository.save(c); });
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByName(String name) { return repository.existsByCategoryNameAndCompanyId(name, getCurrentUser().getCompany().getId()); }

    @Override
    @Transactional(readOnly = true)
    public Optional<IncomeCategoryDTO> findByName(String name) {
        return repository.findByCategoryNameAndCompanyId(name, getCurrentUser().getCompany().getId()).map(mapper::toDTO);
    }
}


