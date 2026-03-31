import React, { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'
import ZoomPlugin from 'chartjs-plugin-zoom'
import dayjs from 'dayjs'
import MetricCard from './MetricCard'
import ChartCard  from './ChartCard'
import { convertTemp, tempSymbol } from '../utils/temperature'
import { buildChartOptions, freshCanvas } from '../utils/chartOptions'

Chart.register(ZoomPlugin)

const CurrentWeatherTab = ({
  selectedDate, onDateChange, onRefresh,
  loading, currentWeather, hourlyData, airQuality,
  tempUnit, onTempUnitChange,
  zoomedCharts, zoomIn, zoomOut, resetZoom, markZoom, chartsRef,
}) => {
  const cTemp = (c) => convertTemp(c, tempUnit)
  const tSym  = tempSymbol(tempUnit)

  const cTempRef = useRef(cTemp)
  const tSymRef  = useRef(tSym)
  useEffect(() => { cTempRef.current = cTemp; tSymRef.current = tSym })

  useEffect(() => {
    if (!hourlyData?.times?.length) return
    const labels   = hourlyData.times
    const isMobile = window.innerWidth <= 640

    const destroyAndFresh = (id, key) => {
      chartsRef.current[key]?.destroy()
      delete chartsRef.current[key]
      return freshCanvas(id)
    }

    const tempCtx = destroyAndFresh('chart-temp', 'temp')
    if (tempCtx) {
      chartsRef.current.temp = new Chart(tempCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: `Temperature (${tSymRef.current})`,
            data: hourlyData.temperature.map((t) => parseFloat(cTempRef.current(t))),
            borderColor: '#1e3c72', borderWidth: 3,
            backgroundColor: (ctx) => {
              const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280)
              g.addColorStop(0, 'rgba(30,60,114,0.2)')
              g.addColorStop(0.5, 'rgba(30,60,114,0.1)')
              g.addColorStop(1, 'rgba(30,60,114,0.02)')
              return g
            },
            fill: true, pointBackgroundColor: '#1e3c72',
            pointBorderColor: '#ffffff', pointBorderWidth: 2,
            pointRadius: isMobile ? 3 : 4, pointHoverRadius: 8, tension: 0.4,
          }],
        },
        options: buildChartOptions('temp', markZoom, tSymRef.current),
      })
    }

    const humCtx = destroyAndFresh('chart-humidity', 'humidity')
    if (humCtx) {
      chartsRef.current.humidity = new Chart(humCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Relative Humidity (%)',
            data: hourlyData.humidity, borderColor: '#3b82f6', borderWidth: 3,
            backgroundColor: (ctx) => {
              const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280)
              g.addColorStop(0, 'rgba(59,130,246,0.2)')
              g.addColorStop(1, 'rgba(59,130,246,0.02)')
              return g
            },
            fill: true, pointBackgroundColor: '#3b82f6',
            pointBorderColor: '#ffffff', pointRadius: isMobile ? 3 : 4, pointHoverRadius: 8, tension: 0.4,
          }],
        },
        options: buildChartOptions('humidity', markZoom),
      })
    }

    const precipCtx = destroyAndFresh('chart-precip', 'precip')
    if (precipCtx) {
      chartsRef.current.precip = new Chart(precipCtx, {
        data: {
          labels,
          datasets: [
            {
              type: 'bar', label: 'Precipitation (mm)', data: hourlyData.precipitation,
              backgroundColor: (ctx) => hourlyData.precipitation[ctx.dataIndex] === 0
                ? 'rgba(148,163,184,0.4)' : 'rgba(59,130,246,0.7)',
              borderRadius: 8, borderWidth: 0, yAxisID: 'y', barPercentage: 0.75, categoryPercentage: 0.8,
            },
            {
              type: 'line', label: 'Rain Probability (%)', data: hourlyData.precipProbability,
              borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.1)',
              fill: true, borderWidth: 2.5,
              pointRadius: isMobile ? 2 : 4, pointHoverRadius: 7,
              pointBackgroundColor: '#a855f7', pointBorderColor: '#ffffff',
              pointBorderWidth: 1.5, tension: 0.4, yAxisID: 'y1',
            },
          ],
        },
        options: buildChartOptions('precip', markZoom, tSym, {
          y:  { title: { display: true, text: 'Rainfall (mm)', font: { size: 10, weight: '500' }, color: '#3b82f6' }, min: 0 },
          y1: { title: { display: true, text: 'Probability (%)', font: { size: 10, weight: '500' }, color: '#a855f7' }, min: 0, max: 100, grid: { drawOnChartArea: false } },
        }),
      })
    }

    const visCtx = destroyAndFresh('chart-visibility', 'visibility')
    if (visCtx) {
      chartsRef.current.visibility = new Chart(visCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Visibility (m)', data: hourlyData.visibility,
            borderColor: '#10b981', borderWidth: 3,
            backgroundColor: (ctx) => {
              const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280)
              g.addColorStop(0, 'rgba(16,185,129,0.2)')
              g.addColorStop(1, 'rgba(16,185,129,0.02)')
              return g
            },
            fill: true, pointBackgroundColor: '#10b981',
            pointBorderColor: '#ffffff', pointRadius: isMobile ? 3 : 4, pointHoverRadius: 8, tension: 0.4,
          }],
        },
        options: buildChartOptions('visibility', markZoom),
      })
    }

    const windCtx = destroyAndFresh('chart-wind', 'wind')
    if (windCtx) {
      chartsRef.current.wind = new Chart(windCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Wind Speed (km/h)', data: hourlyData.windSpeed,
            borderColor: '#8b5cf6', borderWidth: 3,
            backgroundColor: (ctx) => {
              const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 280)
              g.addColorStop(0, 'rgba(139,92,246,0.2)')
              g.addColorStop(1, 'rgba(139,92,246,0.02)')
              return g
            },
            fill: true, pointBackgroundColor: '#8b5cf6',
            pointBorderColor: '#ffffff', pointRadius: isMobile ? 3 : 4, pointHoverRadius: 8, tension: 0.4,
          }],
        },
        options: buildChartOptions('wind', markZoom),
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hourlyData])

  useEffect(() => {
    const chart = chartsRef.current.temp
    if (!chart || !hourlyData?.temperature) return
    chart.data.datasets[0].data  = hourlyData.temperature.map((t) => parseFloat(cTemp(t)))
    chart.data.datasets[0].label = `Temperature (${tSym})`
    chart.update('none')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tempUnit])

  const zoomProps = { zoomedCharts, zoomIn, zoomOut, resetZoom }

  return (
    <>
      <div className="date-selector">
        <input type="date" className="date-input" value={selectedDate}
          onChange={(e) => onDateChange(e.target.value)} max={dayjs().format('YYYY-MM-DD')} />
        <button className="btn-primary" onClick={onRefresh}>Refresh</button>
      </div>

      {loading && <div className="loading">⏳ Loading weather data...</div>}

      {currentWeather && (
        <>
          <div className="weather-grid">
            <MetricCard title="Temperature" value={`${cTemp(currentWeather.tempMin)} / ${cTemp(currentWeather.tempMax)}`} unit={`Min / Max ${tSym}`} />
            <MetricCard title="Precipitation" value={`${currentWeather.precipProb ?? '—'}%`} unit="Probability" />
            <MetricCard title="UV Index"      value={currentWeather.uvIndex ?? '—'}           unit="UV Index"   />
            <MetricCard title="Max Wind"      value={`${currentWeather.windMax ?? '—'} km/h`} unit="Peak Gust" />
          </div>

          <div className="sun-times">
            <span>🌅 Sunrise: {currentWeather.sunriseFormatted}</span>
            <span>🌇 Sunset: {currentWeather.sunsetFormatted}</span>
          </div>

          {airQuality && (
            <div className="weather-grid">
              <MetricCard title="Air Quality" value={airQuality.aqi}   unit="EU AQI" />
              <MetricCard title="PM10"        value={airQuality.pm10}  unit="µg/m³" />
              <MetricCard title="PM2.5"       value={airQuality.pm2_5} unit="µg/m³" />
            </div>
          )}

          <hr />
          <div className="zoom-tip">🔍 Zoom and pan normally · Temperature toggle preserves your zoom level · Use ＋/－ buttons or pinch/scroll to zoom</div>

          <ChartCard title="🌡️ Temperature Trend Analysis" chartId="chart-temp" chartKey="temp"
            hint="↔ Scroll horizontally · ＋/－ to zoom · Pinch/Ctrl+scroll · Zoom level preserved when toggling units"
            {...zoomProps}
            extraControls={
              <button className="temp-toggle" onClick={onTempUnitChange}>
                <span className="temp-icon">{tempUnit === 'celsius' ? '🌡️' : '🔥'}</span>
                <span>{tempUnit === 'celsius' ? 'Switch to °F' : 'Switch to °C'}</span>
              </button>
            }
          />
          <ChartCard title="💧 Humidity Analysis"            chartId="chart-humidity"   chartKey="humidity"   hint="↔ Scroll to pan · ＋/－ or Pinch/Ctrl+scroll to zoom" {...zoomProps} />
          <ChartCard title="🌧️ Precipitation & Probability" chartId="chart-precip"     chartKey="precip"     hint="📊 Bars: rainfall intensity · Purple line: probability (%)" {...zoomProps} />
          <ChartCard title="👁️ Visibility Range"            chartId="chart-visibility" chartKey="visibility" hint="↔ Scroll to pan · ＋/－ or Pinch/Ctrl+scroll to zoom" {...zoomProps} />
          <ChartCard title="💨 Wind Speed Profile"          chartId="chart-wind"       chartKey="wind"       hint="↔ Scroll to pan · ＋/－ or Pinch/Ctrl+scroll to zoom" {...zoomProps} />
        </>
      )}
    </>
  )
}

export default CurrentWeatherTab