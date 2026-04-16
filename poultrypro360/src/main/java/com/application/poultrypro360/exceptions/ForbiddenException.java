package com.application.poultrypro360.exceptions;

public class ForbiddenException extends RuntimeException {
    
    public ForbiddenException(String message) {
        super(message);
    }

    public ForbiddenException() {
        super("Access denied. Insufficient permissions.");
    }
}
