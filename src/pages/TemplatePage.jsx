import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import TemplatePicker from '../components/TemplatePicker'
import TimePickerDialog from '../components/TimePickerDialog'

export default function TemplatePage({ onPreview }) {
  const s = useAppStore()
  const [showPicker, setShowPicker] = useState(false)
  const [showTimePicker, setShowTimePicker] = useState(false)
  const activeTpl = s.getActiveTemplate()
  const selectedProduk = s.produkList.find(p => p.id === s.selectedProdukId)
  const hargaPerLiter = selectedProduk?.harga || 0

  const dt = new Date(s.waktu)
  const tanggalVal = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`

  function randomNoTrans() {
    const n = Math.floor(1000000 + Math.random() * 9000000)
    s.setField('noTrans', String(n))
  }

  function updateTanggal(newDate) {
    const [y, m, d] = newDate.split('-').map(Number)
    const current = new Date(s.waktu)
    const merged = new Date(y, m - 1, d, current.getHours(), current.getMinutes(), current.getSeconds())
    s.setField('waktu', merged.toISOString())
  }

  function updateJam(hh, mm, ss) {
    const current = new Date(s.waktu)
    const merged = new Date(current.getFullYear(), current.getMonth(), current.getDate(), hh, mm, ss)
    s.setField('waktu', merged.toISOString())
    setShowTimePicker(false)
  }

  function onCashChange(val) {
    const cash = Number(val) || 0
    s.setField('cash', cash)
    if (hargaPerLiter > 0) s.setField('volume', Number((cash / hargaPerLiter).toFixed(3)))
  }

  function onVolumeChange(val) {
    const volume = Number(val) || 0
    s.setField('volume', volume)
    if (hargaPerLiter > 0) s.setField('cash', Math.round(volume * hargaPerLiter))
  }

  return (
    <div className="p-4 space-y-4">
      <div className="rounded-2xl p-4 flex justify-between items-center text-white bg-primary">
        <div>
          <div className="text-xs opacity-80">Format Struk</div>
          <div className="font-bold text-lg">{activeTpl?.nama || 'Pilih Template'}</div>
        </div>
        <button onClick={() => setShowPicker(true)}
          className="bg-primaryDark text-white rounded-lg px-3 py-1 text-sm">
          {activeTpl?.nama || 'Pilih'} ▾
        </button>
      </div>

      <div className="card">
        <div className="text-xs text-gray-500 mb-1">Tanggal</div>
        <input type="date" value={tanggalVal}
          onChange={(e) => updateTanggal(e.target.value)}
          className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm mb-2" />

        <div className="text-xs text-gray-500 mb-1">Jam</div>
        <button onClick={() => setShowTimePicker(true)}
          className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm text-left">
          {String(dt.getHours()).padStart(2,'0')}:{String(dt.getMinutes()).padStart(2,'0')}:{String(dt.getSeconds()).padStart(2,'0')}
        </button>
      </div>

      {/* Ukuran Logo */}
      {s.showLogo && (
        <div className="card">
          <div className="text-xs text-gray-500 mb-1">Ukuran Logo: {s.logoSize || 100}%</div>
          <input type="range" min="50" max="150" step="5"
            value={s.logoSize || 100}
            onChange={(e) => s.setLogoSize(Number(e.target.value))}
            className="w-full" />
        </div>
      )}

      <div className="card">
        {[
          { k: 'pulau', label: 'Pulau/Pompa', ph: 'Pisahkan dgn min' },
          { k: 'shift', label: 'Shift:', ph: 'Shift:' },
          { k: 'noTrans', label: 'No. Trans:', ph: 'No. Trans:', random: true },
          { k: 'operator', label: 'Operator', ph: 'Operator' },
          { k: 'noPlat', label: 'No. Plat', ph: 'No. Plat', uppercase: true },
          { k: 'odo', label: 'Odo/No. HP', ph: 'Odo/No. HP' },
        ].map(f => (
          <div key={f.k}>
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => s.toggleField(f.k)}
                className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields[f.k] ? 'bg-primary' : 'bg-gray-300'}`}>
                <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields[f.k] ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
              <div className="flex-1 text-sm font-medium">{f.label}</div>
              <input type="text" placeholder={f.ph} value={s[f.k] || ''}
                onChange={(e) => s.setField(f.k, f.uppercase ? e.target.value.toUpperCase() : e.target.value)}
                className="w-32 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
            </div>
            {f.random && (
              <button onClick={randomNoTrans}
                className="w-full mb-2 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium">
                🎲 Generate No. Trans Random
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="font-bold mb-2">Jenis Produk</div>
        <div className="flex gap-2">
          <select value={s.selectedProdukId || ''} onChange={(e) => s.setSelectedProduk(e.target.value || null)}
            className="flex-1 border border-gray-500 rounded-xl px-3 py-2 text-sm">
            <option value="">Pilih</option>
            {s.produkList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </select>
          <div className="w-28 border border-gray-500 rounded-xl px-3 py-2 text-right">
            <div className="text-[10px] text-gray-500">Harga</div>
            <div className="text-xs">{selectedProduk ? `Rp ${selectedProduk.harga.toLocaleString('en-US')}` : '-/liter'}</div>
          </div>
        </div>
      </div>

      <div className="card space-y-2">
        <div>
          <div className="text-xs text-gray-500 mb-1">Rupiah (Cash)</div>
          <input type="number" value={s.cash} onChange={(e) => onCashChange(e.target.value)}
            className="w-full border border-gray-500 rounded-xl px-3 py-2 text-sm" />
          <div className="text-[10px] text-gray-500 mt-1">Rp {Number(s.cash || 0).toLocaleString('en-US')}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Liter</div>
          <input type="number" step="0.001" value={s.volume} onChange={(e) => onVolumeChange(e.target.value)}
            className="w-full border border-gray-500 rounded-xl px-3 py-2 text-sm" />
          <div className="text-[10px] text-gray-500 mt-1">
            {Number(s.volume || 0).toFixed(3)} L × Rp {hargaPerLiter.toLocaleString('en-US')}
          </div>
        </div>
      </div>

      <button onClick={onPreview} className="btn-primary">🖨️ Cetak</button>

      {showPicker && <TemplatePicker onClose={() => setShowPicker(false)} />}
      {showTimePicker && (
        <TimePickerDialog
          initialHour={dt.getHours()}
          initialMinute={dt.getMinutes()}
          initialSecond={dt.getSeconds()}
          onCancel={() => setShowTimePicker(false)}
          onOk={updateJam}
        />
      )}
    </div>
  )
}
