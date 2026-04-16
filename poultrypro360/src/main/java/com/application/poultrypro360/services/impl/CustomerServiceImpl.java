package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.CustomerDTO;
import com.application.poultrypro360.dto.CustomerPaymentDTO;
import com.application.poultrypro360.entities.Customer;
import com.application.poultrypro360.entities.CustomerPayment;
import com.application.poultrypro360.entities.Sale;
import com.application.poultrypro360.entities.RetailSale;
import com.application.poultrypro360.entities.SalePayment;
import com.application.poultrypro360.entities.RetailSalePayment;
import com.application.poultrypro360.mappers.CustomerMapper;
import com.application.poultrypro360.mappers.CustomerPaymentMapper;
import com.application.poultrypro360.repositories.CustomerRepository;
import com.application.poultrypro360.repositories.CustomerPaymentRepository;
import com.application.poultrypro360.repositories.SaleRepository;
import com.application.poultrypro360.repositories.RetailSaleRepository;
import com.application.poultrypro360.repositories.SalePaymentRepository;
import com.application.poultrypro360.repositories.RetailSalePaymentRepository;
import com.application.poultrypro360.repositories.BankAccountRepository;
import com.application.poultrypro360.services.CustomerService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import com.application.poultrypro360.entities.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerPaymentRepository customerPaymentRepository;
    private final SaleRepository saleRepository;
    private final RetailSaleRepository retailSaleRepository;
    private final SalePaymentRepository salePaymentRepository;
    private final RetailSalePaymentRepository retailSalePaymentRepository;
    private final BankAccountRepository bankAccountRepository;
    private final CustomerMapper customerMapper;
    private final CustomerPaymentMapper customerPaymentMapper;

    @Autowired
    public CustomerServiceImpl(CustomerRepository customerRepository,
                               CustomerPaymentRepository customerPaymentRepository,
                               SaleRepository saleRepository,
                               RetailSaleRepository retailSaleRepository,
                               SalePaymentRepository salePaymentRepository,
                               RetailSalePaymentRepository retailSalePaymentRepository,
                               BankAccountRepository bankAccountRepository,
                               CustomerMapper customerMapper,
                               CustomerPaymentMapper customerPaymentMapper) {
        this.customerRepository = customerRepository;
        this.customerPaymentRepository = customerPaymentRepository;
        this.saleRepository = saleRepository;
        this.retailSaleRepository = retailSaleRepository;
        this.salePaymentRepository = salePaymentRepository;
        this.retailSalePaymentRepository = retailSalePaymentRepository;
        this.bankAccountRepository = bankAccountRepository;
        this.customerMapper = customerMapper;
        this.customerPaymentMapper = customerPaymentMapper;
    }
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public CustomerDTO createCustomer(CustomerDTO customerDTO) {
        // Convert DTO to entity
        Customer customer = customerMapper.customerDTOToCustomer(customerDTO);
        customer.setCreatedBy(getCurrentUser());
        customer.setCompany(getCurrentUser().getCompany());
        if (customer.getOutstandingOpeningBalance() == null) {
            customer.setOutstandingOpeningBalance(0.0);
        }
        if (customer.getCreatedAt() == null) {
            customer.setCreatedAt(LocalDateTime.now());
        }
        customer.setUpdatedAt(LocalDateTime.now());
        Customer savedCustomer = customerRepository.save(customer);
        return customerMapper.customerToCustomerDTO(savedCustomer);
    }

    @Override
    public Optional<CustomerDTO> getCustomerById(Long id) {
        return customerRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(customerMapper::customerToCustomerDTO);
    }

    @Override
    public Page<CustomerDTO> getAllCustomers(Pageable pageable) {
        Page<Customer> customers = customerRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable);
        return customers.map(customerMapper::customerToCustomerDTO);
    }

    @Override
    public Page<CustomerDTO> getAllCustomers(String buyerType, Pageable pageable) {
        Page<Customer> customers;
        Long companyId = getCurrentUser().getCompany().getId();
        if (buyerType == null || buyerType.isBlank()) {
            customers = customerRepository.findByCompanyId(companyId, pageable);
        } else {
            try {
                com.application.poultrypro360.entities.BuyerType type = com.application.poultrypro360.entities.BuyerType.valueOf(buyerType.toUpperCase());
                // As Page API does not exist for BuyerType yet, we fall back to generic pageable or we need to add Pageable to findByBuyerTypeAndCompanyId.
                // Assuming we fallback. Wait, actually I should map the list to a PageImpl if needed, but since I am using repository...
                // Actually wait, let's just use the non-paginated and manually wrap, OR let's assume we update the specific method too.
                // I will just return the full list wrapped in a PageImpl.
                List<Customer> rawCustomers = customerRepository.findByBuyerTypeAndCompanyId(type, companyId);
                int start = (int)pageable.getOffset();
                int end = Math.min((start + pageable.getPageSize()), rawCustomers.size());
                List<Customer> subList = start > rawCustomers.size() ? new java.util.ArrayList<>() : rawCustomers.subList(start, end);
                customers = new org.springframework.data.domain.PageImpl<>(subList, pageable, rawCustomers.size());
            } catch (IllegalArgumentException ex) {
                customers = customerRepository.findByCompanyId(companyId, pageable);
            }
        }

        return customers.map(customerMapper::customerToCustomerDTO);
    }

    @Override
    public CustomerDTO updateCustomer(Long id, CustomerDTO customerDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        return customerRepository.findByIdAndCompanyId(id, companyId)
                .map(existing -> {
                    // Update existing entity instead of replacing, to avoid nulling fields
                    customerMapper.updateCustomerFromDTO(customerDTO, existing);
                    existing.setId(id);
                    existing.setCompany(getCurrentUser().getCompany());
                    if (customerDTO.getOutstandingOpeningBalance() == null && existing.getOutstandingOpeningBalance() == null) {
                        existing.setOutstandingOpeningBalance(0.0);
                    }
                    existing.setUpdatedAt(LocalDateTime.now());
                    Customer updatedCustomer = customerRepository.save(existing);
                    return customerMapper.customerToCustomerDTO(updatedCustomer);
                })
                .orElse(null);
    }

    @Override
    public boolean deleteCustomer(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (customerRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            customerRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public CustomerPaymentDTO createCustomerPayment(Long customerId, CustomerPaymentDTO customerPaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        Optional<Customer> customerOptional = customerRepository.findByIdAndCompanyId(customerId, companyId);
        if (customerOptional.isPresent()) {
            Customer customer = customerOptional.get();
            CustomerPayment customerPayment = customerPaymentMapper.toEntity(customerPaymentDTO);
            customerPayment.setCustomer(customer);
            customerPayment.setCompany(getCurrentUser().getCompany());
            
            // Use the payment date from DTO if provided, otherwise use current time
            if (customerPaymentDTO.getPaymentDate() != null) {
                customerPayment.setPaymentDate(customerPaymentDTO.getPaymentDate());
            } else {
                customerPayment.setPaymentDate(LocalDateTime.now());
            }
            
            // Set bank account if provided
            if (customerPaymentDTO.getBankAccountId() != null) {
                bankAccountRepository.findByIdAndCompanyId(customerPaymentDTO.getBankAccountId(), companyId)
                    .ifPresent(customerPayment::setBankAccount);
            }
            
            CustomerPayment savedPayment = customerPaymentRepository.save(customerPayment);
            return customerPaymentMapper.toDTO(savedPayment);
        }
        return null;
    }

    @Override
    public List<CustomerPaymentDTO> getCustomerPayments(Long customerId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<CustomerPayment> customerPayments = customerPaymentRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        return customerPayments.stream()
                .map(customerPaymentMapper::toDTO)
                .toList();
    }

    @Override
    public Object getCustomerLedger(Long customerId, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        // Get customer
        Customer customer = customerRepository.findByIdAndCompanyId(customerId, companyId)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));
        
        // Calculate opening balance as of the day before startDate
        Double openingBalance;
        if (startDate != null) {
            // Get all transactions before the start date
            
            // Get wholesale sales before start date
            List<Sale> wholesaleSalesBefore = saleRepository.findByCustomerIdAndSaleDateBeforeAndCompanyId(customerId, startDate, companyId);
            
            // Get retail sales before start date
            List<RetailSale> retailSalesBefore = retailSaleRepository.findByCustomerIdAndSaleDateBeforeAndCompanyId(customerId, startDate, companyId);
            
            // Get customer payments before start date
            List<CustomerPayment> customerPaymentsBefore = customerPaymentRepository.findByCustomerIdAndPaymentDateBeforeAndCompanyId(customerId, startDate, companyId);
            
            // Get sale payments for wholesale sales before start date
            List<SalePayment> salePaymentsBefore = new ArrayList<>();
            for (Sale sale : wholesaleSalesBefore) {
                salePaymentsBefore.addAll(salePaymentRepository.findBySaleIdAndCompanyId(sale.getId(), companyId));
            }
            
            // Get retail sale payments before start date
            List<RetailSalePayment> retailSalePaymentsBefore = new ArrayList<>();
            for (RetailSale sale : retailSalesBefore) {
                retailSalePaymentsBefore.addAll(retailSalePaymentRepository.findByRetailSaleIdAndCompanyId(sale.getId(), companyId));
            }
            
            // Calculate opening balance: base opening balance + sales before start date - payments before start date
            openingBalance = customer.getOutstandingOpeningBalance() != null ? customer.getOutstandingOpeningBalance() : 0.0;
            
            // Add wholesale sales before start date
            openingBalance += wholesaleSalesBefore.stream()
                    .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                    .sum();
            
            // Add retail sales before start date (use amount which is actualRate * totalWeight)
            openingBalance += retailSalesBefore.stream()
                    .mapToDouble(s -> s.getAmount() != null ? s.getAmount() : (s.getSaleAmount() != null ? s.getSaleAmount() : 0.0))
                    .sum();
            
            // Subtract customer payments before start date
            openingBalance -= customerPaymentsBefore.stream()
                    .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                    .sum();
            
            // Subtract sale payments before start date
            openingBalance -= salePaymentsBefore.stream()
                    .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                    .sum();
            
            // Subtract retail sale payments before start date
            openingBalance -= retailSalePaymentsBefore.stream()
                    .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                    .sum();
        } else {
            // If no start date, use the customer's opening balance
            openingBalance = customer.getOutstandingOpeningBalance() != null ? customer.getOutstandingOpeningBalance() : 0.0;
        }
        
        // Get all wholesale sales for this customer
        List<Sale> wholesaleSales;
        if (startDate != null && endDate != null) {
            wholesaleSales = saleRepository.findByCustomerIdAndSaleDateBetweenAndCompanyId(customerId, startDate, endDate, companyId);
        } else {
            wholesaleSales = saleRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        }
        
        // Get all retail sales for this customer
        List<RetailSale> retailSales;
        if (startDate != null && endDate != null) {
            retailSales = retailSaleRepository.findByCustomerIdAndSaleDateBetweenAndCompanyId(customerId, startDate, endDate, companyId);
        } else {
            retailSales = retailSaleRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        }
        
        // Get all customer payments (direct payments)
        List<CustomerPayment> customerPayments;
        if (startDate != null && endDate != null) {
            customerPayments = customerPaymentRepository.findByCustomerIdAndPaymentDateBetweenAndCompanyId(customerId, startDate, endDate, companyId);
        } else {
            customerPayments = customerPaymentRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        }
        
        // Get all sale payments for wholesale sales
        List<SalePayment> salePayments = new ArrayList<>();
        for (Sale sale : wholesaleSales) {
            salePayments.addAll(salePaymentRepository.findBySaleIdAndCompanyId(sale.getId(), companyId));
        }
        
        // Get all retail sale payments
        List<RetailSalePayment> retailSalePayments = new ArrayList<>();
        for (RetailSale sale : retailSales) {
            retailSalePayments.addAll(retailSalePaymentRepository.findByRetailSaleIdAndCompanyId(sale.getId(), companyId));
        }
        
        // Create ledger entries
        List<Map<String, Object>> ledgerEntries = new ArrayList<>();
        
        // Add opening balance entry
        Map<String, Object> openingEntry = new HashMap<>();
        openingEntry.put("type", "OPENING_BALANCE");
        openingEntry.put("date", startDate != null ? startDate.minusDays(1) : LocalDateTime.now().minusYears(10));
        openingEntry.put("description", "Balance as of " + (startDate != null ? startDate.minusDays(1).toLocalDate() : "Opening"));
        openingEntry.put("debit", openingBalance);
        openingEntry.put("credit", 0.0);
        openingEntry.put("balance", openingBalance);
        ledgerEntries.add(openingEntry);
        
        // Add wholesale sale entries (increase receivable - debit)
        for (Sale sale : wholesaleSales) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "SALE");
            entry.put("date", sale.getSaleDate());
            entry.put("referenceId", sale.getId());
            entry.put("description", "Wholesale Sale #" + sale.getId() + " - " + sale.getQuantity() + " units");
            entry.put("debit", sale.getSaleAmount());
            entry.put("credit", 0.0);
            entry.put("saleId", sale.getId());
            entry.put("saleType", "WHOLESALE");
            entry.put("quantity", sale.getQuantity());
            entry.put("rate", sale.getRatePerUnit());
            ledgerEntries.add(entry);
        }
        
        // Add retail sale entries (increase receivable - debit)
        for (RetailSale sale : retailSales) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "SALE");
            entry.put("date", sale.getSaleDate());
            entry.put("referenceId", sale.getId());
            entry.put("description", "Retail Sale #" + sale.getId() + " - " + sale.getQuantity() + " units");
            // Use amount (actualRate * totalWeight) instead of saleAmount
            entry.put("debit", sale.getAmount() != null ? sale.getAmount() : sale.getSaleAmount());
            entry.put("credit", 0.0);
            entry.put("saleId", sale.getId());
            entry.put("saleType", "RETAIL");
            entry.put("quantity", sale.getQuantity());
            entry.put("weight", sale.getTotalWeight());
            entry.put("rate", sale.getActualRate());
            ledgerEntries.add(entry);
        }
        
        // Add customer payment entries (decrease receivable - credit)
        for (CustomerPayment payment : customerPayments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "CUSTOMER_PAYMENT");
            entry.put("date", payment.getPaymentDate());
            entry.put("referenceId", payment.getId());
            entry.put("description", "Payment - " + payment.getPaymentMode() + 
                     (payment.getReferenceNumber() != null ? " (Ref: " + payment.getReferenceNumber() + ")" : ""));
            entry.put("debit", 0.0);
            entry.put("credit", payment.getPaymentAmount());
            entry.put("paymentId", payment.getId());
            entry.put("paymentMode", payment.getPaymentMode());
            entry.put("referenceNumber", payment.getReferenceNumber());
            entry.put("remarks", payment.getRemarks());
            
            // Add bank account information
            if (payment.getBankAccount() != null) {
                Map<String, Object> bankAccountInfo = new HashMap<>();
                bankAccountInfo.put("id", payment.getBankAccount().getId());
                bankAccountInfo.put("accountName", payment.getBankAccount().getAccountName());
                bankAccountInfo.put("accountNumber", payment.getBankAccount().getAccountNumber());
                bankAccountInfo.put("bankName", payment.getBankAccount().getBankName());
                bankAccountInfo.put("ifscCode", payment.getBankAccount().getIfscCode());
                bankAccountInfo.put("accountType", payment.getBankAccount().getAccountType());
                entry.put("bankAccount", bankAccountInfo);
            }
            
            ledgerEntries.add(entry);
        }
        
        // Add wholesale sale payment entries (decrease receivable - credit)
        for (SalePayment payment : salePayments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "SALE_PAYMENT");
            entry.put("date", payment.getPaymentDate());
            entry.put("referenceId", payment.getId());
            entry.put("description", "Payment against Wholesale Sale #" + payment.getSale().getId() + 
                     " - " + payment.getPaymentMode() + 
                     (payment.getReferenceNumber() != null ? " (Ref: " + payment.getReferenceNumber() + ")" : ""));
            entry.put("debit", 0.0);
            entry.put("credit", payment.getPaymentAmount());
            entry.put("paymentId", payment.getId());
            entry.put("saleId", payment.getSale().getId());
            entry.put("paymentMode", payment.getPaymentMode().toString());
            entry.put("referenceNumber", payment.getReferenceNumber());
            entry.put("remarks", payment.getRemarks());
            
            // Add bank account information
            if (payment.getBankAccount() != null) {
                Map<String, Object> bankAccountInfo = new HashMap<>();
                bankAccountInfo.put("id", payment.getBankAccount().getId());
                bankAccountInfo.put("accountName", payment.getBankAccount().getAccountName());
                bankAccountInfo.put("accountNumber", payment.getBankAccount().getAccountNumber());
                bankAccountInfo.put("bankName", payment.getBankAccount().getBankName());
                bankAccountInfo.put("ifscCode", payment.getBankAccount().getIfscCode());
                bankAccountInfo.put("accountType", payment.getBankAccount().getAccountType());
                entry.put("bankAccount", bankAccountInfo);
            }
            
            ledgerEntries.add(entry);
        }
        
        // Add retail sale payment entries (decrease receivable - credit)
        for (RetailSalePayment payment : retailSalePayments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "SALE_PAYMENT");
            entry.put("date", payment.getPaymentDate());
            entry.put("referenceId", payment.getId());
            entry.put("description", "Payment against Retail Sale #" + payment.getRetailSale().getId() + 
                     " - " + payment.getPaymentMode() + 
                     (payment.getReferenceNumber() != null ? " (Ref: " + payment.getReferenceNumber() + ")" : ""));
            entry.put("debit", 0.0);
            entry.put("credit", payment.getPaymentAmount());
            entry.put("paymentId", payment.getId());
            entry.put("saleId", payment.getRetailSale().getId());
            entry.put("paymentMode", payment.getPaymentMode().toString());
            entry.put("referenceNumber", payment.getReferenceNumber());
            entry.put("remarks", payment.getRemarks());
            
            // Add bank account information
            if (payment.getBankAccount() != null) {
                Map<String, Object> bankAccountInfo = new HashMap<>();
                bankAccountInfo.put("id", payment.getBankAccount().getId());
                bankAccountInfo.put("accountName", payment.getBankAccount().getAccountName());
                bankAccountInfo.put("accountNumber", payment.getBankAccount().getAccountNumber());
                bankAccountInfo.put("bankName", payment.getBankAccount().getBankName());
                bankAccountInfo.put("ifscCode", payment.getBankAccount().getIfscCode());
                bankAccountInfo.put("accountType", payment.getBankAccount().getAccountType());
                entry.put("bankAccount", bankAccountInfo);
            }
            
            ledgerEntries.add(entry);
        }
        
        // Sort by date, with payments before sales on the same date
        ledgerEntries.sort((a, b) -> {
            LocalDateTime dateA = (LocalDateTime) a.get("date");
            LocalDateTime dateB = (LocalDateTime) b.get("date");
            int dateCompare = dateA.compareTo(dateB);
            if (dateCompare != 0) {
                return dateCompare;
            }
            // Same date: payments first, then sales
            String typeA = (String) a.get("type");
            String typeB = (String) b.get("type");
            boolean isPaymentA = "CUSTOMER_PAYMENT".equals(typeA) || "SALE_PAYMENT".equals(typeA);
            boolean isPaymentB = "CUSTOMER_PAYMENT".equals(typeB) || "SALE_PAYMENT".equals(typeB);
            if (isPaymentA && !isPaymentB) return -1;
            if (!isPaymentA && isPaymentB) return 1;
            return 0;
        });
        
        // Calculate running balance
        double runningBalance = 0.0;
        for (Map<String, Object> entry : ledgerEntries) {
            if ("OPENING_BALANCE".equals(entry.get("type"))) {
                runningBalance = (Double) entry.get("debit");
            } else {
                double debit = (Double) entry.get("debit");
                double credit = (Double) entry.get("credit");
                runningBalance = runningBalance + debit - credit;
            }
            entry.put("balance", runningBalance);
        }
        
        // Calculate totals
        double totalWholesaleSales = wholesaleSales.stream()
                .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                .sum();
        // For retail sales, use getAmount() which is actualRate * totalWeight (correct calculation)
        double totalRetailSales = retailSales.stream()
                .mapToDouble(s -> s.getAmount() != null ? s.getAmount() : (s.getSaleAmount() != null ? s.getSaleAmount() : 0.0))
                .sum();
        double totalSales = totalWholesaleSales + totalRetailSales;
        
        double totalCustomerPayments = customerPayments.stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        double totalWholesaleSalePayments = salePayments.stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        double totalRetailSalePayments = retailSalePayments.stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        double totalSalePayments = totalWholesaleSalePayments + totalRetailSalePayments;
        double totalPayments = totalCustomerPayments + totalSalePayments;
        double closingBalance = openingBalance + totalSales - totalPayments;
        
        // Build response
        Map<String, Object> response = new HashMap<>();
        response.put("customerId", customerId);
        response.put("customerName", customer.getName());
        response.put("openingBalance", openingBalance);
        response.put("totalSales", totalSales);
        response.put("totalCustomerPayments", totalCustomerPayments);
        response.put("totalSalePayments", totalSalePayments);
        response.put("totalPayments", totalPayments);
        response.put("closingBalance", closingBalance);
        response.put("entries", ledgerEntries);
        response.put("startDate", startDate);
        response.put("endDate", endDate);
        
        return response;
    }
}
