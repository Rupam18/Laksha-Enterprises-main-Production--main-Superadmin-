package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.RetailSalePaymentDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RetailSalePaymentService {
	RetailSalePaymentDTO create(RetailSalePaymentDTO dto);
	Optional<RetailSalePaymentDTO> getById(Long id);
	List<RetailSalePaymentDTO> getAll();
	Page<RetailSalePaymentDTO> getPaginated(Pageable pageable);
	List<RetailSalePaymentDTO> getByRetailSaleId(Long retailSaleId);
	List<RetailSalePaymentDTO> getByDateRange(LocalDateTime start, LocalDateTime end);
	List<RetailSalePaymentDTO> getByPaymentMode(String mode);
	RetailSalePaymentDTO update(Long id, RetailSalePaymentDTO dto);
	void delete(Long id);
	Double getTotalByRetailSaleId(Long retailSaleId);
	Double getTotalByDateRange(LocalDateTime start, LocalDateTime end);
	Double getTotalByPaymentMode(String mode);
	List<RetailSalePaymentDTO> getRecent(int limit);
}






























































