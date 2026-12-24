import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

const FORMATS = [
  { id: 'Format Pertamina Baru', label: 'Format Pertamina Baru' },
]

export default function TemplatePicker({ onClose }) {
  const s = useAppStore()
  const [q, setQ] = useState('')
  const list = FORMATS.filter(f => f.label.toLowerCase().includes(q.toLowerCase()))

  function selectFormat(fmt) {
    s.setFormat(fmt.id)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex flex-col">
      <div className="bg-[var(--bg-card)] rounded-b-3xl flex-1 flex flex-col overflow-hidden" style={{ marginTop: '8vh' }}>
        <div className="px-5 pt-5 pb-3">
          <div className="text-2xl font-bold">Pilih Format</div>
        </div>
        <div className="px-5 pb-3 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <span className="text-[var(--text-muted)]">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search"
              className="flex-1 outline-none text-lg placeholder-[var(--text-muted)] bg-transparent" autoFocus />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5">
          {list.map(f => (
            <button key={f.id}
              onClick={() => selectFormat(f)}
              className={`w-full text-left py-4 border-b border-[var(--border-color)] text-lg flex justify-between items-center ${s.format === f.id ? 'font-bold text-primary' : ''}`}>
              <span>{f.label}</span>
              {s.format === f.id && <span>✓</span>}
            </button>
          ))}
          {list.length === 0 && (
            <div className="text-center text-[var(--text-muted)] py-8">Format tidak ditemukan</div>
          )}
        </div>
      </div>
    </div>
  )
}
