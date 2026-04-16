package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Page<Customer> findByCompanyId(Long companyId, Pageable pageable);
    java.util.List<Customer> findByCompanyId(Long companyId);
    java.util.Optional<Customer> findByIdAndCompanyId(Long id, Long companyId);
    // Find customers by owner and company
    List<Customer> findAllByCreatedByAndCompanyId(com.application.poultrypro360.entities.User createdBy, Long companyId);
    // Custom queries can be added here if needed
    List<Customer> findByBuyerTypeAndCompanyId(com.application.poultrypro360.entities.BuyerType buyerType, Long companyId);

    Long countByCompanyId(Long companyId);
}
