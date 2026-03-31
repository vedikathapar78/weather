import React, { useState, useRef, useCallback, useEffect } from 'react'
import dayjs from 'dayjs'

import { useLocation }          from './hooks/useLocation'
import { useCurrentWeather }    from './hooks/useCurrentWeather'
import { useHistoricalWeather } from './hooks/useHistoricalWeather'
import { useZoom }              from './hooks/useZoom'

import LocationBar       from './components/LocationBar'
import LocationModal     from './components/LocationModal'
import CurrentWeatherTab from './components/CurrentWeatherTab'
import HistoricalTab     from './components/HistoricalTab'

const TABS = ['Current Weather', 'Historical Trends']

export default function App() {
  const chartsRef = useRef({})

  // ── Location ──────────────────────────────────────────────────────────────
  const {
    location, locationName, locationError,
    gpsStatus, getUserLocation, setManualLocation,
  } = useLocation()
  const [showModal, setShowModal] = useState(false)

  // ── Current Weather ───────────────────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [tempUnit, setTempUnit]         = useState('celsius')
  const {
    loading: cwLoading, error: cwError,
    currentWeather, hourlyData, airQuality,
    fetchCurrentWeather,
  } = useCurrentWeather()

  // ── Historical ────────────────────────────────────────────────────────────
  const [startDate, setStartDate] = useState(dayjs().subtract(40, 'day').format('YYYY-MM-DD'))
  const [endDate,   setEndDate]   = useState(dayjs().subtract(10, 'day').format('YYYY-MM-DD'))
  const {
    loading: histLoading, error: histError,
    historicalData, fetchHistoricalData,
  } = useHistoricalWeather()

  // ── Tabs & Zoom ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState(0)
  const { zoomedCharts, markZoom, zoomIn, zoomOut, resetZoom } = useZoom(chartsRef)

  // ── On mount: load current weather with Delhi default ─────────────────────
  useEffect(() => {
    fetchCurrentWeather(location, selectedDate)
    getUserLocation()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Re-fetch BOTH tabs when location changes ──────────────────────────────
  const prevLocRef = useRef(null)
  useEffect(() => {
    const key = location ? `${location.lat},${location.lon}` : null
    if (!key || key === prevLocRef.current) return
    prevLocRef.current = key
    // Always refresh current weather
    fetchCurrentWeather(location, selectedDate)
    // Also refresh historical if data was already loaded
    if (historicalData) {
      fetchHistoricalData(location, startDate, endDate)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    fetchCurrentWeather(location, selectedDate)
  }, [location, selectedDate, fetchCurrentWeather])

  const handleDateChange = useCallback((d) => {
    setSelectedDate(d)
  }, [])

  const handleTempUnitChange = useCallback(() => {
    setTempUnit((u) => (u === 'celsius' ? 'fahrenheit' : 'celsius'))
  }, [])

  const handleLoadHistorical = useCallback(() => {
    if (location) fetchHistoricalData(location, startDate, endDate)
  }, [location, startDate, endDate, fetchHistoricalData])

  const handleGps = useCallback(() => {
    setShowModal(false)
    getUserLocation()
  }, [getUserLocation])

  const handleSelectCity = useCallback((item) => {
    setManualLocation(item)
    setShowModal(false)
  }, [setManualLocation])

  const zoomProps = { zoomedCharts, markZoom, zoomIn, zoomOut, resetZoom, chartsRef }

  return (
    <div className="app-wrapper">

      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-logo">☁</span>
            <div>
              <div className="header-title">WeatherWise India</div>
              <div className="header-sub">Professional Weather Analytics</div>
            </div>
          </div>
          <div className="header-date">{dayjs().format('ddd, D MMM YYYY')}</div>
        </div>
      </header>

      <main className="app-main">

        <LocationBar
          locationName={locationName}
          gpsStatus={gpsStatus}
          locationError={locationError}
          onChangeClick={() => setShowModal(true)}
        />

        <div className="tab-bar">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              className={`tab-btn${activeTab === i ? ' tab-active' : ''}`}
              onClick={() => setActiveTab(i)}
            >
              {i === 0 ? '🌤 ' : '📈 '}{tab}
            </button>
          ))}
        </div>

        <div className="tab-content">
          {activeTab === 0 ? (
            <>
              {cwError && <div className="error-msg">⚠️ {cwError}</div>}
              <CurrentWeatherTab
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
                onRefresh={handleRefresh}
                loading={cwLoading}
                currentWeather={currentWeather}
                hourlyData={hourlyData}
                airQuality={airQuality}
                tempUnit={tempUnit}
                onTempUnitChange={handleTempUnitChange}
                {...zoomProps}
              />
            </>
          ) : (
            <HistoricalTab
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onLoad={handleLoadHistorical}
              loading={histLoading}
              error={histError}
              historicalData={historicalData}
              {...zoomProps}
            />
          )}
        </div>

      </main>

      {showModal && (
        <LocationModal
          onClose={() => setShowModal(false)}
          onGps={handleGps}
          onSelectCity={handleSelectCity}
        />
      )}

    </div>
  )
}
 