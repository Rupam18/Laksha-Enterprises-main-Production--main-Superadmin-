package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.SaleDTO;
import com.application.poultrypro360.dto.SaleInvoiceDTO;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.entities.Sale;
import com.application.poultrypro360.entities.SaleInvoice;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.mappers.SaleMapper;
import com.application.poultrypro360.mappers.SaleInvoiceMapper;
import com.application.poultrypro360.repositories.SaleRepository;
import com.application.poultrypro360.repositories.SaleInvoiceRepository;
import com.application.poultrypro360.services.SaleService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.HashMap;
import java.util.Map;

@Service
public class SaleServiceImpl implements SaleService {

    private final SaleRepository saleRepository;
    private final SaleInvoiceRepository saleInvoiceRepository;
    private final SaleMapper saleMapper;
    private final SaleInvoiceMapper saleInvoiceMapper;

    @Autowired
    public SaleServiceImpl(SaleRepository saleRepository,
                           SaleInvoiceRepository saleInvoiceRepository,
                           SaleMapper saleMapper,
                           SaleInvoiceMapper saleInvoiceMapper) {
        this.saleRepository = saleRepository;
        this.saleInvoiceRepository = saleInvoiceRepository;
        this.saleMapper = saleMapper;
        this.saleInvoiceMapper = saleInvoiceMapper;
    }
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public SaleDTO createSale(SaleDTO saleDTO) {
        Sale sale = saleMapper.toEntity(saleDTO);
        
        // Ensure relations are null if IDs are null to avoid TransientObjectException
        if (saleDTO.getCustomerId() == null) sale.setCustomer(null);
        if (saleDTO.getVehicleId() == null) sale.setVehicle(null);
        
        sale.setCreatedBy(getCurrentUser());
        sale.setCompany(getCurrentUser().getCompany());
        // Default timestamps
        sale.setSaleDate(saleDTO.getSaleDate() != null ? saleDTO.getSaleDate() : LocalDateTime.now());
        sale.setCreatedAt(LocalDateTime.now()); // Set created at timestamp
        sale.setUpdatedAt(LocalDateTime.now()); // Set updated at timestamp
        // Compute derived fields safely
        Double totalWeight = sale.getTotalWeight() != null ? sale.getTotalWeight() : 0.0;
        Double ratePerUnit = sale.getRatePerUnit() != null ? sale.getRatePerUnit() : 0.0;
        if (sale.getAvgWeightPerItem() == null && sale.getQuantity() != null && sale.getQuantity() > 0 && totalWeight > 0) {
            sale.setAvgWeightPerItem(totalWeight / sale.getQuantity());
        }
        if (sale.getSaleAmount() == null) {
            sale.setSaleAmount(totalWeight * ratePerUnit);
        }
        
        // Calculate profit if actualRate is provided
        if (sale.getActualRate() != null && totalWeight > 0) {
            Double actualAmount = totalWeight * sale.getActualRate();
            Double saleAmount = sale.getSaleAmount() != null ? sale.getSaleAmount() : (totalWeight * ratePerUnit);
            sale.setProfit(saleAmount - actualAmount);
        }
        if (sale.getPaidAmount() == null) {
            sale.setPaidAmount(0.0);
        }
        if (sale.getBalanceAmount() == null) {
            sale.setBalanceAmount(Math.max((sale.getSaleAmount() != null ? sale.getSaleAmount() : 0.0) - (sale.getPaidAmount() != null ? sale.getPaidAmount() : 0.0), 0.0));
        }
        if (sale.getPaymentStatus() == null) {
            if (sale.getSaleAmount() != null && sale.getPaidAmount() != null) {
                if (sale.getPaidAmount() >= sale.getSaleAmount()) {
                    sale.setPaymentStatus(PaymentStatus.PAID);
                } else if (sale.getPaidAmount() > 0) {
                    sale.setPaymentStatus(PaymentStatus.PARTIAL);
                } else {
                    sale.setPaymentStatus(PaymentStatus.PENDING);
                }
            }
        }

        // Save the sale entity
        Sale savedSale = saleRepository.save(sale);

        // Return the saved Sale as DTO
        return saleMapper.toDto(savedSale);
    }

    @Override
    public Optional<SaleDTO> getSaleById(Long id) {
        return saleRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(saleMapper::toDto);
    }

    @Override
    public Page<SaleDTO> getAllSales(Pageable pageable) {
        Page<Sale> sales = saleRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable);
        return sales.map(saleMapper::toDto);
    }

    @Override
    public SaleDTO updateSale(Long id, SaleDTO saleDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        Sale existingSale = saleRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Sale not found with id: " + id));

        if (!existingSale.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to access this sale");
        }

        Sale sale = saleMapper.toEntity(saleDTO);
        sale.setId(id);
        sale.setCompany(getCurrentUser().getCompany()); // Ensure company isn't overwritten
        sale.setUpdatedAt(LocalDateTime.now());
        
        // Recalculate profit if actualRate is provided
        Double totalWeight = sale.getTotalWeight() != null ? sale.getTotalWeight() : 0.0;
        if (sale.getActualRate() != null && totalWeight > 0) {
            Double ratePerUnit = sale.getRatePerUnit() != null ? sale.getRatePerUnit() : 0.0;
            Double actualAmount = totalWeight * sale.getActualRate();
            Double saleAmount = sale.getSaleAmount() != null ? sale.getSaleAmount() : (totalWeight * ratePerUnit);
            sale.setProfit(saleAmount - actualAmount);
        }
        
        Sale updatedSale = saleRepository.save(sale);
        return saleMapper.toDto(updatedSale);
    }

    @Override
    public boolean deleteSale(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        Sale sale = saleRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Sale not found with id: " + id));

        if (!sale.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to delete this sale");
        }

        saleRepository.deleteById(id);
        return true;
    }

    @Override
    public SaleInvoiceDTO createSaleInvoice(SaleInvoiceDTO saleInvoiceDTO) {
        SaleInvoice saleInvoice = saleInvoiceMapper.toEntity(saleInvoiceDTO);
        saleInvoice.setCompany(getCurrentUser().getCompany());
        SaleInvoice savedSaleInvoice = saleInvoiceRepository.save(saleInvoice);
        return saleInvoiceMapper.toDto(savedSaleInvoice);
    }

    @Override
    public Optional<SaleInvoiceDTO> getSaleInvoiceById(Long id) {
        return saleInvoiceRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(saleInvoiceMapper::toDto);
    }

    @Override
    public String generateSaleInvoice(Long saleId) {
        Optional<Sale> saleOptional = saleRepository.findByIdAndCompanyId(saleId, getCurrentUser().getCompany().getId());
        if (saleOptional.isEmpty()) {
            throw new RuntimeException("Sale not found with id: " + saleId);
        }
        
        Sale sale = saleOptional.get();
        StringBuilder invoice = new StringBuilder();
        
        invoice.append("SALE INVOICE\n");
        invoice.append("================\n\n");
        invoice.append("Invoice No: INV-").append(saleId).append("\n");
        invoice.append("Date: ").append(sale.getSaleDate().toLocalDate()).append("\n");
        invoice.append("Customer: ").append(sale.getCustomer().getName()).append("\n\n");
        
        invoice.append("Sale Details:\n");
        invoice.append("Quantity: ").append(sale.getQuantity()).append(" units\n");
        invoice.append("Rate per Unit: ₹").append(String.format("%.2f", sale.getRatePerUnit())).append("\n");
        invoice.append("Total Weight: ").append(sale.getTotalWeight() != null ? sale.getTotalWeight() : "N/A").append(" kg\n");
        invoice.append("Sale Amount: ₹").append(String.format("%.2f", sale.getSaleAmount())).append("\n\n");
        
        invoice.append("Payment Information:\n");
        invoice.append("Paid Amount: ₹").append(String.format("%.2f", sale.getPaidAmount() != null ? sale.getPaidAmount() : 0.0)).append("\n");
        invoice.append("Balance Amount: ₹").append(String.format("%.2f", sale.getBalanceAmount() != null ? sale.getBalanceAmount() : sale.getSaleAmount())).append("\n");
        invoice.append("Payment Status: ").append(sale.getPaymentStatus() != null ? sale.getPaymentStatus() : "PENDING").append("\n\n");
        
        invoice.append("Generated on: ").append(java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("\n");
        
        return invoice.toString();
    }

    @Override
    public Page<SaleDTO> getSalesByCustomerId(Long customerId, Pageable pageable) {
        Long companyId = getCurrentUser().getCompany().getId();
        Page<Sale> sales = saleRepository.findByCustomerIdAndCompanyId(customerId, companyId, pageable);
        return sales.map(saleMapper::toDto);
    }

    @Override
    public Map<String, Object> getSalesSummary(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Sale> list = saleRepository.findBySaleDateBetweenAndCompanyId(
                startDate != null ? startDate : LocalDateTime.now().minusYears(10), 
                endDate != null ? endDate : LocalDateTime.now().plusYears(10), 
                companyId);
        
        double total = 0.0; int count = 0;
        for (Sale s : list) {
            total += (s.getSaleAmount() != null ? s.getSaleAmount() : 0.0);
            count += 1;
        }
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalAmount", total);
        summary.put("orderCount", count);
        summary.put("averageOrderValue", count > 0 ? (total / count) : 0.0);
        return summary;
    }
}
