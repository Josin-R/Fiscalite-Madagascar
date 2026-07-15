package com.fiscalite.controller;

import com.fiscalite.entity.QrCode;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.service.QrCodeService;
import com.fiscalite.service.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/qrcodes")
@RequiredArgsConstructor
public class QrCodeController {

    private final QrCodeService qrCodeService;
    private final UtilisateurService utilisateurService;

    @GetMapping("/{valeur}/image")
    public ResponseEntity<byte[]> getImage(@PathVariable String valeur) throws Exception {
        byte[] img = qrCodeService.getQrCodeImage(valeur);
        return ResponseEntity.ok()
            .contentType(MediaType.IMAGE_PNG)
            .body(img);
    }

    @PostMapping("/renouveler/{commerceId}")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<QrCode> renouveler(
            @PathVariable UUID commerceId,
            @RequestParam String motif,
            @AuthenticationPrincipal UserDetails userDetails) throws Exception {
        Utilisateur user = utilisateurService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(qrCodeService.renouveler(commerceId, motif, user));
    }
}
