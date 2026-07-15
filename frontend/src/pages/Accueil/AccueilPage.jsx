import { useNavigate } from 'react-router-dom'
import Mcar from '../../assets/Mcar.png'
import Repoblika from '../../assets/Repoblika.png'

const PROVINCES = [
  { nom: 'Antsiranana',  code: '201', top: '7%',  left: '58%', color: '#1A2744' },
  { nom: 'Mahajanga',    code: '401', top: '30%', left: '50%', color: '#2D7A4F' },
  { nom: 'Toamasina',    code: '501', top: '38%', left: '66%', color: '#243558' },
  { nom: 'Antananarivo', code: '101', top: '48%', left: '47%', color: '#C8102E' },
  { nom: 'Fianarantsoa', code: '301', top: '64%', left: '49%', color: '#1B5235' },
  { nom: 'Toliara',      code: '601', top: '78%', left: '32%', color: '#8B0A1F' },
]

export default function AccueilPage() {
  const navigate = useNavigate()

  const handleProvince = (province) => {
    sessionStorage.setItem('province_choisie', JSON.stringify(province))
    navigate('/login', { state: { province } })
  }

  const handleSuperAdmin = () => {
    sessionStorage.removeItem('province_choisie')
    navigate('/login', { state: { superAdmin: true } })
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7F5F0', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── STYLE RESPONSIVE ── */}
      <style>{`
        /* hauteur du bandeau + bande drapeau ≈ 90px */
        :root { --header-h: 90px; }

        .accueil-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;   /* carte légèrement plus large */
          gap: 32px;
          min-height: calc(100dvh - var(--header-h) - 52px);
          align-items: center;
        }
        .accueil-texte { order: 1; }

        /* Colonne carte : sticky + hauteur max = viewport moins header */
        .accueil-carte {
          order: 2;
          position: sticky;
          top: 8px;
          max-height: calc(100dvh - var(--header-h) - 16px);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: visible;
        }

        /* wrapper interne : plus grand, occupe toute la hauteur disponible */
        .carte-wrapper {
          position: relative;
          width: 100%;
          max-width: 560px;          /* plus large */
          height: calc(100dvh - var(--header-h) - 20px);  /* plus de hauteur */
          max-height: 920px;
        }

        /* l'image remplit tout le wrapper */
        .carte-wrapper img.carte-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center center;
          display: block;
          filter: drop-shadow(0 8px 28px rgba(26,39,68,0.18));
        }

        @media (max-width: 768px) {
          .accueil-grid {
            grid-template-columns: 1fr;
            gap: 32px;
            min-height: unset;
            align-items: start;
          }
          .accueil-texte { order: 1; }
          .accueil-carte {
            order: 2;
            position: static;
            max-height: unset;
          }
          .carte-wrapper {
            height: 70vw;
            max-height: 520px;
            max-width: 100%;
          }
        }
      `}</style>

      {/* ── BANDEAU OFFICIEL ── */}
      <div style={{ background: 'linear-gradient(90deg, #0F1C38 0%, #1A2744 60%, #243558 100%)', borderBottom: '3px solid #D97A00' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          {/* Gauche : emblème */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src={Repoblika} alt="République de Madagascar" style={{ height: 54, objectFit: 'contain' }} />
            <div>
              <p style={{ color: '#D97A00', fontWeight: 700, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>
                REPOBLIKAN'I MADAGASIKARA
              </p>
              <p style={{ color: 'rgba(255,255,255,0.50)', fontSize: 10, fontStyle: 'italic', margin: 0 }}>
                Fitiavana – Tanindrazana – Fandrosoana
              </p>
            </div>
          </div>
          {/* Droite : MEF */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/MEF.png" alt="MEF" style={{ height: 44, objectFit: 'contain', background: 'rgba(255,255,255,0.92)', borderRadius: 8, padding: 3 }} />
            <div>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: 10, letterSpacing: '0.05em', lineHeight: 1.4, margin: 0 }}>MINISTÈRE DE L'ÉCONOMIE</p>
              <p style={{ color: '#D97A00', fontWeight: 700, fontSize: 10, letterSpacing: '0.05em', margin: 0 }}>ET DES FINANCES</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── BANDE DRAPEAU ── */}
      <div style={{ height: 5, display: 'flex' }}>
        <div style={{ flex: 1, background: '#fff' }} />
        <div style={{ flex: 2, background: '#C8102E' }} />
        <div style={{ flex: 2, background: '#2D7A4F' }} />
      </div>

      {/* ── CORPS ── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '16px 80px 0' }}>
        <div className="accueil-grid">

          {/* ══ TEXTE (gauche / haut sur mobile) ══ */}
          <div className="accueil-texte">

            {/* Badge DGI */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: '#E8F3EC', border: '1px solid #B8D9C4',
              borderRadius: 999, padding: '6px 16px', marginBottom: 22,
            }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2D7A4F', display: 'inline-block' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#1B5235' }}>
                Plateforme Officielle — Direction Générale des Impôts
              </span>
            </div>

            {/* Titre principal */}
            <h1 style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: 'clamp(26px, 3.5vw, 38px)',
              fontWeight: 800, lineHeight: 1.18,
              color: '#0F1C38', marginBottom: 16, margin: '0 0 16px',
            }}>
              Gestion de la Patente<br />
              <span style={{ color: '#C8102E' }}>des Établissements</span>{' '}
              <span style={{ color: '#2D7A4F' }}>Commerciaux</span>
            </h1>

            {/* Description */}
            <p style={{ fontSize: 14, lineHeight: 1.80, color: '#3D5A4A', marginBottom: 24, maxWidth: 480 }}>
              Système numérique de l'administration fiscale Malagasy pour
              l'enregistrement des commerces, la validation des dossiers,
              le suivi des paiements de patente et la traçabilité des
              opérations terrain à l'échelle nationale.
            </p>

            {/* Badges fonctionnalités (sans Accès sécurisé) */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
              {['📲 Contrôle QR Code', '📍 Géolocalisation', '📊 Suivi centralisé'].map(f => (
                <span key={f} style={{
                  background: '#fff', border: '1px solid #E0DDD6',
                  borderRadius: 8, padding: '5px 13px',
                  fontSize: 12, fontWeight: 500, color: '#1A2744',
                }}>
                  {f}
                </span>
              ))}
            </div>

            {/* Bouton Super Admin — directement après les badges, sans texte dessous */}
            <button
              onClick={handleSuperAdmin}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                background: 'linear-gradient(135deg, #0F1C38, #1A2744)',
                color: '#fff', border: 'none', borderRadius: 12,
                padding: '13px 26px', fontSize: 14, fontWeight: 700,
                cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,28,56,0.28)',
                transition: 'all 0.2s',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,28,56,0.40)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(15,28,56,0.28)'
              }}
            >
              <span style={{ fontSize: 18 }}>🔐</span>
              Accès Super Administrateur National
            </button>

          </div>

          {/* ══ CARTE (droite / bas sur mobile) — entièrement visible ══ */}
          <div className="accueil-carte">
            <div className="carte-wrapper">

              {/* Halo décoratif */}
              <div style={{
                position: 'absolute', inset: -20, borderRadius: '50%',
                background: 'radial-gradient(ellipse, rgba(45,122,79,0.07) 0%, transparent 70%)',
                pointerEvents: 'none', zIndex: 0,
              }} />

              {/* Image carte — remplit tout le wrapper sans coupure */}
              <img
                src={Mcar}
                alt="Carte de Madagascar"
                className="carte-img"
              />

              {/* 6 boutons provinces positionnés en % du wrapper */}
              {PROVINCES.map(p => (
                <button
                  key={p.code}
                  onClick={() => handleProvince(p)}
                  style={{
                    position: 'absolute',
                    top: p.top,
                    left: p.left,
                    transform: 'translateX(-50%)',
                    background: p.color,
                    color: '#fff',
                    border: '2px solid rgba(255,255,255,0.30)',
                    borderRadius: 999,
                    padding: '5px 13px',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 3px 10px rgba(0,0,0,0.25)',
                    transition: 'all 0.15s',
                    whiteSpace: 'nowrap',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    zIndex: 2,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateX(-50%) scale(1.10)'
                    e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,0,0,0.35)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateX(-50%) scale(1)'
                    e.currentTarget.style.boxShadow = '0 3px 10px rgba(0,0,0,0.25)'
                  }}
                >
                  {p.nom}
                </button>
              ))}

            </div>
          </div>

        </div>
      </div>

      {/* ── PIED DE PAGE ── */}
      <div style={{ borderTop: '1px solid #E0DDD6', background: '#fff', marginTop: 24 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <p style={{ fontSize: 11, color: '#7A9088', margin: 0 }}>
            © 2026 Direction Générale des Impôts — République de Madagascar
          </p>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <div style={{ width: 6, height: 16, background: '#fff', border: '1px solid #E0DDD6', borderRadius: 2 }} />
            <div style={{ width: 10, height: 8, background: '#C8102E', borderRadius: '2px 2px 0 0' }} />
            <div style={{ width: 10, height: 8, background: '#2D7A4F', borderRadius: '0 0 2px 2px', marginTop: -1 }} />
          </div>
        </div>
      </div>

    </div>
  )
}