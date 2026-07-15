package com.fiscalite.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "proprietaire")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Proprietaire {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "nom_complet", nullable = false, length = 150)
    private String nomComplet;

    @Column(name = "numero_cin", nullable = false, unique = true, length = 30)
    private String numeroCin;

    @Column(name = "photo_cin_url")
    private String photoCinUrl;

    @Column(name = "photo_cin_verso_url")
    private String photoCinVersoUrl;

    @Column(length = 20)
    private String telephone;

    @Column(columnDefinition = "TEXT")
    private String adresse;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
