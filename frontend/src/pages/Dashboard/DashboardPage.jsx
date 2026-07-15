import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { statistiqueApi, commerceApi } from '../../api'
import { StatCard } from '../../components/StatCard'
import { Store, CheckCircle, Clock, XCircle, CreditCard, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats]         = useState(null)
  const [enAttente, setEnAttente] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        if (hasRole('SUPER_ADMIN', 'ADMIN', 'RESPONSABLE')) {
          const sRes = await statistiqueApi.getStats()
          setStats(sRes.data)
        }
        if (hasRole('RESPONSABLE', 'ADMIN', 'SUPER_ADMIN') && user.provinceId) {
          const aRes = await commerceApi.getEnAttente(user.provinceId)
          setEnAttente(aRes.data)
        }
        if (hasRole('AGENT') && user.provinceId) {
          const cRes = await commerceApi.getByProvince(user.provinceId)
          setEnAttente(cRes.data.filter(c => c.agentId === user.id))
        }
      } catch {
        toast.error('Erreur chargement tableau de bord')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* ── En-tête : seulement le bonjour + province ── */}
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          Bonjour, {user?.nom} {user?.prenom} !
        </h2>
        {user?.provinceNom && (
          <p className="text-gray-400 text-sm mt-1">📍 Province de {user.provinceNom}</p>
        )}
      </div>

      {/* Stats globales */}
      {stats && hasRole('SUPER_ADMIN', 'ADMIN', 'RESPONSABLE') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard label="Total commerces"      value={stats.totalCommerces}     icon={Store}       color="primary" />
          <StatCard label="Commerces validés"    value={stats.commercesValides}   icon={CheckCircle} color="success" />
          <StatCard label="En attente"           value={stats.commercesEnAttente} icon={Clock}       color="warning" />
          <StatCard label="Refusés"              value={stats.commercesRefuses}   icon={XCircle}     color="danger"  />
          <StatCard label={`Paiements ${stats.annee}`} value={stats.paiementsAnnee} icon={CreditCard} color="success" />
          <StatCard
            label="Montant total"
            value={`${Number(stats.montantTotalAnnee || 0).toLocaleString('fr-MG')} Ar`}
            icon={TrendingUp} color="primary" sub={`Année ${stats.annee}`}
          />
        </div>
      )}

      {/* Stats par province */}
      {stats && hasRole('SUPER_ADMIN') && stats.parProvince?.length > 0 && (
        <div className="card">
          <h3 className="text-base font-semibold text-gray-700 mb-4">Répartition par province</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="pb-3 pr-4">Province</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Validés</th>
                  <th className="pb-3 pr-4">Paiements</th>
                  <th className="pb-3">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.parProvince.map(p => (
                  <tr key={p.provinceNom} className="hover:bg-gray-50">
                    <td className="py-2.5 pr-4 font-medium">{p.provinceNom}</td>
                    <td className="py-2.5 pr-4 text-gray-600">{p.totalCommerces}</td>
                    <td className="py-2.5 pr-4 text-success-600">{p.commercesValides}</td>
                    <td className="py-2.5 pr-4 text-gray-600">{p.paiements}</td>
                    <td className="py-2.5 text-primary-600 font-medium">
                      {Number(p.montantTotal || 0).toLocaleString('fr-MG')} Ar
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Commerces en attente */}
      {hasRole('RESPONSABLE', 'ADMIN', 'SUPER_ADMIN') && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-700">
              Commerces en attente de validation
              {enAttente.length > 0 && (
                <span className="ml-2 bg-warning-100 text-warning-700 text-xs px-2 py-0.5 rounded-full">
                  {enAttente.length}
                </span>
              )}
            </h3>
            {user.provinceId && (
              <button
                onClick={() => navigate(`/app/commerces/validation/${user.provinceId}`)}
                className="btn-primary text-sm"
              >
                Valider
              </button>
            )}
          </div>
          {enAttente.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">✅ Aucun commerce en attente</p>
          ) : (
            <div className="space-y-2">
              {enAttente.slice(0, 5).map(c => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/app/commerces/${c.id}`)}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer"
                >
                  <div>
                    <p className="font-medium text-sm text-gray-800">{c.nomCommerce}</p>
                    <p className="text-xs text-gray-500">{c.typeActivite} — {c.proprietaireNom}</p>
                  </div>
                  <span className="badge-attente">En attente</span>
                </div>
              ))}
              {enAttente.length > 5 && (
                <p className="text-xs text-gray-400 text-center pt-1">+ {enAttente.length - 5} autres</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Actions rapides Agent */}
      {hasRole('AGENT') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/app/commerces/nouveau')}
            className="card flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer text-left"
          >
            <div className="p-3 bg-primary-100 rounded-xl">
              <Store size={24} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">Enregistrer un commerce</p>
              <p className="text-sm text-gray-500">Nouvelle descente terrain</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/app/scanner')}
            className="card flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer text-left"
          >
            <div className="p-3 bg-success-100 rounded-xl">
              <CheckCircle size={24} className="text-success-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">Scanner un QR Code</p>
              <p className="text-sm text-gray-500">Contrôle terrain</p>
            </div>
          </button>
        </div>
      )}

      {/* Mes enregistrements Agent */}
      {hasRole('AGENT') && enAttente.length > 0 && (
        <div className="card">
          <h3 className="text-base font-semibold text-gray-700 mb-4">Mes enregistrements récents</h3>
          <div className="space-y-2">
            {enAttente.slice(0, 5).map(c => (
              <div
                key={c.id}
                onClick={() => navigate(`/app/commerces/${c.id}`)}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer"
              >
                <div>
                  <p className="font-medium text-sm text-gray-800">{c.nomCommerce}</p>
                  <p className="text-xs text-gray-500">{c.typeActivite}</p>
                </div>
                <span className={
                  c.statut === 'VALIDE' ? 'badge-valide' :
                  c.statut === 'REFUSE' ? 'badge-refuse' : 'badge-attente'
                }>
                  {c.statut}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
