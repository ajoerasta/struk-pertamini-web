import { useAppStore } from '../store/useAppStore'

export default function TemplatePage({ onPreview }) {
  const s = useAppStore()
  const dt = new Date(s.waktu)
  const dayNames = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']
  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
  const tanggalStr = `${dayNames[dt.getDay()]}, ${dt.getDate()} ${monthNames[dt.getMonth()]} ${dt.getFullYear()}`
  const jamStr = `${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
  const selectedProduk = s.produkList.find(p => p.id === s.selectedProdukId)

  function randomNoTrans() {
    const n = Math.floor(1000000 + Math.random() * 9000000)
    s.setField('noTrans', String(n))
  }

  return (
    <div className="p-4 space-y-4">
      <div className="rounded-2xl p-4 flex justify-between items-center text-white bg-primary">
        <div>
          <div className="text-xs opacity-80">Format Struk</div>
          <div className="font-bold text-lg">{s.format}</div>
        </div>
        <select value={s.format} onChange={(e) => s.setFormat(e.target.value)}
          className="bg-primaryDark text-white rounded-lg px-2 py-1 text-sm outline-none">
          <option>Pertamina4</option><option>Pertamina</option><option>Pertamina2</option>
          <option>Pertamina3</option><option>Pertamini</option><option>Shell</option><option>VIVO</option>
        </select>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('tanggal')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.tanggal ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.tanggal ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">{tanggalStr} <span className="text-gray-500">{jamStr}</span></div>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('pulau')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.pulau ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.pulau ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">Pulau/Pompa</div>
          <input type="text" placeholder="Pisahkan dgn min" value={s.pulau || ''}
            onChange={(e) => s.setField('pulau', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('shift')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.shift ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.shift ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">Shift:</div>
          <input type="text" placeholder="Shift:" value={s.shift || ''}
            onChange={(e) => s.setField('shift', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('noTrans')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.noTrans ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.noTrans ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">No. Trans:</div>
          <input type="text" placeholder="No. Trans:" value={s.noTrans || ''}
            onChange={(e) => s.setField('noTrans', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>
        <button onClick={randomNoTrans}
          className="w-full mb-3 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium">
          🎲 Generate No. Trans Random
        </button>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('operator')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.operator ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.operator ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">Operator</div>
          <input type="text" placeholder="Operator" value={s.operator || ''}
            onChange={(e) => s.setField('operator', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('noPlat')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.noPlat ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.noPlat ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">No. Plat</div>
          <input type="text" placeholder="No. Plat" value={s.noPlat || ''}
            onChange={(e) => s.setField('noPlat', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => s.toggleField('odo')}
            className={`relative w-12 h-7 rounded-full transition shrink-0 ${s.fields.odo ? 'bg-primary' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition ${s.fields.odo ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <div className="flex-1 text-sm font-medium">Odo/No. HP</div>
          <input type="text" placeholder="Odo/No. HP" value={s.odo || ''}
            onChange={(e) => s.setField('odo', e.target.value)}
            className="w-36 border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>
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
          <div className="text-xs text-gray-500 mb-1">Rupiah</div>
          <input type="number" value={s.cash} onChange={(e) => s.setField('cash', Number(e.target.value))}
            className="w-full border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Liter</div>
          <input type="number" value={s.volume} onChange={(e) => s.setField('volume', Number(e.target.value))}
            className="w-full border border-gray-500 rounded-xl px-3 py-2 text-sm" />
        </div>
      </div>

      <button onClick={onPreview} className="btn-primary">🖨️ Cetak</button>
    </div>
  )
}
