import { useState, useCallback } from 'react'
import dayjs from 'dayjs'
import { API_CONFIG } from '../constants/api'

const formatTime = (raw) => {
  if (!raw) return '—'
  return raw.includes('T') ? dayjs(raw).format('hh:mm A') : raw
}

const avg = (arr) => {
  if (!arr) return 'N/A'
  const vals = arr.filter((x) => x != null)
  return vals.length ? Math.round(vals.reduce((s, n) => s + n, 0) / vals.length) : 'N/A'
}

export const useCurrentWeather = () => {
  const [loading, setLoading]               = useState(false)
  const [error, setError]                   = useState(null)
  const [currentWeather, setCurrentWeather] = useState(null)
  const [hourlyData, setHourlyData]         = useState(null)
  const [airQuality, setAirQuality]         = useState(null)

  const fetchCurrentWeather = useCallback(async (location, selectedDate) => {
    if (!location) return
    setLoading(true)
    setError(null)

    try {
      const weatherUrl = new URL(API_CONFIG.WEATHER)
      weatherUrl.searchParams.append('latitude', location.lat)
      weatherUrl.searchParams.append('longitude', location.lon)
      weatherUrl.searchParams.append('hourly', 'temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,visibility,wind_speed_10m')
      weatherUrl.searchParams.append('daily', 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset')
      weatherUrl.searchParams.append('timezone', 'Asia/Kolkata')
      weatherUrl.searchParams.append('start_date', selectedDate)
      weatherUrl.searchParams.append('end_date', selectedDate)

      const airUrl = new URL(API_CONFIG.AIR_QUALITY)
      airUrl.searchParams.append('latitude', location.lat)
      airUrl.searchParams.append('longitude', location.lon)
      airUrl.searchParams.append('hourly', 'european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide')
      airUrl.searchParams.append('timezone', 'Asia/Kolkata')
      airUrl.searchParams.append('start_date', selectedDate)
      airUrl.searchParams.append('end_date', selectedDate)

      const [weatherRes, airRes] = await Promise.all([
        fetch(weatherUrl.toString()),
        fetch(airUrl.toString()).catch(() => null),
      ])

      if (!weatherRes.ok) throw new Error(`Weather API error: ${weatherRes.status}`)
      const weatherData = await weatherRes.json()
      const airData     = airRes?.ok ? await airRes.json() : null

      if (weatherData.daily) {
        setCurrentWeather({
          tempMax:          weatherData.daily.temperature_2m_max?.[0],
          tempMin:          weatherData.daily.temperature_2m_min?.[0],
          uvIndex:          weatherData.daily.uv_index_max?.[0],
          precipProb:       weatherData.daily.precipitation_probability_max?.[0],
          windMax:          weatherData.daily.wind_speed_10m_max?.[0],
          sunriseFormatted: formatTime(weatherData.daily.sunrise?.[0]),
          sunsetFormatted:  formatTime(weatherData.daily.sunset?.[0]),
        })
      }

      if (weatherData.hourly?.time) {
        const times = weatherData.hourly.time
        const idx   = times.map((t, i) => (t.startsWith(selectedDate) ? i : -1)).filter((i) => i >= 0)
        setHourlyData({
          times:             idx.map((i) => times[i].substring(11, 16)),
          temperature:       idx.map((i) => weatherData.hourly.temperature_2m?.[i]),
          humidity:          idx.map((i) => weatherData.hourly.relative_humidity_2m?.[i]),
          precipitation:     idx.map((i) => weatherData.hourly.precipitation?.[i]),
          precipProbability: idx.map((i) => weatherData.hourly.precipitation_probability?.[i]),
          visibility:        idx.map((i) => weatherData.hourly.visibility?.[i]),
          windSpeed:         idx.map((i) => weatherData.hourly.wind_speed_10m?.[i]),
        })
      }

      if (airData?.hourly) {
        setAirQuality({
          aqi:   avg(airData.hourly.european_aqi),
          pm10:  avg(airData.hourly.pm10),
          pm2_5: avg(airData.hourly.pm2_5),
          co:    avg(airData.hourly.carbon_monoxide),
          no2:   avg(airData.hourly.nitrogen_dioxide),
          so2:   avg(airData.hourly.sulphur_dioxide),
        })
      }
    } catch (err) {
      setError(`Failed to fetch weather data: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, error, currentWeather, hourlyData, airQuality, fetchCurrentWeather }
}