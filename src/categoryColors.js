/** Warna kategori. Teks selalu dipilih agar kontras dengan latar badge. */
const PALETTE = [
  { solid: '#0891B2' },
  { solid: '#059669' },
  { solid: '#DB2777' },
  { solid: '#D97706' },
  { solid: '#4F46E5' },
  { solid: '#0F766E' },
  { solid: '#7C3AED' },
  { solid: '#EA580C' },
  { solid: '#E11D48' },
  { solid: '#0284C7' },
]

function hashName(name) {
  const s = String(name || '')
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

function readableText(hex) {
  const n = String(hex).replace('#', '')
  const r = parseInt(n.slice(0, 2), 16)
  const g = parseInt(n.slice(2, 4), 16)
  const b = parseInt(n.slice(4, 6), 16)
  const y = (r * 299 + g * 587 + b * 114) / 1000
  return y >= 155 ? '#0b1220' : '#ffffff'
}

export function categoryColor(name) {
  const c = PALETTE[hashName(name) % PALETTE.length]
  return {
    solid: c.solid,
    bg: c.solid,
    text: readableText(c.solid),
    border: c.solid,
    soft: `${c.solid}24`,
  }
}

export function categoryStyle(name) {
  const c = categoryColor(name)
  return {
    background: c.bg,
    color: c.text,
    borderColor: c.border,
    fontWeight: 700,
  }
}

export function categoryRowStyle(name) {
  const c = categoryColor(name)
  return { background: c.soft }
}
