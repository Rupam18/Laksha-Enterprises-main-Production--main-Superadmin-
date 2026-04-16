package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.FileAttachmentDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.FileAttachmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/file-attachments")
@RequiredArgsConstructor
public class FileAttachmentController {

    private final FileAttachmentService fileAttachmentService;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<FileAttachmentDTO>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("entityType") String entityType,
            @RequestParam("entityId") Long entityId,
            @RequestParam(value = "description", required = false) String description) {
        
        FileAttachmentDTO uploadedFile = fileAttachmentService.uploadFile(file, entityType, entityId, description);
        ApiResponse<FileAttachmentDTO> resp = ApiResponse.<FileAttachmentDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("File uploaded successfully")
                .responseData(uploadedFile)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FileAttachmentDTO>> getFileAttachmentById(@PathVariable Long id) {
        FileAttachmentDTO fileAttachment = fileAttachmentService.getFileAttachmentById(id);
        ApiResponse<FileAttachmentDTO> resp = ApiResponse.<FileAttachmentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("File attachment retrieved successfully")
                .responseData(fileAttachment)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<ApiResponse<List<FileAttachmentDTO>>> getAttachmentsByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId) {
        
        List<FileAttachmentDTO> attachments = fileAttachmentService.getAttachmentsByEntity(entityType, entityId);
        ApiResponse<List<FileAttachmentDTO>> resp = ApiResponse.<List<FileAttachmentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Entity attachments retrieved successfully")
                .responseData(attachments)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        FileAttachmentDTO fileAttachment = fileAttachmentService.getFileAttachmentById(id);
        byte[] fileContent = fileAttachmentService.getFileContent(id);
        
        ByteArrayResource resource = new ByteArrayResource(fileContent);
        
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileAttachment.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                        "attachment; filename=\"" + fileAttachment.getOriginalFileName() + "\"")
                .body(resource);
    }

    @GetMapping("/{id}/view")
    public ResponseEntity<Resource> viewFile(@PathVariable Long id) {
        FileAttachmentDTO fileAttachment = fileAttachmentService.getFileAttachmentById(id);
        byte[] fileContent = fileAttachmentService.getFileContent(id);
        
        ByteArrayResource resource = new ByteArrayResource(fileContent);
        
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileAttachment.getFileType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                        "inline; filename=\"" + fileAttachment.getOriginalFileName() + "\"")
                .body(resource);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FileAttachmentDTO>> updateFileAttachment(
            @PathVariable Long id,
            @RequestBody FileAttachmentDTO fileAttachmentDTO) {
        
        FileAttachmentDTO updatedAttachment = fileAttachmentService.updateFileAttachment(id, fileAttachmentDTO);
        ApiResponse<FileAttachmentDTO> resp = ApiResponse.<FileAttachmentDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("File attachment updated successfully")
                .responseData(updatedAttachment)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFileAttachment(@PathVariable Long id) {
        fileAttachmentService.deleteFileAttachment(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("File attachment deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FileAttachmentDTO>>> getAllFileAttachments() {
        List<FileAttachmentDTO> attachments = fileAttachmentService.getAllFileAttachments();
        ApiResponse<List<FileAttachmentDTO>> resp = ApiResponse.<List<FileAttachmentDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("All file attachments retrieved successfully")
                .responseData(attachments)
                .build();
        return ResponseEntity.ok(resp);
    }
}
