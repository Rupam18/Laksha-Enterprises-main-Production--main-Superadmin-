package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.FileAttachmentDTO;
import com.application.poultrypro360.entities.FileAttachment;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface FileAttachmentMapper {

    FileAttachmentDTO toDTO(FileAttachment fileAttachment);

    FileAttachment toEntity(FileAttachmentDTO fileAttachmentDTO);
}
