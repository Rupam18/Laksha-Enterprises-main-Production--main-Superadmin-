package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.IncomeCategoryDTO;

import java.util.List;
import java.util.Optional;

public interface IncomeCategoryService {
    IncomeCategoryDTO create(IncomeCategoryDTO dto);
    Optional<IncomeCategoryDTO> getById(Long id);
    List<IncomeCategoryDTO> getAll();
    List<IncomeCategoryDTO> getActive();
    IncomeCategoryDTO update(Long id, IncomeCategoryDTO dto);
    void delete(Long id);
    void activate(Long id);
    void deactivate(Long id);
    boolean existsByName(String name);
    Optional<IncomeCategoryDTO> findByName(String name);
}


