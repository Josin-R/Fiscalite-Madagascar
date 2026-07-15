package com.fiscalite.entity;

import com.fiscalite.enums.StatutCommerce;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "commerce")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Commerce {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "nom_commerce", nullable = false, length = 200)
    private String nomCommerce;

    @Column(name = "type_activite", nullable = false, length = 100)
    private String typeActivite;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proprietaire_id", nullable = false)
    private Proprietaire proprietaire;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "province_id", nullable = false)
    private Province province;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id", nullable = false)
    private Utilisateur agent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responsable_id")
    private Utilisateur responsable;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(columnDefinition = "TEXT")
    private String adresse;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatutCommerce statut = StatutCommerce.EN_ATTENTE;

    // Stocké comme TEXT simple séparé par virgule, sans dépendance externe
    @Column(name = "photos_urls", columnDefinition = "TEXT")
    private String photosUrls;

    @Column(name = "motif_refus", columnDefinition = "TEXT")
    private String motifRefus;

    @Column(name = "date_enregistrement", nullable = false, updatable = false)
    private LocalDateTime dateEnregistrement;

    @Column(name = "date_validation")
    private LocalDateTime dateValidation;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.dateEnregistrement = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Helper : convertir tableau <-> texte
    public String[] getPhotosUrlsArray() {
        if (photosUrls == null || photosUrls.isBlank()) return new String[0];
        return photosUrls.split(",");
    }

    public void setPhotosUrlsArray(String[] urls) {
        this.photosUrls = urls != null ? String.join(",", urls) : null;
    }
}