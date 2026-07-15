import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { commerceApi } from '../../api'
import toast from 'react-hot-toast'
import { ArrowLeft, Download, FileText } from 'lucide-react'

export default function HistoriquePaiementPage() {
  const { commerceId } = useParams()
  const navigate = useNavigate()
  const [paiements, setPaiements] = useState([])
  const [commerce,  setCommerce]  = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const token   = localStorage.getItem('token')
    const headers = { Authorization: `Bearer ${token}` }

    Promise.all([
      fetch(`/api/paiements/commerce/${commerceId}`, { headers })
        .then(r => r.ok ? r.json() : []),
      commerceApi.getById(commerceId)
        .then(r => r.data)
        .catch(() => null),
    ])
    .then(([p, c]) => {
      setPaiements(Array.isArray(p) ? p : [])
      setCommerce(c)
    })
    .catch(() => toast.error('Erreur chargement'))
    .finally(() => setLoading(false))
  }, [commerceId])

  const handleDownload = async (paiementId, numeroRecu) => {
    try {
      const token = localStorage.getItem('token')
      const res   = await fetch(`/api/paiements/${paiementId}/recu`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url  = window.URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `recu-${numeroRecu}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      toast.error('Erreur téléchargement du reçu')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
          <ArrowLeft size={20}/>
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Historique des paiements</h2>
          {commerce && (
            <p className="text-sm text-gray-500">
              {commerce.nomCommerce} — {commerce.provinceNom}
            </p>
          )}
        </div>
      </div>

      {paiements.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FileText size={40} className="mx-auto mb-3 opacity-30"/>
          <p className="font-medium">Aucun paiement enregistré</p>
          <p className="text-sm mt-1">Ce commerce n'a pas encore de paiement de patente</p>
        </div>
      ) : (
        <div className="space-y-3">
          {paiements.map(p => (
            <div key={p.id} className="card flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                {/* Montant et année */}
                <div className="flex items-center gap-3">
                  <span className="font-bold text-green-700 text-xl">
                    {Number(p.montant).toLocaleString('fr-MG')} Ar
                  </span>
                  <span className="bg-primary-100 text-primary-700 text-xs px-2.5 py-1 rounded-full font-bold">
                    {p.annee}
                  </span>
                </div>
                {/* Numéro de reçu */}
                <p className="font-mono text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                  📄 {p.numeroRecu}
                </p>
                {/* Date et enregistré par */}
                <p className="text-xs text-gray-400">
                  {p.datePaiement
                    ? new Date(p.datePaiement).toLocaleDateString('fr-FR', {
                        day:'2-digit', month:'long', year:'numeric',
                        hour:'2-digit', minute:'2-digit'
                      })
                    : '—'}
                </p>
                {p.enregistreParNom && (
                  <p className="text-xs text-gray-400">
                    Enregistré par : {p.enregistreParNom}
                  </p>
                )}
              </div>

              {/* Bouton télécharger */}
              <button
                onClick={() => handleDownload(p.id, p.numeroRecu)}
                className="btn-secondary text-sm flex items-center gap-2 flex-shrink-0"
              >
                <Download size={15}/> Reçu PDF
              </button>
            </div>
          ))}

          {/* Total */}
          <div className="card bg-green-50 border border-green-200">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700">Total des paiements</span>
              <span className="font-bold text-green-700 text-lg">
                {paiements
                  .reduce((sum, p) => sum + Number(p.montant), 0)
                  .toLocaleString('fr-MG')} Ar
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}