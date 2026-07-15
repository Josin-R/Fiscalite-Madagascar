package com.fiscalite.controller;

import com.fiscalite.repository.ProvinceRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/provinces")
@RequiredArgsConstructor
public class ProvinceController {

    private final ProvinceRepository provinceRepository;

    @GetMapping
    public ResponseEntity<List<ProvinceDto>> getAll() {
        List<ProvinceDto> provinces = provinceRepository.findAll()
                .stream()
                .map(p -> new ProvinceDto(p.getId(), p.getNom(), p.getCode()))
                .sorted((a, b) -> a.getCode().compareTo(b.getCode()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(provinces);
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class ProvinceDto {
        private UUID id;
        private String nom;
        private String code;
    }
}