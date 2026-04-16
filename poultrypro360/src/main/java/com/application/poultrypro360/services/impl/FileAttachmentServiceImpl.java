package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.FileAttachmentDTO;
import com.application.poultrypro360.entities.FileAttachment;
import com.application.poultrypro360.exceptions.FileProcessingException;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.FileAttachmentMapper;
import com.application.poultrypro360.repositories.FileAttachmentRepository;
import com.application.poultrypro360.services.FileAttachmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class FileAttachmentServiceImpl implements FileAttachmentService {

    private final FileAttachmentRepository fileAttachmentRepository;
    private final FileAttachmentMapper fileAttachmentMapper;

    @Value("${app.file.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.file.max-size:10485760}") // 10MB default
    private long maxFileSize;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) authentication.getPrincipal();
    }

    @Override
    public FileAttachmentDTO uploadFile(MultipartFile file, String entityType, Long entityId, String description) {
        validateFile(file);
        
        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            
            // Generate unique filename
            String originalFileName = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFileName);
            String uniqueFileName = UUID.randomUUID().toString() + fileExtension;
            
            // Create entity-specific subdirectory
            Path entityDir = uploadPath.resolve(entityType.toLowerCase()).resolve(entityId.toString());
            if (!Files.exists(entityDir)) {
                Files.createDirectories(entityDir);
            }
            
            // Save file
            Path filePath = entityDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            
            // Create file attachment record
            com.application.poultrypro360.entities.User currentUser = getCurrentUser();
            FileAttachment fileAttachment = FileAttachment.builder()
                    .fileName(uniqueFileName)
                    .originalFileName(originalFileName)
                    .filePath(filePath.toString())
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .entityType(entityType.toUpperCase())
                    .entityId(entityId)
                    .description(description)
                    .uploadedBy(currentUser.getUsername())
                    .company(currentUser.getCompany())
                    .build();
            
            FileAttachment savedAttachment = fileAttachmentRepository.save(fileAttachment);
            log.info("File uploaded successfully: {} for {} ID: {}", originalFileName, entityType, entityId);
            
            return fileAttachmentMapper.toDTO(savedAttachment);
            
        } catch (IOException e) {
            log.error("Error uploading file: {}", e.getMessage(), e);
            throw new FileProcessingException("Failed to upload file: " + e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public FileAttachmentDTO getFileAttachmentById(Long id) {
        FileAttachment fileAttachment = fileAttachmentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("FileAttachment", "id", id));
        return fileAttachmentMapper.toDTO(fileAttachment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileAttachmentDTO> getAttachmentsByEntity(String entityType, Long entityId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<FileAttachment> attachments = fileAttachmentRepository.findByEntityTypeAndEntityIdAndCompanyId(
                entityType.toUpperCase(), entityId, companyId);
        return attachments.stream()
                .map(fileAttachmentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] getFileContent(Long attachmentId) {
        FileAttachment fileAttachment = fileAttachmentRepository.findByIdAndCompanyId(attachmentId, getCurrentUser().getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("FileAttachment", "id", attachmentId));
        
        try {
            Path filePath = Paths.get(fileAttachment.getFilePath());
            if (!Files.exists(filePath)) {
                throw new FileProcessingException("File not found on disk: " + fileAttachment.getFilePath());
            }
            return Files.readAllBytes(filePath);
        } catch (IOException e) {
            log.error("Error reading file content: {}", e.getMessage(), e);
            throw new FileProcessingException("Failed to read file content: " + e.getMessage());
        }
    }

    @Override
    public void deleteFileAttachment(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        FileAttachment fileAttachment = fileAttachmentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("FileAttachment", "id", id));
        
        try {
            // Delete physical file
            Path filePath = Paths.get(fileAttachment.getFilePath());
            if (Files.exists(filePath)) {
                Files.delete(filePath);
            }
            
            // Delete database record
            fileAttachmentRepository.deleteById(id);
            log.info("File attachment deleted successfully: {}", fileAttachment.getOriginalFileName());
            
        } catch (IOException e) {
            log.error("Error deleting file: {}", e.getMessage(), e);
            // Still delete the database record even if file deletion fails
            fileAttachmentRepository.deleteById(id);
            throw new FileProcessingException("Failed to delete physical file, but database record removed: " + e.getMessage());
        }
    }

    @Override
    public FileAttachmentDTO updateFileAttachment(Long id, FileAttachmentDTO fileAttachmentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        FileAttachment existingAttachment = fileAttachmentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("FileAttachment", "id", id));
        
        // Update only metadata (not the actual file)
        existingAttachment.setDescription(fileAttachmentDTO.getDescription());
        
        FileAttachment updatedAttachment = fileAttachmentRepository.save(existingAttachment);
        return fileAttachmentMapper.toDTO(updatedAttachment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileAttachmentDTO> getAllFileAttachments() {
        List<FileAttachment> attachments = fileAttachmentRepository.findByCompanyId(getCurrentUser().getCompany().getId());
        return attachments.stream()
                .map(fileAttachmentMapper::toDTO)
                .collect(Collectors.toList());
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new FileProcessingException("File is empty");
        }
        
        if (file.getSize() > maxFileSize) {
            throw new FileProcessingException("File size exceeds maximum allowed size of " + maxFileSize + " bytes");
        }
        
        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null || originalFileName.trim().isEmpty()) {
            throw new FileProcessingException("File name is required");
        }
        
        // Check for allowed file types (you can customize this)
        String fileExtension = getFileExtension(originalFileName).toLowerCase();
        List<String> allowedExtensions = List.of(".pdf", ".jpg", ".jpeg", ".png", ".gif", ".doc", ".docx", ".xls", ".xlsx");
        
        if (!allowedExtensions.contains(fileExtension)) {
            throw new FileProcessingException("File type not allowed. Allowed types: " + String.join(", ", allowedExtensions));
        }
    }

    private String getFileExtension(String fileName) {
        if (fileName == null || fileName.lastIndexOf('.') == -1) {
            return "";
        }
        return fileName.substring(fileName.lastIndexOf('.'));
    }
}
