package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.SalePaymentDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SalePaymentService {
    
    SalePaymentDTO createSalePayment(SalePaymentDTO salePaymentDTO);
    
    Optional<SalePaymentDTO> getSalePaymentById(Long id);
    
    List<SalePaymentDTO> getAllSalePayments();
    
    Page<SalePaymentDTO> getSalePaymentsPaginated(Pageable pageable);
    
    List<SalePaymentDTO> getSalePaymentsBySaleId(Long saleId);
    
    List<SalePaymentDTO> getSalePaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<SalePaymentDTO> getSalePaymentsByPaymentMode(String paymentMode);
    
    SalePaymentDTO updateSalePayment(Long id, SalePaymentDTO salePaymentDTO);
    
    void deleteSalePayment(Long id);
    
    Double getTotalPaymentsBySaleId(Long saleId);
    
    Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    Double getTotalPaymentsByPaymentMode(String paymentMode);
    
    List<SalePaymentDTO> getRecentSalePayments(int limit);
}
