export const buildChartOptions = (key, markZoom, tSym = '°C', customScales = {}) => ({
    responsive: false,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutQuart' },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 11, weight: '500' },
          color: '#475569',
          boxWidth: 12,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 15,
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: '#ffffff',
        titleColor: '#0f172a',
        bodyColor: '#475569',
        padding: 12,
        cornerRadius: 10,
        displayColors: true,
        borderColor: '#e2e8f0',
        borderWidth: 1,
        callbacks: {
          label: (ctx) =>
            `${ctx.dataset.label}: ${ctx.raw}${
              ctx.dataset.label?.includes('Temperature') ? ` ${tSym}` : ''
            }`,
        },
      },
      zoom: {
        zoom: {
          wheel: { enabled: true, modifierKey: 'ctrl' },
          pinch: { enabled: true },
          mode: 'x',
          onZoom: () => markZoom(key),
        },
        pan: { enabled: true, mode: 'x', threshold: 5 },
      },
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: true, color: '#e2e8f0' },
        ticks: { font: { size: 10, weight: '500' }, color: '#64748b', maxRotation: 45 },
      },
      y: {
        grid: { color: '#f1f5f9', drawBorder: false },
        ticks: { font: { size: 10 }, color: '#64748b' },
        ...customScales.y,
      },
      ...(customScales.y1
        ? {
            y1: {
              position: 'right',
              grid: { drawOnChartArea: false },
              ticks: { font: { size: 10 }, color: '#8b5cf6' },
              ...customScales.y1,
            },
          }
        : {}),
    },
    elements: {
      point: {
        radius: 3,
        hoverRadius: 7,
        borderWidth: 2,
        backgroundColor: '#ffffff',
        borderColor: '#1e3c72',
      },
      line: { tension: 0.35, borderWidth: 2.5 },
    },
  })
  
  export const freshCanvas = (id) => {
    const old = document.getElementById(id)
    if (!old) return null
    const next = document.createElement('canvas')
    next.id = id
    old.parentNode.replaceChild(next, old)
    return next
  }