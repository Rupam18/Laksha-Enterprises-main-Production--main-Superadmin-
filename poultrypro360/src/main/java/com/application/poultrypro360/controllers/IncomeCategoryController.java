package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.IncomeCategoryDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.IncomeCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/income-categories")
@CrossOrigin(origins = "*")
public class IncomeCategoryController {

    @Autowired
    private IncomeCategoryService service;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<IncomeCategoryDTO>> create(@RequestBody IncomeCategoryDTO dto) {
        IncomeCategoryDTO created = service.create(dto);
        ApiResponse<IncomeCategoryDTO> resp = ApiResponse.<IncomeCategoryDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Income category created successfully")
                .responseData(created)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<List<IncomeCategoryDTO>>> getAll() {
        List<IncomeCategoryDTO> list = service.getAll();
        ApiResponse<List<IncomeCategoryDTO>> resp = ApiResponse.<List<IncomeCategoryDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income categories retrieved successfully")
                .responseData(list)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<List<IncomeCategoryDTO>>> getActive() {
        List<IncomeCategoryDTO> list = service.getActive();
        ApiResponse<List<IncomeCategoryDTO>> resp = ApiResponse.<List<IncomeCategoryDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Active income categories retrieved successfully")
                .responseData(list)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<IncomeCategoryDTO>> update(@PathVariable Long id, @RequestBody IncomeCategoryDTO dto) {
        IncomeCategoryDTO updated = service.update(id, dto);
        ApiResponse<IncomeCategoryDTO> resp = ApiResponse.<IncomeCategoryDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income category updated successfully")
                .responseData(updated)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        service.delete(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.NO_CONTENT.value())
                .responseMessage("Income category deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(resp);
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Void>> activate(@PathVariable Long id) {
        service.activate(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income category activated")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income category deactivated")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }
}


