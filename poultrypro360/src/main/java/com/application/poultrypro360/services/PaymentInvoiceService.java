package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.SalePaymentDTO;

public interface PaymentInvoiceService {
    String generatePaymentInvoice(SalePaymentDTO payment);
    byte[] generatePaymentInvoicePDF(SalePaymentDTO payment);
}
