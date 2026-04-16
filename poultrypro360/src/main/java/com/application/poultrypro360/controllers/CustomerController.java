package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.CustomerDTO;
import com.application.poultrypro360.dto.CustomerPaymentDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    @Autowired
    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Create Customer
    @PostMapping
    public ResponseEntity<ApiResponse<CustomerDTO>> createCustomer(@Valid @RequestBody CustomerDTO customerDTO) {
        CustomerDTO createdCustomer = customerService.createCustomer(customerDTO);
        ApiResponse<CustomerDTO> response = ApiResponse.<CustomerDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer created successfully")
                .responseData(createdCustomer)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get Customer by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> getCustomerById(@PathVariable Long id) {
        Optional<CustomerDTO> customer = customerService.getCustomerById(id);
        if (customer.isPresent()) {
            ApiResponse<CustomerDTO> response = ApiResponse.<CustomerDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Customer retrieved successfully")
                    .responseData(customer.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<CustomerDTO> response = ApiResponse.<CustomerDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Customer not found")
                    .errorCode("CUSTOMER_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Get All Customers (optional filter by buyerType)
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CustomerDTO>>> getAllCustomers(
            @RequestParam(name = "buyerType", required = false) String buyerType,
            Pageable pageable
    ) {
        Page<CustomerDTO> customers = customerService.getAllCustomers(buyerType, pageable);
        ApiResponse<Page<CustomerDTO>> response = ApiResponse.<Page<CustomerDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customers retrieved successfully")
                .responseData(customers)
                .build();
        return ResponseEntity.ok(response);
    }

    // Update Customer
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerDTO customerDTO) {
        CustomerDTO updatedCustomer = customerService.updateCustomer(id, customerDTO);
        if (updatedCustomer != null) {
            ApiResponse<CustomerDTO> response = ApiResponse.<CustomerDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Customer updated successfully")
                    .responseData(updatedCustomer)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<CustomerDTO> response = ApiResponse.<CustomerDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Customer not found")
                    .errorCode("CUSTOMER_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Delete Customer
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable Long id) {
        boolean deleted = customerService.deleteCustomer(id);
        if (deleted) {
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Customer not found")
                    .errorCode("CUSTOMER_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Create Customer Payment
    @PostMapping("/{customerId}/payments")
    public ResponseEntity<ApiResponse<CustomerPaymentDTO>> createCustomerPayment(
            @PathVariable Long customerId,
            @RequestBody CustomerPaymentDTO customerPaymentDTO) {
        CustomerPaymentDTO createdPayment = customerService.createCustomerPayment(customerId, customerPaymentDTO);
        if (createdPayment != null) {
            ApiResponse<CustomerPaymentDTO> response = ApiResponse.<CustomerPaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Payment recorded successfully")
                    .responseData(createdPayment)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<CustomerPaymentDTO> response = ApiResponse.<CustomerPaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Customer not found for payment")
                    .errorCode("CUSTOMER_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Get Customer Payments
    @GetMapping("/{customerId}/payments")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getCustomerPayments(@PathVariable Long customerId) {
        List<CustomerPaymentDTO> payments = customerService.getCustomerPayments(customerId);
        ApiResponse<List<CustomerPaymentDTO>> response = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get Customer Ledger
    @GetMapping("/{customerId}/ledger")
    public ResponseEntity<ApiResponse<Object>> getCustomerLedger(
            @PathVariable Long customerId,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE_TIME) java.time.LocalDateTime startDate,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE_TIME) java.time.LocalDateTime endDate) {
        Object ledger = customerService.getCustomerLedger(customerId, startDate, endDate);
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer ledger retrieved successfully")
                .responseData(ledger)
                .build();
        return ResponseEntity.ok(response);
    }
}
