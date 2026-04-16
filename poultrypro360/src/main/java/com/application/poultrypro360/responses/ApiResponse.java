package com.application.poultrypro360.responses;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApiResponse<T> {
    private int responseCode;
    private String errorCode;
    private String responseMessage;
    private T responseData;
    private LocalDateTime timestamp;
    
    @Builder.Default
    private LocalDateTime defaultTimestamp = LocalDateTime.now();
    
    public LocalDateTime getTimestamp() {
        return timestamp != null ? timestamp : defaultTimestamp;
    }
}
