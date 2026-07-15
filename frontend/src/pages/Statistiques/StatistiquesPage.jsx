import { useEffect, useState } from 'react'
import { statistiqueApi } from '../../api'
import { StatCard } from '../../components/StatCard'
import toast from 'react-hot-toast'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { Store, CheckCircle, Clock, CreditCard, TrendingUp, XCircle } from 'lucide-react'

const COLORS = ['#2563eb','#16a34a','#d97706','#dc2626','#7c3aed','#0891b2']

export default function StatistiquesPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    statistiqueApi.getStats()
      .then(r => setStats(r.data))
      .catch(() => toast.error('Erreur chargement statistiques'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!stats) return null

  const pieData = [
    { name: 'Validés',     value: stats.commercesValides,   color: '#16a34a' },
    { name: 'En attente',  value: stats.commercesEnAttente, color: '#d97706' },
    { name: 'Refusés',     value: stats.commercesRefuses,   color: '#dc2626' },
    { name: 'Suspendus',   value: stats.commercesSuspendu,  color: '#6b7280' },
  ].filter(d => d.value > 0)

  const barData = stats.parProvince?.map(p => ({
    name: p.provinceNom.substring(0, 6),
    commerces: p.totalCommerces,
    valides: p.commercesValides,
    paiements: p.paiements,
  })) || []

  const montantData = stats.parProvince?.map(p => ({
    name: p.provinceNom.substring(0, 6),
    montant: Number(p.montantTotal || 0),
  })) || []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Statistiques</h2>
        <p className="text-sm text-gray-500">Année {stats.annee} — Vue d'ensemble nationale</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Total commerces" value={stats.totalCommerces} icon={Store} color="primary" />
        <StatCard label="Validés" value={stats.commercesValides} icon={CheckCircle} color="success" />
        <StatCard label="En attente" value={stats.commercesEnAttente} icon={Clock} color="warning" />
        <StatCard label="Refusés" value={stats.commercesRefuses} icon={XCircle} color="danger" />
        <StatCard label={`Paiements ${stats.annee}`} value={stats.paiementsAnnee} icon={CreditCard} color="success" />
        <StatCard
          label="Montant total"
          value={`${Number(stats.montantTotalAnnee||0).toLocaleString('fr-MG')} Ar`}
          icon={TrendingUp} color="primary"
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Répartition statuts (Pie) */}
        {pieData.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-4">Répartition par statut</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [v, 'commerces']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Commerces par province (Bar) */}
        {barData.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-4">Commerces par province</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="commerces" name="Total" fill="#3b82f6" radius={[4,4,0,0]} />
                <Bar dataKey="valides" name="Validés" fill="#22c55e" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Paiements par province (Bar) */}
        {barData.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-4">Paiements par province</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="paiements" name="Paiements" fill="#f59e0b" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Montants par province */}
        {montantData.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-700 mb-4">Montants perçus par province (Ar)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={montantData} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => [`${Number(v).toLocaleString('fr-MG')} Ar`]} />
                <Bar dataKey="montant" name="Montant" fill="#8b5cf6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Tableau détaillé */}
      {stats.parProvince?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">Détail par province</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr className="text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Province</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Validés</th>
                  <th className="px-4 py-3 font-medium">Paiements</th>
                  <th className="px-4 py-3 font-medium">Montant {stats.annee}</th>
                  <th className="px-4 py-3 font-medium">Taux paiement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.parProvince.map(p => {
                  const taux = p.commercesValides > 0
                    ? Math.round((p.paiements / p.commercesValides) * 100)
                    : 0
                  return (
                    <tr key={p.provinceNom} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{p.provinceNom}</td>
                      <td className="px-4 py-3 text-gray-600">{p.totalCommerces}</td>
                      <td className="px-4 py-3 text-success-600">{p.commercesValides}</td>
                      <td className="px-4 py-3 text-gray-600">{p.paiements}</td>
                      <td className="px-4 py-3 text-primary-600 font-medium">
                        {Number(p.montantTotal||0).toLocaleString('fr-MG')} Ar
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-100 rounded-full h-2">
                            <div
                              className="bg-primary-500 h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(taux,100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 w-8">{taux}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
