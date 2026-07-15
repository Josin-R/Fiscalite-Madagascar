package com.fiscalite.controller;

import com.fiscalite.entity.Notification;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.service.NotificationService;
import com.fiscalite.service.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UtilisateurService utilisateurService;

    @GetMapping("/mes")
    public ResponseEntity<List<Notification>> getMesNotifications(
            @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur user = utilisateurService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(notificationService.getMesNotifications(user.getId()));
    }

    @GetMapping("/mes/count")
    public ResponseEntity<Map<String, Long>> countNonLues(
            @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur user = utilisateurService.getByEmail(userDetails.getUsername());
        long count = notificationService.countNonLues(user.getId());
        return ResponseEntity.ok(Map.of("nonLues", count));
    }

    @PatchMapping("/{id}/lire")
    public ResponseEntity<Void> marquerLue(@PathVariable UUID id) {
        notificationService.marquerLue(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/lire-toutes")
    public ResponseEntity<Void> marquerToutesLues(
            @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur user = utilisateurService.getByEmail(userDetails.getUsername());
        notificationService.marquerToutesLues(user.getId());
        return ResponseEntity.noContent().build();
    }
}
