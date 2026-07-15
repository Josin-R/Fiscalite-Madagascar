package com.fiscalite.dto;

import com.fiscalite.enums.StatutCommerce;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder
public class CommerceResponse {
    private UUID id;
    private String nomCommerce;
    private String typeActivite;
    private String description;
    private StatutCommerce statut;
    private String adresse;
    private BigDecimal latitude;
    private BigDecimal longitude;

    // Photos stockées en texte séparé par virgule
    private String photosUrls;

    private String motifRefus;
    private LocalDateTime dateEnregistrement;
    private LocalDateTime dateValidation;

    // Propriétaire
    private UUID proprietaireId;
    private String proprietaireNom;
    private String proprietaireCin;
    private String proprietairePhotoUrl;

    // Province
    private UUID provinceId;
    private String provinceNom;

    // Agent
    private UUID agentId;
    private String agentNom;

    // Responsable
    private UUID responsableId;
    private String responsableNom;

    // QR Code
    private String qrValeur;
    private String qrStatut;

    // Paiement
    private boolean payeAnneeCourante;
    private BigDecimal montantPaye;
}