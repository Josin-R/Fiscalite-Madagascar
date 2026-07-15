package com.fiscalite.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder
public class StatistiqueResponse {
    private long totalCommerces;
    private long commercesValides;
    private long commercesEnAttente;
    private long commercesRefuses;
    private long commercesSuspendu;
    private long paiementsAnnee;
    private BigDecimal montantTotalAnnee;
    private int annee;
    private List<StatParProvince> parProvince;

    @Data @Builder
    public static class StatParProvince {
        private String provinceNom;
        private long totalCommerces;
        private long commercesValides;
        private long paiements;
        private BigDecimal montantTotal;
    }
}
