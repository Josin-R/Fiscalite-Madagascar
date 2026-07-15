import api from './axiosInstance'

export const authApi = {
  login: (data) => api.post('/auth/login', data),
}

export const commerceApi = {
  enregistrer: (formData) => api.post('/commerces', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/commerces'),
  getByProvince: (id) => api.get(`/commerces/province/${id}`),
  getEnAttente: (provinceId) => api.get(`/commerces/en-attente/${provinceId}`),
  getById: (id) => api.get(`/commerces/${id}`),
  valider: (id, data) => api.post(`/commerces/${id}/valider`, data),
  scanner: (valeurQr, lat, lng) => api.post(`/commerces/scan`, null, {
    params: { valeurQr, latitude: lat, longitude: lng }
  }),
  suspendre: (id) => api.patch(`/commerces/${id}/suspendre`),
}

export const paiementApi = {
  enregistrer: (data) => api.post('/paiements', data),
  getByCommerce: (id) => api.get(`/paiements/commerce/${id}`),
  getRecu: (id) => api.get(`/paiements/${id}/recu`, { responseType: 'blob' }),
}

export const utilisateurApi = {
  creer: (data) => api.post('/utilisateurs', data),
  getAll: () => api.get('/utilisateurs'),
  getByProvince: (id) => api.get(`/utilisateurs/province/${id}`),
  desactiver: (id) => api.patch(`/utilisateurs/${id}/desactiver`),
  activer: (id) => api.patch(`/utilisateurs/${id}/activer`),
  uploadPhotoProfil: (id, formData) => api.post(`/utilisateurs/${id}/photo-profil`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
}

export const notificationApi = {
  getMes: () => api.get('/notifications/mes'),
  countNonLues: () => api.get('/notifications/mes/count'),
  marquerLue: (id) => api.patch(`/notifications/${id}/lire`),
  marquerToutesLues: () => api.patch('/notifications/lire-toutes'),
}

export const statistiqueApi = {
  getStats: () => api.get('/statistiques'),
}

export const qrCodeApi = {
  getImage: (valeur) => api.get(`/qrcodes/${valeur}/image`, { responseType: 'blob' }),
  renouveler: (commerceId, motif) => api.post(`/qrcodes/renouveler/${commerceId}`, null, {
    params: { motif }
  }),
}

export const logApi = {
  getAll: (page = 0) => api.get(`/logs?page=${page}`),
  getByCommerce: (id) => api.get(`/logs/commerce/${id}`),
}
