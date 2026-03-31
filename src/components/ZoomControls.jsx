import React from 'react'

const ZoomControls = ({ chartKey, zoomedCharts, zoomIn, zoomOut, resetZoom }) => (
  <div className="chart-controls">
    <div className="zoom-btn-group">
      <button className="btn-zoom btn-zoom-in"  onClick={() => zoomIn(chartKey)}>＋</button>
      <button className="btn-zoom btn-zoom-out" onClick={() => zoomOut(chartKey)}>－</button>
    </div>
    <button
      className={`btn-reset${zoomedCharts[chartKey] ? '' : ' btn-reset-hidden'}`}
      onClick={() => resetZoom(chartKey)}
    >
      ↺ Reset
    </button>
  </div>
)

export default ZoomControls