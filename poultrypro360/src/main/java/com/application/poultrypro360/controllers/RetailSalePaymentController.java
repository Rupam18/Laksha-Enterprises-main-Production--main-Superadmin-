package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.RetailSalePaymentDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.RetailSalePaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/retail-sale-payments")
public class RetailSalePaymentController {

	private final RetailSalePaymentService service;

	@Autowired
	public RetailSalePaymentController(RetailSalePaymentService service) {
		this.service = service;
	}

	@PostMapping
	public ResponseEntity<ApiResponse<RetailSalePaymentDTO>> create(@RequestBody RetailSalePaymentDTO dto) {
		RetailSalePaymentDTO created = service.create(dto);
		return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.<RetailSalePaymentDTO>builder()
			.responseCode(HttpStatus.CREATED.value())
			.responseMessage("Retail sale payment created successfully")
			.responseData(created)
			.build());
	}

	@GetMapping("/{id}")
	public ResponseEntity<ApiResponse<RetailSalePaymentDTO>> getById(@PathVariable Long id) {
		Optional<RetailSalePaymentDTO> dto = service.getById(id);
		return dto.map(value -> ResponseEntity.ok(ApiResponse.<RetailSalePaymentDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(value)
			.build())).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.<RetailSalePaymentDTO>builder()
			.responseCode(HttpStatus.NOT_FOUND.value())
			.responseMessage("Retail sale payment not found")
			.build()));
	}

	@GetMapping
	public ResponseEntity<ApiResponse<List<RetailSalePaymentDTO>>> getAll() {
		List<RetailSalePaymentDTO> list = service.getAll();
		return ResponseEntity.ok(ApiResponse.<List<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	@GetMapping("/paginated")
	public ResponseEntity<ApiResponse<Page<RetailSalePaymentDTO>>> getPaginated(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
		Pageable pageable = PageRequest.of(page, size);
		Page<RetailSalePaymentDTO> list = service.getPaginated(pageable);
		return ResponseEntity.ok(ApiResponse.<Page<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	@GetMapping("/retail-sale/{retailSaleId}")
	public ResponseEntity<ApiResponse<List<RetailSalePaymentDTO>>> getByRetailSale(@PathVariable Long retailSaleId) {
		List<RetailSalePaymentDTO> list = service.getByRetailSaleId(retailSaleId);
		return ResponseEntity.ok(ApiResponse.<List<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	@GetMapping("/date-range")
	public ResponseEntity<ApiResponse<List<RetailSalePaymentDTO>>> getByDateRange(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
		List<RetailSalePaymentDTO> list = service.getByDateRange(start, end);
		return ResponseEntity.ok(ApiResponse.<List<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	@GetMapping("/payment-mode/{mode}")
	public ResponseEntity<ApiResponse<List<RetailSalePaymentDTO>>> getByMode(@PathVariable String mode) {
		List<RetailSalePaymentDTO> list = service.getByPaymentMode(mode);
		return ResponseEntity.ok(ApiResponse.<List<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}

	@PutMapping("/{id}")
	public ResponseEntity<ApiResponse<RetailSalePaymentDTO>> update(@PathVariable Long id, @RequestBody RetailSalePaymentDTO dto) {
		RetailSalePaymentDTO updated = service.update(id, dto);
		if (updated == null) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.<RetailSalePaymentDTO>builder()
				.responseCode(HttpStatus.NOT_FOUND.value())
				.responseMessage("Retail sale payment not found")
				.build());
		}
		return ResponseEntity.ok(ApiResponse.<RetailSalePaymentDTO>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale payment updated successfully")
			.responseData(updated)
			.build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.ok(ApiResponse.<Void>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Retail sale payment deleted successfully")
			.build());
	}

	@GetMapping("/total/retail-sale/{retailSaleId}")
	public ResponseEntity<ApiResponse<Double>> totalByRetailSale(@PathVariable Long retailSaleId) {
		Double total = service.getTotalByRetailSaleId(retailSaleId);
		return ResponseEntity.ok(ApiResponse.<Double>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(total)
			.build());
	}

	@GetMapping("/total/date-range")
	public ResponseEntity<ApiResponse<Double>> totalByDateRange(
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
			@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
		Double total = service.getTotalByDateRange(start, end);
		return ResponseEntity.ok(ApiResponse.<Double>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(total)
			.build());
	}

	@GetMapping("/total/payment-mode/{mode}")
	public ResponseEntity<ApiResponse<Double>> totalByMode(@PathVariable String mode) {
		Double total = service.getTotalByPaymentMode(mode);
		return ResponseEntity.ok(ApiResponse.<Double>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(total)
			.build());
	}

	@GetMapping("/recent")
	public ResponseEntity<ApiResponse<List<RetailSalePaymentDTO>>> recent(@RequestParam(defaultValue = "10") int limit) {
		List<RetailSalePaymentDTO> list = service.getRecent(limit);
		return ResponseEntity.ok(ApiResponse.<List<RetailSalePaymentDTO>>builder()
			.responseCode(HttpStatus.OK.value())
			.responseMessage("Success")
			.responseData(list)
			.build());
	}
}






























































