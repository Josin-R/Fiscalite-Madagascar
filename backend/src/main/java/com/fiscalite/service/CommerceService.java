package com.fiscalite.service;

import com.fiscalite.dto.CommerceRequest;
import com.fiscalite.dto.CommerceResponse;
import com.fiscalite.dto.ValidationRequest;
import com.fiscalite.entity.*;
import com.fiscalite.enums.ResultatScan;
import com.fiscalite.enums.StatutCommerce;
import com.fiscalite.enums.TypeNotification;
import com.fiscalite.exception.ResourceNotFoundException;
import com.fiscalite.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommerceService {

    private final CommerceRepository      commerceRepository;
    private final ProprietaireRepository  proprietaireRepository;
    private final ProvinceRepository      provinceRepository;
    private final PaiementRepository      paiementRepository;
    private final QrCodeRepository        qrCodeRepository;
    private final ScanQrRepository        scanQrRepository;
    private final NotificationService     notificationService;
    private final LogService              logService;
    private final QrCodeService           qrCodeService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    // ─── ENREGISTREMENT ────────────────────────────────────────
    @Transactional
    public CommerceResponse enregistrer(CommerceRequest req,
                                        List<MultipartFile> photos,
                                        MultipartFile photoCin,
                                        MultipartFile photoCinVerso,
                                        Utilisateur agent) throws IOException {

        // Trouver la province par UUID
        UUID provinceUuid;
        try {
            provinceUuid = UUID.fromString(req.getProvinceId().toString());
        } catch (Exception e) {
            throw new IllegalArgumentException("Province invalide : " + req.getProvinceId());
        }

        Province province = provinceRepository.findById(provinceUuid)
                .orElseThrow(() -> new ResourceNotFoundException("Province introuvable : " + req.getProvinceId()));

        // Propriétaire : créer ou récupérer par CIN
        Proprietaire proprietaire = proprietaireRepository
                .findByNumeroCin(req.getProprietaireCin())
                .orElseGet(() -> proprietaireRepository.save(
                        Proprietaire.builder()
                                .nomComplet(req.getProprietaireNom())
                                .numeroCin(req.getProprietaireCin())
                                .telephone(req.getProprietaireTelephone())
                                .adresse(req.getProprietaireAdresse())
                                .build()
                ));

        // Mettre à jour si le propriétaire existe déjà
        if (!proprietaire.getNomComplet().equals(req.getProprietaireNom())) {
            proprietaire.setNomComplet(req.getProprietaireNom());
        }

        // Sauvegarder photo CIN recto
        if (photoCin != null && !photoCin.isEmpty()) {
            String cinUrl = sauvegarderFichier(photoCin, "cin");
            proprietaire.setPhotoCinUrl(cinUrl);
        }
        // Sauvegarder photo CIN verso
        if (photoCinVerso != null && !photoCinVerso.isEmpty()) {
            String cinVersoUrl = sauvegarderFichier(photoCinVerso, "cin");
            proprietaire.setPhotoCinVersoUrl(cinVersoUrl);
        }
        proprietaireRepository.save(proprietaire);

        // Sauvegarder photos du commerce
        List<String> photosUrls = new ArrayList<>();
        if (photos != null) {
            for (MultipartFile photo : photos) {
                if (!photo.isEmpty()) {
                    photosUrls.add(sauvegarderFichier(photo, "commerces"));
                }
            }
        }

        // Créer le commerce
        Commerce commerce = Commerce.builder()
                .nomCommerce(req.getNomCommerce())
                .typeActivite(req.getTypeActivite())
                .description(req.getDescription())
                .proprietaire(proprietaire)
                .province(province)
                .agent(agent)
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .adresse(req.getAdresse())
                .photosUrls(photosUrls.isEmpty() ? null : String.join(",", photosUrls))
                .statut(StatutCommerce.EN_ATTENTE)
                .build();

        commerce = commerceRepository.save(commerce);

        // Notifier les responsables de la province
        notificationService.envoyerAuxResponsables(
                commerce,
                TypeNotification.VALIDATION_EN_ATTENTE,
                "Nouveau commerce à valider : " + commerce.getNomCommerce()
        );

        // Journal
        logService.log(agent, commerce, "CREATION_COMMERCE",
                Map.of("nom", commerce.getNomCommerce(), "province", province.getNom()), null);

        return toResponse(commerce);
    }

    // ─── VALIDATION ────────────────────────────────────────────
    @Transactional
    public CommerceResponse valider(UUID commerceId, ValidationRequest req,
                                    Utilisateur responsable) throws Exception {
        Commerce commerce = getCommerceById(commerceId);

        if (commerce.getStatut() != StatutCommerce.EN_ATTENTE) {
            throw new IllegalArgumentException("Ce commerce n'est pas en attente de validation");
        }

        commerce.setResponsable(responsable);
        commerce.setDateValidation(LocalDateTime.now());

        if (req.isApprouve()) {
            commerce.setStatut(StatutCommerce.VALIDE);
            commerceRepository.save(commerce);

            // Générer QR Code automatiquement
            qrCodeService.genererPourCommerce(commerce, responsable);

            notificationService.envoyer(
                    commerce.getAgent(), commerce,
                    TypeNotification.COMMERCE_VALIDE,
                    "✅ Commerce validé : " + commerce.getNomCommerce() + ". QR Code généré, collez-le sur le commerce."
            );
            logService.log(responsable, commerce, "VALIDATION_COMMERCE",
                    Map.of("statut", "VALIDE"), null);
        } else {
            commerce.setStatut(StatutCommerce.REFUSE);
            commerce.setMotifRefus(req.getMotifRefus());
            commerceRepository.save(commerce);

            notificationService.envoyer(
                    commerce.getAgent(), commerce,
                    TypeNotification.COMMERCE_REFUSE,
                    "❌ Commerce refusé : " + commerce.getNomCommerce() +
                            ". Motif : " + req.getMotifRefus()
            );
            logService.log(responsable, commerce, "REFUS_COMMERCE",
                    Map.of("motif", req.getMotifRefus() != null ? req.getMotifRefus() : ""), null);
        }

        return toResponse(commerce);
    }

    // ─── SCAN QR ───────────────────────────────────────────────
    @Transactional
    public CommerceResponse scannerQr(String valeurQr, BigDecimal lat,
                                      BigDecimal lng, Utilisateur scanneur) {
        Optional<QrCode> qrOpt = qrCodeRepository.findByValeurUnique(valeurQr);

        if (qrOpt.isEmpty()) {
            enregistrerScan(null, scanneur, ResultatScan.QR_INVALIDE, lat, lng);
            throw new ResourceNotFoundException("QR Code invalide ou non reconnu");
        }

        QrCode qr = qrOpt.get();
        Commerce commerce = qr.getCommerce();
        int annee = Year.now().getValue();

        ResultatScan resultat;
        if (commerce.getStatut() == StatutCommerce.SUSPENDU) {
            resultat = ResultatScan.SUSPENDU;
        } else if (!paiementRepository.existsByCommerceIdAndAnnee(commerce.getId(), annee)) {
            resultat = ResultatScan.NON_PAYE;
            notificationService.envoyerAuxResponsables(commerce,
                    TypeNotification.PAIEMENT_MANQUANT,
                    "⚠️ Paiement manquant : " + commerce.getNomCommerce() + " — Année " + annee);
        } else {
            resultat = ResultatScan.OK;
        }

        enregistrerScan(commerce, scanneur, resultat, lat, lng);
        logService.log(scanneur, commerce, "SCAN_QR",
                Map.of("resultat", resultat.name()), null);

        return toResponse(commerce);
    }

    // ─── LISTES ────────────────────────────────────────────────
    public List<CommerceResponse> getAll() {
        return commerceRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<CommerceResponse> getByProvince(UUID provinceId) {
        return commerceRepository.findByProvinceId(provinceId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<CommerceResponse> getEnAttente(UUID provinceId) {
        return commerceRepository.findEnAttenteByProvince(provinceId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public CommerceResponse getById(UUID id) {
        return toResponse(getCommerceById(id));
    }

    // ─── SUSPENSION ────────────────────────────────────────────
    @Transactional
    public void suspendre(UUID id, Utilisateur admin) {
        Commerce commerce = getCommerceById(id);
        commerce.setStatut(StatutCommerce.SUSPENDU);
        commerceRepository.save(commerce);
        logService.log(admin, commerce, "SUSPENSION_COMMERCE",
                Map.of("nom", commerce.getNomCommerce()), null);
    }

    // ─── HELPERS PRIVÉS ────────────────────────────────────────
    private Commerce getCommerceById(UUID id) {
        return commerceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commerce introuvable : " + id));
    }

    private void enregistrerScan(Commerce commerce, Utilisateur scanneur,
                                 ResultatScan resultat, BigDecimal lat, BigDecimal lng) {
        ScanQr scan = ScanQr.builder()
                .commerce(commerce)
                .scannePar(scanneur)
                .resultat(resultat)
                .latitude(lat)
                .longitude(lng)
                .build();
        scanQrRepository.save(scan);
    }

    private String sauvegarderFichier(MultipartFile file, String sousRep) throws IOException {
        Path dir = Paths.get(uploadDir, sousRep);
        Files.createDirectories(dir);
        String nom = UUID.randomUUID() + "_" + file.getOriginalFilename()
                .replaceAll("[^a-zA-Z0-9._-]", "_");
        Path chemin = dir.resolve(nom);
        Files.write(chemin, file.getBytes());
        return "/files/" + sousRep + "/" + nom;
    }

    // ─── MAPPING VERS DTO ──────────────────────────────────────
    public CommerceResponse toResponse(Commerce c) {
        int annee = Year.now().getValue();
        boolean paye = paiementRepository.existsByCommerceIdAndAnnee(c.getId(), annee);
        BigDecimal montant = null;
        if (paye) {
            montant = paiementRepository.findByCommerceIdAndAnnee(c.getId(), annee)
                    .map(Paiement::getMontant).orElse(null);
        }

        Optional<QrCode> qr = qrCodeRepository.findByCommerceId(c.getId());

        return CommerceResponse.builder()
                .id(c.getId())
                .nomCommerce(c.getNomCommerce())
                .typeActivite(c.getTypeActivite())
                .description(c.getDescription())
                .statut(c.getStatut())
                .adresse(c.getAdresse())
                .latitude(c.getLatitude())
                .longitude(c.getLongitude())
                .photosUrls(c.getPhotosUrls())
                .motifRefus(c.getMotifRefus())
                .dateEnregistrement(c.getDateEnregistrement())
                .dateValidation(c.getDateValidation())
                .proprietaireId(c.getProprietaire().getId())
                .proprietaireNom(c.getProprietaire().getNomComplet())
                .proprietaireCin(c.getProprietaire().getNumeroCin())
                .proprietairePhotoUrl(c.getProprietaire().getPhotoCinUrl())
                .provinceId(c.getProvince().getId())
                .provinceNom(c.getProvince().getNom())
                .agentId(c.getAgent().getId())
                .agentNom(c.getAgent().getNom() + " " + c.getAgent().getPrenom())
                .responsableId(c.getResponsable() != null ? c.getResponsable().getId() : null)
                .responsableNom(c.getResponsable() != null
                        ? c.getResponsable().getNom() + " " + c.getResponsable().getPrenom() : null)
                .qrValeur(qr.map(QrCode::getValeurUnique).orElse(null))
                .qrStatut(qr.map(q -> q.getStatut().name()).orElse(null))
                .payeAnneeCourante(paye)
                .montantPaye(montant)
                .build();
    }
}