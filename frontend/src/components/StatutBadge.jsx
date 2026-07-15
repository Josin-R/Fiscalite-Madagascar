export function StatutBadge({ statut }) {
  const map = {
    VALIDE:     { cls: 'badge-valide',   label: '✅ Validé' },
    EN_ATTENTE: { cls: 'badge-attente',  label: '⏳ En attente' },
    REFUSE:     { cls: 'badge-refuse',   label: '❌ Refusé' },
    SUSPENDU:   { cls: 'badge-suspendu', label: '⛔ Suspendu' },
  }
  const { cls, label } = map[statut] || { cls: 'badge-attente', label: statut }
  return <span className={cls}>{label}</span>
}
