import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, Bell, LogOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { notificationApi } from '../api'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [nonLues, setNonLues] = useState(0)

  useEffect(() => {
    const fetchCount = () => {
      notificationApi.countNonLues()
        .then(r => setNonLues(r.data.nonLues))
        .catch(() => {})
    }
    fetchCount()
    const interval = setInterval(fetchCount, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header
      className="h-16 flex items-center justify-between px-5 flex-shrink-0"
      style={{
        background: '#fff',
        borderBottom: '1px solid #E0DDD6',
        boxShadow: '0 1px 6px rgba(26,39,68,0.06)',
      }}
    >
      {/* ── Gauche : hamburger + titre ── */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl transition-colors"
          style={{ color: '#7A9088' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F0F0EA'; e.currentTarget.style.color = '#1A2744' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7A9088' }}
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <h1
            className="text-base font-bold leading-tight"
            style={{ color: '#0F1C38', fontFamily: "'Syne', sans-serif" }}
          >
            Gestion des établissements commerciaux
          </h1>
          <p className="text-xs" style={{ color: '#7A9088' }}>
            Administration Fiscale — Madagascar
          </p>
        </div>
      </div>

      {/* ── Droite : cloche + déconnexion (sans avatar JJ) ── */}
      <div className="flex items-center gap-2">

        {/* Cloche notifications */}
        <button
          onClick={() => navigate('/app/notifications')}
          className="relative w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
          style={{ color: '#3D5A4A' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F7F5F0'; e.currentTarget.style.color = '#1A2744' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#3D5A4A' }}
        >
          <Bell size={19} />
          {nonLues > 0 && (
            <span
              className="absolute top-1 right-1 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              style={{ background: '#C8102E', minWidth: '16px', height: '16px', padding: '0 3px' }}
            >
              {nonLues > 9 ? '9+' : nonLues}
            </span>
          )}
        </button>

        <div className="w-px h-6 mx-1" style={{ background: '#E0DDD6' }} />

        {/* Déconnexion */}
        <button
          onClick={logout}
          title="Déconnexion"
          className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
          style={{ color: '#7A9088' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FDF0F2'; e.currentTarget.style.color = '#C8102E' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7A9088' }}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}
