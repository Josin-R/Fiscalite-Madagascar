package com.fiscalite.controller;

import com.fiscalite.dto.PaiementRequest;
import com.fiscalite.entity.Paiement;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.service.PaiementService;
import com.fiscalite.service.UtilisateurService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/paiements")
@RequiredArgsConstructor
public class PaiementController {

    private final PaiementService    paiementService;
    private final UtilisateurService utilisateurService;

    @PostMapping
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<PaiementDto> enregistrer(
            @Valid @RequestBody PaiementRequest req,
            @AuthenticationPrincipal UserDetails userDetails) throws Exception {
        Utilisateur user = utilisateurService.getByEmail(userDetails.getUsername());
        Paiement p = paiementService.enregistrer(req, user);
        return ResponseEntity.ok(toDto(p));
    }

    @GetMapping("/commerce/{commerceId}")
    public ResponseEntity<List<PaiementDto>> getByCommerce(
            @PathVariable UUID commerceId) {
        List<PaiementDto> dtos = paiementService.getByCommerce(commerceId)
                .stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{paiementId}/recu")
    public ResponseEntity<byte[]> getRecu(@PathVariable UUID paiementId) throws Exception {
        byte[] pdf = paiementService.getRecuPdf(paiementId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=recu-" + paiementId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    // DTO simple sans lazy loading
    private PaiementDto toDto(Paiement p) {
        return PaiementDto.builder()
                .id(p.getId())
                .commerceId(p.getCommerce().getId())
                .commerceNom(p.getCommerce().getNomCommerce())
                .montant(p.getMontant())
                .annee(p.getAnnee())
                .numeroRecu(p.getNumeroRecu())
                .recuPdfUrl(p.getRecuPdfUrl())
                .datePaiement(p.getDatePaiement())
                .enregistreParNom(
                        p.getEnregistrePar().getNom() + " " + p.getEnregistrePar().getPrenom()
                )
                .build();
    }

    @Data @Builder @AllArgsConstructor
    public static class PaiementDto {
        private UUID          id;
        private UUID          commerceId;
        private String        commerceNom;
        private BigDecimal    montant;
        private Integer       annee;
        private String        numeroRecu;
        private String        recuPdfUrl;
        private LocalDateTime datePaiement;
        private String        enregistreParNom;
    }
}