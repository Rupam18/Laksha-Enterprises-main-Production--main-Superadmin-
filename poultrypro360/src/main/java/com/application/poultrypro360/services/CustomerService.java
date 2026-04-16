package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.CustomerDTO;
import com.application.poultrypro360.dto.CustomerPaymentDTO;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CustomerService {

    CustomerDTO createCustomer(CustomerDTO customerDTO);
    Optional<CustomerDTO> getCustomerById(Long id);
    Page<CustomerDTO> getAllCustomers(Pageable pageable);
    Page<CustomerDTO> getAllCustomers(String buyerType, Pageable pageable);
    CustomerDTO updateCustomer(Long id, CustomerDTO customerDTO);
    boolean deleteCustomer(Long id);

    CustomerPaymentDTO createCustomerPayment(Long customerId, CustomerPaymentDTO customerPaymentDTO);
    List<CustomerPaymentDTO> getCustomerPayments(Long customerId);
    
    Object getCustomerLedger(Long customerId, LocalDateTime startDate, LocalDateTime endDate);
}
