package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.RetailSaleDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.RetailSaleService;
import com.application.poultrypro360.dto.RetailSaleInvoiceDTO;
import com.application.poultrypro360.mappers.RetailSaleInvoiceMapper;
import com.application.poultrypro360.entities.RetailSaleInvoice;
import com.application.poultrypro360.repositories.RetailSaleInvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/retail-sales")
public class RetailSaleController {

	private final RetailSaleService service;
	private final RetailSaleInvoiceRepository invoiceRepository;
	private final RetailSaleInvoiceMapper invoiceMapper;

	@Autowired
	public RetailSaleController(RetailSaleService service, RetailSaleInvoiceRepository invoiceRepository, RetailSaleInvoiceMapper invoiceMapper) {
		this.service = service;
		this.invoiceRepository = invoiceRepository;
		this.invoiceMapper = invoiceMapper;
	}

	@PostMapping
	public ResponseEntity<ApiResponse<RetailSaleDTO>> create(@Valid @RequestBody RetailSaleDTO dto) {
		RetailSaleDTO created = service.create(dto);
		ApiResponse<RetailSaleDTO> response = ApiResponse.<RetailSaleDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale created successfully")
			.responseData(created)
			.build();
		return ResponseEntity.ok(response);
	}

	@GetMapping("/{id}")
	public ResponseEntity<ApiResponse<RetailSaleDTO>> getById(@PathVariable Long id) {
		Optional<RetailSaleDTO> dto = service.getById(id);
		return dto
			.map(value -> ResponseEntity.ok(ApiResponse.<RetailSaleDTO>builder()
				.responseCode(HttpStatus.OK.value())
				.responseMessage("Success")
				.responseData(value)
				.build()))
			.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(ApiResponse.<RetailSaleDTO>builder()
					.responseCode(HttpStatus.NOT_FOUND.value())
					.responseMessage("Retail sale not found")
					.build()));
	}

	@GetMapping
	public ResponseEntity<ApiResponse<List<RetailSaleDTO>>> getAll(
			@RequestParam(required = false) String saleDate,
			@RequestParam(required = false) Long customerId) {
		List<RetailSaleDTO> list;
		
		if (saleDate != null) {
			// Filter by sale date
			list = service.getBySaleDate(saleDate);
		} else if (customerId != null) {
			// Filter by customer ID
			list = service.getByCustomerId(customerId);
		} else {
			// Get all
			list = service.getAll();
		}
		
		return ResponseEntity.ok(ApiResponse.<List<RetailSaleDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	// Retail sales summary for date range
	@GetMapping("/summary")
	public ResponseEntity<ApiResponse<Map<String, Object>>> getSummary(
			@RequestParam(required = false) LocalDateTime startDate,
			@RequestParam(required = false) LocalDateTime endDate) {
		Map<String, Object> summary = service.getSummary(startDate, endDate);
		return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sales summary retrieved successfully")
			.responseData(summary)
			.build());
	}

	@PutMapping("/{id}")
	public ResponseEntity<ApiResponse<RetailSaleDTO>> update(@PathVariable Long id, @Valid @RequestBody RetailSaleDTO dto) {
		RetailSaleDTO updated = service.update(id, dto);
		if (updated == null) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(ApiResponse.<RetailSaleDTO>builder()
					.responseCode(HttpStatus.NOT_FOUND.value())
					.responseMessage("Retail sale not found")
					.build());
		}
		return ResponseEntity.ok(ApiResponse.<RetailSaleDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale updated successfully")
			.responseData(updated)
			.build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
		boolean deleted = service.delete(id);
		if (!deleted) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(ApiResponse.<Void>builder()
					.responseCode(HttpStatus.NOT_FOUND.value())
					.responseMessage("Retail sale not found")
					.build());
		}
		return ResponseEntity.ok(ApiResponse.<Void>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale deleted successfully")
			.build());
	}

	@PostMapping("/invoices")
	public ResponseEntity<ApiResponse<RetailSaleInvoiceDTO>> createInvoice(@Valid @RequestBody RetailSaleInvoiceDTO dto) {
		RetailSaleInvoice saved = invoiceRepository.save(invoiceMapper.toEntity(dto));
		return ResponseEntity.ok(ApiResponse.<RetailSaleInvoiceDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale invoice created successfully")
			.responseData(invoiceMapper.toDto(saved))
			.build());
	}

	@GetMapping("/invoices/{id}")
	public ResponseEntity<ApiResponse<RetailSaleInvoiceDTO>> getInvoice(@PathVariable Long id) {
		Optional<RetailSaleInvoice> inv = invoiceRepository.findById(id);
		return inv.map(retailSaleInvoice -> ResponseEntity.ok(ApiResponse.<RetailSaleInvoiceDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(invoiceMapper.toDto(retailSaleInvoice))
			.build()))
			.orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(ApiResponse.<RetailSaleInvoiceDTO>builder()
					.responseCode(HttpStatus.NOT_FOUND.value())
					.responseMessage("Retail sale invoice not found")
					.build()));
	}
}


