import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import TimePickerDialog from '../components/TimePickerDialog'

const PRESET_NOMINAL = [50000, 100000, 200000, 500000]

export default function TemplatePage({ onPreview }) {
  const s = useAppStore()
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [showSpbuPicker, setShowSpbuPicker] = useState(false)
  const activeSpbu = s.getActiveSpbu()
  const selectedProduk = s.produkList.find(p => p.id === s.selectedProdukId)
  const hargaPerLiter = selectedProduk?.harga || 0

  const dt = new Date(s.waktu)
  const tanggalVal = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`
  const cashVal = s.cash === 0 ? '' : s.cash

  function randomNoTrans() { const n = Math.floor(1000000 + Math.random() * 9000000); s.setField('noTrans', String(n)) }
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
    const cash = val === '' ? 0 : Number(val)
    s.setField('cash', cash)
    if (hargaPerLiter > 0 && cash > 0) s.setField('volume', Number((cash / hargaPerLiter).toFixed(3)))
  }
  function onVolumeChange(val) {
    const volume = val === '' ? 0 : Number(val)
    s.setField('volume', volume)
    if (hargaPerLiter > 0 && volume > 0) s.setField('cash', Math.round(volume * hargaPerLiter))
  }
  function setPresetCash(amount) {
    s.setField('cash', amount)
    if (hargaPerLiter > 0) s.setField('volume', Number((amount / hargaPerLiter).toFixed(3)))
  }

  return (
    <div className="p-4 space-y-4">
      {/* Pilih SPBU */}
      <div className="rounded-2xl p-4 text-white bg-primary">
        <div className="text-xs opacity-80">Pilih SPBU</div>
        <button onClick={() => setShowSpbuPicker(true)} className="w-full text-left flex justify-between items-center mt-1">
          <div>
            <div className="font-bold text-lg">{activeSpbu?.label || activeSpbu?.nama || 'Pilih SPBU'}</div>
            <div className="text-xs opacity-80">{activeSpbu?.noSpbu}</div>
          </div>
          <span className="text-xl">▾</span>
        </button>
      </div>

      <div className="card">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <div className="text-[10px] text-[var(--text-muted)] mb-1">Tanggal</div>
            <input type="date" value={tanggalVal} onChange={(e) => updateTanggal(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-2 py-2 text-sm bg-[var(--bg-card)]" />
          </div>
          <div className="w-28">
            <div className="text-[10px] text-[var(--text-muted)] mb-1">Jam</div>
            <button onClick={() => setShowTimePicker(true)} className="w-full border border-[var(--border-color)] rounded-xl px-2 py-2 text-sm text-left bg-[var(--bg-card)]">
              {String(dt.getHours()).padStart(2,'0')}:{String(dt.getMinutes()).padStart(2,'0')}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        {[
          { k: 'pulau', label: 'Pulau/Pompa', ph: 'Pisahkan dgn min' },
          { k: 'shift', label: 'Shift:', ph: 'Shift:' },
          { k: 'noTrans', label: 'No. Trans:', ph: 'No. Trans:', random: true },
          { k: 'operator', label: 'Operator', ph: 'Operator' },
          { k: 'noPlat', label: 'No. Plat', ph: 'No. Plat', uppercase: true },
          { k: 'odo', label: 'Odometer', ph: 'Odometer' },
          { k: 'noHp', label: 'No. HP', ph: 'No. HP' },
        ].map(f => (
          <div key={f.k}>
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => s.toggleField(f.k)} className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields[f.k] ? 'bg-primary' : 'bg-gray-300'}`}>
                <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields[f.k] ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
              <div className="flex-1 text-sm font-medium">{f.label}</div>
              <input type="text" placeholder={f.ph} value={s[f.k] || ''} onChange={(e) => s.setField(f.k, f.uppercase ? e.target.value.toUpperCase() : e.target.value)} className="w-32 border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            </div>
            {f.random && (
              <button onClick={randomNoTrans} className="w-full mb-2 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium">🎲 Generate No. Trans Random</button>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="font-bold mb-2">Jenis Produk</div>
        <div className="flex gap-2">
          <select value={s.selectedProdukId || ''} onChange={(e) => s.setSelectedProduk(e.target.value || null)} className="flex-1 border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]">
            <option value="">Pilih</option>
            {s.produkList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </select>
          <div className="w-28 border border-[var(--border-color)] rounded-xl px-3 py-2 text-right bg-[var(--bg-card)]">
            <div className="text-[10px] text-[var(--text-muted)]">Harga</div>
            <div className="text-xs">{selectedProduk ? `Rp ${selectedProduk.harga.toLocaleString('en-US')}` : '-/liter'}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="text-xs text-[var(--text-muted)] mb-2">Pilih Nominal Cepat</div>
        <div className="grid grid-cols-4 gap-2">
          {PRESET_NOMINAL.map(amount => (
            <button key={amount} onClick={() => setPresetCash(amount)} className="py-2 rounded-lg bg-primary/10 text-primary text-xs font-semibold">{amount.toLocaleString('en-US')}</button>
          ))}
        </div>
      </div>

      <div className="card space-y-2">
        <div>
          <div className="text-xs text-[var(--text-muted)] mb-1">Rupiah (Cash)</div>
          <input type="number" value={cashVal} placeholder="0" onChange={(e) => onCashChange(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
          <div className="text-[10px] text-[var(--text-muted)] mt-1">Rp {Number(s.cash || 0).toLocaleString('en-US')}</div>
        </div>
        <div>
          <div className="text-xs text-[var(--text-muted)] mb-1">Liter</div>
          <input type="number" step="0.001" value={s.volume === 0 ? '' : s.volume} placeholder="0" onChange={(e) => onVolumeChange(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
          <div className="text-[10px] text-[var(--text-muted)] mt-1">{Number(s.volume || 0).toFixed(3)} L × Rp {hargaPerLiter.toLocaleString('en-US')}</div>
        </div>
      </div>

      <button onClick={onPreview} className="btn-primary">🖨️ Cetak</button>

      {showTimePicker && (
        <TimePickerDialog initialHour={dt.getHours()} initialMinute={dt.getMinutes()} initialSecond={dt.getSeconds()} onCancel={() => setShowTimePicker(false)} onOk={updateJam} />
      )}

      {showSpbuPicker && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
          <div className="w-full bg-white rounded-t-2xl max-h-[70vh] overflow-y-auto">
            <div className="bg-primary text-white px-5 py-4">
              <div className="text-2xl font-bold">Pilih SPBU</div>
            </div>
            {s.spbuList.map(spbu => (
              <button key={spbu.id} onClick={() => { s.setActiveSpbu(spbu.id); setShowSpbuPicker(false) }} className={`w-full text-left px-5 py-3 border-b flex justify-between items-center ${s.activeSpbuId === spbu.id ? 'bg-primary/5' : ''}`}>
                <div>
                  <div className="font-semibold">{spbu.label || spbu.nama}</div>
                  <div className="text-xs text-gray-500">{spbu.noSpbu}</div>
                </div>
                {s.activeSpbuId === spbu.id && <span className="text-primary">✓</span>}
              </button>
            ))}
            <div className="p-4">
              <button onClick={() => setShowSpbuPicker(false)} className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-medium">BATAL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
