package com.fiscalite.repository;

import com.fiscalite.entity.QrCode;
import com.fiscalite.enums.StatutQr;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface QrCodeRepository extends JpaRepository<QrCode, UUID> {
    Optional<QrCode> findByValeurUnique(String valeurUnique);
    Optional<QrCode> findByCommerceId(UUID commerceId);
    boolean existsByCommerceId(UUID commerceId);
}
