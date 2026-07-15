import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { commerceApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { useGps } from '../../hooks/useGps'
import MapView from '../../components/MapView'
import toast from 'react-hot-toast'
import { MapPin, Camera, Loader, X } from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// IMPORTANT : Ces composants sont définis EN DEHORS du composant
// principal pour éviter le bug de perte de focus à chaque frappe.
// ─────────────────────────────────────────────────────────────

const LETTRES_REGEX = /^[a-zA-ZÀ-ÿ\s'\-]+$/
const CIN_REGEX     = /^\d{12}$/
const TEL_REGEX     = /^\d{10}$/

function validerChamp(name, value) {
  switch (name) {
    case 'proprietaireNom':
      if (!value.trim()) return 'Le nom est obligatoire'
      if (!LETTRES_REGEX.test(value.trim())) return 'Le nom doit contenir uniquement des lettres'
      return null
    case 'proprietaireCin':
      if (!value.trim()) return 'Le CIN est obligatoire'
      if (!CIN_REGEX.test(value.replace(/\s/g, ''))) return 'Le CIN doit contenir exactement 12 chiffres'
      return null
    case 'proprietaireTelephone':
      if (!value.trim()) return null
      if (!TEL_REGEX.test(value.replace(/\s/g, ''))) return 'Le téléphone doit contenir exactement 10 chiffres'
      return null
    case 'nomCommerce':
      if (!value.trim()) return 'Le nom du commerce est obligatoire'
      return null
    case 'typeActivite':
      if (!value.trim()) return "Le type d'activité est obligatoire"
      return null
    default:
      return null
  }
}

// Composant champ avec message d'erreur — défini HORS du render principal
function ChampErreur({ name, label, required, error, children }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label}{required && <span className="text-danger-500 ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
          <X size={12} />{error}
        </p>
      )}
    </div>
  )
}

// Composant zone photo — défini HORS du render principal
function ZonePhoto({ label, hint, preview, onClick, required, error }) {
  return (
    <div>
      <label className="form-label mb-1 block">
        {label}{required && <span className="text-danger-500 ml-1">*</span>}
      </label>
      {hint && <p className="text-xs text-gray-400 mb-2">{hint}</p>}
      <div
        onClick={onClick}
        className={`border-2 border-dashed rounded-xl p-3 cursor-pointer transition-colors flex items-center gap-3
          ${preview ? 'border-success-300 bg-success-50' : 'border-gray-200 hover:border-primary-400'}`}
      >
        {preview ? (
          <img src={preview} alt={label} className="h-24 w-full object-cover rounded-lg" />
        ) : (
          <>
            <Camera size={22} className="text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-400">Cliquer pour choisir / prendre une photo</span>
          </>
        )}
      </div>
      {error && (
        <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
          <X size={12} />{error}
        </p>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Composant principal
// ─────────────────────────────────────────────────────────────
export default function EnregistrerCommercePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { position, loading: gpsLoading, error: gpsError, getPosition } = useGps()

  const cinRectoRef  = useRef()
  const cinVersoRef  = useRef()
  const photoDevRef  = useRef()
  const photoDosRef  = useRef()

  const [provinces, setProvinces]           = useState([])
  const [provincesLoading, setProvincesLoading] = useState(true)

  const [form, setForm] = useState({
    nomCommerce: '',
    typeActivite: '',
    description: '',
    proprietaireNom: '',
    proprietaireCin: '',
    proprietaireTelephone: '',
    proprietaireAdresse: '',
    provinceId: '',
    adresse: '',
  })
  const [errors, setErrors] = useState({})

  const [cinRecto,        setCinRecto]        = useState(null)
  const [cinVerso,        setCinVerso]        = useState(null)
  const [cinRectoPreview, setCinRectoPreview] = useState(null)
  const [cinVersoPreview, setCinVersoPreview] = useState(null)
  const [photoDevant,     setPhotoDevant]     = useState(null)
  const [photoDos,        setPhotoDos]        = useState(null)
  const [photoDevantPreview, setPhotoDevantPreview] = useState(null)
  const [photosDosPreview,   setPhotosDosPreview]   = useState(null)

  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch('/api/provinces', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setProvinces(data)
        if (user?.provinceId) {
          setForm(p => ({ ...p, provinceId: user.provinceId }))
        }
      })
      .catch(() => toast.error('Impossible de charger les provinces'))
      .finally(() => setProvincesLoading(false))
  }, [])

  // Changement champ texte standard
  const handleChange = e => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    setErrors(p => ({ ...p, [name]: validerChamp(name, value) }))
  }

  // CIN : seulement chiffres, max 12, PAS d'espaces (les espaces causaient le bug de blocage à 11)
  const handleCinChange = e => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 12)
    setForm(p => ({ ...p, proprietaireCin: raw }))
    setErrors(p => ({ ...p, proprietaireCin: validerChamp('proprietaireCin', raw) }))
  }

  // Formatage téléphone : seulement chiffres, max 10
  const handleTelChange = e => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 10)
    setForm(p => ({ ...p, proprietaireTelephone: raw }))
    setErrors(p => ({ ...p, proprietaireTelephone: validerChamp('proprietaireTelephone', raw) }))
  }

  const handleFileChange = (setter, previewSetter) => e => {
    const file = e.target.files[0]
    if (file) { setter(file); previewSetter(URL.createObjectURL(file)) }
  }

  const validerTout = () => {
    const newErrors = {}
    ;['nomCommerce', 'typeActivite', 'proprietaireNom', 'proprietaireCin', 'proprietaireTelephone'].forEach(c => {
      const err = validerChamp(c, form[c])
      if (err) newErrors[c] = err
    })
    if (!form.provinceId)  newErrors.provinceId  = 'Province obligatoire'
    if (!cinRecto)         newErrors.cinRecto    = 'La photo recto du CIN est obligatoire'
    if (!cinVerso)         newErrors.cinVerso    = 'La photo verso du CIN est obligatoire'
    if (!photoDevant)      newErrors.photoDevant = 'La photo de devant du commerce est obligatoire'
    if (!photoDos)         newErrors.photoDos    = 'La photo de derrière du commerce est obligatoire'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validerTout()) {
      toast.error('Veuillez corriger les erreurs avant de soumettre')
      return
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      const data = {
        nomCommerce:           form.nomCommerce,
        typeActivite:          form.typeActivite,
        description:           form.description,
        proprietaireNom:       form.proprietaireNom,
        proprietaireCin:       form.proprietaireCin,
        proprietaireTelephone: form.proprietaireTelephone,
        proprietaireAdresse:   form.proprietaireAdresse,
        provinceId:            form.provinceId,
        adresse:               form.adresse,
        latitude:              position?.lat || null,
        longitude:             position?.lng || null,
      }
      formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
      if (photoDevant) formData.append('photos', photoDevant)
      if (photoDos)    formData.append('photos', photoDos)
      if (cinRecto)    formData.append('photoCin', cinRecto)
      if (cinVerso)    formData.append('photoCinVerso', cinVerso)

      await commerceApi.enregistrer(formData)
      toast.success('✅ Commerce enregistré ! En attente de validation.')
      navigate('/app/commerces')
    } catch (err) {
      toast.error(err.response?.data?.error || "Erreur lors de l'enregistrement")
    } finally {
      setSubmitting(false)
    }
  }

  const maProvince = provinces.find(p => p.id === user?.provinceId)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Enregistrer un commerce</h2>
        <p className="text-sm text-gray-500 mt-1">Remplissez toutes les informations du commerce</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>

        {/* ── Infos commerce ── */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">🏪 Informations du commerce</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChampErreur name="nomCommerce" label="Nom du commerce" required error={errors.nomCommerce}>
              <input
                name="nomCommerce"
                value={form.nomCommerce}
                onChange={handleChange}
                placeholder="Ex: Épicerie Rakoto"
                className={errors.nomCommerce ? 'border-danger-400' : ''}
              />
            </ChampErreur>

            <ChampErreur name="typeActivite" label="Type d'activité" required error={errors.typeActivite}>
              <input
                name="typeActivite"
                value={form.typeActivite}
                onChange={handleChange}
                placeholder="Ex: Commerce alimentaire"
                className={errors.typeActivite ? 'border-danger-400' : ''}
              />
            </ChampErreur>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              placeholder="Description optionnelle..."
              className="resize-none"
            />
          </div>

          <ChampErreur name="provinceId" label="Province" required error={errors.provinceId}>
            {provincesLoading ? (
              <div className="flex items-center gap-2 text-gray-400 text-sm py-2">
                <Loader size={16} className="animate-spin" /> Chargement...
              </div>
            ) : maProvince ? (
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700">
                  {maProvince.nom} — CP {maProvince.code}
                </div>
                <span className="text-xs text-gray-400">(votre province)</span>
                <input type="hidden" name="provinceId" value={form.provinceId} />
              </div>
            ) : (
              <select name="provinceId" value={form.provinceId} onChange={handleChange}>
                <option value="">-- Choisir une province --</option>
                {provinces.map(p => (
                  <option key={p.id} value={p.id}>{p.nom} — CP {p.code}</option>
                ))}
              </select>
            )}
          </ChampErreur>

          <div className="form-group">
            <label className="form-label">Adresse du commerce</label>
            <input
              name="adresse"
              value={form.adresse}
              onChange={handleChange}
              placeholder="Adresse physique du commerce"
            />
          </div>
        </div>

        {/* ── GPS ── */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">📍 Localisation GPS</h3>
          <div className="flex items-center gap-3">
            <button type="button" onClick={getPosition} disabled={gpsLoading}
              className="btn-secondary flex items-center gap-2">
              {gpsLoading ? <Loader size={16} className="animate-spin" /> : <MapPin size={16} />}
              {gpsLoading ? 'Localisation...' : 'Capturer ma position'}
            </button>
            {position && (
              <span className="text-sm text-success-600 font-medium">
                ✅ {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
              </span>
            )}
          </div>
          {gpsError && <p className="text-sm text-danger-600">{gpsError}</p>}
          {position && (
            <MapView latitude={position.lat} longitude={position.lng}
              label={form.nomCommerce} height="200px" />
          )}
        </div>

        {/* ── Propriétaire ── */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">👤 Propriétaire</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChampErreur name="proprietaireNom" label="Nom complet" required error={errors.proprietaireNom}>
              <input
                name="proprietaireNom"
                value={form.proprietaireNom}
                onChange={handleChange}
                placeholder="Nom et prénom (lettres uniquement)"
                className={errors.proprietaireNom ? 'border-danger-400' : ''}
              />
            </ChampErreur>

            <ChampErreur name="proprietaireCin" label="Numéro CIN" required error={errors.proprietaireCin}>
              <input
                name="proprietaireCin"
                value={form.proprietaireCin}
                onChange={handleCinChange}
                placeholder="12 chiffres"
                inputMode="numeric"
                maxLength={12}
                className={errors.proprietaireCin ? 'border-danger-400' : ''}
              />
              <p className="text-xs text-gray-400 mt-1">
                {form.proprietaireCin.replace(/\s/g, '').length}/12 chiffres
              </p>
            </ChampErreur>

            <ChampErreur name="proprietaireTelephone" label="Téléphone" error={errors.proprietaireTelephone}>
              <input
                name="proprietaireTelephone"
                value={form.proprietaireTelephone}
                onChange={handleTelChange}
                placeholder="10 chiffres"
                inputMode="numeric"
                maxLength={10}
                className={errors.proprietaireTelephone ? 'border-danger-400' : ''}
              />
              <p className="text-xs text-gray-400 mt-1">
                {form.proprietaireTelephone.length}/10 chiffres
              </p>
            </ChampErreur>

            <div className="form-group">
              <label className="form-label">Adresse propriétaire</label>
              <input
                name="proprietaireAdresse"
                value={form.proprietaireAdresse}
                onChange={handleChange}
                placeholder="Adresse domicile"
              />
            </div>
          </div>

          {/* Photos CIN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            <div>
              <ZonePhoto
                label="Photo CIN — Recto (face avant)"
                hint="La face avec la photo et le numéro"
                preview={cinRectoPreview}
                onClick={() => cinRectoRef.current?.click()}
                required
                error={errors.cinRecto}
              />
              <input ref={cinRectoRef} type="file" accept="image/*" capture="environment"
                onChange={handleFileChange(setCinRecto, setCinRectoPreview)} className="hidden" />
            </div>

            <div>
              <ZonePhoto
                label="Photo CIN — Verso (dos)"
                hint="Le dos avec l'adresse et les signatures"
                preview={cinVersoPreview}
                onClick={() => cinVersoRef.current?.click()}
                required
                error={errors.cinVerso}
              />
              <input ref={cinVersoRef} type="file" accept="image/*" capture="environment"
                onChange={handleFileChange(setCinVerso, setCinVersoPreview)} className="hidden" />
            </div>
          </div>
        </div>

        {/* ── Photos commerce ── */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">📷 Photos du commerce</h3>
          <p className="text-sm text-gray-500">
            Prenez une photo de la <strong>façade</strong> (devant) et une photo de <strong>l'arrière</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <ZonePhoto
                label="Façade du commerce (devant)"
                hint="La devanture, l'entrée principale"
                preview={photoDevantPreview}
                onClick={() => photoDevRef.current?.click()}
                required
                error={errors.photoDevant}
              />
              <input ref={photoDevRef} type="file" accept="image/*" capture="environment"
                onChange={handleFileChange(setPhotoDevant, setPhotoDevantPreview)} className="hidden" />
            </div>

            <div>
              <ZonePhoto
                label="Arrière du commerce"
                hint="La vue de derrière ou latérale"
                preview={photosDosPreview}
                onClick={() => photoDosRef.current?.click()}
                required
                error={errors.photoDos}
              />
              <input ref={photoDosRef} type="file" accept="image/*" capture="environment"
                onChange={handleFileChange(setPhotoDos, setPhotosDosPreview)} className="hidden" />
            </div>
          </div>
        </div>

        {/* ── Boutons ── */}
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={submitting}>
            {submitting && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {submitting ? 'Envoi en cours...' : '📤 Envoyer pour validation'}
          </button>
        </div>
      </form>
    </div>
  )
}
