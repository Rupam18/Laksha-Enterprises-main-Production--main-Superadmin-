package com.application.poultrypro360.controllers;

import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.dto.CustomerPaymentDTO;
import com.application.poultrypro360.services.CustomerPaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/customer-payments")
@CrossOrigin(origins = "*")
public class CustomerPaymentController {

    @Autowired
    private CustomerPaymentService customerPaymentService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<CustomerPaymentDTO>> createCustomerPayment(@RequestBody CustomerPaymentDTO customerPaymentDTO) {
        CustomerPaymentDTO createdPayment = customerPaymentService.createCustomerPayment(customerPaymentDTO);
        ApiResponse<CustomerPaymentDTO> resp = ApiResponse.<CustomerPaymentDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Customer payment created successfully")
                .responseData(createdPayment)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<CustomerPaymentDTO>> getCustomerPaymentById(@PathVariable Long id) {
        Optional<CustomerPaymentDTO> payment = customerPaymentService.getCustomerPaymentById(id);
        if (payment.isPresent()) {
            ApiResponse<CustomerPaymentDTO> resp = ApiResponse.<CustomerPaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Customer payment retrieved successfully")
                    .responseData(payment.get())
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<CustomerPaymentDTO> resp = ApiResponse.<CustomerPaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Customer payment not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getAllCustomerPayments() {
        List<CustomerPaymentDTO> payments = customerPaymentService.getAllCustomerPayments();
        ApiResponse<List<CustomerPaymentDTO>> resp = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Page<CustomerPaymentDTO>>> getCustomerPaymentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<CustomerPaymentDTO> payments = customerPaymentService.getCustomerPaymentsPaginated(pageable);
        ApiResponse<Page<CustomerPaymentDTO>> resp = ApiResponse.<Page<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getCustomerPaymentsByCustomerId(@PathVariable Long customerId) {
        List<CustomerPaymentDTO> payments = customerPaymentService.getCustomerPaymentsByCustomerId(customerId);
        ApiResponse<List<CustomerPaymentDTO>> resp = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getCustomerPaymentsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<CustomerPaymentDTO> payments = customerPaymentService.getCustomerPaymentsByDateRange(startDate, endDate);
        ApiResponse<List<CustomerPaymentDTO>> resp = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/payment-mode/{paymentMode}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getCustomerPaymentsByPaymentMode(@PathVariable String paymentMode) {
        List<CustomerPaymentDTO> payments = customerPaymentService.getCustomerPaymentsByPaymentMode(paymentMode);
        ApiResponse<List<CustomerPaymentDTO>> resp = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<CustomerPaymentDTO>> updateCustomerPayment(@PathVariable Long id, @RequestBody CustomerPaymentDTO customerPaymentDTO) {
        CustomerPaymentDTO updatedPayment = customerPaymentService.updateCustomerPayment(id, customerPaymentDTO);
        ApiResponse<CustomerPaymentDTO> resp = ApiResponse.<CustomerPaymentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payment updated successfully")
                .responseData(updatedPayment)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCustomerPayment(@PathVariable Long id) {
        customerPaymentService.deleteCustomerPayment(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer payment deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> getTotalPaymentsByCustomerId(@PathVariable Long customerId) {
        Double totalPayments = customerPaymentService.getTotalPaymentsByCustomerId(customerId);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total payments retrieved successfully")
                .responseData(totalPayments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> getTotalPaymentsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Double totalPayments = customerPaymentService.getTotalPaymentsByDateRange(startDate, endDate);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total payments retrieved successfully")
                .responseData(totalPayments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total/payment-mode/{paymentMode}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> getTotalPaymentsByPaymentMode(@PathVariable String paymentMode) {
        Double totalPayments = customerPaymentService.getTotalPaymentsByPaymentMode(paymentMode);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total payments retrieved successfully")
                .responseData(totalPayments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/recent")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<CustomerPaymentDTO>>> getRecentCustomerPayments(@RequestParam(defaultValue = "10") int limit) {
        List<CustomerPaymentDTO> recentPayments = customerPaymentService.getRecentCustomerPayments(limit);
        ApiResponse<List<CustomerPaymentDTO>> resp = ApiResponse.<List<CustomerPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Recent customer payments retrieved successfully")
                .responseData(recentPayments)
                .build();
        return ResponseEntity.ok(resp);
    }
}
