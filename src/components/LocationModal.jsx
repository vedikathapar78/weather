import React from 'react'
import { useCitySearch } from '../hooks/useCitySearch'

const LocationModal = ({ onClose, onGps, onSelectCity }) => {
  const { query, suggestions, handleQueryChange, triggerSearch } = useCitySearch()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📍 Change Location</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <button className="loc-option" onClick={onGps}>
          <span className="loc-option-icon">🛰️</span>
          <span className="loc-option-text">
            <strong>Use My Current Location</strong>
            <span>Detect via GPS</span>
          </span>
        </button>
        <div className="loc-divider">— or search a city —</div>
        <div className="loc-search-wrap">
          <input
            className="loc-search-input"
            placeholder="Search Indian city..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
          />
          <button className="loc-search-btn" onClick={triggerSearch}>Search</button>
        </div>
        {suggestions.length > 0 && (
          <div className="loc-suggestions">
            {suggestions.map((item, i) => (
              <div key={i} className="loc-suggestion-item" onClick={() => { onSelectCity(item); onClose() }}>
                <div className="loc-suggestion-name">📍 {item.name}</div>
                {item.sub && <div className="loc-suggestion-sub">{item.sub}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LocationModal