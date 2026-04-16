package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.SalePaymentDTO;
import com.application.poultrypro360.services.PaymentInvoiceService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class PaymentInvoiceServiceImpl implements PaymentInvoiceService {

    @Override
    public String generatePaymentInvoice(SalePaymentDTO payment) {
        StringBuilder invoice = new StringBuilder();
        
        invoice.append("PAYMENT RECEIPT\n");
        invoice.append("================\n\n");
        invoice.append("Receipt No: PAY-").append(payment.getId()).append("\n");
        invoice.append("Date: ").append(payment.getPaymentDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("\n");
        invoice.append("Sale ID: ").append(payment.getSaleId()).append("\n\n");
        
        invoice.append("Payment Details:\n");
        invoice.append("Amount: ₹").append(String.format("%.2f", payment.getPaymentAmount())).append("\n");
        invoice.append("Mode: ").append(payment.getPaymentMode()).append("\n");
        
        if (payment.getReferenceNumber() != null && !payment.getReferenceNumber().isEmpty()) {
            invoice.append("Reference: ").append(payment.getReferenceNumber()).append("\n");
        }
        
        if (payment.getRemarks() != null && !payment.getRemarks().isEmpty()) {
            invoice.append("Remarks: ").append(payment.getRemarks()).append("\n");
        }
        
        invoice.append("\nGenerated on: ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("\n");
        
        return invoice.toString();
    }

    @Override
    public byte[] generatePaymentInvoicePDF(SalePaymentDTO payment) {
        // For now, return the text invoice as bytes
        // In a real implementation, you would use a PDF library like iText or Apache PDFBox
        return generatePaymentInvoice(payment).getBytes();
    }
}
