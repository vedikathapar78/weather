import React from 'react'

const MetricCard = ({ title, value, unit }) => (
  <div className="metric-card">
    <h4>{title}</h4>
    <div className="metric-value">{value}</div>
    <div className="metric-unit">{unit}</div>
  </div>
)

export default MetricCard