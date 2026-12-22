import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function TemplatePicker({ onClose }) {
  const s = useAppStore()
  const [q, setQ] = useState('')
  const list = s.templates.filter(t => t.nama.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex flex-col">
      <div className="bg-white rounded-b-3xl flex-1 flex flex-col overflow-hidden" style={{ marginTop: '8vh' }}>
        <div className="px-5 pt-5 pb-3">
          <div className="text-2xl font-bold">Pilih Template</div>
        </div>
        <div className="px-5 pb-3 border-b">
          <div className="flex items-center gap-3">
            <span className="text-gray-400">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search"
              className="flex-1 outline-none text-lg placeholder-gray-400" autoFocus />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5">
          {list.map(t => (
            <button key={t.id}
              onClick={() => { s.setActiveTemplate(t.id); onClose() }}
              className="w-full text-left py-4 border-b text-lg">
              {t.nama}
            </button>
          ))}
          {list.length === 0 && (
            <div className="text-center text-gray-400 py-8">Template tidak ditemukan</div>
          )}
        </div>
      </div>
    </div>
  )
}
