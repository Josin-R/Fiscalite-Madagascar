package com.fiscalite.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.util.UUID;

@Data
public class PaiementRequest {
    @NotNull
    private UUID commerceId;
    @NotNull @Positive
    private BigDecimal montant;
    @NotNull @Min(2000) @Max(2100)
    private Integer annee;
}
