package com.fiscalite.repository;

import com.fiscalite.entity.Paiement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaiementRepository extends JpaRepository<Paiement, UUID> {

    List<Paiement> findByCommerceId(UUID commerceId);

    Optional<Paiement> findByCommerceIdAndAnnee(UUID commerceId, Integer annee);

    boolean existsByCommerceIdAndAnnee(UUID commerceId, Integer annee);

    @Query("SELECT COALESCE(SUM(p.montant), 0) FROM Paiement p WHERE p.annee = :annee")
    BigDecimal sumMontantByAnnee(@Param("annee") Integer annee);

    @Query("SELECT COALESCE(SUM(p.montant), 0) FROM Paiement p " +
           "JOIN p.commerce c WHERE c.province.id = :provinceId AND p.annee = :annee")
    BigDecimal sumMontantByProvinceAndAnnee(@Param("provinceId") UUID provinceId, @Param("annee") Integer annee);

    @Query("SELECT COUNT(p) FROM Paiement p JOIN p.commerce c " +
           "WHERE c.province.id = :provinceId AND p.annee = :annee")
    long countByProvinceAndAnnee(@Param("provinceId") UUID provinceId, @Param("annee") Integer annee);
}
