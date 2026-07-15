import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ConfirmModal } from '../../components/ConfirmModal'
import toast from 'react-hot-toast'
import { Plus, UserCheck, UserX, Camera, X } from 'lucide-react'

const ROLES_CREABLES = {
  SUPER_ADMIN: ['ADMIN', 'RESPONSABLE', 'AGENT'],
  ADMIN:       ['RESPONSABLE', 'AGENT'],
  RESPONSABLE: ['AGENT'],
  AGENT:       [],
}

const peutDesactiver = (monRole, cibleRole) => {
  if (monRole === 'SUPER_ADMIN') return cibleRole !== 'SUPER_ADMIN'
  if (monRole === 'ADMIN')       return ['RESPONSABLE', 'AGENT'].includes(cibleRole)
  if (monRole === 'RESPONSABLE') return cibleRole === 'AGENT'
  return false
}

// ── Validations ──────────────────────────────────────────────────
const LETTRES_REGEX = /^[a-zA-ZÀ-ÿ\s'\-]+$/
const EMAIL_REGEX   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MDP_MIN       = 6

const validerFormUtilisateur = (form) => {
  const errors = {}
  if (!form.nom.trim())    errors.nom    = 'Le nom est obligatoire'
  else if (!LETTRES_REGEX.test(form.nom.trim())) errors.nom = 'Le nom doit contenir uniquement des lettres'
  if (!form.prenom.trim()) errors.prenom = 'Le prénom est obligatoire'
  else if (!LETTRES_REGEX.test(form.prenom.trim())) errors.prenom = 'Le prénom doit contenir uniquement des lettres'
  if (!form.email.trim())  errors.email  = "L'email est obligatoire"
  else if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'Format email invalide'
  if (!form.motDePasse.trim()) errors.motDePasse = 'Le mot de passe est obligatoire'
  else if (form.motDePasse.length < MDP_MIN) errors.motDePasse = `Minimum ${MDP_MIN} caractères`
  return errors
}

export default function GestionUtilisateursPage() {
  const { user, hasRole } = useAuth()
  const [utilisateurs, setUtilisateurs] = useState([])
  const [provinces, setProvinces]       = useState([])
  const [loading, setLoading]           = useState(true)
  const [showForm, setShowForm]         = useState(false)
  const [confirm, setConfirm]           = useState(null)
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', motDePasse: '',
    role: '', provinceId: '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Photo de profil
  const [photoFile, setPhotoFile]       = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(null) // id utilisateur en cours
  const photoRefs = useRef({}) // ref par utilisateur

  const rolesCreables = ROLES_CREABLES[user?.role] || []

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  })

  const load = async () => {
    setLoading(true)
    try {
      const [pRes, uRes] = await Promise.all([
        fetch('/api/provinces',    { headers: authHeaders() }),
        fetch('/api/utilisateurs', { headers: authHeaders() }),
      ])
      if (pRes.ok) setProvinces(await pRes.json())
      if (uRes.ok) setUtilisateurs(await uRes.json())
    } catch {
      toast.error('Erreur chargement')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const ouvrirFormulaire = () => {
    setForm({
      nom: '', prenom: '', email: '', motDePasse: '',
      role: rolesCreables[0] || 'AGENT',
      provinceId: hasRole('ADMIN', 'RESPONSABLE') ? (user.provinceId || '') : '',
    })
    setFormErrors({})
    setPhotoFile(null)
    setPhotoPreview(null)
    setShowForm(true)
  }

  // Changement champ avec validation en temps réel
  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }))
    if (formErrors[field]) {
      setFormErrors(p => ({ ...p, [field]: null }))
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    const errors = validerFormUtilisateur(form)
    if (form.role !== 'SUPER_ADMIN' && !form.provinceId) {
      errors.provinceId = 'Province obligatoire'
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      toast.error('Veuillez corriger les erreurs')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/utilisateurs', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          nom:        form.nom.trim(),
          prenom:     form.prenom.trim(),
          email:      form.email.trim(),
          motDePasse: form.motDePasse,
          role:       form.role,
          provinceId: form.role !== 'SUPER_ADMIN' ? form.provinceId : null,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || `Erreur ${res.status}`)
      }
      const newUser = await res.json()

      // Upload photo de profil si une photo a été choisie
      if (photoFile && newUser.id) {
        const fd = new FormData()
        fd.append('photo', photoFile)
        const token = localStorage.getItem('token')
        await fetch(`/api/utilisateurs/${newUser.id}/photo-profil`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        })
      }

      toast.success(`✅ Compte ${form.role} créé avec succès !`)
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err.message || 'Erreur création compte')
    } finally {
      setSubmitting(false)
    }
  }

  // Upload photo de profil sur un utilisateur existant
  const handleUploadPhotoProfil = async (userId, file) => {
    if (!file) return
    setUploadingPhoto(userId)
    try {
      const fd = new FormData()
      fd.append('photo', file)
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/utilisateurs/${userId}/photo-profil`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })
      if (!res.ok) throw new Error()
      toast.success('Photo de profil mise à jour ✅')
      load()
    } catch {
      toast.error('Erreur upload photo de profil')
    } finally {
      setUploadingPhoto(null)
    }
  }

  const handleToggle = async (u) => {
    try {
      const action = u.actif ? 'desactiver' : 'activer'
      const res = await fetch(`/api/utilisateurs/${u.id}/${action}`, {
        method: 'PATCH', headers: authHeaders()
      })
      if (!res.ok) throw new Error()
      toast.success(`Compte ${u.actif ? 'désactivé' : 'activé'}`)
      setConfirm(null)
      load()
    } catch { toast.error('Erreur modification compte') }
  }

  const utilisateursFiltres = utilisateurs.filter(u => {
    if (hasRole('SUPER_ADMIN')) return true
    if (hasRole('ADMIN', 'RESPONSABLE')) {
      return u.provinceId === user.provinceId
    }
    return false
  })

  const provinceNom = (provinceId) => {
    if (!provinceId) return '—'
    const p = provinces.find(p => p.id === provinceId)
    return p ? `${p.nom} (${p.code})` : '—'
  }

  const roleBadge = (role) => {
    const cls = {
      SUPER_ADMIN: 'bg-purple-100 text-purple-700',
      ADMIN:       'bg-primary-100 text-primary-700',
      RESPONSABLE: 'bg-warning-100 text-warning-700',
      AGENT:       'bg-gray-100 text-gray-700',
    }
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls[role] || 'bg-gray-100'}`}>
        {role}
      </span>
    )
  }

  // Composant champ avec erreur
  const Champ = ({ field, label, required, children }) => (
    <div className="form-group">
      <label className="form-label">
        {label}{required && <span className="text-danger-500 ml-1">*</span>}
      </label>
      {children}
      {formErrors[field] && (
        <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
          <X size={12} />{formErrors[field]}
        </p>
      )}
    </div>
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-5">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Gestion des utilisateurs</h2>
          <p className="text-sm text-gray-500">
            {utilisateursFiltres.length} compte(s)
            {user.provinceNom ? ` — Province de ${user.provinceNom}` : ''}
          </p>
        </div>
        {rolesCreables.length > 0 && (
          <button onClick={ouvrirFormulaire} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            {hasRole('RESPONSABLE') ? 'Ajouter un agent' : 'Nouveau compte'}
          </button>
        )}
      </div>

      {/* ── Formulaire création ── */}
      {showForm && (
        <div className="card border-2 border-primary-100 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-semibold text-gray-700">
              {hasRole('RESPONSABLE') ? '➕ Ajouter un agent' : '➕ Créer un compte'}
            </h3>
            <button onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Champ field="nom" label="Nom" required>
                <input value={form.nom}
                  onChange={e => handleChange('nom', e.target.value)}
                  placeholder="Nom de famille (lettres uniquement)"
                  className={formErrors.nom ? 'border-danger-400' : ''} />
              </Champ>

              <Champ field="prenom" label="Prénom" required>
                <input value={form.prenom}
                  onChange={e => handleChange('prenom', e.target.value)}
                  placeholder="Prénom (lettres uniquement)"
                  className={formErrors.prenom ? 'border-danger-400' : ''} />
              </Champ>

              <Champ field="email" label="Email" required>
                <input type="email" value={form.email}
                  onChange={e => handleChange('email', e.target.value)}
                  placeholder="email@exemple.mg"
                  className={formErrors.email ? 'border-danger-400' : ''} />
              </Champ>

              <Champ field="motDePasse" label="Mot de passe" required>
                <input type="password" value={form.motDePasse}
                  onChange={e => handleChange('motDePasse', e.target.value)}
                  placeholder="Min. 6 caractères"
                  className={formErrors.motDePasse ? 'border-danger-400' : ''} />
              </Champ>

              {rolesCreables.length > 1 && (
                <div className="form-group">
                  <label className="form-label">Rôle *</label>
                  <select value={form.role}
                    onChange={e => handleChange('role', e.target.value)}>
                    {rolesCreables.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              )}

              {form.role !== 'SUPER_ADMIN' && (
                <Champ field="provinceId" label="Province" required>
                  {hasRole('ADMIN', 'RESPONSABLE') ? (
                    <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 flex items-center justify-between">
                      <span>{provinceNom(user.provinceId)}</span>
                      <span className="text-xs text-gray-400">automatique</span>
                    </div>
                  ) : (
                    <select value={form.provinceId}
                      onChange={e => handleChange('provinceId', e.target.value)} required>
                      <option value="">-- Choisir une province --</option>
                      {provinces.map(p => (
                        <option key={p.id} value={p.id}>{p.nom} — CP {p.code}</option>
                      ))}
                    </select>
                  )}
                </Champ>
              )}

              {/* ── Photo de profil ── */}
              <div className="sm:col-span-2">
                <label className="form-label mb-2 block">Photo de profil <span className="text-gray-400 font-normal">(optionnel)</span></label>
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => document.getElementById('newUserPhotoInput').click()}
                    className="w-20 h-20 rounded-full border-2 border-dashed border-gray-200 hover:border-primary-400
                      cursor-pointer flex items-center justify-center overflow-hidden transition-colors bg-gray-50 flex-shrink-0"
                  >
                    {photoPreview
                      ? <img src={photoPreview} alt="Profil" className="w-full h-full object-cover" />
                      : <Camera size={22} className="text-gray-300" />
                    }
                  </div>
                  <div className="text-sm text-gray-500">
                    <p>Cliquez sur le cercle pour ajouter une photo</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG — max 5 MB</p>
                    {photoPreview && (
                      <button type="button"
                        onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                        className="text-xs text-danger-500 hover:text-danger-700 mt-1 flex items-center gap-1">
                        <X size={12} /> Supprimer
                      </button>
                    )}
                  </div>
                  <input
                    id="newUserPhotoInput" type="file" accept="image/*" className="hidden"
                    onChange={e => {
                      const f = e.target.files[0]
                      if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)) }
                    }}
                  />
                </div>
              </div>

            </div>

            {hasRole('ADMIN', 'RESPONSABLE') && (
              <div className="mt-4 bg-primary-50 border border-primary-100 rounded-lg px-3 py-2 text-sm text-primary-700">
                📍 Ce compte sera rattaché à : <strong>{provinceNom(user.provinceId)}</strong>
              </div>
            )}
            {hasRole('RESPONSABLE') && (
              <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600">
                👷 Rôle attribué : <strong>AGENT</strong>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4 border-t mt-4">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Annuler
              </button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting
                  ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : hasRole('RESPONSABLE') ? "➕ Ajouter l'agent" : '✅ Créer le compte'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Liste utilisateurs ── */}
      <div className="card p-0 overflow-hidden">
        {utilisateursFiltres.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">👥</p>
            <p className="font-medium">Aucun utilisateur dans votre province</p>
            {rolesCreables.length > 0 && (
              <button onClick={ouvrirFormulaire}
                className="mt-4 btn-primary text-sm inline-flex items-center gap-2">
                <Plus size={16} />
                {hasRole('RESPONSABLE') ? 'Ajouter votre premier agent' : 'Créer le premier compte'}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr className="text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">Utilisateur</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Email</th>
                  <th className="px-4 py-3 font-medium">Rôle</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Province</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Statut</th>
                  <th className="px-4 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {utilisateursFiltres.map(u => (
                  <tr key={u.id}
                    className={`hover:bg-gray-50 transition-colors ${!u.actif ? 'opacity-50' : ''}`}>

                    {/* Nom + avatar */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Avatar cliquable pour changer la photo */}
                        <div className="relative group">
                          <div
                            onClick={() => {
                              if (!photoRefs.current[u.id]) {
                                photoRefs.current[u.id] = document.createElement('input')
                                photoRefs.current[u.id].type = 'file'
                                photoRefs.current[u.id].accept = 'image/*'
                                photoRefs.current[u.id].onchange = (e) => {
                                  const f = e.target.files[0]
                                  if (f) handleUploadPhotoProfil(u.id, f)
                                }
                              }
                              photoRefs.current[u.id].click()
                            }}
                            className="w-9 h-9 rounded-full overflow-hidden bg-primary-100 flex items-center justify-center
                              cursor-pointer border-2 border-transparent group-hover:border-primary-400 transition-all"
                            title="Cliquer pour changer la photo de profil"
                          >
                            {uploadingPhoto === u.id ? (
                              <span className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                            ) : u.photoProfilUrl ? (
                              <img src={u.photoProfilUrl} alt={u.nom}
                                className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-primary-700 font-bold text-sm">
                                {u.nom?.[0]?.toUpperCase()}{u.prenom?.[0]?.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-white rounded-full
                            flex items-center justify-center shadow-sm border border-gray-200
                            opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <Camera size={9} className="text-gray-500" />
                          </div>
                        </div>
                        <p className="font-medium text-gray-800">{u.nom} {u.prenom}</p>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-gray-500 text-xs hidden sm:table-cell">{u.email}</td>
                    <td className="px-4 py-3">{roleBadge(u.role)}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">
                      {provinceNom(u.provinceId)}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                        ${u.actif ? 'bg-success-100 text-success-700' : 'bg-danger-100 text-danger-700'}`}>
                        {u.actif ? '✅ Actif' : '❌ Désactivé'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {u.id !== user.id && peutDesactiver(user.role, u.role) && (
                        <button
                          onClick={() => setConfirm(u)}
                          className={`inline-flex items-center gap-1 text-xs font-medium
                            ${u.actif ? 'text-danger-600 hover:text-danger-800' : 'text-success-600 hover:text-success-800'}`}
                        >
                          {u.actif
                            ? <><UserX size={14} /> Désactiver</>
                            : <><UserCheck size={14} /> Activer</>}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!confirm}
        title={confirm?.actif ? 'Désactiver ce compte ?' : 'Activer ce compte ?'}
        message={`${confirm?.nom} ${confirm?.prenom} — ${confirm?.role} — ${provinceNom(confirm?.provinceId)}`}
        onConfirm={() => handleToggle(confirm)}
        onCancel={() => setConfirm(null)}
        danger={confirm?.actif}
      />
    </div>
  )
}
