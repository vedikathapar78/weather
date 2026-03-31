import React from 'react'

const LocationBar = ({ locationName, gpsStatus, locationError, onChangeClick }) => (
  <>
    <div className="location-card">
      <div className="location-name">📍 {locationName}</div>
      <button className="refresh-location" onClick={onChangeClick}>✏️ Change Location</button>
    </div>
    {gpsStatus && (
      <div className={`gps-status ${gpsStatus.type === 'error' ? 'error' : ''}`}>
        {gpsStatus.type === 'loading' && '⏳ '}
        {gpsStatus.type === 'success' && '✅ '}
        {gpsStatus.type === 'error'   && '⚠️ '}
        {gpsStatus.message}
      </div>
    )}
    {locationError && <div className="warning-badge">⚠️ {locationError}</div>}
  </>
)

export default LocationBar