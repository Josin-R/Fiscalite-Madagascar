package com.fiscalite.entity;

import com.fiscalite.enums.StatutQr;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "qr_code")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class QrCode {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "commerce_id", nullable = false, unique = true)
    private Commerce commerce;

    @Column(name = "valeur_unique", nullable = false, unique = true, length = 100)
    private String valeurUnique;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatutQr statut = StatutQr.ACTIF;

    @Column(name = "date_generation", nullable = false)
    private LocalDateTime dateGeneration;

    @Column(name = "date_remplacement")
    private LocalDateTime dateRemplacement;

    @Column(name = "motif_remplacement", columnDefinition = "TEXT")
    private String motifRemplacement;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "genere_par")
    private Utilisateur generePar;

    @PrePersist
    protected void onCreate() {
        this.dateGeneration = LocalDateTime.now();
    }
}
