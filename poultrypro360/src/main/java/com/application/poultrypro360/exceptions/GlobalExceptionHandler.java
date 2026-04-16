package com.application.poultrypro360.exceptions;

import com.application.poultrypro360.responses.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.HashMap;
import java.util.Map;

@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // Handle Unauthorized Exception (Custom)
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiResponse<String>> handleUnauthorizedException(UnauthorizedException ex) {
        log.warn("Unauthorized Exception: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.UNAUTHORIZED.value())
                .errorCode("UNAUTHORIZED")
                .responseMessage(ex.getMessage())
                .responseData(null)
                .build();

        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    // Handle Forbidden Exception (Custom)
    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ApiResponse<String>> handleForbiddenException(ForbiddenException ex) {
        log.warn("Forbidden Exception: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.FORBIDDEN.value())
                .errorCode("FORBIDDEN")
                .responseMessage(ex.getMessage())
                .responseData(null)
                .build();

        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }

    // Handle Business Exception
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<String>> handleBusinessException(BusinessException ex) {
        log.warn("Business rule violation: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(ex.getHttpStatus().value())
                .errorCode(ex.getErrorCode() != null ? ex.getErrorCode() : "BUSINESS_ERROR")
                .responseMessage(ex.getMessage())
                .responseData(null)
                .build();

        return new ResponseEntity<>(response, ex.getHttpStatus());
    }

    // Handle Resource Not Found
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<String>> handleResourceNotFoundException(ResourceNotFoundException ex) {
        log.warn("Resource not found: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.NOT_FOUND.value())
                .errorCode("RESOURCE_NOT_FOUND")
                .responseMessage(ex.getMessage())
                .responseData(null)
                .build();

        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }

    // Handle 400 Bad Request (Validation Errors)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        log.warn("Validation failed: {}", errors);

        ApiResponse<Map<String, String>> response = ApiResponse.<Map<String, String>>builder()
                .responseCode(HttpStatus.BAD_REQUEST.value())
                .errorCode("VALIDATION_FAILED")
                .responseMessage("Validation failed for one or more fields")
                .responseData(errors)
                .build();

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // Handle 401 Unauthorized
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<String>> handleAuthenticationException(AuthenticationException ex) {
        log.warn("Unauthorized access attempt: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.UNAUTHORIZED.value())
                .errorCode("UNAUTHORIZED")
                .responseMessage("Authentication is required or has failed")
                .responseData(ex.getMessage())
                .build();

        return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
    }

    // Handle 403 Forbidden
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<String>> handleAccessDeniedException(AccessDeniedException ex) {
        log.warn("Access denied: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.FORBIDDEN.value())
                .errorCode("ACCESS_DENIED")
                .responseMessage("You do not have permission to perform this action")
                .responseData(ex.getMessage())
                .build();

        return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
    }
    
    // Handle IllegalArgumentException as Bad Request
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<String>> handleIllegalArgumentException(IllegalArgumentException ex) {
        log.warn("Illegal argument: {}", ex.getMessage());

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.BAD_REQUEST.value())
                .errorCode("BAD_REQUEST")
                .responseMessage(ex.getMessage())
                .responseData(null)
                .build();

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // Handle 500 Internal Server Error
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<String>> handleGlobalException(Exception ex) {
        log.error("Internal server error occurred: ", ex);

        ApiResponse<String> response = ApiResponse.<String>builder()
                .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .errorCode("INTERNAL_SERVER_ERROR")
                .responseMessage("An unexpected error occurred. Please try again later.")
                .responseData(ex.getMessage()) // Can omit message in prod to avoid leaking internals
                .build();

        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
