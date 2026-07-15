package com.fiscalite.controller;

import com.fiscalite.dto.StatistiqueResponse;
import com.fiscalite.service.StatistiqueService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/statistiques")
@RequiredArgsConstructor
public class StatistiqueController {

    private final StatistiqueService statistiqueService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','RESPONSABLE')")
    public ResponseEntity<StatistiqueResponse> getStats() {
        return ResponseEntity.ok(statistiqueService.getStats());
    }
}
