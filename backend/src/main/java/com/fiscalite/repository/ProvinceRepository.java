// ========== ProvinceRepository.java ==========
package com.fiscalite.repository;

import com.fiscalite.entity.Province;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ProvinceRepository extends JpaRepository<Province, UUID> {
    Optional<Province> findByCode(String code);
    Optional<Province> findByNom(String nom);
}
