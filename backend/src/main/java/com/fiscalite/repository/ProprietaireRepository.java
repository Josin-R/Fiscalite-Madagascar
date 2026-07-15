package com.fiscalite.repository;

import com.fiscalite.entity.Proprietaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ProprietaireRepository extends JpaRepository<Proprietaire, UUID> {
    Optional<Proprietaire> findByNumeroCin(String numeroCin);
    boolean existsByNumeroCin(String numeroCin);
}
