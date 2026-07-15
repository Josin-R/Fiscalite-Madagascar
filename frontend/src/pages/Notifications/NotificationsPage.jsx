import { useEffect, useState } from 'react'
import { notificationApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Bell, CheckCheck } from 'lucide-react'

const TYPE_ICONS = {
  VALIDATION_EN_ATTENTE: '⏳',
  COMMERCE_VALIDE:       '✅',
  COMMERCE_REFUSE:       '❌',
  PAIEMENT_MANQUANT:    '💳',
  QR_ARRACHE:           '🔓',
  ANOMALIE:             '⚠️',
  SUPPRESSION_DEMANDEE: '🗑️',
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await notificationApi.getMes()
      setNotifications(res.data)
    } catch { toast.error('Erreur chargement') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleLire = async (id) => {
    await notificationApi.marquerLue(id)
    setNotifications(p => p.map(n => n.id === id ? { ...n, lu: true } : n))
  }

  const handleToutesLues = async () => {
    await notificationApi.marquerToutesLues()
    setNotifications(p => p.map(n => ({ ...n, lu: true })))
    toast.success('Toutes les notifications marquées comme lues')
  }

  const nonLues = notifications.filter(n => !n.lu).length

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Notifications</h2>
          <p className="text-sm text-gray-500">
            {nonLues > 0 ? `${nonLues} non lue(s)` : 'Tout est à jour'}
          </p>
        </div>
        {nonLues > 0 && (
          <button
            onClick={handleToutesLues}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <CheckCheck size={16} /> Tout marquer lu
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <Bell size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">Aucune notification</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div
              key={n.id}
              onClick={() => {
                if (!n.lu) handleLire(n.id)
                if (n.commerce?.id) navigate(`/commerces/${n.commerce.id}`)
              }}
              className={`p-4 rounded-xl border transition-colors cursor-pointer
                ${!n.lu
                  ? 'bg-primary-50 border-primary-100 hover:bg-primary-100'
                  : 'bg-white border-gray-100 hover:bg-gray-50'}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl flex-shrink-0 mt-0.5">
                  {TYPE_ICONS[n.type] || '🔔'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!n.lu ? 'font-semibold text-gray-800' : 'text-gray-700'}`}>
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString('fr-FR', {
                      day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'
                    })}
                  </p>
                </div>
                {!n.lu && (
                  <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-2" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
