/** Palette Ultima — soft glow per kategori (hash nama → warna) */
const PALETTE = [
  { bg: 'rgba(34, 211, 238, 0.16)', text: '#67e8f9', border: 'rgba(34, 211, 238, 0.35)', soft: 'rgba(34, 211, 238, 0.08)' },   // cyan
  { bg: 'rgba(52, 211, 153, 0.16)', text: '#6ee7b7', border: 'rgba(52, 211, 153, 0.35)', soft: 'rgba(52, 211, 153, 0.08)' },   // emerald
  { bg: 'rgba(244, 114, 182, 0.16)', text: '#f9a8d4', border: 'rgba(244, 114, 182, 0.35)', soft: 'rgba(244, 114, 182, 0.08)' }, // pink
  { bg: 'rgba(251, 191, 36, 0.16)', text: '#fcd34d', border: 'rgba(251, 191, 36, 0.35)', soft: 'rgba(251, 191, 36, 0.08)' },   // amber
  { bg: 'rgba(129, 140, 248, 0.16)', text: '#a5b4fc', border: 'rgba(129, 140, 248, 0.35)', soft: 'rgba(129, 140, 248, 0.08)' }, // indigo
  { bg: 'rgba(45, 212, 191, 0.16)', text: '#5eead4', border: 'rgba(45, 212, 191, 0.35)', soft: 'rgba(45, 212, 191, 0.08)' },   // teal
  { bg: 'rgba(167, 139, 250, 0.16)', text: '#c4b5fd', border: 'rgba(167, 139, 250, 0.35)', soft: 'rgba(167, 139, 250, 0.08)' }, // violet
  { bg: 'rgba(251, 146, 60, 0.16)', text: '#fdba74', border: 'rgba(251, 146, 60, 0.35)', soft: 'rgba(251, 146, 60, 0.08)' },   // orange
  { bg: 'rgba(248, 113, 113, 0.16)', text: '#fca5a5', border: 'rgba(248, 113, 113, 0.35)', soft: 'rgba(248, 113, 113, 0.08)' }, // rose
  { bg: 'rgba(56, 189, 248, 0.16)', text: '#7dd3fc', border: 'rgba(56, 189, 248, 0.35)', soft: 'rgba(56, 189, 248, 0.08)' },   // sky
]

function hashName(name) {
  const s = String(name || '')
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export function categoryColor(name) {
  return PALETTE[hashName(name) % PALETTE.length]
}

export function categoryStyle(name) {
  const c = categoryColor(name)
  return {
    background: c.bg,
    color: c.text,
    borderColor: c.border,
  }
}

export function categoryRowStyle(name) {
  const c = categoryColor(name)
  return { background: c.soft }
}
