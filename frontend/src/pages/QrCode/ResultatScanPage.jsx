import { useLocation, useNavigate } from 'react-router-dom'
import { StatutBadge } from '../../components/StatutBadge'
import { PaiementBadge } from '../../components/PaiementBadge'
import { QrCode, RotateCcw } from 'lucide-react'

export default function ResultatScanPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()

  if (!state) {
    navigate('/app/scanner')
    return null
  }

  const { commerce, erreur, valeur } = state

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Résultat du scan</h2>
        <p className="text-sm text-gray-400 font-mono mt-1">{valeur}</p>
      </div>

      {/* ── QR Invalide ── */}
      {erreur && (
        <div className="card border-2 border-red-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl"><span className="text-2xl">❌</span></div>
            <div>
              <p className="font-bold text-red-700 text-lg">QR Code invalide</p>
              <p className="text-sm text-red-600">{erreur}</p>
            </div>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-700">
            ⚠️ Ce QR Code n'est pas reconnu. Signalez cette anomalie à votre responsable.
          </div>
        </div>
      )}

      {/* ── Commerce trouvé ── */}
      {commerce && (
        <div className="space-y-4">

          {/* Statut global */}
          <div className={`card border-2 text-center ${
            commerce.statut === 'SUSPENDU'
              ? 'border-gray-300 bg-gray-50'
              : commerce.payeAnneeCourante
                ? 'border-green-300 bg-green-50'
                : 'border-yellow-300 bg-yellow-50'
          }`}>
            <p className="text-5xl mb-2">
              {commerce.statut === 'SUSPENDU' ? '⛔'
                : commerce.payeAnneeCourante ? '✅' : '⚠️'}
            </p>
            <p className={`text-xl font-bold ${
              commerce.statut === 'SUSPENDU' ? 'text-gray-700'
                : commerce.payeAnneeCourante ? 'text-green-700'
                : 'text-yellow-700'
            }`}>
              {commerce.statut === 'SUSPENDU'
                ? 'Commerce suspendu'
                : commerce.payeAnneeCourante
                  ? 'Commerce en règle'
                  : 'Paiement manquant'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {commerce.payeAnneeCourante
                ? 'Patente payée pour l\'année en cours'
                : 'La patente n\'a pas encore été réglée cette année'}
            </p>
          </div>

          {/* Infos commerce */}
          <div className="card space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-lg font-bold text-gray-800">{commerce.nomCommerce}</p>
                <p className="text-sm text-gray-500">{commerce.typeActivite}</p>
              </div>
              <StatutBadge statut={commerce.statut}/>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-gray-50 rounded-xl p-4">
              <InfoRow label="Province"     value={commerce.provinceNom}/>
              <InfoRow label="Adresse"      value={commerce.adresse}/>
              <InfoRow label="Propriétaire" value={commerce.proprietaireNom}/>
              <InfoRow label="CIN"          value={commerce.proprietaireCin}/>
              <InfoRow label="Agent"        value={commerce.agentNom}/>
              <InfoRow label="Responsable"  value={commerce.responsableNom}/>
            </div>

            {/* Paiement */}
            <div>
              <p className="text-xs text-gray-500 mb-2 font-medium">Statut paiement — année en cours</p>
              <PaiementBadge paye={commerce.payeAnneeCourante} montant={commerce.montantPaye}/>
            </div>

            {/* Photo du commerce */}
            {commerce.photosUrls && commerce.photosUrls.split(',').filter(Boolean).length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium">Photos du commerce</p>
                <div className="grid grid-cols-2 gap-2">
                  {commerce.photosUrls.split(',').filter(Boolean).slice(0, 2).map((url, i) => (
                    <img key={i} src={url} alt="Commerce"
                      className="w-full h-32 object-cover rounded-xl border border-gray-100"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Photo CIN propriétaire */}
            {commerce.proprietairePhotoUrl && (
              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium">Photo CIN propriétaire</p>
                <img src={commerce.proprietairePhotoUrl} alt="CIN"
                  className="max-h-36 object-contain rounded-xl border border-gray-100"
                  onError={e => { e.target.style.display = 'none' }}
                />
              </div>
            )}

            {/* Alerte non payé */}
            {!commerce.payeAnneeCourante && commerce.statut !== 'SUSPENDU' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-700">
                ⚠️ Ce commerce n'a pas payé sa patente. Une notification a été envoyée au responsable.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Boutons */}
      <div className="flex gap-3">
        <button
          onClick={() => navigate('/app/scanner')}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          <RotateCcw size={18}/> Nouveau scan
        </button>
        {commerce && (
          <button
            onClick={() => navigate(`/app/commerces/${commerce.id}`)}
            className="btn-secondary flex-1"
          >
            Voir la fiche
          </button>
        )}
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium text-gray-700 text-sm">{value || '—'}</p>
    </div>
  )
}