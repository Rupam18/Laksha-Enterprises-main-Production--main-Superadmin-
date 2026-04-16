package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.PurchaseDTO;
import com.application.poultrypro360.dto.PurchaseSearchCriteria;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.PurchaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/purchases")
public class PurchaseController {

    private final PurchaseService purchaseService;

    @Autowired
    public PurchaseController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PurchaseDTO>> createPurchase(@Valid @RequestBody PurchaseDTO purchaseDTO) {
        PurchaseDTO createdPurchase = purchaseService.createPurchase(purchaseDTO);
        ApiResponse<PurchaseDTO> response = ApiResponse.<PurchaseDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase created successfully")
                .responseData(createdPurchase)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchaseDTO>> getPurchaseById(@PathVariable Long id) {
        Optional<PurchaseDTO> purchase = purchaseService.getPurchaseById(id);
        if (purchase.isPresent()) {
            ApiResponse<PurchaseDTO> response = ApiResponse.<PurchaseDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Purchase retrieved successfully")
                    .responseData(purchase.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<PurchaseDTO> response = ApiResponse.<PurchaseDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Purchase not found")
                    .errorCode("PURCHASE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<PurchaseDTO>>> getAllPurchases(Pageable pageable) {
        Page<PurchaseDTO> purchases = purchaseService.getAllPurchases(pageable);
        ApiResponse<Page<PurchaseDTO>> response = ApiResponse.<Page<PurchaseDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchases retrieved successfully")
                .responseData(purchases)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchaseDTO>> updatePurchase(@PathVariable Long id, @Valid @RequestBody PurchaseDTO purchaseDTO) {
        PurchaseDTO updatedPurchase = purchaseService.updatePurchase(id, purchaseDTO);
        if (updatedPurchase != null) {
            ApiResponse<PurchaseDTO> response = ApiResponse.<PurchaseDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Purchase updated successfully")
                    .responseData(updatedPurchase)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<PurchaseDTO> response = ApiResponse.<PurchaseDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Purchase not found")
                    .errorCode("PURCHASE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePurchase(@PathVariable Long id) {
        boolean deleted = purchaseService.deletePurchase(id);
        if (deleted) {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NO_CONTENT.value())
                    .responseMessage("Purchase deleted successfully")
                    .build();
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Purchase not found")
                    .errorCode("PURCHASE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Advanced search endpoint
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<Page<PurchaseDTO>>> searchPurchases(@Valid @RequestBody PurchaseSearchCriteria criteria) {
        Page<PurchaseDTO> purchases = purchaseService.searchPurchases(criteria);
        ApiResponse<Page<PurchaseDTO>> response = ApiResponse.<Page<PurchaseDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchases retrieved successfully")
                .responseData(purchases)
                .build();
        return ResponseEntity.ok(response);
    }



    // Get purchases by vendor
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<ApiResponse<Page<PurchaseDTO>>> getPurchasesByVendor(
            @PathVariable Long vendorId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Page<PurchaseDTO> purchases = purchaseService.getPurchasesByVendor(vendorId, page, size);
        ApiResponse<Page<PurchaseDTO>> response = ApiResponse.<Page<PurchaseDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor purchases retrieved successfully")
                .responseData(purchases)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get purchases with outstanding balance
    @GetMapping("/outstanding")
    public ResponseEntity<ApiResponse<Page<PurchaseDTO>>> getPurchasesWithOutstandingBalance(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Page<PurchaseDTO> purchases = purchaseService.getPurchasesWithOutstandingBalance(page, size);
        ApiResponse<Page<PurchaseDTO>> response = ApiResponse.<Page<PurchaseDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchases with outstanding balance retrieved successfully")
                .responseData(purchases)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get purchase summary
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Object>> getPurchaseSummary() {
        Long totalCount = purchaseService.getTotalPurchaseCount();
        Double totalAmount = purchaseService.getTotalPurchaseAmount();
        Double outstandingBalance = purchaseService.getOutstandingBalance();
        
        java.util.Map<String, Object> summary = new java.util.HashMap<>();
        summary.put("totalPurchases", totalCount);
        summary.put("totalAmount", totalAmount);
        summary.put("outstandingBalance", outstandingBalance);
        summary.put("paidAmount", (totalAmount != null && outstandingBalance != null)
                ? (totalAmount - outstandingBalance)
                : null);
        
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get purchases summary for a vendor (totals)
    @GetMapping("/vendor/{vendorId}/summary")
    public ResponseEntity<ApiResponse<Object>> getVendorPurchaseSummary(@PathVariable Long vendorId) {
        java.util.Map<String, Object> summary = purchaseService.getVendorPurchaseSummary(vendorId);
        ApiResponse<Object> response = ApiResponse.builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor purchase summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }
}
