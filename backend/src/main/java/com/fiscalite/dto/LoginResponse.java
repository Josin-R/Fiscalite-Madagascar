package com.fiscalite.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import java.util.UUID;

@Data @Builder @AllArgsConstructor
public class LoginResponse {
    private String token;
    private String role;
    private String nom;
    private String prenom;
    private String email;
    private UUID userId;
    private UUID provinceId;
    private String provinceNom;
}
