package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.IncomeDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.IncomeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;
import java.io.File;
import java.io.IOException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/income")
@CrossOrigin(origins = "*")
public class IncomeController {

    private final IncomeService service;

    @Autowired
    public IncomeController(IncomeService service) {
        this.service = service;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<IncomeDTO>> create(@RequestBody IncomeDTO dto) {
        IncomeDTO created = service.create(dto);
        ApiResponse<IncomeDTO> resp = ApiResponse.<IncomeDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Income created successfully")
                .responseData(created)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @PostMapping(path = "/upload", consumes = { "multipart/form-data" })
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<IncomeDTO>> createWithUpload(
            @RequestPart("payload") IncomeDTO dto,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        if (file != null && !file.isEmpty()) {
            String original = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "attachment");
            String uploadsDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "income";
            File dir = new File(uploadsDir);
            if (!dir.exists()) dir.mkdirs();
            String stored = System.currentTimeMillis() + "_" + original;
            File dest = new File(dir, stored);
            try {
                file.transferTo(dest);
                dto.setAttachmentPath("uploads/income/" + stored);
            } catch (IOException ignored) {}
        }
        IncomeDTO created = service.create(dto);
        ApiResponse<IncomeDTO> resp = ApiResponse.<IncomeDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("Income created successfully")
                .responseData(created)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT') or hasRole('STAFF')")
    public ResponseEntity<ApiResponse<List<IncomeDTO>>> list() {
        List<IncomeDTO> all = service.getAll();
        ApiResponse<List<IncomeDTO>> resp = ApiResponse.<List<IncomeDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income list")
                .responseData(all)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/sum")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ACCOUNTANT')")
    public ResponseEntity<ApiResponse<Double>> sum(@RequestParam LocalDateTime start, @RequestParam LocalDateTime end) {
        Double total = service.sumByDateRange(start, end);
        ApiResponse<Double> resp = ApiResponse.<Double>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Income sum")
                .responseData(total)
                .build();
        return ResponseEntity.ok(resp);
    }
}



