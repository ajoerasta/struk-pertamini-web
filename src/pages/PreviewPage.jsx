import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import StrukPertamina4 from '../components/StrukPertamina4'

export default function PreviewPage({ onPrint, printing }) {
  const s = useAppStore()
  const [mode, setMode] = useState('text')

  return (
    <div className="p-4 space-y-4">
      <div className="bg-orange rounded-2xl p-4 flex items-center gap-3 text-white">
        <button className="w-8 h-8 rounded-full bg-white/20">✕</button>
        <div className="font-bold text-lg">{s.format}</div>
      </div>

      <div className="card p-0 overflow-hidden">
        <StrukPertamina4 />
      </div>

      <div className="card space-y-3">
        <button className="w-full py-3 rounded-xl bg-orange/15 text-orange font-medium">
          ⚙️ Edit Struk
        </button>

        <div className="flex items-center gap-3">
          <button onClick={() => s.setEditCashChange(!s.editCashChange)}
            className={`relative w-12 h-7 rounded-full transition ${s.editCashChange ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.editCashChange ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <span className="text-sm">Edit CASH/CHANGE</span>
        </div>

        <div className="flex justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={s.showLogo} onChange={(e) => s.setShowLogo(e.target.checked)} /> Logo
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={s.showAwalan} onChange={(e) => s.setShowAwalan(e.target.checked)} /> Awalan
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={s.showAkhiran} onChange={(e) => s.setShowAkhiran(e.target.checked)} /> Akhiran
          </label>
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1">Mode Cetak</div>
          <div className="grid grid-cols-2 border border-primary rounded-xl overflow-hidden">
            <button onClick={() => setMode('text')}
              className={`py-2 text-sm font-medium ${mode === 'text' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
              📝 Text (Cepat)
            </button>
            <button onClick={() => setMode('image')}
              className={`py-2 text-sm font-medium ${mode === 'image' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
              🖼️ Gambar (Mirip Preview)
            </button>
          </div>
        </div>

        <button onClick={() => onPrint(mode)} disabled={!s.printerConnected || printing}
          className="w-full py-3 rounded-xl bg-orange text-white font-medium disabled:opacity-50">
          {printing ? '⏳ Mencetak...' : s.printerConnected ? `🖨️ Cetak (${mode === 'text' ? 'Text' : 'Gambar'})` : '🔗 Sambung Printer Dulu'}
        </button>
      </div>
    </div>
  )
}
