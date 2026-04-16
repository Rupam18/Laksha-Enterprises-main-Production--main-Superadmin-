package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.FileAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FileAttachmentRepository extends JpaRepository<FileAttachment, Long> {
    java.util.List<FileAttachment> findByCompanyId(Long companyId);
    java.util.Optional<FileAttachment> findByIdAndCompanyId(Long id, Long companyId);

    List<FileAttachment> findByEntityTypeAndEntityIdAndCompanyId(String entityType, Long entityId, Long companyId);
    
    List<FileAttachment> findByEntityTypeAndCompanyId(String entityType, Long companyId);
    
    List<FileAttachment> findByFileTypeAndCompanyId(String fileType, Long companyId);
    
    List<FileAttachment> findByUploadedByAndCompanyId(String uploadedBy, Long companyId);
}
