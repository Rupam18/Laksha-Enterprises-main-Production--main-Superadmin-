package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.VendorDTO;
import com.application.poultrypro360.dto.VendorPerformanceMetrics;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.VendorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/vendors")
public class VendorController {

    private final VendorService vendorService;

    @Autowired
    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VendorDTO>> createVendor(@Valid @RequestBody VendorDTO vendorDTO) {
        VendorDTO createdVendor = vendorService.createVendor(vendorDTO);
        ApiResponse<VendorDTO> response = ApiResponse.<VendorDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor created successfully")
                .responseData(createdVendor)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VendorDTO>> getVendorById(@PathVariable Long id) {
        Optional<VendorDTO> vendor = vendorService.getVendorById(id);
        if (vendor.isPresent()) {
            ApiResponse<VendorDTO> response = ApiResponse.<VendorDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vendor retrieved successfully")
                    .responseData(vendor.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VendorDTO> response = ApiResponse.<VendorDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor not found")
                    .errorCode("VENDOR_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<VendorDTO>>> getAllVendors(Pageable pageable) {
        Page<VendorDTO> vendors = vendorService.getAllVendors(pageable);
        ApiResponse<Page<VendorDTO>> response = ApiResponse.<Page<VendorDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendors retrieved successfully")
                .responseData(vendors)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<VendorDTO>> updateVendor(@PathVariable Long id, @Valid @RequestBody VendorDTO vendorDTO) {
        VendorDTO updatedVendor = vendorService.updateVendor(id, vendorDTO);
        if (updatedVendor != null) {
            ApiResponse<VendorDTO> response = ApiResponse.<VendorDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vendor updated successfully")
                    .responseData(updatedVendor)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VendorDTO> response = ApiResponse.<VendorDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor not found")
                    .errorCode("VENDOR_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable Long id) {
        boolean deleted = vendorService.deleteVendor(id);
        if (deleted) {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NO_CONTENT.value())
                    .responseMessage("Vendor deleted successfully")
                    .build();
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor not found")
                    .errorCode("VENDOR_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Vendor search and filtering
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<VendorDTO>>> searchVendorsByName(@RequestParam String name) {
        List<VendorDTO> vendors = vendorService.searchVendorsByName(name);
        ApiResponse<List<VendorDTO>> response = ApiResponse.<List<VendorDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendors search completed successfully")
                .responseData(vendors)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vendor performance analytics
    @GetMapping("/{id}/performance")
    public ResponseEntity<ApiResponse<VendorPerformanceMetrics>> getVendorPerformanceMetrics(@PathVariable Long id) {
        VendorPerformanceMetrics metrics = vendorService.getVendorPerformanceMetrics(id);
        if (metrics != null) {
            ApiResponse<VendorPerformanceMetrics> response = ApiResponse.<VendorPerformanceMetrics>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vendor performance metrics retrieved successfully")
                    .responseData(metrics)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VendorPerformanceMetrics> response = ApiResponse.<VendorPerformanceMetrics>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor not found or no performance data available")
                    .errorCode("VENDOR_PERFORMANCE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping("/{id}/performance/date-range")
    public ResponseEntity<ApiResponse<VendorPerformanceMetrics>> getVendorPerformanceMetricsForDateRange(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        VendorPerformanceMetrics metrics = vendorService.getVendorPerformanceMetrics(id, startDate, endDate);
        if (metrics != null) {
            ApiResponse<VendorPerformanceMetrics> response = ApiResponse.<VendorPerformanceMetrics>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vendor performance metrics for date range retrieved successfully")
                    .responseData(metrics)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VendorPerformanceMetrics> response = ApiResponse.<VendorPerformanceMetrics>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vendor not found or no performance data available for the specified date range")
                    .errorCode("VENDOR_PERFORMANCE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Vendor comparison and ranking
    @GetMapping("/top/amount")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTopVendorsByAmount(
            @RequestParam(defaultValue = "10") int limit) {
        
        List<Map<String, Object>> topVendors = vendorService.getTopVendorsByAmount(limit);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Top vendors by amount retrieved successfully")
                .responseData(topVendors)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/top/amount/date-range")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTopVendorsByAmountForDateRange(
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<Map<String, Object>> topVendors = vendorService.getTopVendorsByAmount(limit, startDate, endDate);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Top vendors by amount for date range retrieved successfully")
                .responseData(topVendors)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/top/transactions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorsByTransactionCount(
            @RequestParam(defaultValue = "10") int limit) {
        
        List<Map<String, Object>> topVendors = vendorService.getVendorsByTransactionCount(limit);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Top vendors by transaction count retrieved successfully")
                .responseData(topVendors)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/top/transactions/date-range")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorsByTransactionCountForDateRange(
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<Map<String, Object>> topVendors = vendorService.getVendorsByTransactionCount(limit, startDate, endDate);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Top vendors by transaction count for date range retrieved successfully")
                .responseData(topVendors)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vendor reliability metrics
    @GetMapping("/reliability/ranking")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorReliabilityRanking() {
        List<Map<String, Object>> reliabilityRanking = vendorService.getVendorReliabilityRanking();
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor reliability ranking retrieved successfully")
                .responseData(reliabilityRanking)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reliability/ranking/date-range")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorReliabilityRankingForDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<Map<String, Object>> reliabilityRanking = vendorService.getVendorReliabilityRanking(startDate, endDate);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor reliability ranking for date range retrieved successfully")
                .responseData(reliabilityRanking)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vendor average order value
    @GetMapping("/average-order-value")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorAverageOrderValue() {
        List<Map<String, Object>> averageOrderValues = vendorService.getVendorAverageOrderValue();
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor average order values retrieved successfully")
                .responseData(averageOrderValues)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/average-order-value/date-range")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getVendorAverageOrderValueForDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<Map<String, Object>> averageOrderValues = vendorService.getVendorAverageOrderValue(startDate, endDate);
        ApiResponse<List<Map<String, Object>>> response = ApiResponse.<List<Map<String, Object>>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor average order values for date range retrieved successfully")
                .responseData(averageOrderValues)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vendor performance summary
    @GetMapping("/performance/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorPerformanceSummary() {
        Map<String, Object> summary = vendorService.getVendorPerformanceSummary();
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor performance summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/performance/summary/date-range")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorPerformanceSummaryForDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Object> summary = vendorService.getVendorPerformanceSummary(startDate, endDate);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor performance summary for date range retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    // Individual vendor analytics
    @GetMapping("/{id}/payment-analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorPaymentAnalytics(@PathVariable Long id) {
        Map<String, Object> analytics = vendorService.getVendorPaymentAnalytics(id);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor payment analytics retrieved successfully")
                .responseData(analytics)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/purchase-trends")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorPurchaseTrends(
            @PathVariable Long id,
            @RequestParam(defaultValue = "6") int months) {
        
        Map<String, Object> trends = vendorService.getVendorPurchaseTrends(id, months);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor purchase trends retrieved successfully")
                .responseData(trends)
                .build();
        return ResponseEntity.ok(response);
    }
}
