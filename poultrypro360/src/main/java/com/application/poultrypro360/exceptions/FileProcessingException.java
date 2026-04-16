package com.application.poultrypro360.exceptions;

public class FileProcessingException extends RuntimeException {
    
    public FileProcessingException(String message) {
        super(message);
    }

    public FileProcessingException(String message, Throwable cause) {
        super(message, cause);
    }
}
