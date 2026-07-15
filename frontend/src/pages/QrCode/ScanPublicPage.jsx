import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { commerceApi } from '../../api'
import { StatutBadge } from '../../components/StatutBadge'
import { PaiementBadge } from '../../components/PaiementBadge'
import { QrCode } from 'lucide-react'

export default function ScanPublicPage() {
  const { valeurQr } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [commerce, setCommerce] = useState(null)
  const [erreur,   setErreur]   = useState(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    if (!valeurQr || valeurQr === 'undefined') {
      setErreur('QR Code invalide')
      setLoading(false)
      return
    }

    // Non connecté → sauvegarder le QR et aller au login
    if (!user) {
      sessionStorage.setItem('qr_apres_login', valeurQr)
      navigate('/login', {
        state: {
          superAdmin: false,
          redirectQr: valeurQr,
          message: 'Connectez-vous pour voir les informations de ce commerce.'
        }
      })
      return
    }

    // Connecté → scanner
    commerceApi.scanner(valeurQr, null, null)
      .then(r => setCommerce(r.data))
      .catch(err => setErreur(err.response?.data?.error || 'QR Code non reconnu'))
      .finally(() => setLoading(false))
  }, [user, valeurQr])

  if (!user) return null

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"/>
        <p className="text-gray-500 text-sm">Chargement...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">

        {/* En-tête */}
        <div className="bg-primary-700 px-6 py-4 flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-xl">
            <QrCode size={24} className="text-white"/>
          </div>
          <div>
            <p className="text-white font-bold">Vérification Commerce</p>
            <p className="text-primary-200 text-xs font-mono">{valeurQr}</p>
          </div>
        </div>

        <div className="p-6 space-y-5">

          {erreur && (
            <div className="space-y-3">
              <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center">
                <p className="text-4xl mb-2">❌</p>
                <p className="font-bold text-red-700">QR Code non reconnu</p>
                <p className="text-sm text-red-600 mt-1">{erreur}</p>
              </div>
            </div>
          )}

          {commerce && (
            <div className="space-y-4">
              {/* Statut */}
              <div className={`rounded-xl p-4 text-center border-2 ${
                commerce.statut === 'SUSPENDU' ? 'bg-gray-50 border-gray-300'
                  : commerce.payeAnneeCourante ? 'bg-green-50 border-green-300'
                  : 'bg-yellow-50 border-yellow-300'
              }`}>
                <p className="text-4xl mb-1">
                  {commerce.statut === 'SUSPENDU' ? '⛔'
                    : commerce.payeAnneeCourante ? '✅' : '⚠️'}
                </p>
                <p className={`font-bold text-xl ${
                  commerce.statut === 'SUSPENDU' ? 'text-gray-700'
                    : commerce.payeAnneeCourante ? 'text-green-700' : 'text-yellow-700'
                }`}>
                  {commerce.statut === 'SUSPENDU' ? 'Commerce suspendu'
                    : commerce.payeAnneeCourante ? 'Commerce en règle' : 'Paiement manquant'}
                </p>
              </div>

              {/* Infos */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <p className="font-bold text-gray-800 text-lg">{commerce.nomCommerce}</p>
                  <StatutBadge statut={commerce.statut}/>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <Info label="Activité"     value={commerce.typeActivite}/>
                  <Info label="Province"     value={commerce.provinceNom}/>
                  <Info label="Propriétaire" value={commerce.proprietaireNom}/>
                  <Info label="CIN"          value={commerce.proprietaireCin}/>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1 font-medium">Paiement année en cours</p>
                <PaiementBadge paye={commerce.payeAnneeCourante} montant={commerce.montantPaye}/>
              </div>

              {/* Photos */}
              {commerce.photosUrls && (
                <div className="grid grid-cols-2 gap-2">
                  {commerce.photosUrls.split(',').filter(Boolean).slice(0,2).map((url,i) => (
                    <img key={i} src={url} alt="Commerce"
                      className="w-full h-28 object-cover rounded-lg"
                      onError={e => { e.target.style.display='none' }}/>
                  ))}
                </div>
              )}

              {/* Photo CIN */}
              {commerce.proprietairePhotoUrl && (
                <div>
                  <p className="text-xs text-gray-500 mb-1 font-medium">Photo CIN</p>
                  <img src={commerce.proprietairePhotoUrl} alt="CIN"
                    className="max-h-32 object-contain rounded-lg border border-gray-100"
                    onError={e => { e.target.style.display='none' }}/>
                </div>
              )}

              <button onClick={() => navigate(`/app/commerces/${commerce.id}`)}
                className="btn-primary w-full">
                Voir la fiche complète
              </button>
            </div>
          )}

          <div className="border-t pt-3 text-xs text-gray-400 text-center">
            {user.nom} {user.prenom} — {user.role}
          </div>
        </div>
      </div>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium text-gray-700 text-sm">{value || '—'}</p>
    </div>
  )
}