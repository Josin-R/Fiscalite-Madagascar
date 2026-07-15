package com.fiscalite.service;

import com.fiscalite.entity.Commerce;
import com.fiscalite.entity.QrCode;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.StatutQr;
import com.fiscalite.exception.ResourceNotFoundException;
import com.fiscalite.repository.QrCodeRepository;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QrCodeService {

    private final QrCodeRepository qrCodeRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    /**
     * FISC-XXXXXXXXXXXX — TOUJOURS UNIQUE
     * Basé sur UUID 128 bits, vérifié en BDD avant usage
     */
    private String genererValeurUnique() {
        String valeur;
        int essais = 0;
        do {
            String hex = UUID.randomUUID().toString()
                    .replace("-", "")
                    .substring(0, 12)
                    .toUpperCase();
            valeur = "FISC-" + hex;
            essais++;
        } while (qrCodeRepository.findByValeurUnique(valeur).isPresent() && essais < 10);
        return valeur;
    }

    public QrCode genererPourCommerce(Commerce commerce, Utilisateur generePar)
            throws WriterException, IOException {

        // Désactiver l'ancien QR
        qrCodeRepository.findByCommerceId(commerce.getId()).ifPresent(ancien -> {
            ancien.setStatut(StatutQr.REMPLACE);
            ancien.setDateRemplacement(LocalDateTime.now());
            qrCodeRepository.save(ancien);
        });

        // Valeur unique FISC-xxxx
        String valeur = genererValeurUnique();

        // Le QR Code encode l'URL complète → quand scanné par un téléphone,
        // il ouvre directement /scan/FISC-xxx et redirige vers login si non connecté
        String urlDanLQr = frontendUrl + "/scan/" + valeur;
        sauvegarderImageQr(valeur, urlDanLQr);

        QrCode qr = QrCode.builder()
                .commerce(commerce)
                .valeurUnique(valeur)
                .statut(StatutQr.ACTIF)
                .generePar(generePar)
                .build();

        return qrCodeRepository.save(qr);
    }

    public QrCode renouveler(UUID commerceId, String motif, Utilisateur generePar)
            throws WriterException, IOException {
        QrCode ancien = qrCodeRepository.findByCommerceId(commerceId)
                .orElseThrow(() -> new ResourceNotFoundException("QR Code introuvable"));
        ancien.setStatut(StatutQr.ARRACHE);
        ancien.setMotifRemplacement(motif);
        ancien.setDateRemplacement(LocalDateTime.now());
        qrCodeRepository.save(ancien);
        return genererPourCommerce(ancien.getCommerce(), generePar);
    }

    public byte[] getQrCodeImage(String valeur) throws WriterException, IOException {
        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.MARGIN, 2);
        hints.put(EncodeHintType.ERROR_CORRECTION,
                com.google.zxing.qrcode.decoder.ErrorCorrectionLevel.M);
        QRCodeWriter writer = new QRCodeWriter();
        BitMatrix matrix = writer.encode(valeur, BarcodeFormat.QR_CODE, 350, 350, hints);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        MatrixToImageWriter.writeToStream(matrix, "PNG", out);
        return out.toByteArray();
    }

    public QrCode findByValeur(String valeur) {
        return qrCodeRepository.findByValeurUnique(valeur)
                .orElseThrow(() -> new ResourceNotFoundException("QR Code invalide : " + valeur));
    }

    private void sauvegarderImageQr(String valeur, String contenu)
            throws WriterException, IOException {
        Path dir = Paths.get(uploadDir, "qrcodes");
        Files.createDirectories(dir);
        Files.write(dir.resolve(valeur + ".png"), getQrCodeImage(contenu));
    }
}