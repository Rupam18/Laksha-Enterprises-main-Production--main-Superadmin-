package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.SaleDTO;
import com.application.poultrypro360.dto.SaleInvoiceDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.SaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    private final SaleService saleService;

    @Autowired
    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }

    // Create Sale
    @PostMapping
    public ResponseEntity<ApiResponse<SaleDTO>> createSale(@Valid @RequestBody SaleDTO saleDTO) {
        SaleDTO createdSale = saleService.createSale(saleDTO);
        ApiResponse<SaleDTO> response = ApiResponse.<SaleDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale created successfully")
                .responseData(createdSale)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get Sale by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SaleDTO>> getSaleById(@PathVariable Long id) {
        Optional<SaleDTO> sale = saleService.getSaleById(id);
        if (sale.isPresent()) {
            ApiResponse<SaleDTO> response = ApiResponse.<SaleDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Sale retrieved successfully")
                    .responseData(sale.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<SaleDTO> response = ApiResponse.<SaleDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Sale not found")
                    .errorCode("SALE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Get All Sales (Paginated)
    @GetMapping
    public ResponseEntity<ApiResponse<Page<SaleDTO>>> getAllSales(Pageable pageable) {
        Page<SaleDTO> sales = saleService.getAllSales(pageable);
        ApiResponse<Page<SaleDTO>> response = ApiResponse.<Page<SaleDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales retrieved successfully")
                .responseData(sales)
                .build();
        return ResponseEntity.ok(response);
    }

    // Sales summary for date range
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalesSummary(
            @RequestParam(required = false) LocalDateTime startDate,
            @RequestParam(required = false) LocalDateTime endDate) {
        Map<String, Object> summary = saleService.getSalesSummary(startDate, endDate);
        ApiResponse<Map<String, Object>> response = ApiResponse.<Map<String, Object>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales summary retrieved successfully")
                .responseData(summary)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get Sales by Customer
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<Page<SaleDTO>>> getSalesByCustomer(@PathVariable Long customerId, Pageable pageable) {
        Page<SaleDTO> sales = saleService.getSalesByCustomerId(customerId, pageable);
        ApiResponse<Page<SaleDTO>> response = ApiResponse.<Page<SaleDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sales by customer retrieved successfully")
                .responseData(sales)
                .build();
        return ResponseEntity.ok(response);
    }

    // Update Sale
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SaleDTO>> updateSale(@PathVariable Long id, @Valid @RequestBody SaleDTO saleDTO) {
        SaleDTO updatedSale = saleService.updateSale(id, saleDTO);
        if (updatedSale != null) {
            ApiResponse<SaleDTO> response = ApiResponse.<SaleDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Sale updated successfully")
                    .responseData(updatedSale)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<SaleDTO> response = ApiResponse.<SaleDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Sale not found")
                    .errorCode("SALE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Delete Sale
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSale(@PathVariable Long id) {
        boolean deleted = saleService.deleteSale(id);
        if (deleted) {
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Sale not found")
                    .errorCode("SALE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Create Sale Invoice
    @PostMapping("/invoices")
    public ResponseEntity<ApiResponse<SaleInvoiceDTO>> createSaleInvoice(@Valid @RequestBody SaleInvoiceDTO saleInvoiceDTO) {
        SaleInvoiceDTO createdInvoice = saleService.createSaleInvoice(saleInvoiceDTO);
        ApiResponse<SaleInvoiceDTO> response = ApiResponse.<SaleInvoiceDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Sale invoice created successfully")
                .responseData(createdInvoice)
                .build();
        return ResponseEntity.ok(response);
    }

    // Get Sale Invoice by ID
    @GetMapping("/invoices/{id}")
    public ResponseEntity<ApiResponse<SaleInvoiceDTO>> getSaleInvoiceById(@PathVariable Long id) {
        Optional<SaleInvoiceDTO> saleInvoice = saleService.getSaleInvoiceById(id);
        if (saleInvoice.isPresent()) {
            ApiResponse<SaleInvoiceDTO> response = ApiResponse.<SaleInvoiceDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Sale invoice retrieved successfully")
                    .responseData(saleInvoice.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<SaleInvoiceDTO> response = ApiResponse.<SaleInvoiceDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Sale invoice not found")
                    .errorCode("SALE_INVOICE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Generate Invoice for Sale
    @PostMapping("/{id}/generate-invoice")
    public ResponseEntity<ApiResponse<String>> generateInvoice(@PathVariable Long id) {
        try {
            String invoice = saleService.generateSaleInvoice(id);
            ApiResponse<String> response = ApiResponse.<String>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Invoice generated successfully")
                    .responseData(invoice)
                    .build();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            ApiResponse<String> response = ApiResponse.<String>builder()
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                    .responseMessage("Error generating invoice: " + e.getMessage())
                    .responseData(null)
                    .build();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
