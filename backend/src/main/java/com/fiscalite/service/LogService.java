package com.fiscalite.service;

import com.fiscalite.entity.Commerce;
import com.fiscalite.entity.LogAction;
import com.fiscalite.entity.Utilisateur;
import com.fiscalite.repository.LogActionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LogService {

    private final LogActionRepository logActionRepository;

    public void log(Utilisateur utilisateur, Commerce commerce, String action,
                    Map<String, Object> details, String ip) {
        // Convertir la Map en texte JSON simple
        String detailsStr = mapToString(details);

        LogAction log = LogAction.builder()
                .utilisateur(utilisateur)
                .commerce(commerce)
                .action(action)
                .details(detailsStr)
                .ipAddress(ip)
                .build();
        logActionRepository.save(log);
    }

    public void log(Utilisateur utilisateur, String action, Map<String, Object> details) {
        log(utilisateur, null, action, details, null);
    }

    public Page<LogAction> getAll(Pageable pageable) {
        return logActionRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<LogAction> getByCommerce(UUID commerceId, Pageable pageable) {
        return logActionRepository.findByCommerceIdOrderByCreatedAtDesc(commerceId, pageable);
    }

    // Convertit Map en texte lisible sans Jackson
    private String mapToString(Map<String, Object> map) {
        if (map == null || map.isEmpty()) return "{}";
        StringBuilder sb = new StringBuilder("{");
        map.forEach((k, v) ->
                sb.append("\"").append(k).append("\":\"")
                        .append(v != null ? v.toString() : "").append("\",")
        );
        if (sb.length() > 1) sb.setLength(sb.length() - 1);
        sb.append("}");
        return sb.toString();
    }
}