package com.fiscalite.service;

import com.fiscalite.dto.PaiementRequest;
import com.fiscalite.entity.Commerce;
import com.fiscalite.entity.Paiement;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.StatutCommerce;
import com.fiscalite.exception.ResourceNotFoundException;
import com.fiscalite.repository.CommerceRepository;
import com.fiscalite.repository.PaiementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaiementService {

    private final PaiementRepository paiementRepository;
    private final CommerceRepository commerceRepository;
    private final PdfService pdfService;
    private final LogService logService;

    @Transactional
    public Paiement enregistrer(PaiementRequest req, Utilisateur enregistrePar) throws Exception {
        Commerce commerce = commerceRepository.findById(req.getCommerceId())
            .orElseThrow(() -> new ResourceNotFoundException("Commerce introuvable"));

        if (commerce.getStatut() != StatutCommerce.VALIDE) {
            throw new IllegalArgumentException("Seuls les commerces validés peuvent payer");
        }

        if (paiementRepository.existsByCommerceIdAndAnnee(req.getCommerceId(), req.getAnnee())) {
            throw new IllegalArgumentException("Paiement déjà enregistré pour l'année " + req.getAnnee());
        }

        String numeroRecu = genererNumeroRecu(commerce, req.getAnnee());

        Paiement paiement = Paiement.builder()
            .commerce(commerce)
            .enregistrePar(enregistrePar)
            .montant(req.getMontant())
            .annee(req.getAnnee())
            .numeroRecu(numeroRecu)
            .build();

        paiement = paiementRepository.save(paiement);

        // Générer PDF
        try {
            pdfService.genererRecuPaiement(paiement);
            paiement.setRecuPdfUrl("/recus/" + numeroRecu + ".pdf");
            paiement = paiementRepository.save(paiement);
        } catch (Exception e) {
            // Log l'erreur mais ne pas bloquer le paiement
        }

        logService.log(enregistrePar, commerce, "PAIEMENT_ENREGISTRE",
            Map.of("montant", req.getMontant(), "annee", req.getAnnee(), "recu", numeroRecu), null);

        return paiement;
    }

    public List<Paiement> getByCommerce(UUID commerceId) {
        return paiementRepository.findByCommerceId(commerceId);
    }

    public byte[] getRecuPdf(UUID paiementId) throws Exception {
        Paiement paiement = paiementRepository.findById(paiementId)
            .orElseThrow(() -> new ResourceNotFoundException("Paiement introuvable"));
        return pdfService.genererRecuPaiement(paiement);
    }

    private String genererNumeroRecu(Commerce commerce, Integer annee) {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmm"));
        String suffix = commerce.getId().toString().substring(0, 6).toUpperCase();
        return "REC-" + annee + "-" + suffix + "-" + date;
    }
}
