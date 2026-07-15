package com.fiscalite.controller;

import com.fiscalite.entity.LogAction;
import com.fiscalite.repository.LogActionRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogActionRepository logActionRepository;

    @GetMapping("/commerce/{commerceId}")
    public ResponseEntity<Page<LogDto>> getByCommerce(
            @PathVariable UUID commerceId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<LogAction> logs = logActionRepository
                .findByCommerceIdOrderByCreatedAtDesc(commerceId, pageable);

        List<LogDto> dtos = logs.getContent().stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(new PageImpl<>(dtos, pageable, logs.getTotalElements()));
    }

    @GetMapping
    public ResponseEntity<Page<LogDto>> getAll(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<LogAction> logs = logActionRepository.findAllByOrderByCreatedAtDesc(pageable);

        List<LogDto> dtos = logs.getContent().stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(new PageImpl<>(dtos, pageable, logs.getTotalElements()));
    }

    private LogDto toDto(LogAction log) {
        return LogDto.builder()
                .id(log.getId())
                .action(log.getAction())
                .details(log.getDetails() != null ? log.getDetails().toString() : null)
                .ipAddress(log.getIpAddress())
                .createdAt(log.getCreatedAt())
                .utilisateurNom(log.getUtilisateur() != null
                        ? log.getUtilisateur().getNom() + " " + log.getUtilisateur().getPrenom()
                        : null)
                .utilisateurRole(log.getUtilisateur() != null
                        ? log.getUtilisateur().getRole().name()
                        : null)
                .build();
    }

    @Data @Builder @AllArgsConstructor
    public static class LogDto {
        private UUID          id;
        private String        action;
        private String        details;
        private String        ipAddress;
        private LocalDateTime createdAt;
        private String        utilisateurNom;
        private String        utilisateurRole;
    }
}