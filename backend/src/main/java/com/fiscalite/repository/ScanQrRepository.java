package com.fiscalite.repository;

import com.fiscalite.entity.ScanQr;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ScanQrRepository extends JpaRepository<ScanQr, UUID> {
    List<ScanQr> findByCommerceIdOrderByDateScanDesc(UUID commerceId);
    List<ScanQr> findByScannePar_IdOrderByDateScanDesc(UUID userId);
}
