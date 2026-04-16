package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.FileAttachmentDTO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FileAttachmentService {

    // Upload file and create attachment record
    FileAttachmentDTO uploadFile(MultipartFile file, String entityType, Long entityId, String description);
    
    // Get file attachment by ID
    FileAttachmentDTO getFileAttachmentById(Long id);
    
    // Get all attachments for an entity
    List<FileAttachmentDTO> getAttachmentsByEntity(String entityType, Long entityId);
    
    // Get file content as byte array
    byte[] getFileContent(Long attachmentId);
    
    // Delete file attachment
    void deleteFileAttachment(Long id);
    
    // Update file attachment metadata
    FileAttachmentDTO updateFileAttachment(Long id, FileAttachmentDTO fileAttachmentDTO);
    
    // Get all file attachments with pagination
    List<FileAttachmentDTO> getAllFileAttachments();
}
