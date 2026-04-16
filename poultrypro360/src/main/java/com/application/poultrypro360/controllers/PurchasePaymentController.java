package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.PurchasePaymentDTO;
import com.application.poultrypro360.dto.PaymentSearchCriteria;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.PurchasePaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/purchase-payments")
public class PurchasePaymentController {

    private final PurchasePaymentService purchasePaymentService;

    @Autowired
    public PurchasePaymentController(PurchasePaymentService purchasePaymentService) {
        this.purchasePaymentService = purchasePaymentService;
    }

    // Bulk replace payments for a purchase
    @PostMapping("/purchase/{purchaseId}/replace")
    public ResponseEntity<ApiResponse<List<PurchasePaymentDTO>>> replacePayments(
            @PathVariable Long purchaseId,
            @RequestBody List<PurchasePaymentDTO> paymentDTOs) {
        List<PurchasePaymentDTO> saved = purchasePaymentService.replacePaymentsForPurchase(purchaseId, paymentDTOs);
        ApiResponse<List<PurchasePaymentDTO>> response = ApiResponse.<List<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments replaced successfully")
                .responseData(saved)
                .build();
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PurchasePaymentDTO>> createPayment(@RequestBody PurchasePaymentDTO purchasePaymentDTO) {
        PurchasePaymentDTO createdPayment = purchasePaymentService.createPayment(purchasePaymentDTO);
        ApiResponse<PurchasePaymentDTO> response = ApiResponse.<PurchasePaymentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payment created successfully")
                .responseData(createdPayment)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchasePaymentDTO>> getPaymentById(@PathVariable Long id) {
        Optional<PurchasePaymentDTO> payment = purchasePaymentService.getPaymentById(id);
        if (payment.isPresent()) {
            ApiResponse<PurchasePaymentDTO> response = ApiResponse.<PurchasePaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Payment retrieved successfully")
                    .responseData(payment.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<PurchasePaymentDTO> response = ApiResponse.<PurchasePaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Payment not found")
                    .errorCode("PAYMENT_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PurchasePaymentDTO>>> getAllPayments() {
        List<PurchasePaymentDTO> payments = purchasePaymentService.getAllPayments();
        ApiResponse<List<PurchasePaymentDTO>> response = ApiResponse.<List<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchasePaymentDTO>> updatePayment(@PathVariable Long id, @RequestBody PurchasePaymentDTO purchasePaymentDTO) {
        PurchasePaymentDTO updatedPayment = purchasePaymentService.updatePayment(id, purchasePaymentDTO);
        if (updatedPayment != null) {
            ApiResponse<PurchasePaymentDTO> response = ApiResponse.<PurchasePaymentDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Payment updated successfully")
                    .responseData(updatedPayment)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<PurchasePaymentDTO> response = ApiResponse.<PurchasePaymentDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Payment not found")
                    .errorCode("PAYMENT_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePayment(@PathVariable Long id) {
        boolean deleted = purchasePaymentService.deletePayment(id);
        if (deleted) {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NO_CONTENT.value())
                    .responseMessage("Payment deleted successfully")
                    .build();
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Payment not found")
                    .errorCode("PAYMENT_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Advanced payment search endpoint
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<Page<PurchasePaymentDTO>>> searchPayments(@RequestBody PaymentSearchCriteria criteria) {
        Page<PurchasePaymentDTO> payments = purchasePaymentService.searchPayments(criteria);
        ApiResponse<Page<PurchasePaymentDTO>> response = ApiResponse.<Page<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payments with pagination
    @GetMapping("/paginated")
    public ResponseEntity<ApiResponse<Page<PurchasePaymentDTO>>> getAllPaymentsWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "paymentDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection) {
        
        Page<PurchasePaymentDTO> payments = purchasePaymentService.getAllPaymentsWithPagination(page, size, sortBy, sortDirection);
        ApiResponse<Page<PurchasePaymentDTO>> response = ApiResponse.<Page<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payments by purchase
    @GetMapping("/purchase/{purchaseId}")
    public ResponseEntity<ApiResponse<List<PurchasePaymentDTO>>> getPaymentsByPurchase(@PathVariable Long purchaseId) {
        List<PurchasePaymentDTO> payments = purchasePaymentService.getPaymentsByPurchase(purchaseId);
        ApiResponse<List<PurchasePaymentDTO>> response = ApiResponse.<List<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payments by purchase with pagination
    @GetMapping("/purchase/{purchaseId}/paginated")
    public ResponseEntity<ApiResponse<Page<PurchasePaymentDTO>>> getPaymentsByPurchaseWithPagination(
            @PathVariable Long purchaseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Page<PurchasePaymentDTO> payments = purchasePaymentService.getPaymentsByPurchaseWithPagination(purchaseId, page, size);
        ApiResponse<Page<PurchasePaymentDTO>> response = ApiResponse.<Page<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payments by vendor
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<ApiResponse<Page<PurchasePaymentDTO>>> getPaymentsByVendor(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        
        Page<PurchasePaymentDTO> payments = purchasePaymentService.getPaymentsByVendor(vendorId, page, size);
        ApiResponse<Page<PurchasePaymentDTO>> response = ApiResponse.<Page<PurchasePaymentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payments retrieved successfully")
                .responseData(payments)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payment ledger for purchase
    @GetMapping("/purchase/{purchaseId}/ledger")
    public ResponseEntity<ApiResponse<Object>> getPurchasePaymentLedger(@PathVariable Long purchaseId) {
        List<PurchasePaymentDTO> payments = purchasePaymentService.getPaymentsByPurchase(purchaseId);
        Double totalPaid = purchasePaymentService.getTotalPaymentsByPurchase(purchaseId);
        
        java.util.Map<String, Object> ledger = new java.util.HashMap<>();
        ledger.put("purchaseId", purchaseId);
        ledger.put("payments", payments);
        ledger.put("totalPaid", totalPaid);
        ledger.put("paymentCount", payments != null ? payments.size() : 0);
        
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase payment ledger retrieved successfully")
                .responseData(ledger)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payment summary for vendor
    @GetMapping("/vendor/{vendorId}/summary")
    public ResponseEntity<ApiResponse<Object>> getVendorPaymentSummary(@PathVariable Long vendorId) {
        Double totalPaid = purchasePaymentService.getTotalPaymentsByVendor(vendorId);
        Long paymentCount = purchasePaymentService.getPaymentCountByVendor(vendorId);
        
        java.util.Map<String, Object> summary = new java.util.HashMap<>();
        summary.put("vendorId", vendorId);
        summary.put("totalPaid", totalPaid);
        summary.put("paymentCount", paymentCount);
        
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payment summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get payment analytics for date range
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Object>> getPaymentAnalytics(
            @RequestParam LocalDateTime startDate,
            @RequestParam LocalDateTime endDate) {
        
        Double totalPayments = purchasePaymentService.getTotalPaymentsInDateRange(startDate, endDate);
        
        java.util.Map<String, Object> analytics = new java.util.HashMap<>();
        analytics.put("startDate", startDate);
        analytics.put("endDate", endDate);
        analytics.put("totalPayments", totalPayments);
        
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payment analytics retrieved successfully")
                .responseData(analytics)
                .build();
        return ResponseEntity.ok(response);
    }
}
