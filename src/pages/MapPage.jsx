import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import toast from 'react-hot-toast'
import { fetchEmployees } from '../services/api'
import Topbar from '../components/Topbar'
import Card from '../components/Card'
import { getInitials, formatCurrency } from '../utils/helpers'
import styles from './MapPage.module.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const CITY_COORDS = {
  'london':        [51.5074, -0.1278],
  'edinburgh':     [55.9533, -3.1883],
  'new york':      [40.7128, -74.0060],
  'san francisco': [37.7749, -122.4194],
  'los angeles':   [34.0522, -118.2437],
  'chicago':       [41.8781, -87.6298],
  'seattle':       [47.6062, -122.3321],
  'boston':        [42.3601, -71.0589],
  'austin':        [30.2672, -97.7431],
  'denver':        [39.7392, -104.9903],
  'miami':         [25.7617, -80.1918],
  'atlanta':       [33.7490, -84.3880],
  'tokyo':         [35.6762, 139.6503],
  'osaka':         [34.6937, 135.5023],
  'singapore':     [1.3521, 103.8198],
  'sydney':        [-33.8688, 151.2093],
  'sidney':        [-33.8688, 151.2093], 
  'melbourne':     [-37.8136, 144.9631],
  'mumbai':        [19.0760, 72.8777],
  'delhi':         [28.6139, 77.2090],
  'bangalore':     [12.9716, 77.5946],
  'bengaluru':     [12.9716, 77.5946],
  'hyderabad':     [17.3850, 78.4867],
  'chennai':       [13.0827, 80.2707],
  'kolkata':       [22.5726, 88.3639],
  'pune':          [18.5204, 73.8567],
  'paris':         [48.8566, 2.3522],
  'berlin':        [52.5200, 13.4050],
  'amsterdam':     [52.3676, 4.9041],
  'madrid':        [40.4168, -3.7038],
  'rome':          [41.9028, 12.4964],
  'barcelona':     [41.3851, 2.1734],
  'zurich':        [47.3769, 8.5417],
  'stockholm':     [59.3293, 18.0686],
  'toronto':       [43.6532, -79.3832],
  'vancouver':     [49.2827, -123.1207],
  'beijing':       [39.9042, 116.4074],
  'shanghai':      [31.2304, 121.4737],
  'seoul':         [37.5665, 126.9780],
  'sao paulo':     [-23.5505, -46.6333],
  'dubai':         [25.2048, 55.2708],
}

function getCityCoords(cityName) {
  if (!cityName) return null
  const key = cityName.toLowerCase().trim()

  if (CITY_COORDS[key]) return CITY_COORDS[key]

  for (const [k, v] of Object.entries(CITY_COORDS)) {
    if (key.includes(k) || k.includes(key)) return v
  }

  return null
}

function createCustomIcon(initials, color = '#2a6049') {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:34px;height:34px;border-radius:50%;
      background:${color};color:#fff;
      display:flex;align-items:center;justify-content:center;
      font-family:DM Sans,sans-serif;font-size:10px;font-weight:700;letter-spacing:.02em;
      box-shadow:0 2px 10px rgba(0,0,0,.3);border:2.5px solid #fff;
      cursor:pointer;
    ">${initials}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -22],
  })
}

function FitBounds({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions.length === 0) return
    if (positions.length === 1) {
      map.setView(positions[0], 6)
      return
    }
    const bounds = L.latLngBounds(positions)
    map.fitBounds(bounds, { padding: [48, 48] })
  }, [positions, map])
  return null
}

export default function MapPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    fetchEmployees()
      .then(data => setEmployees(data))
      .catch(() => toast.error('Failed to load map data.'))
      .finally(() => setLoading(false))
  }, [])

  const mapped = employees
    .map(emp => {
      const city = emp.city || emp.location || ''
      const coords = getCityCoords(city)
      if (!coords) return null
      return {
        emp,
        name: emp.name || 'Unknown',
        city,
        salary: parseFloat(emp.salary) || 0,
        coords,
      }
    })
    .filter(Boolean)

  const unknownCities = [...new Set(
    employees
      .map(e => e.city || '')
      .filter(c => c && !getCityCoords(c))
  )]

  const positions = mapped.map(m => m.coords)

  const cityGroups = mapped.reduce((acc, m) => {
    acc[m.city] = (acc[m.city] || 0) + 1
    return acc
  }, {})

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>Map View</h1>
            <p className={styles.subtitle}>
              {loading
                ? 'Loading…'
                : `${mapped.length} employees across ${Object.keys(cityGroups).length} cities`}
            </p>
          </div>

          {unknownCities.length > 0 && (
            <div className={styles.warningBanner}>
              ⚠ No coordinates for: {unknownCities.join(', ')}
            </div>
          )}

          <div className={styles.grid}>
            <div className={styles.mapWrap}>
              {loading ? (
                <div className={`skeleton ${styles.mapSkeleton}`} />
              ) : (
                <MapContainer
                  center={[20, 0]}
                  zoom={2}
                  className={styles.map}
                  scrollWheelZoom
                  worldCopyJump
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {positions.length > 0 && <FitBounds positions={positions} />}
                  {mapped.map((m, i) => (
                    <Marker
                      key={i}
                      position={m.coords}
                      icon={createCustomIcon(getInitials(m.name))}
                      eventHandlers={{ click: () => setSelected(m) }}
                    >
                      <Popup>
                        <div className={styles.popup}>
                          <strong>{m.name}</strong>
                          <span>{m.emp.position}</span>
                          <span>📍 {m.city}</span>
                          {m.salary > 0 && <span>{formatCurrency(m.salary)}</span>}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
            </div>

            <div className={styles.sidebar}>
              {selected ? (
                <Card className={styles.detailPanel}>
                  <button className={styles.closeDetail} onClick={() => setSelected(null)}>✕</button>
                  <div className={styles.detailAvatar}>{getInitials(selected.name)}</div>
                  <h3 className={styles.detailName}>{selected.name}</h3>
                  {selected.emp.position && (
                    <p className={styles.detailRole}>{selected.emp.position}</p>
                  )}
                  <p className={styles.detailCity}>📍 {selected.city}</p>
                  {selected.salary > 0 && (
                    <p className={styles.detailSalary}>{formatCurrency(selected.salary)}</p>
                  )}
                  {selected.emp.department && (
                    <span className={styles.detailDept}>{selected.emp.department}</span>
                  )}
                </Card>
              ) : (
                <Card className={styles.legendCard}>
                  <h3 className={styles.legendTitle}>City Breakdown</h3>
                  {loading ? (
                    <p className={styles.loadingText}>Loading…</p>
                  ) : (
                    <div className={styles.cityList}>
                      {Object.entries(cityGroups)
                        .sort((a, b) => b[1] - a[1])
                        .map(([city, count]) => (
                          <div key={city} className={styles.cityRow}>
                            <span className={styles.cityName}>{city}</span>
                            <span className={styles.cityCount}>{count}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
