package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.RetailSaleDTO;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.entities.RetailSale;
import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.mappers.RetailSaleMapper;
import com.application.poultrypro360.repositories.RetailSaleRepository;
import com.application.poultrypro360.repositories.PurchaseRepository;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.services.RetailSaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
@Slf4j
public class RetailSaleServiceImpl implements RetailSaleService {

	private final RetailSaleRepository repository;
	private final RetailSaleMapper mapper;
	private final PurchaseRepository purchaseRepository;
	
	// Helper class for minus rate parsing result
	private static class MinusRateResult {
		private final double value;
		private final boolean isAddition;
		
		public MinusRateResult(double value, boolean isAddition) {
			this.value = value;
			this.isAddition = isAddition;
		}
		
		public double getValue() { return value; }
		public boolean isAddition() { return isAddition; }
	}
	
	// Helper method to parse minus rate with + functionality
	private MinusRateResult parseMinusRate(String minusRateStr) {
		log.debug("parseMinusRate: input = '{}'", minusRateStr);
		if (minusRateStr == null || minusRateStr.trim().isEmpty()) {
			log.debug("parseMinusRate: returning default (0.0, false)");
			return new MinusRateResult(0.0, false);
		}
		
		String str = minusRateStr.trim();
		if (str.endsWith("+")) {
			// Remove the + and parse the number
			try {
				double value = Double.parseDouble(str.substring(0, str.length() - 1));
				log.debug("parseMinusRate: addition mode, value = {}", value);
				return new MinusRateResult(value, true);
			} catch (NumberFormatException e) {
				log.debug("parseMinusRate: parse error in addition mode");
				return new MinusRateResult(0.0, false);
			}
		} else {
			// Normal minus rate (subtract from paper rate)
			try {
				double value = Double.parseDouble(str);
				log.debug("parseMinusRate: subtraction mode, value = {}", value);
				return new MinusRateResult(value, false);
			} catch (NumberFormatException e) {
				log.debug("parseMinusRate: parse error in subtraction mode");
				return new MinusRateResult(0.0, false);
			}
		}
	}

	@Autowired
	public RetailSaleServiceImpl(RetailSaleRepository repository, RetailSaleMapper mapper, PurchaseRepository purchaseRepository) {
		this.repository = repository;
		this.mapper = mapper;
		this.purchaseRepository = purchaseRepository;
	}

	private User getCurrentUser() {
		Authentication auth = SecurityContextHolder.getContext().getAuthentication();
		if (auth == null || !(auth.getPrincipal() instanceof User)) {
			throw new RuntimeException("User not authenticated");
		}
		return (User) auth.getPrincipal();
	}

	@Override
	public RetailSaleDTO create(RetailSaleDTO dto) {
		RetailSale entity = mapper.toEntity(dto);
		entity.setSaleDate(dto.getSaleDate() != null ? dto.getSaleDate() : LocalDateTime.now());
		entity.setCompany(getCurrentUser().getCompany());
		entity.setCreatedAt(LocalDateTime.now());
		entity.setUpdatedAt(LocalDateTime.now());
		
		// Handle purchase relationship properly - only if purchaseId is provided and valid
		if (dto.getPurchaseId() != null && dto.getPurchaseId() > 0) {
			Optional<Purchase> purchaseOpt = purchaseRepository.findByIdAndCompanyId(dto.getPurchaseId(), entity.getCompany().getId());
			if (purchaseOpt.isPresent()) {
				entity.setPurchase(purchaseOpt.get());
			} else {
				throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with ID: " + dto.getPurchaseId());
			}
		} else {
			// For standalone retail sales, explicitly set purchase to null
			entity.setPurchase(null);
		}

        double paperRate = entity.getPaperRate() != null ? entity.getPaperRate() : 0.0;
        double lifRate = entity.getLifRate() != null ? entity.getLifRate() : 0.0;
        double weight = entity.getTotalWeight() != null ? entity.getTotalWeight() : 0.0;
        
        // Parse minus rate with + functionality
        MinusRateResult minusRateResult = parseMinusRate(entity.getMinusRateStr());
        
        // Set the numeric minusRate for backward compatibility
        entity.setMinusRate(minusRateResult.getValue());
        
        // Calculate actual rate (same for both modes)
        double actualRate = minusRateResult.isAddition() 
            ? paperRate + minusRateResult.getValue()  // Add if ends with +
            : paperRate - minusRateResult.getValue(); // Subtract normally
        
        // Calculate amount and lifAmount based on special calculation flag
        double amount, lifAmount;
        boolean useSpecialCalc = entity.getUseSpecialCalculation() != null && entity.getUseSpecialCalculation();
        
        if (useSpecialCalc) {
            // Special calculation: deduct 35% from weight for amount calculation
            double newWeight = weight - (weight * 0.35); // 35% deduction
            amount = newWeight * actualRate; // Use reduced weight with actual rate
            lifAmount = weight * lifRate; // Use original weight for LIF
        } else {
            // Normal calculation
            amount = actualRate * weight;
            lifAmount = lifRate * weight;
        }
        
        double difference = amount - lifAmount;
        
        // Set the new calculated fields
        entity.setActualRate(actualRate);
        entity.setAmount(amount);
        entity.setLifAmount(lifAmount);
        entity.setDifference(difference);
        
        // Keep existing logic for backward compatibility
        double effectiveRate = Math.max(actualRate, 0.0);
        int qty = entity.getQuantity() != null ? entity.getQuantity() : 0;
        double saleAmount = (entity.getSaleAmount() != null)
                ? entity.getSaleAmount()
                : (weight > 0 && entity.getMinusRate() != null)
                    ? weight * entity.getMinusRate()
                    : effectiveRate * qty;
		entity.setSaleAmount(saleAmount);
        
        // For retail sales, profit should equal difference (amount - lifAmount)
        double profit = difference;
        entity.setProfit(profit);

		double paid = entity.getPaidAmount() != null ? entity.getPaidAmount() : 0.0;
		entity.setPaidAmount(paid);
		entity.setBalanceAmount(Math.max(saleAmount - paid, 0.0));
		if (entity.getPaymentStatus() == null) {
			if (paid >= saleAmount && saleAmount > 0) entity.setPaymentStatus(PaymentStatus.PAID);
			else if (paid > 0) entity.setPaymentStatus(PaymentStatus.PARTIAL);
			else entity.setPaymentStatus(PaymentStatus.PENDING);
		}

		RetailSale saved = repository.save(entity);
		
		// Auto-calculate and update purchase shrinkage if purchase is linked
		if (saved.getPurchase() != null) {
			updatePurchaseShrinkage(saved.getPurchase().getId(), saved.getSaleDate());
		}
		
		return mapper.toDto(saved);
	}

	@Override
	public Optional<RetailSaleDTO> getById(Long id) {
		return repository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId()).map(mapper::toDto);
	}

	@Override
	public List<RetailSaleDTO> getAll() {
		return repository.findByCompanyId(getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).collect(Collectors.toList());
	}

	@Override
	public List<RetailSaleDTO> getBySaleDate(String saleDateStr) {
		try {
			LocalDate date = LocalDate.parse(saleDateStr);
			LocalDateTime startOfDay = date.atStartOfDay();
			LocalDateTime endOfDay = date.atTime(23, 59, 59);
			
			return repository.findBySaleDateBetweenAndCompanyId(startOfDay, endOfDay, getCurrentUser().getCompany().getId())
				.stream().map(mapper::toDto).collect(Collectors.toList());
		} catch (Exception e) {
			return Collections.emptyList();
		}
	}

	@Override
	public List<RetailSaleDTO> getByCustomerId(Long customerId) {
		return repository.findByCustomerIdAndCompanyId(customerId, getCurrentUser().getCompany().getId())
			.stream().map(mapper::toDto).collect(Collectors.toList());
	}

	@Override
	public RetailSaleDTO update(Long id, RetailSaleDTO dto) {
		Long companyId = getCurrentUser().getCompany().getId();
		RetailSale existingSale = repository.findById(id)
				.orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Retail sale not found with ID: " + id));

		if (!existingSale.getCompany().getId().equals(companyId)) {
			throw new AccessDeniedException("You do not have permission to access this retail sale");
		}
		RetailSale entity = mapper.toEntity(dto);
		entity.setId(id);
		entity.setCompany(getCurrentUser().getCompany());
		entity.setUpdatedAt(LocalDateTime.now());
		
		// Handle purchase relationship properly - only if purchaseId is provided and valid
		if (dto.getPurchaseId() != null && dto.getPurchaseId() > 0) {
			Optional<Purchase> purchaseOpt = purchaseRepository.findByIdAndCompanyId(dto.getPurchaseId(), companyId);
			if (purchaseOpt.isPresent()) {
				entity.setPurchase(purchaseOpt.get());
			} else {
				throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with ID: " + dto.getPurchaseId());
			}
		} else {
			entity.setPurchase(null);
		}

        double paperRate = entity.getPaperRate() != null ? entity.getPaperRate() : 0.0;
        double lifRate = entity.getLifRate() != null ? entity.getLifRate() : 0.0;
        double weight = entity.getTotalWeight() != null ? entity.getTotalWeight() : 0.0;
        
        MinusRateResult minusRateResult = parseMinusRate(entity.getMinusRateStr());
        entity.setMinusRate(minusRateResult.getValue());
        
        double actualRate = minusRateResult.isAddition() 
            ? paperRate + minusRateResult.getValue()
            : paperRate - minusRateResult.getValue();
        
        double amount, lifAmount;
        boolean useSpecialCalc = entity.getUseSpecialCalculation() != null && entity.getUseSpecialCalculation();
        
        if (useSpecialCalc) {
            double newWeight = weight - (weight * 0.35);
            amount = newWeight * actualRate;
            lifAmount = weight * lifRate;
        } else {
            amount = actualRate * weight;
            lifAmount = lifRate * weight;
        }
        
        double difference = amount - lifAmount;
        entity.setActualRate(actualRate);
        entity.setAmount(amount);
        entity.setLifAmount(lifAmount);
        entity.setDifference(difference);
        
        double effectiveRate = Math.max(actualRate, 0.0);
        int qty = entity.getQuantity() != null ? entity.getQuantity() : 0;
        double saleAmount = (entity.getSaleAmount() != null)
                ? entity.getSaleAmount()
                : (weight > 0 && entity.getMinusRate() != null)
                    ? weight * entity.getMinusRate()
                    : effectiveRate * qty;
		entity.setSaleAmount(saleAmount);
        entity.setProfit(difference);

		double paid = entity.getPaidAmount() != null ? entity.getPaidAmount() : 0.0;
		entity.setPaidAmount(paid);
		entity.setBalanceAmount(Math.max(saleAmount - paid, 0.0));

		RetailSale saved = repository.save(entity);
		if (saved.getPurchase() != null) {
			updatePurchaseShrinkage(saved.getPurchase().getId(), saved.getSaleDate());
		}
		
		return mapper.toDto(saved);
	}

	@Override
	public boolean delete(Long id) {
		Long companyId = getCurrentUser().getCompany().getId();
		RetailSale sale = repository.findById(id)
				.orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Retail sale not found with ID: " + id));

		if (!sale.getCompany().getId().equals(companyId)) {
			throw new AccessDeniedException("You do not have permission to delete this retail sale");
		}

		repository.deleteById(id);
		return true;
	}

	@Override
	public Map<String, Object> getSummary(LocalDateTime startDate, LocalDateTime endDate) {
		Long companyId = getCurrentUser().getCompany().getId();
		List<RetailSale> list = repository.findBySaleDateBetweenAndCompanyId(
                startDate != null ? startDate : LocalDateTime.now().minusYears(10), 
                endDate != null ? endDate : LocalDateTime.now().plusYears(10), 
                companyId);
		
		double total = 0.0; int count = 0;
		for (RetailSale r : list) {
            total += (r.getSaleAmount() != null ? r.getSaleAmount() : 0.0);
            count += 1;
		}
		Map<String, Object> summary = new HashMap<>();
		summary.put("totalAmount", total);
		summary.put("orderCount", count);
		summary.put("averageOrderValue", count > 0 ? (total / count) : 0.0);
		return summary;
	}
	
	private void updatePurchaseShrinkage(Long purchaseId, LocalDateTime saleDate) {
		Long companyId = getCurrentUser().getCompany().getId();
		Optional<Purchase> purchaseOpt = purchaseRepository.findByIdAndCompanyId(purchaseId, companyId);
		if (!purchaseOpt.isPresent()) {
			return;
		}
		
		Purchase purchase = purchaseOpt.get();
		LocalDate date = saleDate.toLocalDate();
		LocalDateTime startOfDay = date.atStartOfDay();
		LocalDateTime endOfDay = date.atTime(23, 59, 59);
		
		List<RetailSale> todaysSales = repository.findByPurchaseIdAndSaleDateBetweenAndCompanyId(purchaseId, startOfDay, endOfDay, companyId);
		
		double todaysTotalSalesWeight = todaysSales.stream()
			.mapToDouble(sale -> sale.getTotalWeight() != null ? sale.getTotalWeight() : 0.0)
			.sum();
		
		double purchaseWeight = purchase.getTotalWeight() != null ? purchase.getTotalWeight() : 0.0;
		double weightShrinkage = purchaseWeight - todaysTotalSalesWeight;
		
		double shrinkagePercentage = purchaseWeight > 0 ? (weightShrinkage / purchaseWeight) * 100 : 0.0;
		shrinkagePercentage = Math.round(shrinkagePercentage * 100.0) / 100.0;
		
		double purchaseRate = purchase.getRatePerUnit() != null ? purchase.getRatePerUnit() : 0.0;
		double shrinkageAmount = weightShrinkage * purchaseRate;
		
		for (RetailSale sale : todaysSales) {
			sale.setWeightShrinkage(weightShrinkage);
			sale.setShrinkagePercentage(shrinkagePercentage);
			sale.setShrinkageAmount(shrinkageAmount);
			sale.setUpdatedAt(LocalDateTime.now());
			repository.save(sale);
		}
	}
}
