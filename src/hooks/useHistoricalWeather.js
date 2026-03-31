import { useState, useCallback } from 'react'
import dayjs from 'dayjs'
import { API_CONFIG, MAX_HISTORICAL_DAYS } from '../constants/api'

// Always compute a safe end date: today minus 8 days
const getSafeEnd = () => dayjs().subtract(8, 'day').format('YYYY-MM-DD')

export const useHistoricalWeather = () => {
  const [loading, setLoading]               = useState(false)
  const [error, setError]                   = useState(null)
  const [historicalData, setHistoricalData] = useState(null)

  const fetchHistoricalData = useCallback(async (location, startDate, endDate) => {
    if (!location) { setError('No location selected.'); return }

    const start   = dayjs(startDate)
    // Clamp end date to safe archive end automatically
    const safeEnd = getSafeEnd()
    const end     = dayjs(endDate).isAfter(dayjs(safeEnd)) ? dayjs(safeEnd) : dayjs(endDate)

    if (start.isAfter(end)) {
      setError(`Start date must be before ${end.format('YYYY-MM-DD')}.`)
      return
    }
    if (end.diff(start, 'day') > MAX_HISTORICAL_DAYS) {
      setError(`Date range cannot exceed ${MAX_HISTORICAL_DAYS} days.`)
      return
    }

    const clampedEnd = end.format('YYYY-MM-DD')

    setLoading(true)
    setError(null)
    setHistoricalData(null)

    try {
      const archiveUrl = new URL(API_CONFIG.ARCHIVE)
      archiveUrl.searchParams.append('latitude',  location.lat)
      archiveUrl.searchParams.append('longitude', location.lon)
      archiveUrl.searchParams.append('start_date', startDate)
      archiveUrl.searchParams.append('end_date',   clampedEnd)
      archiveUrl.searchParams.append('daily', 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,sunrise,sunset')
      archiveUrl.searchParams.append('timezone', 'Asia/Kolkata')

      const archiveRes = await fetch(archiveUrl.toString())
      if (!archiveRes.ok) throw new Error(`Archive API error: ${archiveRes.status}`)
      const archiveData = await archiveRes.json()
      if (archiveData.error) throw new Error(archiveData.reason || 'Archive data error')

      // Air quality (optional — won't block if it fails)
      let airQualityData = []
      try {
        const airUrl = new URL(API_CONFIG.AIR_QUALITY)
        airUrl.searchParams.append('latitude',   location.lat)
        airUrl.searchParams.append('longitude',  location.lon)
        airUrl.searchParams.append('hourly',     'pm10,pm2_5')
        airUrl.searchParams.append('timezone',   'Asia/Kolkata')
        airUrl.searchParams.append('start_date', startDate)
        airUrl.searchParams.append('end_date',   clampedEnd)

        const airRes = await fetch(airUrl.toString())
        if (airRes.ok) {
          const airData = await airRes.json()
          if (airData.hourly?.time) {
            const dailyMap = new Map()
            for (let i = 0; i < airData.hourly.time.length; i++) {
              const date = airData.hourly.time[i].split('T')[0]
              if (!dailyMap.has(date)) dailyMap.set(date, { pm10Sum: 0, pm25Sum: 0, count: 0 })
              const entry = dailyMap.get(date)
              if (airData.hourly.pm10?.[i]  != null) { entry.pm10Sum += airData.hourly.pm10[i]; entry.count++ }
              if (airData.hourly.pm2_5?.[i] != null)   entry.pm25Sum += airData.hourly.pm2_5[i]
            }
            airQualityData = Array.from(dailyMap.entries()).map(([date, v]) => ({
              date,
              pm10:  v.count > 0 ? Math.round(v.pm10Sum / v.count) : null,
              pm2_5: v.count > 0 ? Math.round(v.pm25Sum / v.count) : null,
            }))
          }
        }
      } catch (airErr) { console.warn('Air quality not available:', airErr) }

      setHistoricalData({ weather: archiveData.daily, airQuality: airQualityData })
    } catch (err) {
      setError(`Failed to load historical data: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, error, historicalData, fetchHistoricalData, getSafeEnd }
}