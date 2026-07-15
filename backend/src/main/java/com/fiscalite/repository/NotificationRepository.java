package com.fiscalite.repository;

import com.fiscalite.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    List<Notification> findByDestinataire_IdOrderByCreatedAtDesc(UUID userId);

    List<Notification> findByDestinataire_IdAndLuFalseOrderByCreatedAtDesc(UUID userId);

    long countByDestinataire_IdAndLuFalse(UUID userId);

    @Modifying
    @Query("UPDATE Notification n SET n.lu = true WHERE n.destinataire.id = :userId")
    void marquerToutesLues(@Param("userId") UUID userId);
}
