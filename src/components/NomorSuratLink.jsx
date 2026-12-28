import { suratFileUrl } from '../apiClient'

/**
 * Nomor surat yang bisa diklik:
 * - Ada file PDF → buka di tab baru
 * - Tidak ada file → tampil teks biasa + tooltip
 */
export default function NomorSuratLink({ nomor, fileName, className = '' }) {
  const url = fileName ? suratFileUrl(fileName) : null

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={`nomor-link ${className}`.trim()}
        title="Buka file surat (PDF)"
      >
        <span className="nomor-link-text">{nomor}</span>
        <svg className="nomor-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </a>
    )
  }

  return (
    <span className={`nomor-plain ${className}`.trim()} title="Belum ada file PDF untuk surat ini">
      {nomor}
    </span>
  )
}
