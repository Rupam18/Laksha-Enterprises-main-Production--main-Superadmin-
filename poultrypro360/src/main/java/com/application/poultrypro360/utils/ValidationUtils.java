package com.application.poultrypro360.utils;

import com.application.poultrypro360.exceptions.BusinessException;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

public class ValidationUtils {

    public static void validateNotNull(Object value, String fieldName) {
        if (value == null) {
            throw new BusinessException("Field '" + fieldName + "' cannot be null", "FIELD_NULL");
        }
    }

    public static void validateNotEmpty(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new BusinessException("Field '" + fieldName + "' cannot be empty", "FIELD_EMPTY");
        }
    }

    public static void validatePositiveAmount(Double amount, String fieldName) {
        if (amount == null || amount <= 0) {
            throw new BusinessException("Field '" + fieldName + "' must be a positive amount", "INVALID_AMOUNT");
        }
    }

    public static void validatePositiveAmount(BigDecimal amount, String fieldName) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Field '" + fieldName + "' must be a positive amount", "INVALID_AMOUNT");
        }
    }

    public static void validateNonNegativeAmount(Double amount, String fieldName) {
        if (amount == null || amount < 0) {
            throw new BusinessException("Field '" + fieldName + "' cannot be negative", "NEGATIVE_AMOUNT");
        }
    }

    public static void validateDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BusinessException("Start date cannot be after end date", "INVALID_DATE_RANGE");
        }
    }

    public static void validateFutureDate(LocalDateTime date, String fieldName) {
        if (date != null && date.isBefore(LocalDateTime.now())) {
            throw new BusinessException("Field '" + fieldName + "' cannot be in the past", "PAST_DATE");
        }
    }

    public static void validateEmail(String email) {
        if (email != null && !email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new BusinessException("Invalid email format", "INVALID_EMAIL");
        }
    }

    public static void validatePhoneNumber(String phoneNumber) {
        if (phoneNumber != null && !phoneNumber.matches("^[+]?[0-9]{10,15}$")) {
            throw new BusinessException("Invalid phone number format", "INVALID_PHONE");
        }
    }

    public static void validateStringLength(String value, int maxLength, String fieldName) {
        if (value != null && value.length() > maxLength) {
            throw new BusinessException("Field '" + fieldName + "' exceeds maximum length of " + maxLength, "FIELD_TOO_LONG");
        }
    }

    public static void validateRange(Integer value, int min, int max, String fieldName) {
        if (value != null && (value < min || value > max)) {
            throw new BusinessException("Field '" + fieldName + "' must be between " + min + " and " + max, "VALUE_OUT_OF_RANGE");
        }
    }

    public static <T> T validateAndGetResource(Optional<T> resource, String resourceName, Long id) {
        return resource.orElseThrow(() -> new ResourceNotFoundException(resourceName, id));
    }

    public static <T> T validateAndGetResource(Optional<T> resource, String resourceName, String fieldName, Object fieldValue) {
        return resource.orElseThrow(() -> new ResourceNotFoundException(resourceName, fieldName, fieldValue));
    }

    public static void validateBusinessRule(boolean condition, String message) {
        if (!condition) {
            throw new BusinessException(message, HttpStatus.UNPROCESSABLE_ENTITY, "BUSINESS_RULE_VIOLATION");
        }
    }

    public static void validateBusinessRule(boolean condition, String message, String errorCode) {
        if (!condition) {
            throw new BusinessException(message, HttpStatus.UNPROCESSABLE_ENTITY, errorCode);
        }
    }

    public static void validatePaymentAmount(Double paymentAmount, Double totalAmount, Double paidAmount) {
        validatePositiveAmount(paymentAmount, "paymentAmount");
        
        Double remainingAmount = totalAmount - paidAmount;
        if (paymentAmount > remainingAmount) {
            throw new BusinessException(
                "Payment amount (" + paymentAmount + ") cannot exceed remaining balance (" + remainingAmount + ")",
                "PAYMENT_EXCEEDS_BALANCE"
            );
        }
    }

    public static void validatePurchaseData(Double quantity, Double weight, Double rate, Double totalAmount) {
        validatePositiveAmount(quantity, "quantity");
        validatePositiveAmount(weight, "weight");
        validatePositiveAmount(rate, "rate");
        validatePositiveAmount(totalAmount, "totalAmount");
        
        // Business rule: calculated amount should match total amount (with small tolerance for rounding)
        Double calculatedAmount = weight * rate;
        Double tolerance = 0.01; // 1 cent tolerance
        if (Math.abs(calculatedAmount - totalAmount) > tolerance) {
            throw new BusinessException(
                "Total amount (" + totalAmount + ") does not match calculated amount (" + calculatedAmount + ")",
                "AMOUNT_MISMATCH"
            );
        }
    }
}
