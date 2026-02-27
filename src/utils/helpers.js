export function formatCurrency(value) {
  const num = parseFloat(value)
  if (isNaN(num)) return value ?? '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function getInitials(name) {
  if (!name) return '??'
  return name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0]?.toUpperCase())
    .join('')
}

export function downloadBase64Image(dataUrl, filename = 'photo.png') {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  link.click()
}

export function capitalizeWords(str) {
  if (!str) return ''
  return str.replace(/\b\w/g, c => c.toUpperCase())
}
