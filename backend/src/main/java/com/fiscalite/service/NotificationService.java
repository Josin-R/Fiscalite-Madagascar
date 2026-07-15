package com.fiscalite.service;

import com.fiscalite.entity.Commerce;
import com.fiscalite.entity.Notification;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.Role;
import com.fiscalite.enums.TypeNotification;
import com.fiscalite.repository.NotificationRepository;
import com.fiscalite.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UtilisateurRepository utilisateurRepository;

    public void envoyer(Utilisateur destinataire, Commerce commerce,
                        TypeNotification type, String message) {
        Notification notif = Notification.builder()
            .destinataire(destinataire)
            .commerce(commerce)
            .type(type)
            .message(message)
            .build();
        notificationRepository.save(notif);
    }

    public void envoyerAuxResponsables(Commerce commerce, TypeNotification type, String message) {
        List<Utilisateur> responsables = utilisateurRepository
            .findByProvinceIdAndRole(commerce.getProvince().getId(), Role.RESPONSABLE);
        for (Utilisateur r : responsables) {
            envoyer(r, commerce, type, message);
        }
    }

    public void envoyerAuxAdmins(Commerce commerce, TypeNotification type, String message) {
        List<Utilisateur> admins = utilisateurRepository
            .findByProvinceIdAndRole(commerce.getProvince().getId(), Role.ADMIN);
        for (Utilisateur a : admins) {
            envoyer(a, commerce, type, message);
        }
        List<Utilisateur> superAdmins = utilisateurRepository.findByRole(Role.SUPER_ADMIN);
        for (Utilisateur sa : superAdmins) {
            envoyer(sa, commerce, type, message);
        }
    }

    public List<Notification> getMesNotifications(UUID userId) {
        return notificationRepository.findByDestinataire_IdOrderByCreatedAtDesc(userId);
    }

    public long countNonLues(UUID userId) {
        return notificationRepository.countByDestinataire_IdAndLuFalse(userId);
    }

    @Transactional
    public void marquerLue(UUID notifId) {
        notificationRepository.findById(notifId).ifPresent(n -> {
            n.setLu(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void marquerToutesLues(UUID userId) {
        notificationRepository.marquerToutesLues(userId);
    }
}
