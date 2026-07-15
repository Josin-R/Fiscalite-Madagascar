package com.fiscalite.entity;

import com.fiscalite.enums.ResultatScan;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "scan_qr")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ScanQr {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "commerce_id", nullable = false)
    private Commerce commerce;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scanne_par", nullable = false)
    private Utilisateur scannePar;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ResultatScan resultat;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(columnDefinition = "TEXT")
    private String commentaire;

    @Column(name = "date_scan", nullable = false)
    private LocalDateTime dateScan;

    @PrePersist
    protected void onCreate() {
        this.dateScan = LocalDateTime.now();
    }
}
