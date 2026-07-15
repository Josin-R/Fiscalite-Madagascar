// ── StatCard ────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'primary', sub, trend }) {
  const themes = {
    // Navy institutionnel — tableau de bord principal
    primary: {
      bg:        'linear-gradient(135deg, #1A2744 0%, #243558 100%)',
      iconBg:    'rgba(255,255,255,0.14)',
      iconColor: '#fff',
      text:      '#fff',
      sub:       'rgba(255,255,255,0.60)',
      isDark:    true,
    },
    // Vert — validé / payé / succès
    success: {
      bg:        'linear-gradient(135deg, #1B5235 0%, #2D7A4F 100%)',
      iconBg:    'rgba(255,255,255,0.14)',
      iconColor: '#fff',
      text:      '#fff',
      sub:       'rgba(255,255,255,0.60)',
      isDark:    true,
    },
    // Rouge — alerte / impayé
    danger: {
      bg:        '#fff',
      iconBg:    '#FCEAED',
      iconColor: '#C8102E',
      text:      '#0F1C38',
      sub:       '#7A9088',
      border:    '#F5B8C2',
      isDark:    false,
    },
    // Ambre — en attente / avertissement
    warning: {
      bg:        '#fff',
      iconBg:    '#FEF3E2',
      iconColor: '#D97A00',
      text:      '#0F1C38',
      sub:       '#7A9088',
      border:    '#F5D9A0',
      isDark:    false,
    },
    // Or — chiffre d'affaires / montants
    gold: {
      bg:        'linear-gradient(135deg, #A35C00 0%, #D97A00 100%)',
      iconBg:    'rgba(255,255,255,0.16)',
      iconColor: '#fff',
      text:      '#fff',
      sub:       'rgba(255,255,255,0.60)',
      isDark:    true,
    },
    // Rouge brand — CTA / actions urgentes
    red: {
      bg:        'linear-gradient(135deg, #8B0A1F 0%, #C8102E 100%)',
      iconBg:    'rgba(255,255,255,0.14)',
      iconColor: '#fff',
      text:      '#fff',
      sub:       'rgba(255,255,255,0.60)',
      isDark:    true,
    },
  }

  const t = themes[color] || themes.primary

  return (
    <div
      className="rounded-2xl p-5 relative overflow-hidden animate-fade-in-up"
      style={{
        background: t.bg,
        border:     `1px solid ${t.border || (t.isDark ? 'transparent' : '#E0DDD6')}`,
        boxShadow:  t.isDark
          ? '0 4px 18px rgba(26,39,68,0.20)'
          : '0 1px 6px rgba(26,39,68,0.05)',
      }}
    >
      {/* Cercle décoratif pour cartes sombres */}
      {t.isDark && (
        <div
          className="absolute -top-5 -right-5 w-24 h-24 rounded-full pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        />
      )}

      <div className="flex items-start justify-between gap-3 relative">
        <div>
          <p
            className="text-sm font-medium mb-1"
            style={{ color: t.isDark ? 'rgba(255,255,255,0.70)' : '#3D5A4A' }}
          >
            {label}
          </p>
          <p
            className="text-2xl font-bold leading-tight"
            style={{ color: t.text, fontFamily: "'Syne', sans-serif" }}
          >
            {value ?? '—'}
          </p>
          {sub && (
            <p className="text-xs mt-1.5" style={{ color: t.sub }}>
              {sub}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: t.iconBg, color: t.iconColor }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  )
}

// ── StatutBadge ─────────────────────────────────────────────────
export function StatutBadge({ statut }) {
  const map = {
    VALIDE: {
      label: '✅ Validé',
      style: { background: '#E8F3EC', color: '#1B5235', border: '1px solid #B8D9C4' },
    },
    EN_ATTENTE: {
      label: '⏳ En attente',
      style: { background: '#FEF3E2', color: '#8B4E00', border: '1px solid #F5D9A0' },
    },
    REFUSE: {
      label: '❌ Refusé',
      style: { background: '#FCEAED', color: '#8B0A1F', border: '1px solid #F5B8C2' },
    },
    SUSPENDU: {
      label: '⛔ Suspendu',
      style: { background: '#F0EFE8', color: '#4A4A45', border: '1px solid #D0CFC8' },
    },
  }

  const { label, style } = map[statut] || map['EN_ATTENTE']

  return (
    <span
      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
      style={style}
    >
      {label}
    </span>
  )
}