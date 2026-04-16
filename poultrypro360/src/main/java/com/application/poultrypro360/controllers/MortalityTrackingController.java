package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.MortalityTrackingDTO;
import com.application.poultrypro360.entities.MortalityStage;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.MortalityTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mortality-tracking")
@RequiredArgsConstructor
public class MortalityTrackingController {

    private final MortalityTrackingService mortalityTrackingService;

    @PostMapping
    public ResponseEntity<ApiResponse<MortalityTrackingDTO>> createMortalityRecord(
            @RequestBody MortalityTrackingDTO mortalityTrackingDTO) {
        
        MortalityTrackingDTO createdRecord = mortalityTrackingService.createMortalityRecord(mortalityTrackingDTO);
        ApiResponse<MortalityTrackingDTO> resp = ApiResponse.<MortalityTrackingDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Mortality record created successfully")
                .responseData(createdRecord)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MortalityTrackingDTO>> updateMortalityRecord(
            @PathVariable Long id,
            @RequestBody MortalityTrackingDTO mortalityTrackingDTO) {
        
        MortalityTrackingDTO updatedRecord = mortalityTrackingService.updateMortalityRecord(id, mortalityTrackingDTO);
        ApiResponse<MortalityTrackingDTO> resp = ApiResponse.<MortalityTrackingDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality record updated successfully")
                .responseData(updatedRecord)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MortalityTrackingDTO>> getMortalityRecordById(@PathVariable Long id) {
        MortalityTrackingDTO record = mortalityTrackingService.getMortalityRecordById(id);
        ApiResponse<MortalityTrackingDTO> resp = ApiResponse.<MortalityTrackingDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality record retrieved successfully")
                .responseData(record)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<MortalityTrackingDTO>>> getAllMortalityRecords(Pageable pageable) {
        Page<MortalityTrackingDTO> records = mortalityTrackingService.getAllMortalityRecords(pageable);
        ApiResponse<Page<MortalityTrackingDTO>> resp = ApiResponse.<Page<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/purchase/{purchaseId}")
    public ResponseEntity<ApiResponse<List<MortalityTrackingDTO>>> getMortalityRecordsByPurchase(
            @PathVariable Long purchaseId) {
        
        List<MortalityTrackingDTO> records = mortalityTrackingService.getMortalityRecordsByPurchase(purchaseId);
        ApiResponse<List<MortalityTrackingDTO>> resp = ApiResponse.<List<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Purchase mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/sale/{saleId}")
    public ResponseEntity<ApiResponse<List<MortalityTrackingDTO>>> getMortalityRecordsBySale(
            @PathVariable Long saleId) {
        
        List<MortalityTrackingDTO> records = mortalityTrackingService.getMortalityRecordsBySale(saleId);
        ApiResponse<List<MortalityTrackingDTO>> resp = ApiResponse.<List<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<ApiResponse<List<MortalityTrackingDTO>>> getMortalityRecordsByVehicle(
            @PathVariable Long vehicleId) {
        
        List<MortalityTrackingDTO> records = mortalityTrackingService.getMortalityRecordsByVehicle(vehicleId);
        ApiResponse<List<MortalityTrackingDTO>> resp = ApiResponse.<List<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicle mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/stage/{stage}")
    public ResponseEntity<ApiResponse<List<MortalityTrackingDTO>>> getMortalityRecordsByStage(
            @PathVariable MortalityStage stage) {
        
        List<MortalityTrackingDTO> records = mortalityTrackingService.getMortalityRecordsByStage(stage);
        ApiResponse<List<MortalityTrackingDTO>> resp = ApiResponse.<List<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Stage mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<MortalityTrackingDTO>>> getMortalityRecordsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<MortalityTrackingDTO> records = mortalityTrackingService.getMortalityRecordsByDateRange(startDate, endDate);
        ApiResponse<List<MortalityTrackingDTO>> resp = ApiResponse.<List<MortalityTrackingDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Date range mortality records retrieved successfully")
                .responseData(records)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMortalityStatistics(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Object> statistics = mortalityTrackingService.getMortalityStatistics(startDate, endDate);
        ApiResponse<Map<String, Object>> resp = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality statistics retrieved successfully")
                .responseData(statistics)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/by-stage")
    public ResponseEntity<ApiResponse<Map<MortalityStage, Integer>>> getMortalityByStage(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<MortalityStage, Integer> mortalityByStage = mortalityTrackingService.getMortalityByStage(startDate, endDate);
        ApiResponse<Map<MortalityStage, Integer>> resp = ApiResponse.<Map<MortalityStage, Integer>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality by stage retrieved successfully")
                .responseData(mortalityByStage)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/total-loss")
    public ResponseEntity<ApiResponse<Double>> calculateTotalMortalityLoss(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Double totalLoss = mortalityTrackingService.calculateTotalMortalityLoss(startDate, endDate);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Total mortality loss calculated successfully")
                .responseData(totalLoss)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/trends")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getMortalityTrends(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Map<String, Integer> trends = mortalityTrackingService.getMortalityTrends(startDate, endDate);
        ApiResponse<Map<String, Integer>> resp = ApiResponse.<Map<String, Integer>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality trends retrieved successfully")
                .responseData(trends)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMortalityRecord(@PathVariable Long id) {
        mortalityTrackingService.deleteMortalityRecord(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Mortality record deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }
}
