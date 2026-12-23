import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import StrukPertamina4 from '../components/StrukPertamina4'

export default function PreviewPage({ onPrint, printing }) {
  const s = useAppStore()
  const [showSpbuPicker, setShowSpbuPicker] = useState(false)
  const activeSpbu = s.getActiveSpbu()

  return (
    <div className="p-4 space-y-4">
      <div className="bg-orange rounded-2xl p-4 flex items-center gap-3 text-white">
        <button className="w-8 h-8 rounded-full bg-white/20">✕</button>
        <div className="font-bold text-lg">{s.format}</div>
      </div>

      {/* Pilih SPBU */}
      <div className="card">
        <div className="text-xs text-gray-500 mb-1">SPBU Aktif</div>
        <button onClick={() => setShowSpbuPicker(true)}
          className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm text-left flex justify-between items-center">
          <div>
            <div className="font-semibold">{activeSpbu?.nama || 'Pilih SPBU'}</div>
            <div className="text-xs text-gray-500">{activeSpbu?.noSpbu} · {activeSpbu?.alamat}</div>
          </div>
          <span>▾</span>
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <StrukPertamina4 />
      </div>

      <div className="card space-y-3">
        <button className="w-full py-3 rounded-xl bg-orange/15 text-orange font-medium">⚙️ Edit Struk</button>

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

        <button onClick={onPrint} disabled={!s.printerConnected || printing}
          className="w-full py-3 rounded-xl bg-orange text-white font-medium disabled:opacity-50">
          {printing ? '⏳ Mencetak...' : s.printerConnected ? '🖨️ Cetak' : '🔗 Sambung Printer Dulu'}
        </button>
      </div>

      {/* SPBU Picker Modal */}
      {showSpbuPicker && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto">
            <div className="bg-primary text-white px-5 py-4">
              <div className="text-2xl font-bold">Pilih SPBU</div>
            </div>
            {s.spbuList.map(spbu => (
              <button key={spbu.id}
                onClick={() => { s.setActiveSpbu(spbu.id); setShowSpbuPicker(false) }}
                className={`w-full text-left px-5 py-3 border-b flex justify-between items-center ${s.activeSpbuId === spbu.id ? 'bg-primary/5' : ''}`}>
                <div>
                  <div className="font-semibold">{spbu.nama}</div>
                  <div className="text-xs text-gray-500">{spbu.noSpbu} · {spbu.alamat}</div>
                </div>
                {s.activeSpbuId === spbu.id && <span className="text-primary">✓</span>}
              </button>
            ))}
            <div className="p-4">
              <button onClick={() => setShowSpbuPicker(false)}
                className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-medium">
                BATAL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
