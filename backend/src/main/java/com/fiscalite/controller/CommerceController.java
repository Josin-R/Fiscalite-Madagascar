package com.fiscalite.controller;

import com.fiscalite.dto.CommerceRequest;
import com.fiscalite.dto.CommerceResponse;
import com.fiscalite.dto.ValidationRequest;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.service.CommerceService;
import com.fiscalite.service.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/commerces")
@RequiredArgsConstructor
public class CommerceController {

    private final CommerceService commerceService;
    private final UtilisateurService utilisateurService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('AGENT','RESPONSABLE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CommerceResponse> enregistrer(
            @RequestPart("data") @Valid CommerceRequest req,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos,
            @RequestPart(value = "photoCin", required = false) MultipartFile photoCin,
            @RequestPart(value = "photoCinVerso", required = false) MultipartFile photoCinVerso,
            @AuthenticationPrincipal UserDetails userDetails) throws Exception {
        Utilisateur agent = utilisateurService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(commerceService.enregistrer(req, photos, photoCin, photoCinVerso, agent));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<List<CommerceResponse>> getAll() {
        return ResponseEntity.ok(commerceService.getAll());
    }

    @GetMapping("/province/{provinceId}")
    public ResponseEntity<List<CommerceResponse>> getByProvince(@PathVariable UUID provinceId) {
        return ResponseEntity.ok(commerceService.getByProvince(provinceId));
    }

    @GetMapping("/en-attente/{provinceId}")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<CommerceResponse>> getEnAttente(@PathVariable UUID provinceId) {
        return ResponseEntity.ok(commerceService.getEnAttente(provinceId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CommerceResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(commerceService.getById(id));
    }

    @PostMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('RESPONSABLE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<CommerceResponse> valider(
            @PathVariable UUID id,
            @RequestBody ValidationRequest req,
            @AuthenticationPrincipal UserDetails userDetails) throws Exception {
        Utilisateur responsable = utilisateurService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(commerceService.valider(id, req, responsable));
    }

    @PostMapping("/scan")
    public ResponseEntity<CommerceResponse> scanner(
            @RequestParam String valeurQr,
            @RequestParam(required = false) BigDecimal latitude,
            @RequestParam(required = false) BigDecimal longitude,
            @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur scanneur = utilisateurService.getByEmail(userDetails.getUsername());
        return ResponseEntity.ok(commerceService.scannerQr(valeurQr, latitude, longitude, scanneur));
    }

    @PatchMapping("/{id}/suspendre")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> suspendre(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur admin = utilisateurService.getByEmail(userDetails.getUsername());
        commerceService.suspendre(id, admin);
        return ResponseEntity.noContent().build();
    }
}
