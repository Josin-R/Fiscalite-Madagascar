import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { commerceApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { StatutBadge } from '../../components/StatutBadge'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, Eye, ArrowLeft } from 'lucide-react'

export default function ValidationCommercePage() {
  const { provinceId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [commerces, setCommerces] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // { commerce, action: 'valider'|'refuser' }
  const [motif, setMotif] = useState('')
  const [processing, setProcessing] = useState(false)

  const load = async () => {
    try {
      const res = await commerceApi.getEnAttente(provinceId)
      setCommerces(res.data)
    } catch {
      toast.error('Erreur chargement')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [provinceId])

  const handleAction = async () => {
    if (!modal) return
    setProcessing(true)
    try {
      const approuve = modal.action === 'valider'
      await commerceApi.valider(modal.commerce.id, {
        approuve,
        motifRefus: approuve ? null : motif
      })
      toast.success(approuve ? '✅ Commerce validé ! QR Code généré.' : '❌ Commerce refusé.')
      setModal(null)
      setMotif('')
      load()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la validation')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Validation des commerces</h2>
          <p className="text-sm text-gray-500">
            {commerces.length} commerce(s) en attente de validation
          </p>
        </div>
      </div>

      {commerces.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">✅</p>
          <p className="font-medium">Tous les commerces ont été traités</p>
        </div>
      ) : (
        <div className="space-y-4">
          {commerces.map(c => (
            <div key={c.id} className="card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{c.nomCommerce}</h3>
                  <p className="text-sm text-gray-500">{c.typeActivite} — {c.provinceNom}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Enregistré le {new Date(c.dateEnregistrement).toLocaleDateString('fr-FR')}
                    {' '} par {c.agentNom}
                  </p>
                </div>
                <StatutBadge statut={c.statut} />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 rounded-xl p-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Propriétaire</p>
                  <p className="font-medium text-gray-700">{c.proprietaireNom}</p>
                  <p className="text-gray-500 text-xs">CIN : {c.proprietaireCin}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Localisation</p>
                  <p className="font-medium text-gray-700">{c.adresse || '—'}</p>
                  {c.latitude && (
                    <p className="text-gray-500 text-xs">
                      GPS : {Number(c.latitude).toFixed(4)}, {Number(c.longitude).toFixed(4)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => navigate(`/commerces/${c.id}`)}
                  className="btn-secondary text-sm flex items-center gap-1"
                >
                  <Eye size={15} /> Voir détail
                </button>
                <button
                  onClick={() => { setModal({ commerce: c, action: 'valider' }); setMotif('') }}
                  className="btn-success text-sm flex items-center gap-1"
                >
                  <CheckCircle size={15} /> Valider
                </button>
                <button
                  onClick={() => { setModal({ commerce: c, action: 'refuser' }); setMotif('') }}
                  className="btn-danger text-sm flex items-center gap-1"
                >
                  <XCircle size={15} /> Refuser
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal validation/refus */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              {modal.action === 'valider' ? '✅ Valider ce commerce ?' : '❌ Refuser ce commerce ?'}
            </h3>
            <p className="text-sm text-gray-600">
              Commerce : <strong>{modal.commerce.nomCommerce}</strong>
            </p>
            {modal.action === 'valider' && (
              <div className="bg-success-50 border border-success-200 rounded-lg p-3 text-sm text-success-700">
                Un QR Code unique sera automatiquement généré après validation.
              </div>
            )}
            {modal.action === 'refuser' && (
              <div className="form-group">
                <label className="form-label">Motif du refus *</label>
                <textarea
                  value={motif}
                  onChange={e => setMotif(e.target.value)}
                  rows={3}
                  placeholder="Expliquez la raison du refus..."
                  className="resize-none"
                />
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
              <button
                onClick={handleAction}
                disabled={processing || (modal.action === 'refuser' && !motif.trim())}
                className={modal.action === 'valider' ? 'btn-success' : 'btn-danger'}
              >
                {processing
                  ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : modal.action === 'valider' ? 'Confirmer validation' : 'Confirmer refus'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
