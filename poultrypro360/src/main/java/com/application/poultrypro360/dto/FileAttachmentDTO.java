package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileAttachmentDTO {

    private Long id;
    private String fileName;
    private String originalFileName;
    private String filePath;
    private String fileType;
    private Long fileSize;
    private String entityType; // PURCHASE, SALE, EXPENSE, etc.
    private Long entityId;
    private String description;
    private LocalDateTime uploadedAt;
    private String uploadedBy;
}
