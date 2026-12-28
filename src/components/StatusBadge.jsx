export default function StatusBadge({ status }) {
  const isDone = status === 'selesai'
  return (
    <span className={`badge badge-${status}`}>
      {isDone ? 'Selesai' : 'Proses'}
    </span>
  )
}
