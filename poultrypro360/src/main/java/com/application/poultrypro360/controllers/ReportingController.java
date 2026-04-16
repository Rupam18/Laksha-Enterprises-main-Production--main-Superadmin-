package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.DashboardMetrics;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.ReportingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportingController {

    private final ReportingService reportingService;

    @Autowired
    public ReportingController(ReportingService reportingService) {
        this.reportingService = reportingService;
    }

    // Dashboard metrics
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardMetrics>> getDashboardMetrics() {
        DashboardMetrics metrics = reportingService.getDashboardMetrics();
        ApiResponse<DashboardMetrics> response = ApiResponse.<DashboardMetrics>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Dashboard metrics retrieved successfully")
                .responseData(metrics)
                .build();
        return ResponseEntity.ok(response);
    }

    // Dashboard metrics for date range
    @GetMapping("/dashboard/date-range")
    public ResponseEntity<ApiResponse<DashboardMetrics>> getDashboardMetricsForDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        DashboardMetrics metrics = reportingService.getDashboardMetricsForDateRange(startDate, endDate);
        ApiResponse<DashboardMetrics> response = ApiResponse.<DashboardMetrics>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Dashboard metrics for date range retrieved successfully")
                .responseData(metrics)
                .build();
        return ResponseEntity.ok(response);
    }

    // Purchase analytics
    @GetMapping("/purchases/trend/monthly")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getPurchaseTrendByMonth(
            @RequestParam(defaultValue = "6") int months) {
        
        Map<String, Double> trend = reportingService.getPurchaseTrendByMonth(months);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase trend by month retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/purchases/trend/daily")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getPurchaseTrendByDay(
            @RequestParam(defaultValue = "30") int days) {
        
        Map<String, Double> trend = reportingService.getPurchaseTrendByDay(days);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase trend by day retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/purchases/payment-status")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getPurchasesByPaymentStatus() {
        Map<String, Long> distribution = reportingService.getPurchasesByPaymentStatus();
        ApiResponse<Map<String, Long>> response = ApiResponse.<Map<String, Long>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchases by payment status retrieved successfully")
                .responseData(distribution)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/purchases/top-vendors")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getTopVendorsByPurchaseAmount(
            @RequestParam(defaultValue = "5") int limit) {
        
        Map<String, Double> topVendors = reportingService.getTopVendorsByPurchaseAmount(limit);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Top vendors by purchase amount retrieved successfully")
                .responseData(topVendors)
                .build();
        return ResponseEntity.ok(response);
    }

    // Payment analytics
    @GetMapping("/payments/trend/monthly")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getPaymentTrendByMonth(
            @RequestParam(defaultValue = "6") int months) {
        
        Map<String, Double> trend = reportingService.getPaymentTrendByMonth(months);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payment trend by month retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/payments/trend/daily")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getPaymentTrendByDay(
            @RequestParam(defaultValue = "30") int days) {
        
        Map<String, Double> trend = reportingService.getPaymentTrendByDay(days);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payment trend by day retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/payments/by-mode")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getPaymentsByMode() {
        Map<String, Double> paymentsByMode = reportingService.getPaymentsByMode();
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payments by mode retrieved successfully")
                .responseData(paymentsByMode)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vendor performance
    @GetMapping("/vendors/{vendorId}/performance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorPerformanceMetrics(@PathVariable Long vendorId) {
        Map<String, Object> metrics = reportingService.getVendorPerformanceMetrics(vendorId);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor performance metrics retrieved successfully")
                .responseData(metrics)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vendors/comparison/amount")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getVendorComparisonByAmount() {
        Map<String, Double> comparison = reportingService.getVendorComparisonByAmount();
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor comparison by amount retrieved successfully")
                .responseData(comparison)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vendors/comparison/transactions")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getVendorComparisonByTransactionCount() {
        Map<String, Long> comparison = reportingService.getVendorComparisonByTransactionCount();
        ApiResponse<Map<String, Long>> response = ApiResponse.<Map<String, Long>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor comparison by transaction count retrieved successfully")
                .responseData(comparison)
                .build();
        return ResponseEntity.ok(response);
    }

    // Financial summary
    @GetMapping("/financial/summary")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getFinancialSummary() {
        Map<String, Double> summary = reportingService.getFinancialSummary();
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Financial summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/financial/monthly-comparison")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getMonthlyFinancialComparison() {
        Map<String, Double> comparison = reportingService.getMonthlyFinancialComparison();
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Monthly financial comparison retrieved successfully")
                .responseData(comparison)
                .build();
        return ResponseEntity.ok(response);
    }

    // Growth metrics
    @GetMapping("/growth/purchases")
    public ResponseEntity<ApiResponse<Double>> getPurchaseGrowthPercentage() {
        Double growth = reportingService.getPurchaseGrowthPercentage();
        ApiResponse<Double> response = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase growth percentage retrieved successfully")
                .responseData(growth)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/growth/payments")
    public ResponseEntity<ApiResponse<Double>> getPaymentGrowthPercentage() {
        Double growth = reportingService.getPaymentGrowthPercentage();
        ApiResponse<Double> response = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Payment growth percentage retrieved successfully")
                .responseData(growth)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/growth/revenue")
    public ResponseEntity<ApiResponse<Double>> getRevenueGrowthPercentage() {
        Double growth = reportingService.getRevenueGrowthPercentage();
        ApiResponse<Double> response = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Revenue growth percentage retrieved successfully")
                .responseData(growth)
                .build();
        return ResponseEntity.ok(response);
    }

    // Sales reports
    @GetMapping("/sales/trend/monthly")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getSalesTrendByMonth(
            @RequestParam(defaultValue = "6") int months) {
        Map<String, Double> trend = reportingService.getSalesTrendByMonth(months);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales trend by month retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/sales/trend/daily")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getSalesTrendByDay(
            @RequestParam(defaultValue = "30") int days) {
        Map<String, Double> trend = reportingService.getSalesTrendByDay(days);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales trend by day retrieved successfully")
                .responseData(trend)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/sales/by-customer")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getSalesByCustomer(
            @RequestParam(defaultValue = "10") int limit) {
        Map<String, Double> salesByCustomer = reportingService.getSalesByCustomer(limit);
        ApiResponse<Map<String, Double>> response = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales by customer retrieved successfully")
                .responseData(salesByCustomer)
                .build();
        return ResponseEntity.ok(response);
    }

    // Vehicle transport reports
    @GetMapping("/vehicles/transport-summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVehicleTransportSummary() {
        Map<String, Object> summary = reportingService.getVehicleTransportSummary();
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicle transport summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vehicles/{vehicleId}/transport-details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVehicleTransportDetails(@PathVariable Long vehicleId) {
        Map<String, Object> details = reportingService.getVehicleTransportDetails(vehicleId);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicle transport details retrieved successfully")
                .responseData(details)
                .build();
        return ResponseEntity.ok(response);
    }

    // Profit & Loss statement
    @GetMapping("/profit-loss")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfitLossStatement(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Map<String, Object> statement = reportingService.getProfitLossStatement(startDate, endDate);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Profit & Loss statement retrieved successfully")
                .responseData(statement)
                .build();
        return ResponseEntity.ok(response);
    }

    // Mortality rate analysis
    @GetMapping("/mortality/analysis")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMortalityAnalysis(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Map<String, Object> analysis = reportingService.getMortalityAnalysis(startDate, endDate);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality analysis retrieved successfully")
                .responseData(analysis)
                .build();
        return ResponseEntity.ok(response);
    }

    // Outstanding reports
    @GetMapping("/outstanding/vendors")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVendorOutstandingReport() {
        Map<String, Object> report = reportingService.getVendorOutstandingReport();
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor outstanding report retrieved successfully")
                .responseData(report)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/outstanding/customers")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCustomerOutstandingReport() {
        Map<String, Object> report = reportingService.getCustomerOutstandingReport();
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer outstanding report retrieved successfully")
                .responseData(report)
                .build();
        return ResponseEntity.ok(response);
    }

    // Business summary report
    @GetMapping("/business-summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBusinessSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        Map<String, Object> summary = reportingService.getBusinessSummary(startDate, endDate);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Business summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    // Export functionality
    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportToExcel(
            @RequestParam String reportType,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "false") boolean includeNames,
            @RequestParam(defaultValue = "false") boolean formatExcel,
            @RequestParam(defaultValue = "false") boolean includeColors,
            @RequestParam(defaultValue = "false") boolean includeTableStructure,
            @RequestParam(defaultValue = "false") boolean resolveReferences) {
        byte[] excelData = reportingService.exportToExcelEnhanced(reportType, startDate, endDate, 
            includeNames, formatExcel, includeColors, includeTableStructure, resolveReferences);
        return ResponseEntity.ok()
                .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .header("Content-Disposition", "attachment; filename=report.xlsx")
                .body(excelData);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportToPdf(
            @RequestParam String reportType,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        byte[] pdfData = reportingService.exportToPdf(reportType, startDate, endDate);
        return ResponseEntity.ok()
                .header("Content-Type", "application/pdf")
                .header("Content-Disposition", "attachment; filename=report.pdf")
                .body(pdfData);
    }
}
