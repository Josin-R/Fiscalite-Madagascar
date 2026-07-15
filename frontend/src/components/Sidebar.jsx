import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Store, QrCode, CreditCard,
  Users, BarChart2, X, PlusCircle
} from 'lucide-react'

const navItems = [
  { to: '/app/dashboard',         label: 'Tableau de bord', icon: LayoutDashboard, roles: null,                                          end: true  },
  { to: '/app/commerces',         label: 'Commerces',       icon: Store,           roles: null,                                          end: true  },
  { to: '/app/commerces/nouveau', label: 'Enregistrer',     icon: PlusCircle,      roles: ['AGENT','RESPONSABLE','ADMIN','SUPER_ADMIN'], end: false },
  { to: '/app/scanner',           label: 'Scanner QR',      icon: QrCode,          roles: null,                                          end: false },
  { to: '/app/paiements/nouveau', label: 'Paiement',        icon: CreditCard,      roles: ['RESPONSABLE','ADMIN','SUPER_ADMIN'],         end: false },
  { to: '/app/utilisateurs',      label: 'Utilisateurs',    icon: Users,           roles: ['SUPER_ADMIN','ADMIN','RESPONSABLE'],         end: false },
  { to: '/app/statistiques',      label: 'Statistiques',    icon: BarChart2,       roles: ['SUPER_ADMIN','ADMIN','RESPONSABLE'],         end: false },
]

export default function Sidebar({ open, onClose }) {
  const { user, hasRole } = useAuth()
  const visible = navItems.filter(i => !i.roles || hasRole(...i.roles))

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}
      <aside
        style={{ background: 'linear-gradient(170deg, #0F1C38 0%, #1A2744 55%, #243558 100%)' }}
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col transform transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* ── Logo MEF ── */}
        <div
          className="flex items-center justify-between px-4 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/MEF.png"
              alt="MEF Madagascar"
              className="w-10 h-10 rounded-xl object-contain flex-shrink-0"
              style={{ background: 'rgba(255,255,255,0.92)', padding: '2px' }}
            />
            <div>
              <p className="font-bold text-white text-xs leading-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
                MINISTERE DE L'ECONOMIE
              </p>
              <p className="text-xs font-semibold leading-tight" style={{ color: '#D97A00' }}>
                ET DES FINANCES
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden transition-colors"
            style={{ color: 'rgba(255,255,255,0.35)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Nav uniquement — sans user card ── */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p
            className="text-xs font-semibold px-3 mb-2 uppercase tracking-widest"
            style={{ color: 'rgba(255,255,255,0.25)' }}
          >
            Menu
          </p>
          {visible.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${isActive ? 'text-white font-semibold' : 'hover:text-white/85'}`
              }
              style={({ isActive }) => isActive
                ? {
                    background:  'rgba(45,122,79,0.28)',
                    borderLeft:  '2.5px solid #3AA566',
                    paddingLeft: '10px',
                    color:       '#fff',
                  }
                : { color: 'rgba(255,255,255,0.50)' }
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} style={{ color: isActive ? '#3AA566' : 'inherit' }} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* ── Footer ── */}
        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.20)' }}>
            © 2026 DGI Madagascar
          </p>
        </div>
      </aside>
    </>
  )
}
