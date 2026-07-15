package com.fiscalite.service;

import com.fiscalite.dto.StatistiqueResponse;
import com.fiscalite.entity.Province;
import com.fiscalite.enums.StatutCommerce;
import com.fiscalite.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Year;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatistiqueService {

    private final CommerceRepository  commerceRepository;
    private final PaiementRepository  paiementRepository;
    private final ProvinceRepository  provinceRepository;

    public StatistiqueResponse getStats() {
        int annee = Year.now().getValue();

        // Utiliser countByProvinceAndStatut qui est déjà corrigé
        long total     = commerceRepository.count();
        long valides   = commerceRepository.findByStatut(StatutCommerce.VALIDE).size();
        long enAttente = commerceRepository.findByStatut(StatutCommerce.EN_ATTENTE).size();
        long refuses   = commerceRepository.findByStatut(StatutCommerce.REFUSE).size();
        long suspendus = commerceRepository.findByStatut(StatutCommerce.SUSPENDU).size();

        BigDecimal montantTotal = paiementRepository.sumMontantByAnnee(annee);
        long paiements = paiementRepository.findAll().stream()
                .filter(p -> p.getAnnee() == annee).count();

        List<Province> provinces = provinceRepository.findAll();

        List<StatistiqueResponse.StatParProvince> parProvince = provinces.stream()
                .map(pv -> StatistiqueResponse.StatParProvince.builder()
                        .provinceNom(pv.getNom())
                        .totalCommerces(commerceRepository.countByProvince(pv.getId()))
                        .commercesValides(
                                commerceRepository.countByProvinceAndStatut(pv.getId(), StatutCommerce.VALIDE))
                        .paiements(
                                paiementRepository.countByProvinceAndAnnee(pv.getId(), annee))
                        .montantTotal(
                                paiementRepository.sumMontantByProvinceAndAnnee(pv.getId(), annee))
                        .build())
                .collect(Collectors.toList());

        return StatistiqueResponse.builder()
                .totalCommerces(total)
                .commercesValides(valides)
                .commercesEnAttente(enAttente)
                .commercesRefuses(refuses)
                .commercesSuspendu(suspendus)
                .paiementsAnnee(paiements)
                .montantTotalAnnee(montantTotal != null ? montantTotal : BigDecimal.ZERO)
                .annee(annee)
                .parProvince(parProvince)
                .build();
    }
}