const tabs = [
  { id: 'connect', label: 'Connect', icon: '🔗' },
  { id: 'template', label: 'Template', icon: '📋' },
  { id: 'preview', label: 'Print', icon: '🖨️' },
  { id: 'history', label: 'Riwayat', icon: '📜' },
  { id: 'setting', label: 'Setting', icon: '⚙️' },
]

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0A1F44] flex justify-around items-center py-2 pb-3 z-50 border-t border-white/10">
      {tabs.map(t => {
        const isActive = tab === t.id
        return (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 transition-all duration-200 ${
              isActive ? 'text-teal-300' : 'text-white/50'
            }`}
          >
            <span
              className={`transition-all duration-200 ${
                isActive ? 'text-3xl scale-110' : 'text-lg'
              }`}
            >
              {t.icon}
            </span>
            <span className={`text-[10px] transition-all duration-200 ${isActive ? 'font-bold' : ''}`}>
              {t.label}
            </span>
            {isActive && (
              <span className="w-8 h-0.5 bg-teal-300 rounded-full mt-0.5" />
            )}
          </button>
        )
      })}
    </nav>
  )
}
