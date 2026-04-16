package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.CustomerPaymentDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CustomerPaymentService {
    
    CustomerPaymentDTO createCustomerPayment(CustomerPaymentDTO customerPaymentDTO);
    
    Optional<CustomerPaymentDTO> getCustomerPaymentById(Long id);
    
    List<CustomerPaymentDTO> getAllCustomerPayments();
    
    Page<CustomerPaymentDTO> getCustomerPaymentsPaginated(Pageable pageable);
    
    List<CustomerPaymentDTO> getCustomerPaymentsByCustomerId(Long customerId);
    
    List<CustomerPaymentDTO> getCustomerPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<CustomerPaymentDTO> getCustomerPaymentsByPaymentMode(String paymentMode);
    
    CustomerPaymentDTO updateCustomerPayment(Long id, CustomerPaymentDTO customerPaymentDTO);
    
    void deleteCustomerPayment(Long id);
    
    Double getTotalPaymentsByCustomerId(Long customerId);
    
    Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    Double getTotalPaymentsByPaymentMode(String paymentMode);
    
    List<CustomerPaymentDTO> getRecentCustomerPayments(int limit);
}
