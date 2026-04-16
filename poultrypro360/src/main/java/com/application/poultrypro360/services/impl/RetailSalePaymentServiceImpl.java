package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.RetailSalePaymentDTO;
import com.application.poultrypro360.dto.IncomeDTO;
import com.application.poultrypro360.entities.AccountType;
import com.application.poultrypro360.entities.RetailSalePayment;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.mappers.RetailSalePaymentMapper;
import com.application.poultrypro360.repositories.RetailSalePaymentRepository;
import com.application.poultrypro360.repositories.RetailSaleRepository;
import com.application.poultrypro360.services.RetailSalePaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class RetailSalePaymentServiceImpl implements RetailSalePaymentService {

	private final RetailSalePaymentRepository repository;
	private final RetailSalePaymentMapper mapper;
    private final RetailSaleRepository retailSaleRepository;
    @Autowired
    private com.application.poultrypro360.services.IncomeService incomeService;

	@Autowired
	public RetailSalePaymentServiceImpl(RetailSalePaymentRepository repository, RetailSalePaymentMapper mapper, RetailSaleRepository retailSaleRepository) {
		this.repository = repository;
		this.mapper = mapper;
		this.retailSaleRepository = retailSaleRepository;
	}

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

	@Override
	public RetailSalePaymentDTO create(RetailSalePaymentDTO dto) {
		RetailSalePayment entity = mapper.toEntity(dto);
        entity.setCompany(getCurrentUser().getCompany());
		entity.setCreatedAt(LocalDateTime.now());
		entity.setUpdatedAt(LocalDateTime.now());
		RetailSalePayment saved = repository.save(entity);
		
		// Update retail sale's paid amount
		updateRetailSalePaidAmount(saved.getRetailSale().getId());
        
        // Record income entry from this retail payment (best-effort)
        try {
            incomeService.create(IncomeDTO.builder()
                .incomeDate(saved.getPaymentDate() != null ? saved.getPaymentDate() : LocalDateTime.now())
                .amount(saved.getPaymentAmount())
                .accountType(mapAccountType(saved.getPaymentMode()))
                .category("Customer Payment")
                .note("Retail Sale #" + saved.getRetailSale().getId())
                .description(saved.getRemarks())
                .build());
        } catch (Exception ignored) {}
		
		return mapper.toDto(saved);
	}

    private String mapAccountType(String paymentMode) {
        if (paymentMode == null) return null;
        String m = paymentMode.toUpperCase();
        if (m.contains("CASH")) return AccountType.CASH.name();
        if (m.contains("BANK") || m.contains("NEFT") || m.contains("RTGS")) return AccountType.BANK.name();
        if (m.contains("CARD") || m.contains("UPI") || m.contains("CHEQUE")) return AccountType.CARD.name();
        return null;
    }

	private void updateRetailSalePaidAmount(Long retailSaleId) {
        Long companyId = getCurrentUser().getCompany().getId();
		// Calculate total paid amount for this retail sale
		List<RetailSalePayment> payments = repository.findByRetailSaleIdAndCompanyId(retailSaleId, companyId);
		double totalPaid = payments.stream()
				.mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
				.sum();
		
		// Update the retail sale's paid amount
		retailSaleRepository.findByIdAndCompanyId(retailSaleId, companyId).ifPresent(retailSale -> {
			retailSale.setPaidAmount(totalPaid);
			retailSale.setBalanceAmount(retailSale.getSaleAmount() - totalPaid);
			
			// Update payment status
			if (totalPaid >= retailSale.getSaleAmount()) {
				retailSale.setPaymentStatus(PaymentStatus.PAID);
			} else if (totalPaid > 0) {
				retailSale.setPaymentStatus(PaymentStatus.PARTIAL);
			} else {
				retailSale.setPaymentStatus(PaymentStatus.PENDING);
			}
			
			retailSale.setUpdatedAt(LocalDateTime.now());
			retailSaleRepository.save(retailSale);
		});
	}

	@Override
	public Optional<RetailSalePaymentDTO> getById(Long id) {
		return repository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId()).map(mapper::toDto);
	}

	@Override
	public List<RetailSalePaymentDTO> getAll() {
		return repository.findByCompanyId(getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).toList();
	}

	@Override
	public Page<RetailSalePaymentDTO> getPaginated(Pageable pageable) {
		return repository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable).map(mapper::toDto);
	}

	@Override
	public List<RetailSalePaymentDTO> getByRetailSaleId(Long retailSaleId) {
		return repository.findByRetailSaleIdAndCompanyId(retailSaleId, getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).toList();
	}

	@Override
	public List<RetailSalePaymentDTO> getByDateRange(LocalDateTime start, LocalDateTime end) {
		return repository.findByPaymentDateBetweenAndCompanyId(start, end, getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).toList();
	}

	@Override
	public List<RetailSalePaymentDTO> getByPaymentMode(String mode) {
		return repository.findByPaymentModeAndCompanyId(mode, getCurrentUser().getCompany().getId()).stream().map(mapper::toDto).toList();
	}

	@Override
	public RetailSalePaymentDTO update(Long id, RetailSalePaymentDTO dto) {
        Long companyId = getCurrentUser().getCompany().getId();
		RetailSalePayment existingPayment = repository.findByIdAndCompanyId(id, companyId)
				.orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Retail sale payment not found with id: " + id));
		
		RetailSalePayment entity = mapper.toEntity(dto);
		entity.setId(id);
        entity.setCompany(existingPayment.getCompany());
		entity.setUpdatedAt(LocalDateTime.now());
		RetailSalePayment saved = repository.save(entity);
		
		// Update retail sale's paid amount after update
		updateRetailSalePaidAmount(existingPayment.getRetailSale().getId());
		
		return mapper.toDto(saved);
	}

	@Override
	public void delete(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
		RetailSalePayment payment = repository.findByIdAndCompanyId(id, companyId)
				.orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Retail sale payment not found with id: " + id));
		
        Long retailSaleId = payment.getRetailSale().getId();
        repository.deleteById(id);
        
        // Update retail sale's paid amount after deletion
        updateRetailSalePaidAmount(retailSaleId);
	}

	@Override
	public Double getTotalByRetailSaleId(Long retailSaleId) {
		Double total = repository.sumByRetailSaleIdAndCompanyId(retailSaleId, getCurrentUser().getCompany().getId());
		return total != null ? total : 0.0;
	}

	@Override
	public Double getTotalByDateRange(LocalDateTime start, LocalDateTime end) {
		Double total = repository.sumByDateRangeAndCompanyId(start, end, getCurrentUser().getCompany().getId());
		return total != null ? total : 0.0;
	}

	@Override
	public Double getTotalByPaymentMode(String mode) {
		Double total = repository.sumByPaymentModeAndCompanyId(mode, getCurrentUser().getCompany().getId());
		return total != null ? total : 0.0;
	}

	@Override
	public List<RetailSalePaymentDTO> getRecent(int limit) {
        Pageable pageable = org.springframework.data.domain.PageRequest.of(0, limit);
		return repository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .getContent()
                .stream()
                .map(mapper::toDto)
                .collect(java.util.stream.Collectors.toList());
	}
}









































