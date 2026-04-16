package com.application.poultrypro360.controllers;

import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.dto.VendorPaymentDTO;
import com.application.poultrypro360.services.VendorPaymentService;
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
@RequestMapping("/api/vendor-payments")
@CrossOrigin(origins = "*")
public class VendorPaymentController {

    @Autowired
    private VendorPaymentService vendorPaymentService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<VendorPaymentDTO>> createVendorPayment(@RequestBody VendorPaymentDTO vendorPaymentDTO) {
        VendorPaymentDTO createdPayment = vendorPaymentService.createVendorPayment(vendorPaymentDTO);
        ApiResponse<VendorPaymentDTO> resp = ApiResponse.<VendorPaymentDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Vendor payment created successfully")
                .responseData(createdPayment)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<VendorPaymentDTO>> getVendorPaymentById(@PathVariable Long id) {
        Optional<VendorPaymentDTO> payment = vendorPaymentService.getVendorPaymentById(id);
        if (payment.isPresent()) {
            ApiResponse<VendorPaymentDTO> resp = ApiResponse.<VendorPaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vendor payment retrieved successfully")
                    .responseData(payment.get())
                    .build();
            return ResponseEntity.ok(resp);
        } else {
            ApiResponse<VendorPaymentDTO> resp = ApiResponse.<VendorPaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor payment not found")
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resp);
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<VendorPaymentDTO>>> getAllVendorPayments() {
        List<VendorPaymentDTO> payments = vendorPaymentService.getAllVendorPayments();
        ApiResponse<List<VendorPaymentDTO>> resp = ApiResponse.<List<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Page<VendorPaymentDTO>>> getVendorPaymentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<VendorPaymentDTO> payments = vendorPaymentService.getVendorPaymentsPaginated(pageable);
        ApiResponse<Page<VendorPaymentDTO>> resp = ApiResponse.<Page<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/vendor/{vendorId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<VendorPaymentDTO>>> getVendorPaymentsByVendorId(@PathVariable Long vendorId) {
        List<VendorPaymentDTO> payments = vendorPaymentService.getVendorPaymentsByVendorId(vendorId);
        ApiResponse<List<VendorPaymentDTO>> resp = ApiResponse.<List<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<VendorPaymentDTO>>> getVendorPaymentsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<VendorPaymentDTO> payments = vendorPaymentService.getVendorPaymentsByDateRange(startDate, endDate);
        ApiResponse<List<VendorPaymentDTO>> resp = ApiResponse.<List<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/payment-mode/{paymentMode}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<VendorPaymentDTO>>> getVendorPaymentsByPaymentMode(@PathVariable String paymentMode) {
        List<VendorPaymentDTO> payments = vendorPaymentService.getVendorPaymentsByPaymentMode(paymentMode);
        ApiResponse<List<VendorPaymentDTO>> resp = ApiResponse.<List<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<VendorPaymentDTO>> updateVendorPayment(@PathVariable Long id, @RequestBody VendorPaymentDTO vendorPaymentDTO) {
        VendorPaymentDTO updatedPayment = vendorPaymentService.updateVendorPayment(id, vendorPaymentDTO);
        ApiResponse<VendorPaymentDTO> resp = ApiResponse.<VendorPaymentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payment updated successfully")
                .responseData(updatedPayment)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteVendorPayment(@PathVariable Long id) {
        vendorPaymentService.deleteVendorPayment(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payment deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total/vendor/{vendorId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> getTotalPaymentsByVendorId(@PathVariable Long vendorId) {
        Double totalPayments = vendorPaymentService.getTotalPaymentsByVendorId(vendorId);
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
        Double totalPayments = vendorPaymentService.getTotalPaymentsByDateRange(startDate, endDate);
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
        Double totalPayments = vendorPaymentService.getTotalPaymentsByPaymentMode(paymentMode);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total payments retrieved successfully")
                .responseData(totalPayments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/recent")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<List<VendorPaymentDTO>>> getRecentVendorPayments(@RequestParam(defaultValue = "10") int limit) {
        List<VendorPaymentDTO> recentPayments = vendorPaymentService.getRecentVendorPayments(limit);
        ApiResponse<List<VendorPaymentDTO>> resp = ApiResponse.<List<VendorPaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Recent vendor payments retrieved successfully")
                .responseData(recentPayments)
                .build();
        return ResponseEntity.ok(resp);
    }
    
    @GetMapping("/vendor/{vendorId}/ledger")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Object>> getVendorLedger(
            @PathVariable Long vendorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Object ledger = vendorPaymentService.getVendorLedger(vendorId, startDate, endDate);
        ApiResponse<Object> resp = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor ledger retrieved successfully")
                .responseData(ledger)
                .build();
        return ResponseEntity.ok(resp);
    }
}
