export const convertTemp = (celsius, unit) => {
    if (celsius == null) return '—'
    if (unit === 'fahrenheit') return ((celsius * 9) / 5 + 32).toFixed(1)
    return celsius.toFixed(1)
  }
  
  export const tempSymbol = (unit) => (unit === 'celsius' ? '°C' : '°F')