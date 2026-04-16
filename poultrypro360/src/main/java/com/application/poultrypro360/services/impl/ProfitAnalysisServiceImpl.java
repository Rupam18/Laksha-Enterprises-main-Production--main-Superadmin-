package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.ProfitAnalysisDTO;
import com.application.poultrypro360.entities.*;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.repositories.*;
import com.application.poultrypro360.services.ProfitAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProfitAnalysisServiceImpl implements ProfitAnalysisService {

    private final PurchaseRepository purchaseRepository;
    private final SaleRepository saleRepository;
    private final ExpenseRepository expenseRepository;

    private User getCurrentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Override
    public ProfitAnalysisDTO calculateProfitForTransaction(Long purchaseId, Long saleId) {
        Long companyId = getCurrentUser().getCompany().getId();
        Purchase purchase = purchaseRepository.findByIdAndCompanyId(purchaseId, companyId)
                .orElseThrow(() -> new RuntimeException("Purchase not found"));
        Sale sale = saleRepository.findByIdAndCompanyId(saleId, companyId)
                .orElseThrow(() -> new RuntimeException("Sale not found"));

        // Get related expenses
        List<Expense> purchaseExpenses = expenseRepository.findByPurchaseIdAndCompanyId(purchaseId, companyId);
        List<Expense> saleExpenses = expenseRepository.findBySaleIdAndCompanyId(saleId, companyId);

        Double totalExpenses = purchaseExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum() + saleExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        Double grossProfit = sale.getSaleAmount() - purchase.getTotalAmount();
        Double netProfit = grossProfit - totalExpenses;
        Double profitMargin = sale.getSaleAmount() > 0 ? (netProfit / sale.getSaleAmount()) * 100 : 0.0;

        return ProfitAnalysisDTO.builder()
                .transactionId(purchaseId)
                .transactionType("PURCHASE_SALE_CYCLE")
                .transactionDate(purchase.getPurchaseDate())
                .purchaseId(purchaseId)
                .purchaseCost(purchase.getTotalAmount())
                .purchaseQuantity(purchase.getQuantity())
                .purchaseWeight(purchase.getTotalWeight())
                .saleId(saleId)
                .saleRevenue(sale.getSaleAmount())
                .saleQuantity(sale.getQuantity())
                .saleWeight(sale.getTotalWeight())
                .totalExpenses(totalExpenses)
                .grossProfit(grossProfit)
                .netProfit(netProfit)
                .profitMargin(profitMargin)
                .mortalityCount(purchase.getMortalityCount() + sale.getMortalityCount())
                .profitPerUnit(sale.getQuantity() > 0 ? netProfit / sale.getQuantity() : 0.0)
                .profitPerKg(sale.getTotalWeight() > 0 ? netProfit / sale.getTotalWeight() : 0.0)
                .build();
    }

    @Override
    public List<ProfitAnalysisDTO> getProfitAnalysisForDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Purchase> purchases = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId);
        
        return purchases.stream()
                .map(purchase -> {
                    // Find corresponding sales (simplified - in reality you'd need better matching logic)
                    List<Sale> relatedSales = saleRepository.findBySaleDateBetweenAndCompanyId(
                            purchase.getPurchaseDate(), 
                            purchase.getPurchaseDate().plusDays(30),
                            companyId
                    );
                    
                    if (!relatedSales.isEmpty()) {
                        Sale sale = relatedSales.get(0); // Simplified matching
                        return calculateProfitForTransaction(purchase.getId(), sale.getId());
                    }
                    
                    // Return purchase-only analysis if no matching sale
                    return createPurchaseOnlyAnalysis(purchase, companyId);
                })
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Double> getProfitByVendor(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Purchase> purchases = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId);
        Map<String, Double> vendorProfits = new HashMap<>();
        
        for (Purchase purchase : purchases) {
            String vendorName = purchase.getVendor().getName();
            // Simplified profit calculation - would need more sophisticated matching
            Double profit = calculateSimplifiedProfit(purchase, companyId);
            vendorProfits.merge(vendorName, profit != null ? profit : 0.0, (v1, v2) -> v1 + v2);
        }
        
        return vendorProfits;
    }

    @Override
    public Map<String, Double> getProfitByCustomer(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Sale> sales = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId);
        Map<String, Double> customerProfits = new HashMap<>();
        
        for (Sale sale : sales) {
            String customerName = sale.getCustomer().getName();
            Double profit = calculateSimplifiedSaleProfit(sale, companyId);
            customerProfits.merge(customerName, profit != null ? profit : 0.0, (v1, v2) -> v1 + v2);
        }
        
        return customerProfits;
    }

    @Override
    public Map<String, Double> getProfitByVehicle(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Purchase> purchases = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId);
        Map<String, Double> vehicleProfits = new HashMap<>();
        
        for (Purchase purchase : purchases) {
            String vehicleNumber = purchase.getVehicle().getVehicleNumber();
            Double profit = calculateSimplifiedProfit(purchase, companyId);
            vehicleProfits.merge(vehicleNumber, profit != null ? profit : 0.0, (v1, v2) -> v1 + v2);
        }
        
        return vehicleProfits;
    }

    @Override
    public Map<String, Double> getProfitLossStatement(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        Map<String, Double> statement = new HashMap<>();
        
        // Total Revenue
        Double totalRevenue = saleRepository.findBySaleDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(Sale::getSaleAmount)
                .sum();
        
        // Total Cost of Goods Sold
        Double totalCogs = purchaseRepository.findByPurchaseDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(Purchase::getTotalAmount)
                .sum();
        
        // Total Expenses
        Double totalExpenses = expenseRepository.findByExpenseDateBetweenAndCompanyId(startDate, endDate, companyId)
                .stream()
                .mapToDouble(Expense::getAmount)
                .sum();
        
        Double grossProfit = totalRevenue - totalCogs;
        Double netProfit = grossProfit - totalExpenses;
        
        statement.put("totalRevenue", totalRevenue);
        statement.put("totalCogs", totalCogs);
        statement.put("grossProfit", grossProfit);
        statement.put("totalExpenses", totalExpenses);
        statement.put("netProfit", netProfit);
        statement.put("profitMargin", totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0.0);
        
        return statement;
    }

    @Override
    public Double calculateMortalityImpact(Long purchaseId, Long saleId) {
        Long companyId = getCurrentUser().getCompany().getId();
        Purchase purchase = purchaseRepository.findByIdAndCompanyId(purchaseId, companyId)
                .orElseThrow(() -> new RuntimeException("Purchase not found"));
        Sale sale = saleRepository.findByIdAndCompanyId(saleId, companyId)
                .orElseThrow(() -> new RuntimeException("Sale not found"));
        
        Integer totalMortality = purchase.getMortalityCount() + sale.getMortalityCount();
        Double avgRate = (purchase.getRatePerUnit() + sale.getRatePerUnit()) / 2;
        
        return totalMortality * avgRate;
    }

    @Override
    public Map<String, Double> getExpenseImpactAnalysis(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Expense> expenses = expenseRepository.findByExpenseDateBetweenAndCompanyId(startDate, endDate, companyId);
        Map<String, Double> expenseImpact = new HashMap<>();
        
        for (Expense expense : expenses) {
            String categoryName = expense.getCategory().getCategoryName();
            expenseImpact.merge(categoryName, expense.getAmount() != null ? expense.getAmount() : 0.0, (v1, v2) -> v1 + v2);
        }
        
        return expenseImpact;
    }

    private ProfitAnalysisDTO createPurchaseOnlyAnalysis(Purchase purchase, Long companyId) {
        List<Expense> purchaseExpenses = expenseRepository.findByPurchaseIdAndCompanyId(purchase.getId(), companyId);
        Double totalExpenses = purchaseExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        return ProfitAnalysisDTO.builder()
                .transactionId(purchase.getId())
                .transactionType("PURCHASE_ONLY")
                .transactionDate(purchase.getPurchaseDate())
                .purchaseId(purchase.getId())
                .purchaseCost(purchase.getTotalAmount())
                .purchaseQuantity(purchase.getQuantity())
                .purchaseWeight(purchase.getTotalWeight())
                .totalExpenses(totalExpenses)
                .grossProfit(0.0 - purchase.getTotalAmount())
                .netProfit(0.0 - purchase.getTotalAmount() - totalExpenses)
                .mortalityCount(purchase.getMortalityCount())
                .build();
    }

    private Double calculateSimplifiedProfit(Purchase purchase, Long companyId) {
        // Get related expenses
        List<Expense> purchaseExpenses = expenseRepository.findByPurchaseIdAndCompanyId(purchase.getId(), companyId);
        
        Double totalExpenses = purchaseExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        // Simplified estimation: 10% profit margin as a placeholder
        return (purchase.getTotalAmount() * 0.1) - totalExpenses;
    }

    private Double calculateSimplifiedSaleProfit(Sale sale, Long companyId) {
        // Get related expenses
        List<Expense> saleExpenses = expenseRepository.findBySaleIdAndCompanyId(sale.getId(), companyId);
        
        Double totalExpenses = saleExpenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        // Simplified: assume 15% margin for estimation
        return (sale.getSaleAmount() * 0.15) - totalExpenses;
    }
}
