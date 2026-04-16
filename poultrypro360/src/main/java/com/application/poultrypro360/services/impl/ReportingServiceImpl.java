package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.entities.User;
import org.springframework.security.core.context.SecurityContextHolder;

import com.application.poultrypro360.entities.Customer;
import com.application.poultrypro360.entities.Sale;
import com.application.poultrypro360.entities.RetailSale;
import com.application.poultrypro360.entities.RetailSalePayment;
import com.application.poultrypro360.entities.Expense;
import com.application.poultrypro360.entities.Income;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.repositories.PurchaseRepository;
import com.application.poultrypro360.repositories.PurchasePaymentRepository;
import com.application.poultrypro360.repositories.VendorRepository;
import com.application.poultrypro360.repositories.CustomerPaymentRepository;
import com.application.poultrypro360.repositories.SalePaymentRepository;
import com.application.poultrypro360.repositories.RetailSaleRepository;
import com.application.poultrypro360.repositories.RetailSalePaymentRepository;
import com.application.poultrypro360.repositories.CustomerRepository;
import com.application.poultrypro360.repositories.SaleRepository;
import com.application.poultrypro360.repositories.ExpenseRepository;
import com.application.poultrypro360.repositories.IncomeRepository;
import com.application.poultrypro360.dto.DashboardMetrics;
import com.application.poultrypro360.services.ReportingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.List;

// Excel/PDF
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import java.io.ByteArrayOutputStream;

@Service
public class ReportingServiceImpl implements ReportingService {

    private final PurchaseRepository purchaseRepository;
    private final PurchasePaymentRepository paymentRepository;
    private final VendorRepository vendorRepository;
    private final CustomerPaymentRepository customerPaymentRepository;
    private final SalePaymentRepository salePaymentRepository;
    private final RetailSaleRepository retailSaleRepository;
    private final RetailSalePaymentRepository retailSalePaymentRepository;
    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final ExpenseRepository expenseRepository;
    private final IncomeRepository incomeRepository;

    @Autowired
    public ReportingServiceImpl(PurchaseRepository purchaseRepository,
                               PurchasePaymentRepository paymentRepository,
                               VendorRepository vendorRepository,
                               CustomerPaymentRepository customerPaymentRepository,
                               SalePaymentRepository salePaymentRepository,
                               RetailSaleRepository retailSaleRepository,
                               RetailSalePaymentRepository retailSalePaymentRepository,
                               CustomerRepository customerRepository,
                               SaleRepository saleRepository,
                               ExpenseRepository expenseRepository,
                               IncomeRepository incomeRepository) {
        this.purchaseRepository = purchaseRepository;
        this.paymentRepository = paymentRepository;
        this.vendorRepository = vendorRepository;
        this.customerPaymentRepository = customerPaymentRepository;
        this.salePaymentRepository = salePaymentRepository;
        this.retailSaleRepository = retailSaleRepository;
        this.retailSalePaymentRepository = retailSalePaymentRepository;
        this.customerRepository = customerRepository;
        this.saleRepository = saleRepository;
        this.expenseRepository = expenseRepository;
        this.incomeRepository = incomeRepository;
    }

    private User getCurrentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Override
    public DashboardMetrics getDashboardMetrics() {
        LocalDateTime endDate = LocalDateTime.now();
        LocalDateTime startDate = endDate.minusMonths(12);
        return getDashboardMetricsForDateRange(startDate, endDate);
    }

    @Override
    public DashboardMetrics getDashboardMetricsForDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        return DashboardMetrics.builder()
                .totalPurchases(purchaseRepository.countPurchasesByDateRangeAndCompanyId(startDate, endDate, companyId))
                .totalPurchaseAmount(purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(startDate, endDate, companyId))
                .totalOutstandingBalance(purchaseRepository.sumOutstandingBalanceByCompanyId(companyId))
                .totalPayments(paymentRepository.countByCompanyId(companyId))
                .totalPaymentAmount(paymentRepository.sumPaymentsByDateRangeAndCompanyId(startDate, endDate, companyId))
                .totalVendors(vendorRepository.countByCompanyId(companyId))
                .totalCustomers(customerRepository.countByCompanyId(companyId))
                .startDate(startDate)
                .endDate(endDate)
                .purchaseTrend(getPurchaseTrendByMonth(6))
                .paymentTrend(getPaymentTrendByMonth(6))
                .topVendorsByAmount(getTopVendorsByPurchaseAmount(5))
                .paymentStatusDistribution(getPurchasesByPaymentStatus())
                .purchaseGrowthPercentage(getPurchaseGrowthPercentage())
                .paymentGrowthPercentage(getPaymentGrowthPercentage())
                .build();
    }

    @Override
    public Map<String, Double> getPurchaseTrendByMonth(int months) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < months; i++) {
            LocalDateTime monthStart = endDate.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime monthEnd = monthStart.plusMonths(1).minusSeconds(1);
            
            Double amount = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(monthStart, monthEnd, companyId);
            String monthKey = monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            trend.put(monthKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Double> getPurchaseTrendByDay(int days) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < days; i++) {
            LocalDateTime dayStart = endDate.minusDays(i).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime dayEnd = dayStart.plusDays(1).minusSeconds(1);
            
            Double amount = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(dayStart, dayEnd, companyId);
            String dayKey = dayStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            trend.put(dayKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Long> getPurchasesByPaymentStatus() {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Long> distribution = new HashMap<>();
        
        for (PaymentStatus status : PaymentStatus.values()) {
            Long count = purchaseRepository.findByPaymentStatusAndCompanyId(status, companyId, null).getTotalElements();
            distribution.put(status.name(), count);
        }
        
        return distribution;
    }

    @Override
    public Map<String, Double> getTopVendorsByPurchaseAmount(int limit) {
        // This would require a custom query in the repository
        // For now, returning empty map as placeholder
        return new HashMap<>();
    }

    @Override
    public Map<String, Double> getPaymentTrendByMonth(int months) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < months; i++) {
            LocalDateTime monthStart = endDate.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime monthEnd = monthStart.plusMonths(1).minusSeconds(1);
            
            Double amount = paymentRepository.sumPaymentsByDateRangeAndCompanyId(monthStart, monthEnd, companyId);
            String monthKey = monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            trend.put(monthKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Double> getPaymentTrendByDay(int days) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < days; i++) {
            LocalDateTime dayStart = endDate.minusDays(i).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime dayEnd = dayStart.plusDays(1).minusSeconds(1);
            
            Double amount = paymentRepository.sumPaymentsByDateRangeAndCompanyId(dayStart, dayEnd, companyId);
            String dayKey = dayStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            trend.put(dayKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Double> getPaymentsByMode() {
        // This would require a custom query in the repository
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getVendorPerformanceMetrics(Long vendorId) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Object> metrics = new HashMap<>();
        
        Double totalPurchases = paymentRepository.sumPaymentsByVendorIdAndCompanyId(vendorId, companyId);
        Long paymentCount = paymentRepository.countPaymentsByVendorIdAndCompanyId(vendorId, companyId);
        
        metrics.put("totalPurchaseAmount", totalPurchases != null ? totalPurchases : 0.0);
        metrics.put("paymentCount", paymentCount);
        metrics.put("averagePaymentAmount", paymentCount > 0 ? totalPurchases / paymentCount : 0.0);
        
        return metrics;
    }

    @Override
    public Map<String, Double> getVendorComparisonByAmount() {
        return new HashMap<>();
    }

    @Override
    public Map<String, Long> getVendorComparisonByTransactionCount() {
        return new HashMap<>();
    }

    @Override
    public Map<String, Double> getFinancialSummary() {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> summary = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfYear = now.withDayOfYear(1).withHour(0).withMinute(0).withSecond(0);
        
        Double totalPurchases = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(startOfYear, now, companyId);
        Double totalPayments = paymentRepository.sumPaymentsByDateRangeAndCompanyId(startOfYear, now, companyId);
        Double outstandingBalance = purchaseRepository.sumOutstandingBalanceByCompanyId(companyId);
        
        summary.put("totalPurchases", totalPurchases != null ? totalPurchases : 0.0);
        summary.put("totalPayments", totalPayments != null ? totalPayments : 0.0);
        summary.put("outstandingBalance", outstandingBalance != null ? outstandingBalance : 0.0);
        
        return summary;
    }

    @Override
    public Map<String, Double> getMonthlyFinancialComparison() {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> comparison = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime currentMonthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime previousMonthStart = currentMonthStart.minusMonths(1);
        LocalDateTime previousMonthEnd = currentMonthStart.minusSeconds(1);
        
        Double currentMonthPurchases = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(currentMonthStart, now, companyId);
        Double previousMonthPurchases = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(previousMonthStart, previousMonthEnd, companyId);
        
        comparison.put("currentMonthPurchases", currentMonthPurchases != null ? currentMonthPurchases : 0.0);
        comparison.put("previousMonthPurchases", previousMonthPurchases != null ? previousMonthPurchases : 0.0);
        
        return comparison;
    }

    @Override
    public Double getPurchaseGrowthPercentage() {
        Map<String, Double> comparison = getMonthlyFinancialComparison();
        Double current = comparison.get("currentMonthPurchases");
        Double previous = comparison.get("previousMonthPurchases");
        
        if (previous == 0.0) return 0.0;
        return ((current - previous) / previous) * 100;
    }

    @Override
    public Double getPaymentGrowthPercentage() {
        Long companyId = getCurrentUser().getCompany().getId();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime currentMonthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime previousMonthStart = currentMonthStart.minusMonths(1);
        LocalDateTime previousMonthEnd = currentMonthStart.minusSeconds(1);
        
        Double currentMonthPayments = paymentRepository.sumPaymentsByDateRangeAndCompanyId(currentMonthStart, now, companyId);
        Double previousMonthPayments = paymentRepository.sumPaymentsByDateRangeAndCompanyId(previousMonthStart, previousMonthEnd, companyId);
        
        if (previousMonthPayments == null || previousMonthPayments == 0.0) return 0.0;
        if (currentMonthPayments == null) currentMonthPayments = 0.0;
        
        return ((currentMonthPayments - previousMonthPayments) / previousMonthPayments) * 100;
    }

    @Override
    public Double getRevenueGrowthPercentage() {
        return getPurchaseGrowthPercentage(); // For now, using purchase growth as revenue growth
    }

    @Override
    public Map<String, Double> getSalesTrendByMonth(int months) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < months; i++) {
            LocalDateTime monthStart = endDate.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime monthEnd = monthStart.plusMonths(1).minusSeconds(1);

            Double amount = saleRepository.findBySaleDateBetweenAndCompanyId(monthStart, monthEnd, companyId)
                    .stream()
                    .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                    .sum();
                    
            String monthKey = monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            trend.put(monthKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Double> getSalesTrendByDay(int days) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> trend = new HashMap<>();
        LocalDateTime endDate = LocalDateTime.now();
        
        for (int i = 0; i < days; i++) {
            LocalDateTime dayStart = endDate.minusDays(i).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime dayEnd = dayStart.plusDays(1).minusSeconds(1);

            Double amount = saleRepository.findBySaleDateBetweenAndCompanyId(dayStart, dayEnd, companyId)
                    .stream()
                    .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                    .sum();
                    
            String dayKey = dayStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            trend.put(dayKey, amount != null ? amount : 0.0);
        }
        
        return trend;
    }

    @Override
    public Map<String, Double> getSalesByCustomer(int limit) {
        // This would require sales repository - placeholder for now
        return new HashMap<>();
    }

    // Vehicle transport reports
    @Override
    public Map<String, Object> getVehicleTransportSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        // This would require vehicle repository - placeholder for now
        summary.put("totalVehicles", 0);
        summary.put("activeVehicles", 0);
        summary.put("totalTrips", 0);
        summary.put("totalDistance", 0.0);
        
        return summary;
    }

    @Override
    public Map<String, Object> getVehicleTransportDetails(Long vehicleId) {
        Map<String, Object> details = new HashMap<>();
        
        // This would require vehicle repository - placeholder for now
        details.put("vehicleId", vehicleId);
        details.put("trips", 0);
        details.put("totalDistance", 0.0);
        details.put("totalLoad", 0.0);
        
        return details;
    }

    // Profit & Loss statement
    @Override
    public Map<String, Object> getProfitLossStatement(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Object> statement = new HashMap<>();
        
        // Revenue from sales
        Double wholesaleRevenue = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                .sum();
        
        Double retailRevenue = retailSaleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                .sum();
        
        Double totalRevenue = wholesaleRevenue + retailRevenue;
        Double totalExpenses = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(startDate, endDate, companyId);
        
        // Add other expenses
        Double otherExpenses = expenseRepository.findByExpenseDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(e -> e.getAmount() != null ? e.getAmount() : 0.0)
                .sum();
        
        totalExpenses = (totalExpenses != null ? totalExpenses : 0.0) + otherExpenses;
        Double grossProfit = totalRevenue - totalExpenses;
        
        statement.put("totalRevenue", totalRevenue);
        statement.put("wholesaleRevenue", wholesaleRevenue);
        statement.put("retailRevenue", retailRevenue);
        statement.put("totalExpenses", totalExpenses);
        statement.put("grossProfit", grossProfit);
        statement.put("netProfit", grossProfit); // Simplified for now
        
        return statement;
    }

    // Mortality rate analysis
    @Override
    public Map<String, Object> getMortalityAnalysis(LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> analysis = new HashMap<>();
        
        // This would require mortality tracking - placeholder for now
        analysis.put("overallMortalityRate", 0.0);
        analysis.put("totalMortalityCount", 0);
        analysis.put("purchaseMortalityRate", 0.0);
        analysis.put("salesMortalityRate", 0.0);
        
        return analysis;
    }

    // Outstanding reports
    @Override
    public Map<String, Object> getVendorOutstandingReport() {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Object> report = new HashMap<>();
        
        Double totalOutstanding = purchaseRepository.sumOutstandingBalanceByCompanyId(companyId);
        report.put("totalOutstanding", totalOutstanding != null ? totalOutstanding : 0.0);
        report.put("vendorCount", vendorRepository.countByCompanyId(companyId));
        report.put("outstandingVendors", new HashMap<>());
        
        return report;
    }

    @Override
    public Map<String, Object> getCustomerOutstandingReport() {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Object> report = new HashMap<>();
        
        // Get all customers for company
        List<Customer> customers = customerRepository.findByCompanyId(companyId);
        Map<String, Double> outstandingCustomers = new HashMap<>();
        double totalOutstanding = 0.0;
        
        for (Customer customer : customers) {
            // Calculate outstanding balance for this customer
            double outstanding = calculateCustomerOutstandingBalance(customer.getId(), companyId);
            outstandingCustomers.put(customer.getId().toString(), outstanding);
            totalOutstanding += outstanding;
        }
        
        report.put("totalOutstanding", totalOutstanding);
        report.put("customerCount", (long)customers.size());
        report.put("outstandingCustomers", outstandingCustomers);
        
        return report;
    }
    
    private double calculateCustomerOutstandingBalance(Long customerId, Long companyId) {
        // Get customer's opening balance
        Customer customer = customerRepository.findByIdAndCompanyId(customerId, companyId).orElse(null);
        if (customer == null) return 0.0;
        
        double openingBalance = customer.getOutstandingOpeningBalance() != null ? customer.getOutstandingOpeningBalance() : 0.0;
        
        // Calculate total sales amount for this customer
        double totalSales = 0.0;
        
        // Get wholesale sales
        List<Sale> wholesaleSales = saleRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        for (Sale sale : wholesaleSales) {
            totalSales += sale.getSaleAmount() != null ? sale.getSaleAmount() : 0.0;
        }
        
        // Get retail sales
        totalSales += retailSaleRepository.findByCustomerIdAndCompanyId(customerId, companyId).stream()
            .mapToDouble(rs -> rs.getSaleAmount() != null ? rs.getSaleAmount() : 0.0)
            .sum();
        
        // Calculate total payments for this customer
        double totalPayments = 0.0;
        
        // Get direct customer payments
        Double customerPayments = customerPaymentRepository.getTotalPaymentsByCustomerIdAndCompanyId(customerId, companyId);
        if (customerPayments != null) {
            totalPayments += customerPayments;
        }
        
        // Get wholesale sale payments
        for (Sale sale : wholesaleSales) {
            Double salePayments = salePaymentRepository.getTotalPaymentsBySaleIdAndCompanyId(sale.getId(), companyId);
            if (salePayments != null) {
                totalPayments += salePayments;
            }
        }
        
        // Get retail sale payments
        List<RetailSale> retailSales = retailSaleRepository.findByCustomerIdAndCompanyId(customerId, companyId);
        for (RetailSale sale : retailSales) {
            totalPayments += retailSalePaymentRepository.findByRetailSaleIdAndCompanyId(sale.getId(), companyId).stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        }
        
        // Outstanding = Opening Balance + Total Sales - Total Payments
        return Math.max(0.0, openingBalance + totalSales - totalPayments);
    }

    // Business summary
    @Override
    public Map<String, Object> getBusinessSummary(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Object> summary = new HashMap<>();
        
        // Get financial summary for the date range
        Double totalPurchases = purchaseRepository.sumTotalAmountByDateRangeAndCompanyId(startDate, endDate, companyId);
        Double totalPayments = paymentRepository.sumPaymentsByDateRangeAndCompanyId(startDate, endDate, companyId);
        Double outstandingBalance = purchaseRepository.sumOutstandingBalanceByCompanyId(companyId);
        
        // Get sales data for the date range
        Double totalSales = 0.0;
        try {
            List<Sale> sales = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId);
            totalSales = sales.stream()
                .mapToDouble(s -> s.getSaleAmount() != null ? s.getSaleAmount() : 0.0)
                .sum();
        } catch (Exception ignored) {}
        
        // Get retail sales data
        Double totalRetailSales = 0.0;
        try {
            List<RetailSale> retailSales = retailSaleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId);
            totalRetailSales = retailSales.stream()
                .mapToDouble(rs -> rs.getSaleAmount() != null ? rs.getSaleAmount() : 0.0)
                .sum();
        } catch (Exception ignored) {}
        
        // Calculate totals
        Double totalRevenue = totalSales + totalRetailSales;
        Double totalExpenses = totalPurchases != null ? totalPurchases : 0.0;
        Double netProfit = totalRevenue - totalExpenses;
        Double profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0.0;
        
        summary.put("totalRevenue", totalRevenue);
        summary.put("totalExpenses", totalExpenses);
        summary.put("netProfit", netProfit);
        summary.put("profitMargin", profitMargin);
        summary.put("totalPurchases", totalPurchases != null ? totalPurchases : 0.0);
        summary.put("totalPayments", totalPayments != null ? totalPayments : 0.0);
        summary.put("outstandingBalance", outstandingBalance != null ? outstandingBalance : 0.0);
        summary.put("totalSales", totalSales);
        summary.put("totalRetailSales", totalRetailSales);
        summary.put("startDate", startDate);
        summary.put("endDate", endDate);
        
        return summary;
    }

    // Export functionality
    @Override
    public byte[] exportToExcel(String reportType, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Report");
            int rowIdx = 0;
            org.apache.poi.ss.usermodel.Row hdr = sheet.createRow(rowIdx++);
            hdr.createCell(0).setCellValue("Period / Date");
            hdr.createCell(1).setCellValue("Amount");

            if ("sales".equalsIgnoreCase(reportType)) {
                List<com.application.poultrypro360.entities.Sale> sales = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (com.application.poultrypro360.entities.Sale s : sales) {
                    org.apache.poi.ss.usermodel.Row r = sheet.createRow(rowIdx++);
                    r.createCell(0).setCellValue(s.getSaleDate() != null ? s.getSaleDate().toString() : "");
                    r.createCell(1).setCellValue(s.getSaleAmount() != null ? s.getSaleAmount() : 0.0);
                }
            } else if ("purchases".equalsIgnoreCase(reportType)) {
                // Build a rich export with all PurchaseDTO-equivalent columns
                // Reset header to full table columns
                rowIdx = 0;
                hdr = sheet.createRow(rowIdx++);
                int c = 0;
                hdr.createCell(c++).setCellValue("id");
                hdr.createCell(c++).setCellValue("purchaseDate");
                hdr.createCell(c++).setCellValue("vendorId");
                hdr.createCell(c++).setCellValue("vendorName");
                hdr.createCell(c++).setCellValue("companyName");
                hdr.createCell(c++).setCellValue("vehicleId");
                hdr.createCell(c++).setCellValue("vehicleNumber");
                hdr.createCell(c++).setCellValue("sourceFarm");
                hdr.createCell(c++).setCellValue("quantity");
                hdr.createCell(c++).setCellValue("totalWeight");
                hdr.createCell(c++).setCellValue("avgWeightPerChick");
                hdr.createCell(c++).setCellValue("ratePerUnit");
                hdr.createCell(c++).setCellValue("mortalityCount");
                hdr.createCell(c++).setCellValue("totalAmount");
                hdr.createCell(c++).setCellValue("tcsAmount");
                hdr.createCell(c++).setCellValue("paidAmount");
                hdr.createCell(c++).setCellValue("balanceAmount");
                hdr.createCell(c++).setCellValue("paymentStatus");
                hdr.createCell(c++).setCellValue("invoicePath");
                hdr.createCell(c++).setCellValue("notes");
                hdr.createCell(c++).setCellValue("createdAt");
                hdr.createCell(c++).setCellValue("updatedAt");

                var purchases = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId);
                for (var p : purchases) {
                    org.apache.poi.ss.usermodel.Row r = sheet.createRow(rowIdx++);
                    int i = 0;
                    r.createCell(i++).setCellValue(p.getId() != null ? p.getId() : 0);
                    r.createCell(i++).setCellValue(p.getPurchaseDate() != null ? p.getPurchaseDate().toString() : "");
                    r.createCell(i++).setCellValue(p.getVendor() != null && p.getVendor().getId() != null ? p.getVendor().getId() : 0);
                    r.createCell(i++).setCellValue(p.getVendor() != null && p.getVendor().getName() != null ? p.getVendor().getName() : "");
                    r.createCell(i++).setCellValue(p.getCompanyName() != null ? p.getCompanyName() : "");
                    r.createCell(i++).setCellValue(p.getVehicle() != null && p.getVehicle().getId() != null ? p.getVehicle().getId() : 0);
                    r.createCell(i++).setCellValue(p.getVehicle() != null && p.getVehicle().getVehicleNumber() != null ? p.getVehicle().getVehicleNumber() : "");
                    r.createCell(i++).setCellValue(p.getSourceFarm() != null ? p.getSourceFarm() : "");
                    r.createCell(i++).setCellValue(p.getQuantity() != null ? p.getQuantity() : 0);
                    r.createCell(i++).setCellValue(p.getTotalWeight() != null ? p.getTotalWeight() : 0.0);
                    r.createCell(i++).setCellValue(p.getAvgWeightPerChick() != null ? p.getAvgWeightPerChick() : 0.0);
                    r.createCell(i++).setCellValue(p.getRatePerUnit() != null ? p.getRatePerUnit() : 0.0);
                    r.createCell(i++).setCellValue(p.getMortalityCount() != null ? p.getMortalityCount() : 0);
                    r.createCell(i++).setCellValue(p.getTotalAmount() != null ? p.getTotalAmount() : 0.0);
                    // tcsAmount not in entity; leave blank for now
                    r.createCell(i++).setCellValue(0.0);
                    r.createCell(i++).setCellValue(p.getPaidAmount() != null ? p.getPaidAmount() : 0.0);
                    r.createCell(i++).setCellValue(p.getBalanceAmount() != null ? p.getBalanceAmount() : 0.0);
                    r.createCell(i++).setCellValue(p.getPaymentStatus() != null ? p.getPaymentStatus().name() : "");
                    r.createCell(i++).setCellValue(p.getInvoicePath() != null ? p.getInvoicePath() : "");
                    r.createCell(i++).setCellValue(p.getNotes() != null ? p.getNotes() : "");
                    r.createCell(i++).setCellValue(p.getCreatedAt() != null ? p.getCreatedAt().toString() : "");
                    r.createCell(i++).setCellValue(p.getUpdatedAt() != null ? p.getUpdatedAt().toString() : "");
                }
                for (int col = 0; col < c; col++) sheet.autoSizeColumn(col);
            } else if ("expenses".equalsIgnoreCase(reportType)) {
                List<Expense> expenses = expenseRepository.findByExpenseDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (Expense e : expenses) {
                    org.apache.poi.ss.usermodel.Row r = sheet.createRow(rowIdx++);
                    r.createCell(0).setCellValue(e.getExpenseDate().toString());
                    r.createCell(1).setCellValue(e.getAmount() != null ? e.getAmount() : 0.0);
                }
            } else if ("income".equalsIgnoreCase(reportType)) {
                List<Income> incomes = incomeRepository.findByIncomeDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (Income i : incomes) {
                    org.apache.poi.ss.usermodel.Row r = sheet.createRow(rowIdx++);
                    r.createCell(0).setCellValue(i.getIncomeDate() != null ? i.getIncomeDate().toString() : "");
                    r.createCell(1).setCellValue(i.getAmount() != null ? i.getAmount() : 0.0);
                }
            }

            sheet.autoSizeColumn(0);
            sheet.autoSizeColumn(1);
            wb.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            return new byte[0];
        }
    }

    @Override
    public byte[] exportToPdf(String reportType, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4);
            PdfWriter.getInstance(doc, out);
            doc.open();
            doc.add(new Paragraph("Report: " + reportType.toUpperCase()));
            doc.add(new Paragraph(String.format("Range: %s to %s", startDate, endDate)));
            doc.add(new Paragraph(" "));
            PdfPTable table = new PdfPTable(2);
            table.addCell("Period / Date");
            table.addCell("Amount");

            if ("sales".equalsIgnoreCase(reportType)) {
                List<com.application.poultrypro360.entities.Sale> sales = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (var s : sales) {
                    table.addCell(s.getSaleDate() != null ? s.getSaleDate().toString() : "");
                    table.addCell(String.valueOf(s.getSaleAmount() != null ? s.getSaleAmount() : 0.0));
                }
            } else if ("purchases".equalsIgnoreCase(reportType)) {
                var purchases = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId);
                for (var p : purchases) {
                    table.addCell(p.getPurchaseDate() != null ? p.getPurchaseDate().toString() : "");
                    table.addCell(String.valueOf(p.getTotalAmount() != null ? p.getTotalAmount() : 0.0));
                }
            } else if ("expenses".equalsIgnoreCase(reportType)) {
                List<Expense> expenses = expenseRepository.findByExpenseDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (Expense e : expenses) {
                    table.addCell(e.getExpenseDate().toString());
                    table.addCell(String.valueOf(e.getAmount() != null ? e.getAmount() : 0.0));
                }
            } else if ("income".equalsIgnoreCase(reportType)) {
                List<Income> incomes = incomeRepository.findByIncomeDateBetweenAndCompanyId(startDate, endDate, Long.valueOf(companyId));
                for (Income i : incomes) {
                    table.addCell(i.getIncomeDate() != null ? i.getIncomeDate().toString() : "");
                    table.addCell(String.valueOf(i.getAmount() != null ? i.getAmount() : 0.0));
                }
            }

            doc.add(table);
            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            return new byte[0];
        }
    }

    // Enhanced export functionality
    @Override
    public byte[] exportToExcelEnhanced(String reportType, LocalDateTime startDate, LocalDateTime endDate,
                                       boolean includeNames, boolean formatExcel, boolean includeColors,
                                       boolean includeTableStructure, boolean resolveReferences) {
        // For now, delegate to the basic export method
        // Enhanced features can be implemented later based on requirements
        return exportToExcel(reportType, startDate, endDate);
    }
}
