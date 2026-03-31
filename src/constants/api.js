import dayjs from 'dayjs'

export const API_CONFIG = {
  WEATHER:     'https://api.open-meteo.com/v1/forecast',
  ARCHIVE:     'https://archive-api.open-meteo.com/v1/archive',
  AIR_QUALITY: 'https://air-quality-api.open-meteo.com/v1/air-quality',
  GEOCODING:   'https://nominatim.openstreetmap.org',
}

export const ARCHIVE_LAG_DAYS    = 7
export const MAX_HISTORICAL_DAYS = 730

export const SAFE_ARCHIVE_END = dayjs()
  .subtract(ARCHIVE_LAG_DAYS, 'day')
  .format('YYYY-MM-DD')

export const DEFAULT_LOCATION      = { lat: 28.6139, lon: 77.2090 }
export const DEFAULT_LOCATION_NAME = 'Delhi, India'