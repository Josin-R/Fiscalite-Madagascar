package com.fiscalite.dto;

import com.fiscalite.enums.Role;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.UUID;

@Data   // ← génère getters ET setters, donc setProvinceId() existe
public class UtilisateurRequest {

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    @Email(message = "Email invalide")
    @NotBlank(message = "L'email est obligatoire")
    private String email;

    @NotBlank(message = "Le mot de passe est obligatoire")
    @Size(min = 6, message = "Le mot de passe doit avoir au moins 6 caractères")
    private String motDePasse;

    @NotNull(message = "Le rôle est obligatoire")
    private Role role;

    // Nullable — obligatoire seulement si rôle != SUPER_ADMIN
    private UUID provinceId;
}