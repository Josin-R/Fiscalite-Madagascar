import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api'
import { Eye, EyeOff, LogIn, ArrowLeft, Shield, AlertCircle } from 'lucide-react'
import Repoblika from '../../assets/repoblika.png'

// ── Traduit les erreurs backend en messages lisibles ──────────────
function traduireErreur(err) {
  const msg    = err?.response?.data?.error || err?.response?.data?.message || err?.message || ''
  const status = err?.response?.status
  const lower  = msg.toLowerCase()

  if (lower.includes('bad credentials') || lower.includes('unauthorized') || status === 401)
    return 'Adresse email ou mot de passe incorrect.'
  if (lower.includes('disabled') || lower.includes('désactivé') || lower.includes('desactivé'))
    return 'Votre compte a été désactivé. Contactez votre administrateur.'
  if (lower.includes('not found') || status === 404)
    return 'Aucun compte trouvé avec cette adresse email.'
  if (status === 429)
    return 'Trop de tentatives. Veuillez patienter quelques minutes.'
  if (status >= 500)
    return 'Le serveur est temporairement indisponible. Réessayez dans un instant.'

  return msg || 'Connexion impossible. Vérifiez vos identifiants.'
}

export default function LoginPage() {
  const { login }  = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()

  const provinceChoisie = location.state?.province   || null
  const isSuperAdmin    = location.state?.superAdmin || false
  const redirectQr      = location.state?.redirectQr
    || sessionStorage.getItem('qr_apres_login')
    || null

  const [form, setForm]       = useState({ email: '', motDePasse: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  // ── Bannière d'erreur collée en haut ─────────────────────────────
  const [banner, setBanner] = useState(null)

  const afficherErreur = (message) => {
    setBanner({ message })
    setTimeout(() => setBanner(null), 6000)
  }

  useEffect(() => {
    if (!provinceChoisie && !isSuperAdmin && !redirectQr) {
      navigate('/', { replace: true })
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBanner(null)

    if (!form.email || !form.motDePasse) {
      afficherErreur('Veuillez remplir tous les champs.')
      return
    }

    setLoading(true)
    try {
      const res  = await authApi.login({ email: form.email, motDePasse: form.motDePasse })
      const data = res.data

      if (isSuperAdmin) {
        if (data.role !== 'SUPER_ADMIN') {
          afficherErreur('Ce bouton est réservé au Super Administrateur.')
          setLoading(false)
          return
        }
      } else if (provinceChoisie && !redirectQr) {
        if (data.role === 'SUPER_ADMIN') {
          afficherErreur('Le Super Administrateur doit utiliser le bouton dédié.')
          setLoading(false)
          return
        }
        const provinceCompte   = (data.provinceNom || '').toLowerCase().trim()
        const provinceSelectee = (provinceChoisie.nom || '').toLowerCase().trim()
        if (provinceCompte && provinceSelectee && provinceCompte !== provinceSelectee) {
          afficherErreur(
            `Votre compte est rattaché à "${data.provinceNom}", pas à "${provinceChoisie.nom}".`
          )
          setLoading(false)
          return
        }
      }

      login(data)
      sessionStorage.removeItem('qr_apres_login')

      if (redirectQr) {
        navigate(`/scan/${redirectQr}`, { replace: true })
      } else {
        navigate('/app/dashboard', { replace: true })
      }
    } catch (err) {
      afficherErreur(traduireErreur(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(145deg, #0F1C38 0%, #1A2744 50%, #243558 100%)',
      display: 'flex', flexDirection: 'column',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>

      {/* ── Bannière d'erreur collée tout en haut ─────────────────── */}
      {banner && (
        <div style={{
          width: '100%',
          background: '#C8102E',
          color: '#fff',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          fontSize: 14,
          fontWeight: 500,
          boxShadow: '0 2px 8px rgba(200,16,46,0.40)',
          zIndex: 100,
          boxSizing: 'border-box',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{banner.message}</span>
          </div>
          <button
            onClick={() => setBanner(null)}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: 'rgba(255,255,255,0.70)', fontSize: 20, lineHeight: 1,
              padding: '0 4px', flexShrink: 0,
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.70)'}
          >
            ×
          </button>
        </div>
      )}

      {/* ── Bande drapeau haut ── */}
      <div style={{ height: 4, display: 'flex' }}>
        <div style={{ flex: 1, background: '#fff' }} />
        <div style={{ flex: 2, background: '#C8102E' }} />
        <div style={{ flex: 2, background: '#2D7A4F' }} />
      </div>

      {/* ── Bandeau logos ── */}
      <div style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <img src={Repoblika} alt="République" style={{ height: 40, objectFit: 'contain' }} />
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#D97A00', fontWeight: 700, fontSize: 10, letterSpacing: '0.12em' }}>
            REPOBLIKAN'I MADAGASIKARA
          </p>
          <p style={{ color: 'rgba(255,255,255,0.40)', fontSize: 9, fontStyle: 'italic' }}>
            Fitiavana – Tanindrazana – Fandrosoana
          </p>
        </div>
        <img src="/MEF.png" alt="MEF" style={{ height: 36, objectFit: 'contain', background: 'rgba(255,255,255,0.88)', borderRadius: 6, padding: 2 }} />
      </div>

      {/* ── Carte login ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 16px 32px' }}>
        <div style={{
          background: '#fff',
          borderRadius: 24,
          boxShadow: '0 24px 64px rgba(0,0,0,0.30)',
          width: '100%', maxWidth: 420,
          overflow: 'hidden',
        }}>

          {/* Header carte */}
          <div style={{
            background: 'linear-gradient(135deg, #0F1C38, #1A2744)',
            padding: '28px 32px 24px',
            textAlign: 'center',
          }}>
            <div style={{
              width: 60, height: 60, borderRadius: 16, margin: '0 auto 14px',
              background: 'rgba(255,255,255,0.10)',
              border: '1.5px solid rgba(255,255,255,0.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={28} color="#D97A00" />
            </div>

            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 800, color: '#fff', margin: 0 }}>
              Fiscalité Madagascar
            </h1>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', marginTop: 4 }}>
              Administration Fiscale — DGI
            </p>

            {/* Badge contexte */}
            <div style={{ marginTop: 14 }}>
              {redirectQr && (
                <div style={{ background: 'rgba(26,79,173,0.20)', border: '1px solid rgba(26,79,173,0.40)', borderRadius: 10, padding: '8px 14px' }}>
                  <p style={{ fontSize: 12, color: '#93B4F0', margin: 0 }}>
                    🔐 Connectez-vous pour voir les informations du commerce scanné
                  </p>
                </div>
              )}
              {!redirectQr && isSuperAdmin && (
                <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, padding: '8px 14px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14 }}>🔐</span>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.80)', fontWeight: 600 }}>Accès Super Administrateur National</span>
                </div>
              )}
              {!redirectQr && provinceChoisie && (
                <div style={{ background: 'rgba(45,122,79,0.20)', border: '1px solid rgba(45,122,79,0.40)', borderRadius: 10, padding: '8px 14px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14 }}>📍</span>
                  <span style={{ fontSize: 12, color: '#7DCFA0', fontWeight: 600 }}>Province {provinceChoisie.nom} — CP {provinceChoisie.code}</span>
                </div>
              )}
            </div>
          </div>

          {/* Formulaire */}
          <div style={{ padding: '28px 32px 32px' }}>

            <button
              onClick={() => navigate('/')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: '#7A9088', fontSize: 13, marginBottom: 22, padding: 0,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#1A2744'}
              onMouseLeave={e => e.currentTarget.style.color = '#7A9088'}
            >
              <ArrowLeft size={15} /> Retour à l'accueil
            </button>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              {/* Email */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1A2744' }}>
                  Adresse email
                </label>
                <input
                  type="email"
                  placeholder="vous@fiscalite.mg"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  autoComplete="email"
                  style={{
                    width: '100%', border: '1.5px solid #E0DDD6', borderRadius: 10,
                    padding: '10px 14px', fontSize: 14, fontFamily: "'Plus Jakarta Sans', sans-serif",
                    outline: 'none', boxSizing: 'border-box', color: '#0F1C38',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#1A2744'; e.target.style.boxShadow = '0 0 0 3px rgba(26,39,68,0.10)' }}
                  onBlur={e => { e.target.style.borderColor = '#E0DDD6'; e.target.style.boxShadow = 'none' }}
                />
              </div>

              {/* Mot de passe */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1A2744' }}>
                  Mot de passe
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.motDePasse}
                    onChange={e => setForm(p => ({ ...p, motDePasse: e.target.value }))}
                    autoComplete="current-password"
                    style={{
                      width: '100%', border: '1.5px solid #E0DDD6', borderRadius: 10,
                      padding: '10px 42px 10px 14px', fontSize: 14, fontFamily: "'Plus Jakarta Sans', sans-serif",
                      outline: 'none', boxSizing: 'border-box', color: '#0F1C38',
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={e => { e.target.style.borderColor = '#1A2744'; e.target.style.boxShadow = '0 0 0 3px rgba(26,39,68,0.10)' }}
                    onBlur={e => { e.target.style.borderColor = '#E0DDD6'; e.target.style.boxShadow = 'none' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(p => !p)}
                    style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#7A9088', padding: 0,
                    }}
                  >
                    {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Bouton connexion */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  background: loading ? '#9CA3AF' : 'linear-gradient(135deg, #0F1C38, #1A2744)',
                  color: '#fff', border: 'none', borderRadius: 12,
                  padding: '13px', fontSize: 15, fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 4px 16px rgba(15,28,56,0.28)',
                  transition: 'all 0.2s', marginTop: 4,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
                onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(15,28,56,0.38)' } }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = loading ? 'none' : '0 4px 16px rgba(15,28,56,0.28)' }}
              >
                {loading
                  ? <span style={{ width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                  : <LogIn size={18} />}
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>

            </form>

            <p style={{ textAlign: 'center', fontSize: 11, color: '#7A9088', marginTop: 20, lineHeight: 1.5 }}>
              Accès réservé aux agents agréés<br />de l'Administration Fiscale de Madagascar
            </p>
          </div>
        </div>
      </div>

      {/* Bande drapeau bas */}
      <div style={{ height: 4, display: 'flex' }}>
        <div style={{ flex: 1, background: '#fff' }} />
        <div style={{ flex: 2, background: '#C8102E' }} />
        <div style={{ flex: 2, background: '#2D7A4F' }} />
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
