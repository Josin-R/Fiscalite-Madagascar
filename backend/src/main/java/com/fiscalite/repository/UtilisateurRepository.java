package com.fiscalite.repository;

import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, UUID> {
    Optional<Utilisateur> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Utilisateur> findByProvinceId(UUID provinceId);
    List<Utilisateur> findByRole(Role role);
    List<Utilisateur> findByProvinceIdAndRole(UUID provinceId, Role role);
}
