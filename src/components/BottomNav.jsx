const tabs = [
  { id: 'connect', label: 'Connect', icon: '🔗' },
  { id: 'template', label: 'Template', icon: '📋' },
  { id: 'preview', label: 'Print', icon: '🖨️' },
  { id: 'history', label: 'Riwayat', icon: '📜' },
  { id: 'setting', label: 'Setting', icon: '⚙️' },
]

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0A1F44] flex justify-around items-center py-2 pb-3 z-50">
      {tabs.map(t => (
        <button key={t.id} onClick={() => setTab(t.id)}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] ${tab === t.id ? 'text-white' : 'text-white/50'}`}>
          <span className="text-lg">{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
