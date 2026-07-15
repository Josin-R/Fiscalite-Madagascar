package com.fiscalite.controller;

import com.fiscalite.dto.UtilisateurRequest;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.Role;
import com.fiscalite.service.UtilisateurService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    // ── Création ────────────────────────────────────────────
    // SUPER_ADMIN, ADMIN et RESPONSABLE peuvent créer des comptes
    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<?> creer(
            @Valid @RequestBody UtilisateurRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {

        Utilisateur createdBy = utilisateurService.getByEmail(userDetails.getUsername());

        // Vérification hiérarchie : un RESPONSABLE ne peut créer que des AGENT
        if (createdBy.getRole() == Role.RESPONSABLE) {
            if (req.getRole() != Role.AGENT) {
                return ResponseEntity.status(403)
                        .body(new ErrorResponse("Un Responsable peut uniquement créer des comptes AGENT"));
            }
            // Forcer la province du responsable
            req.setProvinceId(createdBy.getProvince().getId());
        }

        // Vérification hiérarchie : un ADMIN ne peut créer que RESPONSABLE ou AGENT
        if (createdBy.getRole() == Role.ADMIN) {
            if (req.getRole() == Role.SUPER_ADMIN || req.getRole() == Role.ADMIN) {
                return ResponseEntity.status(403)
                        .body(new ErrorResponse("Un Admin ne peut pas créer un compte SUPER_ADMIN ou ADMIN"));
            }
            // Forcer la province de l'admin
            req.setProvinceId(createdBy.getProvince().getId());
        }

        try {
            Utilisateur created = utilisateurService.creer(req, createdBy);
            return ResponseEntity.ok(toDto(created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    // ── Liste tous les utilisateurs ─────────────────────────
    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<List<UtilisateurDto>> getAll(
            @AuthenticationPrincipal UserDetails userDetails) {

        Utilisateur moi = utilisateurService.getByEmail(userDetails.getUsername());
        List<Utilisateur> tous = utilisateurService.getAll();

        // Filtrer selon le rôle
        List<Utilisateur> filtres = tous.stream().filter(u -> {
            if (moi.getRole() == Role.SUPER_ADMIN) return true;
            if (moi.getRole() == Role.ADMIN || moi.getRole() == Role.RESPONSABLE) {
                // Ne voir que les utilisateurs de sa province
                return u.getProvince() != null
                        && moi.getProvince() != null
                        && u.getProvince().getId().equals(moi.getProvince().getId());
            }
            return false;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(
                filtres.stream().map(this::toDto).collect(Collectors.toList())
        );
    }

    // ── Par province ────────────────────────────────────────
    @GetMapping("/province/{provinceId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<List<UtilisateurDto>> getByProvince(@PathVariable UUID provinceId) {
        return ResponseEntity.ok(
                utilisateurService.getByProvince(provinceId)
                        .stream().map(this::toDto).collect(Collectors.toList())
        );
    }

    // ── Par ID ──────────────────────────────────────────────
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<UtilisateurDto> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(toDto(utilisateurService.getById(id)));
    }

    // ── Désactiver ──────────────────────────────────────────
    @PatchMapping("/{id}/desactiver")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<?> desactiver(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {

        Utilisateur moi    = utilisateurService.getByEmail(userDetails.getUsername());
        Utilisateur cible  = utilisateurService.getById(id);

        // Vérification hiérarchie
        if (!peutGerer(moi.getRole(), cible.getRole())) {
            return ResponseEntity.status(403)
                    .body(new ErrorResponse("Vous n'êtes pas autorisé à désactiver ce compte"));
        }

        // Vérification même province pour Admin/Responsable
        if (moi.getRole() != Role.SUPER_ADMIN) {
            if (cible.getProvince() == null || moi.getProvince() == null
                    || !cible.getProvince().getId().equals(moi.getProvince().getId())) {
                return ResponseEntity.status(403)
                        .body(new ErrorResponse("Ce compte n'appartient pas à votre province"));
            }
        }

        utilisateurService.desactiver(id);
        return ResponseEntity.noContent().build();
    }

    // ── Activer ─────────────────────────────────────────────
    @PatchMapping("/{id}/activer")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<?> activer(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {

        Utilisateur moi   = utilisateurService.getByEmail(userDetails.getUsername());
        Utilisateur cible = utilisateurService.getById(id);

        if (!peutGerer(moi.getRole(), cible.getRole())) {
            return ResponseEntity.status(403)
                    .body(new ErrorResponse("Vous n'êtes pas autorisé à activer ce compte"));
        }

        utilisateurService.activer(id);
        return ResponseEntity.noContent().build();
    }

    // ── Upload photo de profil ──────────────────────────────
    @PostMapping(value = "/{id}/photo-profil", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE','AGENT')")
    public ResponseEntity<?> uploadPhotoProfil(
            @PathVariable UUID id,
            @RequestPart("photo") MultipartFile photo,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            Utilisateur moi = utilisateurService.getByEmail(userDetails.getUsername());
            // Seul l'utilisateur lui-même ou un admin peut modifier la photo
            if (!moi.getId().equals(id) && moi.getRole() != Role.SUPER_ADMIN && moi.getRole() != Role.ADMIN) {
                return ResponseEntity.status(403).body(new ErrorResponse("Non autorisé"));
            }
            Utilisateur cible = utilisateurService.getById(id);
            Path dir = Paths.get(uploadDir, "profils");
            Files.createDirectories(dir);
            String nom = UUID.randomUUID() + "_" + photo.getOriginalFilename().replaceAll("[^a-zA-Z0-9._-]", "_");
            Files.write(dir.resolve(nom), photo.getBytes());
            cible.setPhotoProfilUrl("/files/profils/" + nom);
            utilisateurService.save(cible);
            return ResponseEntity.ok(toDto(cible));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Erreur upload photo: " + e.getMessage()));
        }
    }

    // ── Helpers ─────────────────────────────────────────────

    private boolean peutGerer(Role monRole, Role cibleRole) {
        return switch (monRole) {
            case SUPER_ADMIN -> cibleRole != Role.SUPER_ADMIN;
            case ADMIN       -> cibleRole == Role.RESPONSABLE || cibleRole == Role.AGENT;
            case RESPONSABLE -> cibleRole == Role.AGENT;
            default          -> false;
        };
    }

    private UtilisateurDto toDto(Utilisateur u) {
        return UtilisateurDto.builder()
                .id(u.getId())
                .nom(u.getNom())
                .prenom(u.getPrenom())
                .email(u.getEmail())
                .role(u.getRole().name())
                .actif(u.getActif())
                .provinceId(u.getProvince() != null ? u.getProvince().getId() : null)
                .provinceNom(u.getProvince() != null ? u.getProvince().getNom() : null)
                .photoProfilUrl(u.getPhotoProfilUrl())
                .createdAt(u.getCreatedAt() != null ? u.getCreatedAt().toString() : null)
                .build();
    }

    // ── DTOs internes ────────────────────────────────────────

    @Data @Builder @AllArgsConstructor
    public static class UtilisateurDto {
        private UUID    id;
        private String  nom;
        private String  prenom;
        private String  email;
        private String  role;
        private Boolean actif;
        private UUID    provinceId;
        private String  provinceNom;
        private String  photoProfilUrl;
        private String  createdAt;
    }

    @Data @AllArgsConstructor
    public static class ErrorResponse {
        private String error;
    }
}