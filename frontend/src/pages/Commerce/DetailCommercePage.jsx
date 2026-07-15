import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { commerceApi, qrCodeApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { StatutBadge } from '../../components/StatutBadge'
import { PaiementBadge } from '../../components/PaiementBadge'
import MapView from '../../components/MapView'
import QRCode from 'react-qr-code'
import toast from 'react-hot-toast'
import {
  ArrowLeft, CreditCard, RefreshCw, Printer, Download,
  Info, QrCode, Camera, MapPin, History,
  AlertCircle, Ban, FilePlus, Edit, Trash2,
  Receipt, FileText, Eye, ShieldCheck,
  QrCode as QrIcon, X
} from 'lucide-react'

const BACKEND = 'http://localhost:8080'

function photoUrl(raw) {
  if (!raw) return null
  const url = raw.trim()
  if (url.startsWith('http')) return url
  if (url.startsWith('/files/')) return url
  return '/files' + (url.startsWith('/') ? url : '/' + url)
}

const ACTION_MAP = {
  SCAN_QR:            { icon: QrIcon,      color: '#2D7A4F', bg: '#E8F3EC', label: 'Scan QR Code' },
  ENREGISTREMENT:     { icon: FilePlus,    color: '#1A2744', bg: '#EAF0FA', label: 'Enregistrement' },
  CREATION_COMMERCE:  { icon: FilePlus,    color: '#1A2744', bg: '#EAF0FA', label: 'Création commerce' },
  VALIDATION:         { icon: ShieldCheck, color: '#1B5235', bg: '#E8F3EC', label: 'Validation' },
  VALIDATION_COMMERCE:{ icon: ShieldCheck, color: '#1B5235', bg: '#E8F3EC', label: 'Validation' },
  REFUS:              { icon: AlertCircle, color: '#C8102E', bg: '#FCEAED', label: 'Refus' },
  REFUS_COMMERCE:     { icon: AlertCircle, color: '#C8102E', bg: '#FCEAED', label: 'Refus' },
  SUSPENSION:         { icon: Ban,         color: '#D97A00', bg: '#FEF3E2', label: 'Suspension' },
  SUSPENSION_COMMERCE:{ icon: Ban,         color: '#D97A00', bg: '#FEF3E2', label: 'Suspension' },
  PAIEMENT:           { icon: CreditCard,  color: '#1A4FAD', bg: '#E6EDF8', label: 'Paiement' },
  MODIFICATION:       { icon: Edit,        color: '#1A2744', bg: '#EAF0FA', label: 'Modification' },
  RENOUVELLEMENT_QR:  { icon: RefreshCw,   color: '#2D7A4F', bg: '#E8F3EC', label: 'Renouvellement QR' },
  SUPPRESSION:        { icon: Trash2,      color: '#C8102E', bg: '#FCEAED', label: 'Suppression' },
}

function parseDetails(details) {
  if (!details) return null
  try {
    const obj = JSON.parse(details)
    return Object.entries(obj).map(([k, v]) => ({ key: k.replace(/_/g, ' '), value: String(v) }))
  } catch {
    return [{ key: 'Détail', value: details }]
  }
}

function HistoriqueItem({ log, index }) {
  const [open, setOpen] = useState(false)
  const action = (log.action || '').toUpperCase()
  const meta = ACTION_MAP[action] || { icon: History, color: '#3D5A4A', bg: '#E8F3EC', label: log.action }
  const Icon = meta.icon
  const details = parseDetails(log.details)
  const hasDetails = details && details.length > 0
  const dateStr = log.createdAt
    ? new Date(log.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div className="relative flex gap-4 animate-fade-in-up" style={{ animationDelay: `${index * 40}ms` }}>
      <div className="flex flex-col items-center">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: meta.bg, color: meta.color }}>
          <Icon size={17} />
        </div>
        <div className="w-px flex-1 mt-1" style={{ background: '#E0DDD6', minHeight: '12px' }} />
      </div>
      <div className="flex-1 mb-3 rounded-xl overflow-hidden" style={{ border: '1px solid #E0DDD6', background: '#fff' }}>
        <div
          className="flex items-center justify-between gap-2 px-4 py-3 cursor-pointer select-none"
          onClick={() => hasDetails && setOpen(o => !o)}
          style={{ background: open ? '#F7F5F0' : '#fff' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm font-semibold" style={{ color: meta.color }}>{meta.label}</span>
            {log.utilisateurNom && (
              <span className="text-xs px-2 py-0.5 rounded-full hidden sm:inline"
                style={{ background: '#F7F5F0', color: '#3D5A4A' }}>
                {log.utilisateurNom}{log.utilisateurRole ? ` · ${log.utilisateurRole}` : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs" style={{ color: '#7A9088' }}>{dateStr}</span>
            {hasDetails && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: meta.bg, color: meta.color }}>
                {open ? '▲' : '▼'}
              </span>
            )}
          </div>
        </div>
        {open && hasDetails && (
          <div className="px-4 py-3 border-t" style={{ borderColor: '#E0DDD6', background: '#FAFAF8' }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {details.map((d, i) => (
                <div key={i} className="flex gap-2 text-xs">
                  <span className="capitalize font-medium" style={{ color: '#3D5A4A', minWidth: '100px', flexShrink: 0 }}>{d.key}</span>
                  <span style={{ color: '#1A1A18' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Modal Reçu ────────────────────────────────────────────────────
function RecuModal({ commerceId, onClose }) {
  const [paiements, setPaiements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(`/api/paiements/commerce/${commerceId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(data => setPaiements(Array.isArray(data) ? data : []))
      .catch(() => setPaiements([]))
      .finally(() => setLoading(false))
  }, [commerceId])

  const handleAction = async (paiementId, numeroRecu, action) => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/paiements/${paiementId}/recu`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      if (action === 'download') {
        const a = document.createElement('a')
        a.href = url; a.download = `recu-${numeroRecu}.pdf`; a.click()
        window.URL.revokeObjectURL(url)
        toast.success('Reçu téléchargé !')
      } else {
        const win = window.open(url, '_blank')
        if (win) setTimeout(() => win.print(), 1200)
      }
    } catch { toast.error('Erreur chargement du reçu') }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,28,56,0.65)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden animate-fade-in-up"
        style={{ background: '#fff', boxShadow: '0 24px 64px rgba(15,28,56,0.25)' }}>

        {/* Header modal */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid #E0DDD6' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: '#E8F3EC' }}>
              <Receipt size={18} style={{ color: '#2D7A4F' }} />
            </div>
            <div>
              <p className="font-bold text-sm" style={{ fontFamily: "'Syne', sans-serif", color: '#0F1C38' }}>
                Reçus de paiement
              </p>
              <p className="text-xs" style={{ color: '#7A9088' }}>Historique des paiements de patente</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
            style={{ color: '#7A9088' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#FCEAED'; e.currentTarget.style.color = '#C8102E' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7A9088' }}>
            <X size={18} />
          </button>
        </div>

        {/* Contenu */}
        <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-7 h-7 border-4 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: '#1A2744', borderTopColor: 'transparent' }} />
            </div>
          ) : paiements.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-3"
                style={{ background: '#F7F5F0' }}>
                <Receipt size={24} style={{ color: '#7A9088' }} />
              </div>
              <p className="font-medium text-sm" style={{ color: '#3D5A4A' }}>Aucun paiement enregistré</p>
              <p className="text-xs mt-1" style={{ color: '#7A9088' }}>Ce commerce n'a pas encore de reçu</p>
            </div>
          ) : (
            paiements.map(p => (
              <div key={p.id} className="rounded-xl p-4"
                style={{ border: '1px solid #E0DDD6', background: '#FAFAF8' }}>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold"
                        style={{ fontFamily: "'Syne', sans-serif", color: '#1A2744' }}>
                        {Number(p.montant).toLocaleString('fr-MG')} Ar
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ background: '#E8F3EC', color: '#1B5235' }}>
                        {p.annee}
                      </span>
                    </div>
                    <p className="font-mono text-xs mt-0.5" style={{ color: '#7A9088' }}>{p.numeroRecu}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#7A9088' }}>
                      {p.datePaiement
                        ? new Date(p.datePaiement).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
                        : '—'}
                      {p.enregistreParNom ? ` · ${p.enregistreParNom}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction(p.id, p.numeroRecu, 'download')}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition-all"
                    style={{ background: '#1A2744', color: '#fff', boxShadow: '0 2px 8px rgba(26,39,68,0.22)' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#0F1C38'}
                    onMouseLeave={e => e.currentTarget.style.background = '#1A2744'}
                  >
                    <Download size={15} /> Télécharger
                  </button>
                  <button
                    onClick={() => handleAction(p.id, p.numeroRecu, 'print')}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition-all"
                    style={{ background: '#fff', color: '#1A2744', border: '1.5px solid #E0DDD6' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#1A2744'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#E0DDD6'}
                  >
                    <Printer size={15} /> Imprimer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-4" style={{ borderTop: '1px solid #E0DDD6', background: '#F7F5F0' }}>
          <button onClick={onClose} className="btn-secondary w-full">Fermer</button>
        </div>
      </div>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────────
export default function DetailCommercePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const qrRef = useRef()
  const [commerce, setCommerce] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('info')
  const [photoError, setPhotoError] = useState({})
  const [showRecuModal, setShowRecuModal] = useState(false)

  useEffect(() => {
    if (!id || id === 'undefined' || id === 'null') {
      toast.error('Identifiant invalide'); navigate('/app/commerces'); return
    }
    const token = localStorage.getItem('token')
    const headers = { Authorization: `Bearer ${token}` }
    commerceApi.getById(id)
      .then(r => {
        if (r?.data) setCommerce(r.data)
        else { toast.error('Commerce introuvable'); navigate('/app/commerces') }
      })
      .catch(() => { toast.error('Commerce introuvable'); navigate('/app/commerces') })
      .finally(() => setLoading(false))
    fetch(`/api/logs/commerce/${id}?page=0&size=50`, { headers })
      .then(r => r.ok ? r.json() : { content: [] })
      .then(data => setLogs(Array.isArray(data?.content) ? data.content : []))
      .catch(() => setLogs([]))
  }, [id])

  const handleImprimer = () => {
    const svgEl = qrRef.current?.querySelector('svg')
    if (!svgEl) { toast.error('QR Code non disponible'); return }
    const svgData = new XMLSerializer().serializeToString(svgEl)
    const blob = new Blob([svgData], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const win = window.open('', '_blank')
    if (!win) { toast.error('Autorisez les popups du navigateur'); return }
    win.document.write(`<!DOCTYPE html><html><head><title>QR — ${commerce.nomCommerce}</title>
      <style>*{margin:0;padding:0;box-sizing:border-box;}
      body{display:flex;flex-direction:column;align-items:center;justify-content:center;
           min-height:100vh;font-family:Arial,sans-serif;padding:30px;background:#F7F5F0;}
      .box{border:3px solid #1A2744;padding:28px;border-radius:16px;text-align:center;
           max-width:340px;background:#fff;box-shadow:0 4px 20px rgba(0,0,0,0.08);}
      .header{font-size:13px;font-weight:bold;color:#1A2744;margin-bottom:6px;}
      .nom{font-size:16px;font-weight:bold;color:#0F1C38;margin-bottom:4px;}
      .sous{font-size:11px;color:#3D5A4A;margin-bottom:16px;}
      .qr-img{width:230px;height:230px;margin:0 auto;display:block;}
      .code{font-family:monospace;font-size:9px;color:#3D5A4A;margin-top:14px;
            word-break:break-all;background:#F7F5F0;padding:6px;border-radius:6px;}
      .footer{font-size:9px;color:#7A9088;margin-top:10px;}
      .btn{margin-top:20px;padding:12px 28px;background:#1A2744;color:white;
           border:none;border-radius:10px;cursor:pointer;font-size:15px;font-weight:bold;}
      @media print{.btn{display:none;}body{padding:10px;background:white;}}</style></head><body>
      <div class="box">
        <p class="header">🏛️ Administration Fiscale — Madagascar</p>
        <p class="nom">${commerce.nomCommerce}</p>
        <p class="sous">${commerce.typeActivite} — Province de ${commerce.provinceNom}</p>
        <img class="qr-img" src="${url}" alt="QR Code"/>
        <p class="code">${commerce.qrValeur}</p>
        <p class="footer">Année ${new Date().getFullYear()} | Fiscalité Madagascar</p>
      </div>
      <button class="btn" onclick="window.print()">🖨️ Imprimer</button>
      <script>window.onload=function(){setTimeout(function(){window.print();},800);}</script>
    </body></html>`)
    win.document.close()
  }

  const handleTelecharger = () => {
    const svgEl = qrRef.current?.querySelector('svg')
    if (!svgEl) return
    const svgData = new XMLSerializer().serializeToString(svgEl)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' }))
    img.onload = () => {
      canvas.width = 400; canvas.height = 400
      ctx.fillStyle = 'white'; ctx.fillRect(0, 0, 400, 400)
      ctx.drawImage(img, 0, 0, 400, 400)
      URL.revokeObjectURL(url)
      const a = document.createElement('a')
      a.download = `QR-${commerce.nomCommerce}.png`; a.href = canvas.toDataURL('image/png'); a.click()
      toast.success('QR Code téléchargé !')
    }
    img.src = url
  }

  const handleRenouvelerQr = async () => {
    const motif = window.prompt('Motif du renouvellement :')
    if (!motif) return
    try {
      await qrCodeApi.renouveler(id, motif)
      toast.success('QR Code renouvelé !')
      const res = await commerceApi.getById(id); setCommerce(res.data)
    } catch { toast.error('Erreur renouvellement') }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin"
        style={{ borderColor: '#1A2744', borderTopColor: 'transparent' }} />
    </div>
  )
  if (!commerce) return null

  const TABS = [
    { key: 'info',         label: 'Infos',      icon: Info    },
    { key: 'qrcode',       label: 'QR Code',    icon: QrCode  },
    { key: 'photos',       label: 'Photos',     icon: Camera  },
    { key: 'localisation', label: 'Carte GPS',  icon: MapPin  },
    { key: 'historique',   label: 'Historique', icon: History },
  ]

  const photos = commerce.photosUrls
    ? commerce.photosUrls.split(',').filter(u => u.trim())
    : []

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">

      {showRecuModal && <RecuModal commerceId={id} onClose={() => setShowRecuModal(false)} />}

      {/* ── En-tête ── */}
      <div className="flex items-start gap-3">
        <button
          onClick={() => navigate('/app/commerces')}
          className="mt-1 w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
          style={{ color: '#7A9088' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F7F5F0'; e.currentTarget.style.color = '#1A2744' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7A9088' }}
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold" style={{ fontFamily: "'Syne', sans-serif", color: '#0F1C38' }}>
            {commerce.nomCommerce}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <StatutBadge statut={commerce.statut} />
            <PaiementBadge paye={commerce.payeAnneeCourante} montant={commerce.montantPaye} />
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: '#F7F5F0', color: '#3D5A4A' }}>
              {commerce.typeActivite}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {commerce.payeAnneeCourante && (
            <button onClick={() => setShowRecuModal(true)} className="btn-secondary text-xs">
              <Receipt size={14} /> Voir Reçu
            </button>
          )}
          {hasRole('RESPONSABLE', 'ADMIN', 'SUPER_ADMIN') && commerce.statut === 'VALIDE' && (
            <button
              onClick={() => navigate(`/app/paiements/nouveau?commerceId=${id}`)}
              className="btn-cta text-xs"
            >
              <CreditCard size={14} /> Paiement
            </button>
          )}
        </div>
      </div>

      {/* ── Onglets ── */}
      <div className="flex gap-1 p-1 rounded-2xl overflow-x-auto"
        style={{ background: '#EAE8E2', scrollbarWidth: 'none' }}>
        {TABS.map(t => {
          const Icon = t.icon
          const active = tab === t.key
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="flex items-center gap-2 flex-1 min-w-max px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150"
              style={{
                background:  active ? '#fff' : 'transparent',
                color:       active ? '#1A2744' : '#7A9088',
                fontWeight:  active ? 600 : 500,
                boxShadow:   active ? '0 1px 5px rgba(26,39,68,0.09)' : 'none',
                borderBottom: active ? '2px solid #C8102E' : '2px solid transparent',
              }}
            >
              <Icon size={14} />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* ── INFOS ── */}
      {tab === 'info' && (
        <div className="card space-y-6 animate-fade-in-up">
          <Sec title="Commerce">
            <Row label="Nom"         value={commerce.nomCommerce} />
            <Row label="Activité"    value={commerce.typeActivite} />
            <Row label="Description" value={commerce.description} />
            <Row label="Province"    value={commerce.provinceNom} />
            <Row label="Adresse"     value={commerce.adresse} />
          </Sec>
          <Sec title="Propriétaire">
            <Row label="Nom complet" value={commerce.proprietaireNom} />
            <Row label="Numéro CIN"  value={commerce.proprietaireCin} />
          </Sec>
          {commerce.proprietairePhotoUrl && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#7A9088' }}>Photo CIN</p>
              <img
                src={photoUrl(commerce.proprietairePhotoUrl)}
                alt="CIN"
                className="max-h-48 rounded-xl object-contain"
                style={{ border: '1px solid #E0DDD6' }}
                onError={e => { e.target.style.display = 'none' }}
              />
            </div>
          )}
          <Sec title="Suivi administratif">
            <Row label="Agent"         value={commerce.agentNom} />
            <Row label="Responsable"   value={commerce.responsableNom || '—'} />
            <Row label="Enregistré le" value={commerce.dateEnregistrement
              ? new Date(commerce.dateEnregistrement).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'} />
            <Row label="Validé le"     value={commerce.dateValidation
              ? new Date(commerce.dateValidation).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'} />
            {commerce.motifRefus && <Row label="Motif refus" value={commerce.motifRefus} danger />}
          </Sec>

          {/* Bloc Reçu disponible */}
          {commerce.payeAnneeCourante && (
            <div className="rounded-2xl p-4"
              style={{ background: '#F7F5F0', border: '1.5px solid #E0DDD6' }}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: '#1A2744' }}>
                    <Receipt size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: '#0F1C38' }}>Reçu officiel disponible</p>
                    <p className="text-xs" style={{ color: '#7A9088' }}>
                      Paiement de patente enregistré pour {new Date().getFullYear()}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowRecuModal(true)} className="btn-cta text-xs flex-shrink-0">
                  <Eye size={14} /> Voir Reçu
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── QR CODE ── */}
      {tab === 'qrcode' && (
        <div className="card animate-fade-in-up">
          {commerce.qrValeur ? (
            <div className="flex flex-col items-center gap-6">
              <div className="w-full rounded-xl px-4 py-3 text-center"
                style={{ background: '#E8F3EC', border: '1px solid #B8D9C4' }}>
                <p className="font-bold text-sm" style={{ color: '#1B5235' }}>✅ QR Code actif</p>
                <p className="text-xs mt-1" style={{ color: '#2D7A4F' }}>
                  Imprimez ce QR Code et collez-le sur la devanture du commerce
                </p>
              </div>
              <div ref={qrRef} className="p-6 rounded-2xl"
                style={{ background: '#fff', border: '4px solid #E8F3EC' }}>
                <QRCode value={commerce.qrValeur} size={240} style={{ display: 'block' }} />
              </div>
              <div className="text-center space-y-2 w-full">
                <p className="text-base font-bold" style={{ color: '#0F1C38' }}>{commerce.nomCommerce}</p>
                <p className="text-sm" style={{ color: '#3D5A4A' }}>{commerce.typeActivite} — {commerce.provinceNom}</p>
                <div className="inline-block rounded-xl px-4 py-2" style={{ background: '#F7F5F0' }}>
                  <p className="font-mono text-xs break-all" style={{ color: '#3D5A4A' }}>{commerce.qrValeur}</p>
                </div>
                <p className="text-xs" style={{ color: '#7A9088' }}>
                  Statut : <span className="font-semibold"
                    style={{ color: commerce.qrStatut === 'ACTIF' ? '#2D7A4F' : '#C8102E' }}>
                    {commerce.qrStatut}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-3 justify-center w-full">
                <button onClick={handleImprimer} className="btn-primary">
                  <Printer size={16} /> Imprimer le QR Code
                </button>
                <button onClick={handleTelecharger} className="btn-secondary">
                  <Download size={16} /> Télécharger PNG
                </button>
                {hasRole('RESPONSABLE', 'ADMIN', 'SUPER_ADMIN') && (
                  <button onClick={handleRenouvelerQr} className="btn-secondary">
                    <RefreshCw size={15} /> Renouveler
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
                style={{ background: '#F7F5F0' }}>
                <QrCode size={32} style={{ color: '#7A9088' }} />
              </div>
              <p className="text-lg font-semibold" style={{ color: '#3D5A4A' }}>QR Code non encore généré</p>
              <p className="text-sm" style={{ color: '#7A9088' }}>Généré automatiquement après validation</p>
            </div>
          )}
        </div>
      )}

      {/* ── PHOTOS ── */}
      {tab === 'photos' && (
        <div className="card animate-fade-in-up">
          {photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {photos.map((rawUrl, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden"
                  style={{ aspectRatio: '4/3', background: '#F7F5F0' }}>
                  {photoError[i] ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
                      style={{ color: '#7A9088' }}>
                      <Camera size={28} />
                      <span className="text-xs">Photo {i + 1} indisponible</span>
                    </div>
                  ) : (
                    <img
                      src={photoUrl(rawUrl)}
                      alt={`Photo ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={() => setPhotoError(prev => ({ ...prev, [i]: true }))}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-14">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-3"
                style={{ background: '#F7F5F0' }}>
                <Camera size={28} style={{ color: '#7A9088' }} />
              </div>
              <p className="font-medium" style={{ color: '#3D5A4A' }}>Aucune photo disponible</p>
              <p className="text-sm mt-1" style={{ color: '#7A9088' }}>Photos ajoutées lors de l'enregistrement terrain</p>
            </div>
          )}
        </div>
      )}

      {/* ── CARTE GPS ── */}
      {tab === 'localisation' && (
        <div className="card animate-fade-in-up">
          <MapView latitude={commerce.latitude} longitude={commerce.longitude} label={commerce.nomCommerce} height="400px" />
          {commerce.latitude
            ? <p className="text-xs mt-3 text-center" style={{ color: '#7A9088' }}>
                📍 GPS : {Number(commerce.latitude).toFixed(6)}, {Number(commerce.longitude).toFixed(6)}
              </p>
            : <p className="text-center text-sm mt-4" style={{ color: '#7A9088' }}>Position GPS non disponible</p>
          }
        </div>
      )}

      {/* ── HISTORIQUE ── */}
      {tab === 'historique' && (
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold" style={{ fontFamily: "'Syne', sans-serif", color: '#0F1C38' }}>
                Journal des actions
              </h3>
              <p className="text-xs mt-0.5" style={{ color: '#7A9088' }}>
                {logs.length} action{logs.length > 1 ? 's' : ''} enregistrée{logs.length > 1 ? 's' : ''}
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{ background: '#E8F3EC', color: '#1B5235' }}>
              {logs.length} entrée{logs.length > 1 ? 's' : ''}
            </span>
          </div>
          {logs.length === 0 ? (
            <div className="card text-center py-14">
              <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-3"
                style={{ background: '#F7F5F0' }}>
                <History size={26} style={{ color: '#7A9088' }} />
              </div>
              <p className="font-medium" style={{ color: '#3D5A4A' }}>Aucun historique disponible</p>
            </div>
          ) : (
            <div className="card pt-4 pb-2">
              {logs.map((log, i) => <HistoriqueItem key={log.id || i} log={log} index={i} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Sec({ title, children }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-widest mb-3 pb-2"
        style={{ color: '#7A9088', borderBottom: '1px solid #E0DDD6' }}>
        {title}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Row({ label, value, danger }) {
  return (
    <div
      className="flex gap-3 text-sm py-1.5 rounded-lg px-2 transition-colors"
      onMouseEnter={e => e.currentTarget.style.background = '#F7F5F0'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <span className="min-w-40 flex-shrink-0 text-xs font-medium" style={{ color: '#7A9088' }}>{label}</span>
      <span className="font-medium text-sm" style={{ color: danger ? '#C8102E' : '#0F1C38' }}>
        {value || '—'}
      </span>
    </div>
  )
}