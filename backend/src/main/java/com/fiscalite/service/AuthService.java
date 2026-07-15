package com.fiscalite.service;

import com.fiscalite.dto.LoginRequest;
import com.fiscalite.dto.LoginResponse;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.repository.UtilisateurRepository;
import com.fiscalite.security.JwtUtil;
import com.fiscalite.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UtilisateurRepository utilisateurRepository;
    private final UserDetailsServiceImpl userDetailsService;
    private final JwtUtil jwtUtil;

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getMotDePasse())
        );

        Utilisateur user = utilisateurRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (!user.getActif()) {
            throw new IllegalArgumentException("Compte désactivé. Contactez votre administrateur.");
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());

        String provinceId = user.getProvince() != null ? user.getProvince().getId().toString() : null;
        String token = jwtUtil.generateToken(userDetails, user.getRole().name(), provinceId);

        return LoginResponse.builder()
            .token(token)
            .role(user.getRole().name())
            .nom(user.getNom())
            .prenom(user.getPrenom())
            .email(user.getEmail())
            .userId(user.getId())
            .provinceId(user.getProvince() != null ? user.getProvince().getId() : null)
            .provinceNom(user.getProvince() != null ? user.getProvince().getNom() : null)
            .build();
    }
}
