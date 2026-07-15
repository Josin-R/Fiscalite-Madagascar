package com.fiscalite.service;

import com.fiscalite.dto.UtilisateurRequest;
import com.fiscalite.entity.Province;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.enums.Role;
import com.fiscalite.exception.ResourceNotFoundException;
import com.fiscalite.repository.ProvinceRepository;
import com.fiscalite.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final ProvinceRepository provinceRepository;
    private final PasswordEncoder passwordEncoder;

    public Utilisateur creer(UtilisateurRequest req, Utilisateur createdBy) {
        if (utilisateurRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email déjà utilisé : " + req.getEmail());
        }

        Province province = null;
        if (req.getProvinceId() != null) {
            province = provinceRepository.findById(req.getProvinceId())
                .orElseThrow(() -> new ResourceNotFoundException("Province introuvable"));
        }

        if (req.getRole() != Role.SUPER_ADMIN && province == null) {
            throw new IllegalArgumentException("Province obligatoire pour ce rôle");
        }

        Utilisateur user = Utilisateur.builder()
            .nom(req.getNom())
            .prenom(req.getPrenom())
            .email(req.getEmail())
            .motDePasse(passwordEncoder.encode(req.getMotDePasse()))
            .role(req.getRole())
            .province(province)
            .createdBy(createdBy)
            .build();

        return utilisateurRepository.save(user);
    }

    public List<Utilisateur> getAll() {
        return utilisateurRepository.findAll();
    }

    public List<Utilisateur> getByProvince(UUID provinceId) {
        return utilisateurRepository.findByProvinceId(provinceId);
    }

    public Utilisateur getById(UUID id) {
        return utilisateurRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + id));
    }

    public Utilisateur getByEmail(String email) {
        return utilisateurRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + email));
    }

    public void desactiver(UUID id) {
        Utilisateur user = getById(id);
        user.setActif(false);
        utilisateurRepository.save(user);
    }

    public void activer(UUID id) {
        Utilisateur user = getById(id);
        user.setActif(true);
        utilisateurRepository.save(user);
    }

    public Utilisateur save(Utilisateur utilisateur) {
        return utilisateurRepository.save(utilisateur);
    }
}
