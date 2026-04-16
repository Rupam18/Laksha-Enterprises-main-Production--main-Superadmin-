package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.VendorPaymentDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface VendorPaymentService {
    
    VendorPaymentDTO createVendorPayment(VendorPaymentDTO vendorPaymentDTO);
    
    Optional<VendorPaymentDTO> getVendorPaymentById(Long id);
    
    List<VendorPaymentDTO> getAllVendorPayments();
    
    Page<VendorPaymentDTO> getVendorPaymentsPaginated(Pageable pageable);
    
    List<VendorPaymentDTO> getVendorPaymentsByVendorId(Long vendorId);
    
    List<VendorPaymentDTO> getVendorPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<VendorPaymentDTO> getVendorPaymentsByPaymentMode(String paymentMode);
    
    VendorPaymentDTO updateVendorPayment(Long id, VendorPaymentDTO vendorPaymentDTO);
    
    void deleteVendorPayment(Long id);
    
    Double getTotalPaymentsByVendorId(Long vendorId);
    
    Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    Double getTotalPaymentsByPaymentMode(String paymentMode);
    
    List<VendorPaymentDTO> getRecentVendorPayments(int limit);
    
    Object getVendorLedger(Long vendorId, LocalDateTime startDate, LocalDateTime endDate);
}
