package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.SaleDTO;
import com.application.poultrypro360.dto.SaleInvoiceDTO;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface SaleService {

    SaleDTO createSale(SaleDTO saleDTO);
    Optional<SaleDTO> getSaleById(Long id);
    Page<SaleDTO> getAllSales(Pageable pageable);
    Page<SaleDTO> getSalesByCustomerId(Long customerId, Pageable pageable);
    SaleDTO updateSale(Long id, SaleDTO saleDTO);
    boolean deleteSale(Long id);

    SaleInvoiceDTO createSaleInvoice(SaleInvoiceDTO saleInvoiceDTO);
    Optional<SaleInvoiceDTO> getSaleInvoiceById(Long id);
    String generateSaleInvoice(Long saleId);

    // New: summary between dates
    Map<String, Object> getSalesSummary(LocalDateTime startDate, LocalDateTime endDate);
}
