import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix icône Leaflet avec Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export default function MapView({ latitude, longitude, label, height = '300px' }) {
  if (!latitude || !longitude) {
    return (
      <div className="flex items-center justify-center bg-gray-100 rounded-lg text-gray-400 text-sm" style={{ height }}>
        Localisation GPS non disponible
      </div>
    )
  }

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={15}
      style={{ height, borderRadius: '0.5rem', zIndex: 0 }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© OpenStreetMap'
      />
      <Marker position={[latitude, longitude]}>
        <Popup>{label || 'Commerce'}</Popup>
      </Marker>
    </MapContainer>
  )
}
