package com.fiscalite.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.UUID;

@Data
public class ValidationRequest {
    private boolean approuve;
    private String motifRefus;
}
