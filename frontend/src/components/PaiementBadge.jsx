export function PaiementBadge({ paye, montant }) {
  if (paye) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-success-100 text-success-700">
        ✅ Payé {montant ? `— ${Number(montant).toLocaleString('fr-MG')} Ar` : ''}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-danger-100 text-danger-700">
      ❌ Non payé
    </span>
  )
}
