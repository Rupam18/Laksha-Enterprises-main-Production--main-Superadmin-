package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.IncomeDTO;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface IncomeService {
    IncomeDTO create(IncomeDTO dto);
    Optional<IncomeDTO> getById(Long id);
    List<IncomeDTO> getAll();
    IncomeDTO update(Long id, IncomeDTO dto);
    void delete(Long id);

    Double sumByDateRange(LocalDateTime start, LocalDateTime end);
}



