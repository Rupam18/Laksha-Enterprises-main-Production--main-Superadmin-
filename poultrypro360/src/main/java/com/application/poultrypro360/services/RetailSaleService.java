package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.RetailSaleDTO;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface RetailSaleService {

	RetailSaleDTO create(RetailSaleDTO dto);
	Optional<RetailSaleDTO> getById(Long id);
	List<RetailSaleDTO> getAll();
	List<RetailSaleDTO> getBySaleDate(String saleDate);
	List<RetailSaleDTO> getByCustomerId(Long customerId);
	RetailSaleDTO update(Long id, RetailSaleDTO dto);
	boolean delete(Long id);

	// Invoice helpers

	// Summary between dates
	Map<String, Object> getSummary(LocalDateTime startDate, LocalDateTime endDate);
}


