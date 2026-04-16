package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.ProfitAnalysisDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.ProfitAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profit-analysis")
@RequiredArgsConstructor
public class ProfitAnalysisController {

    private final ProfitAnalysisService profitAnalysisService;

    @GetMapping("/transaction/{purchaseId}/{saleId}")
    public ResponseEntity<ApiResponse<ProfitAnalysisDTO>> calculateTransactionProfit(
            @PathVariable Long purchaseId,
            @PathVariable Long saleId) {
        
        ProfitAnalysisDTO analysis = profitAnalysisService.calculateProfitForTransaction(purchaseId, saleId);
        ApiResponse<ProfitAnalysisDTO> resp = ApiResponse.<ProfitAnalysisDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Profit analysis calculated successfully")
                .responseData(analysis)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<ProfitAnalysisDTO>>> getProfitAnalysisForDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<ProfitAnalysisDTO> analysis = profitAnalysisService.getProfitAnalysisForDateRange(startDate, endDate);
        ApiResponse<List<ProfitAnalysisDTO>> resp = ApiResponse.<List<ProfitAnalysisDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Profit analysis retrieved successfully")
                .responseData(analysis)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/by-vendor")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getProfitByVendor(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Double> vendorProfits = profitAnalysisService.getProfitByVendor(startDate, endDate);
        ApiResponse<Map<String, Double>> resp = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vendor profit analysis retrieved successfully")
                .responseData(vendorProfits)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/by-customer")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getProfitByCustomer(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Double> customerProfits = profitAnalysisService.getProfitByCustomer(startDate, endDate);
        ApiResponse<Map<String, Double>> resp = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Customer profit analysis retrieved successfully")
                .responseData(customerProfits)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/by-vehicle")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getProfitByVehicle(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Double> vehicleProfits = profitAnalysisService.getProfitByVehicle(startDate, endDate);
        ApiResponse<Map<String, Double>> resp = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicle profit analysis retrieved successfully")
                .responseData(vehicleProfits)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/profit-loss-statement")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getProfitLossStatement(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Double> statement = profitAnalysisService.getProfitLossStatement(startDate, endDate);
        ApiResponse<Map<String, Double>> resp = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Profit & Loss statement generated successfully")
                .responseData(statement)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/mortality-impact/{purchaseId}/{saleId}")
    public ResponseEntity<ApiResponse<Double>> calculateMortalityImpact(
            @PathVariable Long purchaseId,
            @PathVariable Long saleId) {
        
        Double mortalityImpact = profitAnalysisService.calculateMortalityImpact(purchaseId, saleId);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality impact calculated successfully")
                .responseData(mortalityImpact)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/expense-impact")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getExpenseImpactAnalysis(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Double> expenseImpact = profitAnalysisService.getExpenseImpactAnalysis(startDate, endDate);
        ApiResponse<Map<String, Double>> resp = ApiResponse.<Map<String, Double>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Expense impact analysis retrieved successfully")
                .responseData(expenseImpact)
                .build();
        return ResponseEntity.ok(resp);
    }
}
