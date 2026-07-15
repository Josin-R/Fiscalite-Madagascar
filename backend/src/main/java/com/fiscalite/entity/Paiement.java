package com.fiscalite.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "paiement",
    uniqueConstraints = @UniqueConstraint(columnNames = {"commerce_id","annee"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Paiement {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "commerce_id", nullable = false)
    private Commerce commerce;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enregistre_par", nullable = false)
    private Utilisateur enregistrePar;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal montant;

    @Column(nullable = false)
    private Integer annee;

    @Column(name = "numero_recu", nullable = false, unique = true, length = 50)
    private String numeroRecu;

    @Column(name = "recu_pdf_url")
    private String recuPdfUrl;

    @Column(name = "date_paiement", nullable = false)
    private LocalDateTime datePaiement;

    @PrePersist
    protected void onCreate() {
        this.datePaiement = LocalDateTime.now();
    }
}
