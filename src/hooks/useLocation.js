import { useState, useCallback, useRef } from 'react'
import { API_CONFIG, DEFAULT_LOCATION, DEFAULT_LOCATION_NAME } from '../constants/api'

const reverseGeocode = async (lat, lon) => {
  try {
    const res  = await fetch(`${API_CONFIG.GEOCODING}/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`)
    const data = await res.json()
    return data.address?.city || data.address?.town || data.address?.village || data.address?.state || 'Your Location'
  } catch { return 'India' }
}

export const useLocation = () => {
  // Start with Delhi immediately so location is NEVER null
  const [location, setLocation]           = useState(DEFAULT_LOCATION)
  const [locationName, setLocationName]   = useState(DEFAULT_LOCATION_NAME)
  const [locationError, setLocationError] = useState(null)
  const [gpsStatus, setGpsStatus]         = useState(null)
  const statusTimer = useRef(null)

  const clearStatus = (delay = 3000) => {
    clearTimeout(statusTimer.current)
    statusTimer.current = setTimeout(() => setGpsStatus(null), delay)
  }

  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus({ type: 'error', message: 'Geolocation not supported. Using Delhi.' })
      clearStatus(5000)
      return
    }
    setGpsStatus({ type: 'loading', message: 'Requesting location access...' })
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude, accuracy } }) => {
        setGpsStatus({ type: 'success', message: `Location acquired (accuracy: ${Math.round(accuracy)}m)` })
        setLocation({ lat: latitude, lon: longitude })
        const city = await reverseGeocode(latitude, longitude)
        setLocationName(city)
        setLocationError(null)
        clearStatus()
      },
      (error) => {
        const msgs = {
          [error.PERMISSION_DENIED]:    'Location permission denied. Using Delhi.',
          [error.POSITION_UNAVAILABLE]: 'Location unavailable. Using Delhi.',
          [error.TIMEOUT]:              'Location request timed out. Using Delhi.',
        }
        const msg = msgs[error.code] || 'Unable to get location. Using Delhi.'
        setGpsStatus({ type: 'error', message: msg })
        setLocation(DEFAULT_LOCATION)
        setLocationName(DEFAULT_LOCATION_NAME)
        setLocationError(msg)
        clearStatus(5000)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }, [])

  const setManualLocation = useCallback((item) => {
    setLocation({ lat: item.lat, lon: item.lon })
    setLocationName(item.name)
    setLocationError(null)
    setGpsStatus({ type: 'success', message: `Location set to ${item.name}` })
    clearStatus()
  }, [])

  return { location, locationName, locationError, gpsStatus, getUserLocation, setManualLocation }
}