import { useState, useCallback } from 'react'

export const useZoom = (chartsRef) => {
  const [zoomedCharts, setZoomedCharts] = useState({})

  const markZoom = useCallback((key) => {
    setZoomedCharts((z) => ({ ...z, [key]: true }))
  }, [])

  const zoomIn = useCallback((key) => {
    chartsRef.current[key]?.zoom(1.35)
    markZoom(key)
  }, [chartsRef, markZoom])

  const zoomOut = useCallback((key) => {
    chartsRef.current[key]?.zoom(0.75)
    markZoom(key)
  }, [chartsRef, markZoom])

  const resetZoom = useCallback((key) => {
    chartsRef.current[key]?.resetZoom()
    setZoomedCharts((z) => ({ ...z, [key]: false }))
  }, [chartsRef])

  return { zoomedCharts, markZoom, zoomIn, zoomOut, resetZoom }
}