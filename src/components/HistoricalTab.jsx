import React, { useEffect } from 'react'
import Chart from 'chart.js/auto'
import ZoomPlugin from 'chartjs-plugin-zoom'
import dayjs from 'dayjs'
import ChartCard from './ChartCard'
import { buildChartOptions } from '../utils/chartOptions'
import { SAFE_ARCHIVE_END } from '../constants/api'

Chart.register(ZoomPlugin)

const HistoricalTab = ({
  startDate, endDate, onStartDateChange, onEndDateChange, onLoad,
  loading, error, historicalData,
  zoomedCharts, zoomIn, zoomOut, resetZoom, markZoom, chartsRef,
}) => {
  useEffect(() => {
    if (!historicalData?.weather?.time?.length) return

    const timer = setTimeout(() => {
      const labels = historicalData.weather.time
      const n      = labels.length
      const wClass = n > 200 ? 'xwide' : n > 60 ? 'wide' : ''
      document.querySelectorAll('.hist-scroll').forEach((el) => {
        el.className = `chart-scroll-wrap hist-scroll ${wClass}`
      })

      const destroyAndGet = (id, key) => {
        chartsRef.current[key]?.destroy()
        delete chartsRef.current[key]
        return document.getElementById(id)
      }

      const tempCtx = destroyAndGet('hist-temp', 'hT')
      if (tempCtx) {
        chartsRef.current.hT = new Chart(tempCtx, {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'Max Temperature (°C)', data: historicalData.weather.temperature_2m_max,  borderColor: '#dc2626', backgroundColor: 'rgba(220,38,38,0.1)',  fill: true, tension: 0.3, borderWidth: 2.5, pointRadius: 2, pointBackgroundColor: '#dc2626', pointBorderColor: '#ffffff' },
              { label: 'Min Temperature (°C)', data: historicalData.weather.temperature_2m_min,  borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: true, tension: 0.3, borderWidth: 2.5, pointRadius: 2, pointBackgroundColor: '#3b82f6', pointBorderColor: '#ffffff' },
              { label: 'Mean Temperature (°C)', data: historicalData.weather.temperature_2m_mean, borderColor: '#10b981', borderWidth: 2.5, borderDash: [6, 4], fill: false, pointRadius: 0, tension: 0.3 },
            ],
          },
          options: buildChartOptions('hT', markZoom),
        })
      }

      if (historicalData.weather.sunrise) {
        const sunCtx = destroyAndGet('hist-sun', 'hS')
        if (sunCtx) {
          const srArr = historicalData.weather.sunrise.map((s) => s ? dayjs(s).hour() + dayjs(s).minute() / 60 : null)
          const ssArr = historicalData.weather.sunset.map((s)  => s ? dayjs(s).hour() + dayjs(s).minute() / 60 : null)
          chartsRef.current.hS = new Chart(sunCtx, {
            type: 'line',
            data: {
              labels,
              datasets: [
                { label: 'Sunrise (Hour)', data: srArr, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)', fill: true, tension: 0.3, borderWidth: 2.5, pointRadius: 3, pointBackgroundColor: '#f59e0b', pointBorderColor: '#ffffff' },
                { label: 'Sunset (Hour)',  data: ssArr, borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,0.1)', fill: true, tension: 0.3, borderWidth: 2.5, pointRadius: 3, pointBackgroundColor: '#f97316', pointBorderColor: '#ffffff' },
              ],
            },
            options: buildChartOptions('hS', markZoom, '°C', {
              y: {
                title: { display: true, text: 'Hour of Day', font: { size: 10 } },
                ticks: { callback: (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}` },
              },
            }),
          })
        }
      }

      const precipCtx = destroyAndGet('hist-precip', 'hP')
      if (precipCtx) {
        chartsRef.current.hP = new Chart(precipCtx, {
          type: 'bar',
          data: {
            labels,
            datasets: [{
              label: 'Total Precipitation (mm)', data: historicalData.weather.precipitation_sum,
              backgroundColor: (ctx) => historicalData.weather.precipitation_sum[ctx.dataIndex] === 0
                ? 'rgba(148,163,184,0.4)' : 'rgba(59,130,246,0.7)',
              borderRadius: 8, barPercentage: 0.7,
            }],
          },
          options: buildChartOptions('hP', markZoom),
        })
      }

      const windCtx = destroyAndGet('hist-wind', 'hW')
      if (windCtx) {
        chartsRef.current.hW = new Chart(windCtx, {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'Max Wind Speed (km/h)', data: historicalData.weather.wind_speed_10m_max, borderColor: '#a855f7', borderWidth: 2.5, fill: false, pointRadius: 2, pointBackgroundColor: '#a855f7', pointBorderColor: '#ffffff', tension: 0.3 },
              { label: 'Wind Direction (°)',     data: historicalData.weather.wind_direction_10m_dominant, borderColor: '#d946ef', borderWidth: 2, borderDash: [5, 5], fill: false, pointRadius: 0, yAxisID: 'y1' },
            ],
          },
          options: buildChartOptions('hW', markZoom, '°C', {
            y:  { title: { display: true, text: 'Speed (km/h)' } },
            y1: { title: { display: true, text: 'Direction (°)' }, position: 'right', grid: { drawOnChartArea: false } },
          }),
        })
      }

      if (historicalData.airQuality?.length) {
        const airCtx = destroyAndGet('hist-air', 'hA')
        if (airCtx) {
          chartsRef.current.hA = new Chart(airCtx, {
            type: 'line',
            data: {
              labels: historicalData.airQuality.map((a) => a.date),
              datasets: [
                { label: 'PM10 (µg/m³)',  data: historicalData.airQuality.map((a) => a.pm10),  borderColor: '#ef4444', borderWidth: 2.5, fill: false, tension: 0.3, pointRadius: 2, pointBackgroundColor: '#ef4444', pointBorderColor: '#ffffff' },
                { label: 'PM2.5 (µg/m³)', data: historicalData.airQuality.map((a) => a.pm2_5), borderColor: '#f59e0b', borderWidth: 2.5, fill: false, tension: 0.3, pointRadius: 2, pointBackgroundColor: '#f59e0b', pointBorderColor: '#ffffff' },
              ],
            },
            options: buildChartOptions('hA', markZoom),
          })
        }
      }
    }, 50)

    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historicalData])

  const zoomProps = { zoomedCharts, zoomIn, zoomOut, resetZoom }

  return (
    <>
      <div className="info-badge">📅 Historical archive up to {SAFE_ARCHIVE_END} · Data latency ~7 days · Max range 2 years</div>

      <div className="range-picker">
        <input type="date" className="date-input" value={startDate} onChange={(e) => onStartDateChange(e.target.value)} />
        <input type="date" className="date-input" value={endDate}   onChange={(e) => onEndDateChange(e.target.value)} max={SAFE_ARCHIVE_END} />
        <button className="btn-primary" onClick={onLoad}>Load Historical Data</button>
      </div>

      {error   && <div className="error-msg">{error}</div>}
      {loading && <div className="loading">⏳ Loading historical trends...</div>}

      {historicalData?.weather && (
        <>
          <div className="zoom-tip">📈 Professional historical analytics · Click on sun cycle points for detailed timing · Use zoom/pan controls</div>
          <ChartCard title="🌡️ Temperature Evolution" chartId="hist-temp"   chartKey="hT" scrollClass="hist-scroll" hint="Max (red), Min (blue), Mean (green dashed) · ↔ Pan · ＋/－ Zoom" {...zoomProps} />
          <ChartCard title="☀️ Solar Cycle Analysis"  chartId="hist-sun"    chartKey="hS" scrollClass="hist-scroll" hint="👆 Tap any point for exact time · ↔ Pan · ＋/－ Zoom" {...zoomProps} />
          <ChartCard title="💧 Precipitation History" chartId="hist-precip" chartKey="hP" scrollClass="hist-scroll" hint="Total daily rainfall · Color intensity indicates amount" {...zoomProps} />
          <ChartCard title="💨 Wind Analysis"         chartId="hist-wind"   chartKey="hW" scrollClass="hist-scroll" hint="Purple: speed (km/h) · Pink dashed: direction (°) · Dual-axis view" {...zoomProps} />
          {historicalData.airQuality?.length > 0 && (
            <ChartCard title="🏭 Air Quality Trends" chartId="hist-air" chartKey="hA" scrollClass="hist-scroll" hint="PM10 (red) & PM2.5 (orange) · Higher values = poorer air quality" {...zoomProps} />
          )}
        </>
      )}

      {!historicalData && !loading && !error && (
        <div className="loading">📊 Select a date range and click "Load Historical Data" to begin analysis</div>
      )}
    </>
  )
}

export default HistoricalTab