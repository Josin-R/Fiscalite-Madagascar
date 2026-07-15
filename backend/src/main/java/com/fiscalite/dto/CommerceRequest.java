package com.fiscalite.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.UUID;

@Data
public class CommerceRequest {

    @NotBlank(message = "Le nom du commerce est obligatoire")
    private String nomCommerce;

    @NotBlank(message = "Le type d'activité est obligatoire")
    private String typeActivite;

    private String description;

    // Propriétaire
    @NotBlank(message = "Le nom du propriétaire est obligatoire")
    private String proprietaireNom;

    @NotBlank(message = "Le CIN du propriétaire est obligatoire")
    private String proprietaireCin;

    private String proprietaireTelephone;
    private String proprietaireAdresse;

    // Province — UUID réel de la base de données
    @NotNull(message = "La province est obligatoire")
    private UUID provinceId;

    private BigDecimal latitude;
    private BigDecimal longitude;
    private String adresse;
}