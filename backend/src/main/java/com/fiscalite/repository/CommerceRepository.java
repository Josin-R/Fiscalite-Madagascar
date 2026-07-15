package com.fiscalite.repository;

import com.fiscalite.entity.Commerce;
import com.fiscalite.enums.StatutCommerce;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CommerceRepository extends JpaRepository<Commerce, UUID> {

    List<Commerce> findByProvinceId(UUID provinceId);
    List<Commerce> findByAgentId(UUID agentId);
    List<Commerce> findByResponsableId(UUID responsableId);

    // CAST explicite pour PostgreSQL — évite "operator does not exist: statut_commerce = varchar"
    @Query("SELECT c FROM Commerce c WHERE CAST(c.statut AS string) = :#{#statut.name()}")
    List<Commerce> findByStatut(@Param("statut") StatutCommerce statut);

    @Query("SELECT c FROM Commerce c WHERE c.province.id = :provinceId " +
            "AND CAST(c.statut AS string) = :#{#statut.name()}")
    List<Commerce> findByProvinceIdAndStatut(
            @Param("provinceId") UUID provinceId,
            @Param("statut") StatutCommerce statut);

    @Query("SELECT c FROM Commerce c WHERE c.province.id = :provinceId " +
            "AND CAST(c.statut AS string) = 'EN_ATTENTE'")
    List<Commerce> findEnAttenteByProvince(@Param("provinceId") UUID provinceId);

    @Query("SELECT COUNT(c) FROM Commerce c WHERE c.province.id = :provinceId")
    long countByProvince(@Param("provinceId") UUID provinceId);

    @Query("SELECT COUNT(c) FROM Commerce c WHERE c.province.id = :provinceId " +
            "AND CAST(c.statut AS string) = :#{#statut.name()}")
    long countByProvinceAndStatut(
            @Param("provinceId") UUID provinceId,
            @Param("statut") StatutCommerce statut);
}