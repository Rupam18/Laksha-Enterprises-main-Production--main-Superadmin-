package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    java.util.List<BankAccount> findByCompanyId(Long companyId);
    java.util.Optional<BankAccount> findByIdAndCompanyId(Long id, Long companyId);
    List<BankAccount> findByIsActiveTrueAndCompanyIdOrderByAccountNameAsc(Long companyId);
}
