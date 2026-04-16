package com.application.poultrypro360.controllers;

import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.dto.SalePaymentDTO;
import com.application.poultrypro360.services.SalePaymentService;
import com.application.poultrypro360.services.PaymentInvoiceService;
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
@RequestMapping("/api/sale-payments")
@CrossOrigin(origins = "*")
public class SalePaymentController {

    @Autowired
    private SalePaymentService salePaymentService;
    
    @Autowired
    private PaymentInvoiceService paymentInvoiceService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalePaymentDTO>> createSalePayment(@RequestBody SalePaymentDTO salePaymentDTO) {
        SalePaymentDTO createdPayment = salePaymentService.createSalePayment(salePaymentDTO);
        ApiResponse<SalePaymentDTO> resp = ApiResponse.<SalePaymentDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Sale payment created successfully")
                .responseData(createdPayment)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalePaymentDTO>> getSalePaymentById(@PathVariable Long id) {
        Optional<SalePaymentDTO> payment = salePaymentService.getSalePaymentById(id);
        if (payment.isPresent()) {
            ApiResponse<SalePaymentDTO> resp = ApiResponse.<SalePaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Sale payment retrieved successfully")
                    .responseData(payment.get())
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<SalePaymentDTO> resp = ApiResponse.<SalePaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Sale payment not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<SalePaymentDTO>>> getAllSalePayments() {
        List<SalePaymentDTO> payments = salePaymentService.getAllSalePayments();
        ApiResponse<List<SalePaymentDTO>> resp = ApiResponse.<List<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Page<SalePaymentDTO>>> getSalePaymentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SalePaymentDTO> payments = salePaymentService.getSalePaymentsPaginated(pageable);
        ApiResponse<Page<SalePaymentDTO>> resp = ApiResponse.<Page<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/sale/{saleId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<SalePaymentDTO>>> getSalePaymentsBySaleId(@PathVariable Long saleId) {
        List<SalePaymentDTO> payments = salePaymentService.getSalePaymentsBySaleId(saleId);
        ApiResponse<List<SalePaymentDTO>> resp = ApiResponse.<List<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<SalePaymentDTO>>> getSalePaymentsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<SalePaymentDTO> payments = salePaymentService.getSalePaymentsByDateRange(startDate, endDate);
        ApiResponse<List<SalePaymentDTO>> resp = ApiResponse.<List<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/payment-mode/{paymentMode}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<SalePaymentDTO>>> getSalePaymentsByPaymentMode(@PathVariable String paymentMode) {
        List<SalePaymentDTO> payments = salePaymentService.getSalePaymentsByPaymentMode(paymentMode);
        ApiResponse<List<SalePaymentDTO>> resp = ApiResponse.<List<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<SalePaymentDTO>> updateSalePayment(@PathVariable Long id, @RequestBody SalePaymentDTO salePaymentDTO) {
        SalePaymentDTO updatedPayment = salePaymentService.updateSalePayment(id, salePaymentDTO);
        ApiResponse<SalePaymentDTO> resp = ApiResponse.<SalePaymentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payment updated successfully")
                .responseData(updatedPayment)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteSalePayment(@PathVariable Long id) {
        salePaymentService.deleteSalePayment(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale payment deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total/sale/{saleId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> getTotalPaymentsBySaleId(@PathVariable Long saleId) {
        Double totalPayments = salePaymentService.getTotalPaymentsBySaleId(saleId);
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
        Double totalPayments = salePaymentService.getTotalPaymentsByDateRange(startDate, endDate);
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
        Double totalPayments = salePaymentService.getTotalPaymentsByPaymentMode(paymentMode);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total payments retrieved successfully")
                .responseData(totalPayments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/recent")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<SalePaymentDTO>>> getRecentSalePayments(@RequestParam(defaultValue = "10") int limit) {
        List<SalePaymentDTO> recentPayments = salePaymentService.getRecentSalePayments(limit);
        ApiResponse<List<SalePaymentDTO>> resp = ApiResponse.<List<SalePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Recent sale payments retrieved successfully")
                .responseData(recentPayments)
                .build();
        return ResponseEntity.ok(resp);
    }
    
    @GetMapping("/{id}/invoice")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<String>> generatePaymentInvoice(@PathVariable Long id) {
        Optional<SalePaymentDTO> payment = salePaymentService.getSalePaymentById(id);
        if (payment.isPresent()) {
            String invoice = paymentInvoiceService.generatePaymentInvoice(payment.get());
            ApiResponse<String> resp = ApiResponse.<String>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Payment invoice generated successfully")
                    .responseData(invoice)
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<String> resp = ApiResponse.<String>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Payment not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }
}
