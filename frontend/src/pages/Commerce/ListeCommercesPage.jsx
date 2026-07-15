import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { commerceApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { StatutBadge } from '../../components/StatutBadge'
import { PaiementBadge } from '../../components/PaiementBadge'
import { Search, Plus, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ListeCommercesPage() {
  const { user, hasRole } = useAuth()
  const navigate = useNavigate()
  const [commerces, setCommerces] = useState([])
  const [filtre, setFiltre] = useState('')
  const [filtreStatut, setFiltreStatut] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        let res
        if (hasRole('SUPER_ADMIN')) {
          res = await commerceApi.getAll()
        } else if (user?.provinceId) {
          res = await commerceApi.getByProvince(user.provinceId)
        } else {
          res = await commerceApi.getAll()
        }
        // S'assurer que les données sont valides
        const data = res?.data || []
        setCommerces(data.filter(c => c && c.id))
      } catch (err) {
        toast.error('Erreur chargement des commerces')
        setCommerces([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtres = commerces.filter(c => {
    if (!c || !c.id) return false
    const search = filtre.toLowerCase()
    const matchText =
      (c.nomCommerce || '').toLowerCase().includes(search) ||
      (c.proprietaireNom || '').toLowerCase().includes(search) ||
      (c.typeActivite || '').toLowerCase().includes(search) ||
      (c.proprietaireCin || '').toLowerCase().includes(search)
    const matchStatut = !filtreStatut || c.statut === filtreStatut
    return matchText && matchStatut
  })

  const handleVoir = (commerce) => {
    // Vérification que l'id existe avant de naviguer
    if (!commerce || !commerce.id) {
      toast.error('Identifiant du commerce invalide')
      return
    }
    navigate(`/app/commerces/${commerce.id}`)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Commerces</h2>
          <p className="text-sm text-gray-500">{filtres.length} établissement(s)</p>
        </div>
        {hasRole('AGENT', 'RESPONSABLE', 'ADMIN', 'SUPER_ADMIN') && (
          <button
            onClick={() => navigate('/app/commerces/nouveau')}
            className="btn-primary flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus size={18} /> Enregistrer
          </button>
        )}
      </div>

      {/* Filtres */}
      <div className="card py-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, CIN, activité..."
            value={filtre}
            onChange={e => setFiltre(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={filtreStatut}
          onChange={e => setFiltreStatut(e.target.value)}
          className="sm:w-48"
        >
          <option value="">Tous les statuts</option>
          <option value="EN_ATTENTE">En attente</option>
          <option value="VALIDE">Validé</option>
          <option value="REFUSE">Refusé</option>
          <option value="SUSPENDU">Suspendu</option>
        </select>
      </div>

      {/* Tableau */}
      <div className="card p-0 overflow-hidden">
        {filtres.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🏪</p>
            <p className="font-medium">Aucun commerce trouvé</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Commerce</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Propriétaire</th>
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Province</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Paiement</th>
                  <th className="px-4 py-3 font-medium text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtres.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{c.nomCommerce}</p>
                      <p className="text-xs text-gray-400">{c.typeActivite}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-gray-700">{c.proprietaireNom}</p>
                      <p className="text-xs text-gray-400">CIN: {c.proprietaireCin}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-600">
                      {c.provinceNom}
                    </td>
                    <td className="px-4 py-3">
                      <StatutBadge statut={c.statut} />
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <PaiementBadge paye={c.payeAnneeCourante} montant={c.montantPaye} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleVoir(c)}
                        className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800 text-xs font-medium"
                      >
                        <Eye size={15} /> Voir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}