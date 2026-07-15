package com.fiscalite.repository;

import com.fiscalite.entity.LogAction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.UUID;

public interface LogActionRepository extends JpaRepository<LogAction, UUID> {
    Page<LogAction> findByCommerceIdOrderByCreatedAtDesc(UUID commerceId, Pageable pageable);
    Page<LogAction> findByUtilisateur_IdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
    Page<LogAction> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
