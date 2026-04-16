package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.MortalityStage;
import com.application.poultrypro360.entities.MortalityTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MortalityTrackingRepository extends JpaRepository<MortalityTracking, Long> {
    java.util.List<MortalityTracking> findByCompanyId(Long companyId);
    org.springframework.data.domain.Page<MortalityTracking> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
    java.util.Optional<MortalityTracking> findByIdAndCompanyId(Long id, Long companyId);

    List<MortalityTracking> findByPurchaseIdAndCompanyId(Long purchaseId, Long companyId);
    
    List<MortalityTracking> findBySaleIdAndCompanyId(Long saleId, Long companyId);
    
    List<MortalityTracking> findByVehicleIdAndCompanyId(Long vehicleId, Long companyId);
    
    List<MortalityTracking> findByStageAndCompanyId(MortalityStage stage, Long companyId);
    
    List<MortalityTracking> findByRecordDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);
    
    @Query("SELECT SUM(mt.mortalityCount) FROM MortalityTracking mt WHERE mt.recordDate BETWEEN :startDate AND :endDate AND mt.company.id = :companyId")
    Integer getTotalMortalityCount(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query("SELECT SUM(mt.estimatedLoss) FROM MortalityTracking mt WHERE mt.recordDate BETWEEN :startDate AND :endDate AND mt.company.id = :companyId")
    Double getTotalMortalityLoss(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query("SELECT mt.stage, SUM(mt.mortalityCount) FROM MortalityTracking mt WHERE mt.recordDate BETWEEN :startDate AND :endDate AND mt.company.id = :companyId GROUP BY mt.stage")
    List<Object[]> getMortalityCountByStage(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query(value = "SELECT CAST(mt.record_date AS date), SUM(mt.mortality_count) FROM mortality_tracking mt WHERE mt.record_date BETWEEN :startDate AND :endDate AND mt.company_id = :companyId GROUP BY CAST(mt.record_date AS date) ORDER BY CAST(mt.record_date AS date)", nativeQuery = true)
    List<Object[]> getMortalityTrends(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query(value = "SELECT v.vehicle_number, SUM(mt.mortality_count) FROM mortality_tracking mt JOIN vehicles v ON mt.vehicle_id = v.id WHERE mt.record_date BETWEEN :startDate AND :endDate AND mt.company_id = :companyId GROUP BY v.vehicle_number ORDER BY SUM(mt.mortality_count) DESC", nativeQuery = true)
    List<Object[]> getMortalityByVehicle(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
}
