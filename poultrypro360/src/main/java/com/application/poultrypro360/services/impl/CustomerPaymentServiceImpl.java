package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.CustomerPaymentDTO;
import com.application.poultrypro360.entities.CustomerPayment;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.CustomerPaymentMapper;
import com.application.poultrypro360.repositories.CustomerPaymentRepository;
import com.application.poultrypro360.services.CustomerPaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.application.poultrypro360.entities.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CustomerPaymentServiceImpl implements CustomerPaymentService {

    @Autowired
    private CustomerPaymentRepository customerPaymentRepository;

    @Autowired
    private CustomerPaymentMapper customerPaymentMapper;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public CustomerPaymentDTO createCustomerPayment(CustomerPaymentDTO customerPaymentDTO) {
        CustomerPayment customerPayment = customerPaymentMapper.toEntity(customerPaymentDTO);
        customerPayment.setCompany(getCurrentUser().getCompany());
        customerPayment.setCreatedAt(LocalDateTime.now());
        customerPayment.setUpdatedAt(LocalDateTime.now());
        CustomerPayment savedPayment = customerPaymentRepository.save(customerPayment);
        return customerPaymentMapper.toDTO(savedPayment);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<CustomerPaymentDTO> getCustomerPaymentById(Long id) {
        return customerPaymentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(customerPaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerPaymentDTO> getAllCustomerPayments() {
        return customerPaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId())
                .stream()
                .map(customerPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CustomerPaymentDTO> getCustomerPaymentsPaginated(Pageable pageable) {
        return customerPaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .map(customerPaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerPaymentDTO> getCustomerPaymentsByCustomerId(Long customerId) {
        return customerPaymentRepository.findByCustomerIdAndCompanyId(customerId, getCurrentUser().getCompany().getId())
                .stream()
                .map(customerPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerPaymentDTO> getCustomerPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return customerPaymentRepository.findByPaymentDateBetweenAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId())
                .stream()
                .map(customerPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerPaymentDTO> getCustomerPaymentsByPaymentMode(String paymentMode) {
        return customerPaymentRepository.findByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId())
                .stream()
                .map(customerPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CustomerPaymentDTO updateCustomerPayment(Long id, CustomerPaymentDTO customerPaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        CustomerPayment existingPayment = customerPaymentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer payment not found with id: " + id));

        existingPayment.setPaymentDate(customerPaymentDTO.getPaymentDate());
        existingPayment.setPaymentAmount(customerPaymentDTO.getPaymentAmount());
        existingPayment.setPaymentMode(customerPaymentDTO.getPaymentMode());
        existingPayment.setReferenceNumber(customerPaymentDTO.getReferenceNumber());
        existingPayment.setRemarks(customerPaymentDTO.getRemarks());
        existingPayment.setUpdatedAt(LocalDateTime.now());

        CustomerPayment updatedPayment = customerPaymentRepository.save(existingPayment);
        return customerPaymentMapper.toDTO(updatedPayment);
    }

    @Override
    public void deleteCustomerPayment(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (!customerPaymentRepository.existsByIdAndCompanyId(id, companyId)) {
            throw new ResourceNotFoundException("Customer payment not found with id: " + id);
        }
        customerPaymentRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByCustomerId(Long customerId) {
        return customerPaymentRepository.getTotalPaymentsByCustomerIdAndCompanyId(customerId, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return customerPaymentRepository.getTotalPaymentsByDateRangeAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByPaymentMode(String paymentMode) {
        return customerPaymentRepository.getTotalPaymentsByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerPaymentDTO> getRecentCustomerPayments(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return customerPaymentRepository.findRecentPaymentsByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .stream()
                .map(customerPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }
}
