import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { commerceApi } from '../../api'
import { useGps } from '../../hooks/useGps'
import toast from 'react-hot-toast'
import { QrCode, Keyboard, Camera } from 'lucide-react'

export default function ScannerPage() {
  const navigate = useNavigate()
  const { position, getPosition } = useGps()
  const [mode, setMode] = useState('camera')
  const [valeurManuelle, setValeurManuelle] = useState('')
  const [scanning, setScanning] = useState(false)
  const [cameraStarted, setCameraStarted] = useState(false)
  const [permissionRefusee, setPermissionRefusee] = useState(false)
  const scannerRef = useRef(null)

  useEffect(() => { getPosition() }, [])

  const demarrerCamera = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true })
    } catch {
      setPermissionRefusee(true)
      toast.error('Permission caméra refusée.')
      return
    }
    setCameraStarted(true)
    setTimeout(() => {
      if (scannerRef.current) return
      const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 250, height: 250 } }, false)
      scanner.render(
        async (decodedText) => {
          await scanner.clear().catch(() => {})
          scannerRef.current = null
          setCameraStarted(false)
          await handleScan(decodedText)
        },
        () => {}
      )
      scannerRef.current = scanner
    }, 300)
  }

  useEffect(() => {
    if (mode !== 'camera' && scannerRef.current) {
      scannerRef.current.clear().catch(() => {})
      scannerRef.current = null
      setCameraStarted(false)
    }
  }, [mode])

  useEffect(() => {
    return () => { if (scannerRef.current) scannerRef.current.clear().catch(() => {}) }
  }, [])

  const handleScan = async (valeur) => {
    if (scanning) return
    setScanning(true)
    try {
      const res = await commerceApi.scanner(valeur, position?.lat || null, position?.lng || null)
      navigate('/app/scanner/resultat', { state: { commerce: res.data, valeur } })
    } catch (err) {
      const msg = err.response?.data?.error || 'QR Code non reconnu'
      toast.error(msg)
      navigate('/app/scanner/resultat', { state: { erreur: msg, valeur } })
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Scanner un QR Code</h2>
        <p className="text-sm text-gray-500 mt-1">Contrôle terrain — vérification du commerce</p>
      </div>

      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
        <button onClick={() => setMode('camera')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${mode==='camera' ? 'bg-white shadow text-primary-700' : 'text-gray-500'}`}>
          <QrCode size={16}/> Caméra
        </button>
        <button onClick={() => setMode('manuel')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${mode==='manuel' ? 'bg-white shadow text-primary-700' : 'text-gray-500'}`}>
          <Keyboard size={16}/> Saisie manuelle
        </button>
      </div>

      {mode==='camera' && (
        <div className="card space-y-4">
          {!cameraStarted && !permissionRefusee && (
            <div className="text-center py-8 space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full">
                <Camera size={32} className="text-primary-600"/>
              </div>
              <p className="font-medium text-gray-700">Activez la caméra pour scanner</p>
              <button onClick={demarrerCamera} className="btn-primary flex items-center gap-2 mx-auto">
                <Camera size={18}/> Activer la caméra
              </button>
            </div>
          )}
          {permissionRefusee && (
            <div className="text-center py-6 space-y-2">
              <p className="text-3xl">🚫</p>
              <p className="font-medium text-red-600">Permission refusée</p>
              <button onClick={() => setPermissionRefusee(false)} className="btn-secondary text-sm">Réessayer</button>
            </div>
          )}
          {cameraStarted && (
            <>
              <div className="relative">
                <div id="qr-reader" className="w-full rounded-xl overflow-hidden"/>
                {scanning && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-xl">
                    <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"/>
                  </div>
                )}
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-700 text-center">
                📱 Pointez la caméra vers le QR Code du commerce
              </div>
            </>
          )}
        </div>
      )}

      {mode==='manuel' && (
        <form onSubmit={e => { e.preventDefault(); if (valeurManuelle.trim()) handleScan(valeurManuelle.trim()) }}
          className="card space-y-4">
          <div className="form-group">
            <label className="form-label">Code inscrit sous le QR Code</label>
            <input type="text" placeholder="Ex: FISC-6997A2FA174F"
              value={valeurManuelle} onChange={e => setValeurManuelle(e.target.value)}
              autoFocus className="font-mono"/>
          </div>
          <button type="submit" disabled={scanning || !valeurManuelle.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2">
            {scanning ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : <QrCode size={18}/>}
            {scanning ? 'Vérification...' : 'Vérifier'}
          </button>
        </form>
      )}

      <div className={`text-center text-xs rounded-lg px-3 py-2 ${position ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
        {position ? `📍 GPS : ${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}` : '📍 Capture GPS...'}
      </div>
    </div>
  )
}