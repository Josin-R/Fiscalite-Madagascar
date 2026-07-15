import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import PrivateRoute from './routes/PrivateRoute'
import Layout from './components/Layout'

import AccueilPage             from './pages/Accueil/AccueilPage'
import LoginPage               from './pages/Login/LoginPage'
import DashboardPage           from './pages/Dashboard/DashboardPage'
import ListeCommercesPage      from './pages/Commerce/ListeCommercesPage'
import EnregistrerCommercePage from './pages/Commerce/EnregistrerCommercePage'
import DetailCommercePage      from './pages/Commerce/DetailCommercePage'
import ValidationCommercePage  from './pages/Commerce/ValidationCommercePage'
import ScannerPage             from './pages/QrCode/ScannerPage'
import ResultatScanPage        from './pages/QrCode/ResultatScanPage'
import ScanPublicPage          from './pages/QrCode/ScanPublicPage'
import EnregistrerPaiementPage from './pages/Paiement/EnregistrerPaiementPage'
import HistoriquePaiementPage  from './pages/Paiement/HistoriquePaiementPage'
import GestionUtilisateursPage from './pages/Utilisateurs/GestionUtilisateursPage'
import NotificationsPage       from './pages/Notifications/NotificationsPage'
import StatistiquesPage        from './pages/Statistiques/StatistiquesPage'

export default function App() {
  return (
    <Routes>
      {/* Accueil — toujours affiché sur / même si connecté */}
      <Route path="/"      element={<AccueilPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Scan QR public — redirige vers login si non connecté
          URL générée : /scan/FISC-XXXX */}
      <Route path="/scan/:valeurQr" element={<ScanPublicPage />} />

      {/* Application protégée sous /app */}
      <Route path="/app" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />

        <Route path="dashboard" element={<DashboardPage />} />

        <Route path="commerces"        element={<ListeCommercesPage />} />
        <Route path="commerces/nouveau" element={
          <PrivateRoute roles={['AGENT','RESPONSABLE','ADMIN','SUPER_ADMIN']}>
            <EnregistrerCommercePage />
          </PrivateRoute>
        } />
        <Route path="commerces/:id"    element={<DetailCommercePage />} />
        <Route path="commerces/validation/:provinceId" element={
          <PrivateRoute roles={['RESPONSABLE','ADMIN','SUPER_ADMIN']}>
            <ValidationCommercePage />
          </PrivateRoute>
        } />

        <Route path="scanner"           element={<ScannerPage />} />
        <Route path="scanner/resultat"  element={<ResultatScanPage />} />

        {/* Scan depuis l'intérieur de l'app aussi */}
        <Route path="scan/:valeurQr"    element={<ScanPublicPage />} />

        <Route path="paiements/nouveau" element={
          <PrivateRoute roles={['RESPONSABLE','ADMIN','SUPER_ADMIN']}>
            <EnregistrerPaiementPage />
          </PrivateRoute>
        } />
        <Route path="paiements/commerce/:commerceId" element={<HistoriquePaiementPage />} />

        <Route path="utilisateurs" element={
          <PrivateRoute roles={['SUPER_ADMIN','ADMIN','RESPONSABLE']}>
            <GestionUtilisateursPage />
          </PrivateRoute>
        } />

        <Route path="notifications" element={<NotificationsPage />} />

        <Route path="statistiques" element={
          <PrivateRoute roles={['SUPER_ADMIN','ADMIN','RESPONSABLE']}>
            <StatistiquesPage />
          </PrivateRoute>
        } />
      </Route>

      {/* Toute URL inconnue → accueil */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}