import { useState, useRef } from 'react'
import { API_CONFIG } from '../constants/api'

export const useCitySearch = () => {
  const [query, setQuery] = useState('')  
  const [suggestions, setSuggestions] = useState([])
  const timer = useRef(null)

  const search = async (q) => {
    if (!q.trim() || q.length < 2) { 
      setSuggestions([])
      return 
    }
    try {
      const res = await fetch(
        `${API_CONFIG.GEOCODING}/search?format=json&q=${encodeURIComponent(q)}&countrycodes=in&limit=6&addressdetails=1`
      )
      const data = await res.json()
      setSuggestions(
        data.map((item) => ({
          name: item.address?.city || item.address?.town || item.address?.village || item.display_name.split(',')[0],
          sub: [item.address?.state_district, item.address?.state].filter(Boolean).join(', '),
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
        }))
      )
    } catch (error) {
      console.error('City search error:', error)
      setSuggestions([])
    }
  }

  const handleQueryChange = (value) => {
    setQuery(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => search(value), 400)
  }

  const triggerSearch = () => search(query)
  const clearSuggestions = () => setSuggestions([])

  return { query, suggestions, handleQueryChange, triggerSearch, clearSuggestions }
}