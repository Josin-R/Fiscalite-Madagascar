import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { commerceApi, paiementApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import {
  CreditCard, ArrowLeft, Download, CheckCircle,
  Store, Calendar, DollarSign, Receipt, FileText, Printer
} from 'lucide-react'

export default function EnregistrerPaiementPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const [form, setForm] = useState({
    commerceId: searchParams.get('commerceId') || '',
    montant:    '',
    annee:      new Date().getFullYear(),
  })
  const [commerce,   setCommerce]   = useState(null)
  const [paiement,   setPaiement]   = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (form.commerceId) {
      commerceApi.getById(form.commerceId)
        .then(r => setCommerce(r.data))
        .catch(() => setCommerce(null))
    }
  }, [form.commerceId])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.commerceId) { toast.error('ID du commerce obligatoire'); return }
    if (!form.montant)    { toast.error('Montant obligatoire'); return }
    if (!form.annee)      { toast.error('Année obligatoire'); return }

    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/paiements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          commerceId: form.commerceId,
          montant:    parseFloat(form.montant),
          annee:      parseInt(form.annee),
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || `Erreur ${res.status}`)
      }
      const data = await res.json()
      setPaiement(data)
      toast.success('✅ Paiement enregistré avec succès !')
    } catch (err) {
      toast.error(err.message || "Erreur lors de l'enregistrement")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDownloadRecu = async () => {
    if (!paiement?.id) return
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/paiements/${paiement.id}/recu`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Erreur téléchargement')
      const blob = await res.blob()
      const url  = window.URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url; a.download = `recu-${paiement.numeroRecu}.pdf`; a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Reçu téléchargé !')
    } catch {
      toast.error('Erreur téléchargement du reçu')
    }
  }

  const handleImprimerRecu = async () => {
    if (!paiement?.id) return
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/paiements/${paiement.id}/recu`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url  = window.URL.createObjectURL(blob)
      const win  = window.open(url, '_blank')
      if (win) setTimeout(() => win.print(), 1000)
    } catch {
      toast.error('Erreur impression du reçu')
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-5 animate-fade-in">

      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
          style={{ color: '#7A9088' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F7F5F0'; e.currentTarget.style.color = '#1A2744' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7A9088' }}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="section-title">Enregistrer un paiement</h2>
          <p className="text-sm" style={{ color: '#7A9088' }}>Paiement de patente annuelle</p>
        </div>
      </div>

      {/* ── Succès ── */}
      {paiement ? (
        <div className="card text-center space-y-5 py-8">
          {/* Icône succès */}
          <div
            className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: '#1A2744', boxShadow: '0 6px 24px rgba(26,39,68,0.25)' }}
          >
            <CheckCircle size={36} color="#fff" />
          </div>

          <div>
            <p className="text-2xl font-bold" style={{ fontFamily: "'Syne', sans-serif", color: '#0F1C38' }}>
              Paiement enregistré !
            </p>
            <p className="text-sm mt-1" style={{ color: '#7A9088' }}>Numéro de reçu :</p>
            <div className="inline-block rounded-xl px-4 py-2 mt-2"
              style={{ background: '#F7F5F0', border: '1px solid #E0DDD6' }}>
              <p className="font-mono text-sm font-bold" style={{ color: '#1A2744' }}>
                {paiement.numeroRecu}
              </p>
            </div>
          </div>

          {/* Montant highlight — vert succès */}
          <div className="rounded-2xl p-5"
            style={{ background: 'linear-gradient(135deg, #1B5235 0%, #2D7A4F 100%)' }}>
            <p className="text-3xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              {Number(paiement.montant).toLocaleString('fr-MG')} Ar
            </p>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.70)' }}>
              Patente — Année {paiement.annee}
            </p>
          </div>

          {/* Actions reçu */}
          <div className="rounded-xl p-4 space-y-3" style={{ background: '#F7F5F0', border: '1px solid #E0DDD6' }}>
            <p className="text-sm font-semibold" style={{ color: '#3D5A4A' }}>
              <Receipt size={14} className="inline mr-1" />
              Reçu officiel disponible
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={handleDownloadRecu} className="btn-primary">
                <Download size={16} /> Télécharger le reçu PDF
              </button>
              <button onClick={handleImprimerRecu} className="btn-secondary">
                <Printer size={16} /> Voir / Imprimer
              </button>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate(`/app/commerces/${form.commerceId}`)}
              className="btn-secondary"
            >
              Voir la fiche commerce
            </button>
            <button
              onClick={() => { setPaiement(null); setForm(p => ({ ...p, montant: '' })) }}
              className="text-sm underline"
              style={{ color: '#7A9088' }}
            >
              Nouveau paiement
            </button>
          </div>
        </div>

      ) : (
        /* ── Formulaire ── */
        <form onSubmit={handleSubmit} className="card space-y-5">

          {/* ID Commerce */}
          <div className="form-group">
            <label className="form-label">ID du commerce *</label>
            <input
              type="text"
              placeholder="Coller l'UUID du commerce ici"
              value={form.commerceId}
              onChange={e => {
                setForm(p => ({ ...p, commerceId: e.target.value }))
                setCommerce(null)
              }}
              className="font-mono text-sm"
              required
            />
            <p className="text-xs mt-1" style={{ color: '#7A9088' }}>
              💡 Accessible depuis la fiche du commerce → bouton "Paiement"
            </p>
          </div>

          {/* Commerce trouvé */}
          {commerce && (
            <div
              className="rounded-xl p-4 space-y-1"
              style={{
                background: commerce.statut === 'VALIDE' ? '#F7F5F0' : '#FEF3E2',
                border: `1.5px solid ${commerce.statut === 'VALIDE' ? '#E0DDD6' : '#F5D9A0'}`,
              }}
            >
              <div className="flex items-center gap-2">
                <Store size={16} style={{ color: '#1A2744', flexShrink: 0 }} />
                <p className="font-bold text-sm" style={{ color: '#0F1C38' }}>{commerce.nomCommerce}</p>
              </div>
              <p className="text-xs" style={{ color: '#3D5A4A' }}>
                {commerce.typeActivite} — {commerce.provinceNom}
              </p>
              <p className="text-xs" style={{ color: '#3D5A4A' }}>
                Propriétaire : {commerce.proprietaireNom}
              </p>
              {commerce.statut !== 'VALIDE' && (
                <p className="text-xs font-medium mt-1" style={{ color: '#8B4E00' }}>
                  ⚠️ Commerce non validé — statut : {commerce.statut}
                </p>
              )}
              {commerce.payeAnneeCourante && (
                <p className="text-xs font-medium mt-1" style={{ color: '#D97A00' }}>
                  ⚠️ Déjà payé pour {new Date().getFullYear()}
                </p>
              )}
            </div>
          )}

          {/* Montant */}
          <div className="form-group">
            <label className="form-label">
              <DollarSign size={14} className="inline mr-1" />
              Montant (Ariary) *
            </label>
            <input
              type="number" min="1" step="1" placeholder="Ex: 150000"
              value={form.montant}
              onChange={e => setForm(p => ({ ...p, montant: e.target.value }))}
              required
            />
            {form.montant && (
              <p className="text-xs mt-1 font-semibold" style={{ color: '#1A2744' }}>
                = {Number(form.montant).toLocaleString('fr-MG')} Ar
              </p>
            )}
          </div>

          {/* Année */}
          <div className="form-group">
            <label className="form-label">
              <Calendar size={14} className="inline mr-1" />
              Année fiscale *
            </label>
            <input
              type="number" min="2000" max="2100"
              value={form.annee}
              onChange={e => setForm(p => ({ ...p, annee: e.target.value }))}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-cta w-full py-3"
            disabled={submitting || !commerce || commerce.statut !== 'VALIDE'}
          >
            {submitting
              ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : <CreditCard size={18} />}
            {submitting ? 'Enregistrement...' : 'Enregistrer le paiement'}
          </button>

          {commerce && commerce.statut !== 'VALIDE' && (
            <p className="text-xs text-center" style={{ color: '#C8102E' }}>
              ❌ Seuls les commerces validés peuvent effectuer un paiement
            </p>
          )}
        </form>
      )}
    </div>
  )
}