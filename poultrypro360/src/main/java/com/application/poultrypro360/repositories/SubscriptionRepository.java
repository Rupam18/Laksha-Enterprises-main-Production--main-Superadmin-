package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByCompanyId(Long companyId);
    
    List<Subscription> findByStatus(String status);
    
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query(value = "UPDATE subscriptions SET status = 'EXPIRED' WHERE status = 'ACTIVE' AND end_date < :now", nativeQuery = true)
    int updateExpiredSubscriptions(java.time.LocalDateTime now);
}
