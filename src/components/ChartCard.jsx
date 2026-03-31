import React from 'react'
import ZoomControls from './ZoomControls'

const ChartCard = ({ title, chartId, hint, chartKey, zoomedCharts, zoomIn, zoomOut, resetZoom, extraControls, scrollClass = '' }) => (
  <div className="chart-container">
    <div className="chart-title">
      <span>{title}</span>
      <div className="chart-controls">
        {extraControls}
        <ZoomControls chartKey={chartKey} zoomedCharts={zoomedCharts} zoomIn={zoomIn} zoomOut={zoomOut} resetZoom={resetZoom} />
      </div>
    </div>
    <div className={`chart-scroll-wrap ${scrollClass}`}>
      <canvas id={chartId} />
    </div>
    {hint && <div className="scroll-hint">{hint}</div>}
  </div>
)

export default ChartCard