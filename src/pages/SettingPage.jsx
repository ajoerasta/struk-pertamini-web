import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

const LAYOUTS = [
  { id: 'Default', label: 'Default (Pertamina Baru)' },
  { id: 'UlakKarang', label: 'Ulak Karang (S. Parman)' },
  { id: 'MuaraKalaban', label: 'Muara Kalaban' },
]

export default function SettingPage() {
  const s = useAppStore()
  const [tab, setTab] = useState('produk')
  const [pForm, setPForm] = useState({ nama: '', harga: '', subsidi: '' })
  const [pEdit, setPEdit] = useState(null)
  const [sForm, setSForm] = useState({ noSpbu: '', nama: '', alamat: '', layout: 'Default', footerMode: 'default', footerManual: '' })
  const [sEdit, setSEdit] = useState(null)

  function submitProduk() {
    if (!pForm.nama || !pForm.harga) return
    const payload = { nama: pForm.nama.toUpperCase(), harga: Number(pForm.harga), subsidi: Number(pForm.subsidi || 0) }
    if (pEdit) { s.updateProduk(pEdit, payload); setPEdit(null) } else { s.addProduk(payload) }
    setPForm({ nama: '', harga: '', subsidi: '' })
  }
  function editProduk(item) { setPForm({ nama: item.nama, harga: String(item.harga), subsidi: String(item.subsidi || 0) }); setPEdit(item.id) }
  function submitSpbu() {
    if (!sForm.nama) return
    if (sEdit) { s.updateSpbu(sEdit, sForm); setSEdit(null) } else { s.addSpbu(sForm) }
    setSForm({ noSpbu: '', nama: '', alamat: '', layout: 'Default', footerMode: 'default', footerManual: '' })
  }
  function editSpbu(item) {
    setSForm({ noSpbu: item.noSpbu || '', nama: item.nama || '', alamat: item.alamat || '', layout: item.layout || 'Default', footerMode: item.footerMode || 'default', footerManual: item.footerManual || '' })
    setSEdit(item.id)
  }

  function handleExport() {
    const data = { version: 1, appName: 'StrukPertamini', exportedAt: new Date().toISOString(), spbuList: s.spbuList, activeSpbuId: s.activeSpbuId, produkList: s.produkList, history: s.history || [] }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const d = new Date(); const pad = (n) => String(n).padStart(2, '0')
    const a = document.createElement('a'); a.href = url; a.download = `struk-backup-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`; a.click()
    URL.revokeObjectURL(url)
  }
  function handleImport(e) {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (!confirm('Restore data?')) return
        useAppStore.setState({ spbuList: data.spbuList || s.spbuList, activeSpbuId: data.activeSpbuId || s.activeSpbuId, produkList: data.produkList || s.produkList, history: data.history || [] })
        alert('✅ Restore sukses!')
      } catch (err) { alert('❌ File tidak valid') }
    }
    reader.readAsText(file); e.target.value = ''
  }

  return (
    <div className="p-4 space-y-4">
      <div className="bg-primary text-white rounded-2xl p-4">
        <div className="text-xs opacity-80">Pengaturan</div>
        <div className="font-bold text-lg">Setting</div>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        <button onClick={() => setTab('produk')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'produk' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Produk</button>
        <button onClick={() => setTab('spbu')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'spbu' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>SPBU</button>
        <button onClick={() => setTab('logo')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'logo' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Logo</button>
        <button onClick={() => setTab('tema')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'tema' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Tema</button>
        <button onClick={() => setTab('backup')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'backup' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Backup</button>
      </div>

      {tab === 'produk' && (
        <>
          <div className="card space-y-2">
            <div className="font-bold">{pEdit ? 'Edit Produk' : 'Tambah Produk'}</div>
            <input placeholder="Nama BBM" value={pForm.nama} onChange={(e) => setPForm({ ...pForm, nama: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Harga Jual" type="number" value={pForm.harga} onChange={(e) => setPForm({ ...pForm, harga: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Subsidi (Rp)" type="number" value={pForm.subsidi} onChange={(e) => setPForm({ ...pForm, subsidi: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <button onClick={submitProduk} className="w-full py-2 rounded-xl bg-blue-600 text-white text-sm font-bold">{pEdit ? 'SIMPAN' : 'TAMBAH PRODUK'}</button>
          </div>
          <div className="space-y-2">
            {s.produkList.map(p => (
              <div key={p.id} className="card">
                <div className="flex-1 mb-2">
                  <div className="font-bold text-sm">{p.nama}</div>
                  <div className="text-xs text-[var(--text-muted)]">Rp {p.harga.toLocaleString('en-US')}/L{p.subsidi > 0 && ` · Subsidi Rp ${p.subsidi.toLocaleString('en-US')}`}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editProduk(p)} className="flex-1 py-3 rounded-lg bg-blue-100 text-blue-700 text-base font-semibold">✎ Edit</button>
                  <button onClick={() => { if (confirm(`Hapus produk "${p.nama}"?`)) s.deleteProduk(p.id) }} className="flex-1 py-3 rounded-lg bg-red-100 text-red-600 text-base font-semibold">🗑️ Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'spbu' && (
        <>
          <div className="card space-y-3">
            <div className="font-bold text-lg">{sEdit ? 'Edit SPBU' : 'Tambah SPBU'}</div>
            <input placeholder="No. SPBU" value={sForm.noSpbu} onChange={(e) => setSForm({ ...sForm, noSpbu: e.target.value.replace(/,/g, '.') })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Nama SPBU" value={sForm.nama} onChange={(e) => setSForm({ ...sForm, nama: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Alamat" value={sForm.alamat} onChange={(e) => setSForm({ ...sForm, alamat: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />

            <div>
              <div className="text-xs text-[var(--text-muted)] mb-1">Layout Struk</div>
              <select value={sForm.layout} onChange={(e) => setSForm({ ...sForm, layout: e.target.value })}
                className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]">
                {LAYOUTS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>

            <div className="border-t border-[var(--border-color)] pt-3">
              <div className="font-bold text-base mb-2">Footer Struk</div>
              <div className="flex gap-2 mb-2">
                <button onClick={() => setSForm({ ...sForm, footerMode: 'default' })} className={`flex-1 py-2 rounded-lg text-sm font-medium ${sForm.footerMode === 'default' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>Default</button>
                <button onClick={() => setSForm({ ...sForm, footerMode: 'manual' })} className={`flex-1 py-2 rounded-lg text-sm font-medium ${sForm.footerMode === 'manual' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>Manual</button>
              </div>
              {sForm.footerMode === 'default' ? (
                <div className="text-xs text-[var(--text-muted)] bg-gray-100 p-3 rounded-lg">
                  <div>Anda mendapat subsidi dari</div>
                  <div>Pemerintah sebesar Rp <b>[subsidi]</b></div>
                  <div>(Perhitungan Subsidi Unaudited</div>
                  <div>atau Estimasi). Gunakan BBM</div>
                  <div>Subsidi secara bijak.</div>
                </div>
              ) : (
                <textarea rows="4" placeholder="Tulis footer struk..." value={sForm.footerManual} onChange={(e) => setSForm({ ...sForm, footerManual: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)] resize-none" />
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={submitSpbu} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold">{sEdit ? 'SIMPAN' : 'TAMBAH SPBU'}</button>
              {sEdit && <button onClick={() => { setSEdit(null); setSForm({ noSpbu:'',nama:'',alamat:'',layout:'Default',footerMode:'default',footerManual:'' }) }} className="px-4 py-3 rounded-xl bg-gray-200 text-gray-700 font-bold">Batal</button>}
            </div>
          </div>

          <div className="space-y-2">
            {s.spbuList.map(spbu => (
              <div key={spbu.id} className={`card ${s.activeSpbuId === spbu.id ? 'ring-2 ring-primary' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-sm">{spbu.nama}</div>
                    <div className="text-xs text-[var(--text-muted)]">{spbu.noSpbu} · {spbu.alamat}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">Layout: {spbu.layout || 'Default'}</div>
                  </div>
                  {s.activeSpbuId === spbu.id && <span className="px-2 py-1 text-xs rounded bg-primary text-white">Aktif</span>}
                </div>
                <div className="flex gap-2">
                  {s.activeSpbuId !== spbu.id && <button onClick={() => s.setActiveSpbu(spbu.id)} className="flex-1 py-3 rounded-lg bg-primary/10 text-primary text-base font-semibold">✓ Pakai</button>}
                  <button onClick={() => editSpbu(spbu)} className="flex-1 py-3 rounded-lg bg-blue-100 text-blue-700 text-base font-semibold">✎ Edit</button>
                  <button onClick={() => { if (confirm(`Hapus SPBU "${spbu.nama}"?`)) s.deleteSpbu(spbu.id) }} className="flex-1 py-3 rounded-lg bg-red-100 text-red-600 text-base font-semibold">🗑️ Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'logo' && (
        <div className="card space-y-4">
          <div className="font-bold">Pengaturan Logo</div>
          <label className="flex items-center gap-3"><input type="checkbox" checked={s.showLogo} onChange={(e) => s.setShowLogo(e.target.checked)} className="w-5 h-5" /><span className="text-sm">Tampilkan Logo</span></label>
          {s.showLogo && (
            <div>
              <div className="text-xs text-[var(--text-muted)] mb-1">Ukuran Logo: {s.logoSize || 100}%</div>
              <input type="range" min="50" max="150" step="5" value={s.logoSize || 100} onChange={(e) => s.setLogoSize(Number(e.target.value))} className="w-full" />
            </div>
          )}
        </div>
      )}

      {tab === 'tema' && (
        <div className="card space-y-3">
          <div className="font-bold">Tema Aplikasi</div>
          <div className="text-xs text-[var(--text-muted)]">Pilih tema tampilan</div>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => s.setDarkMode('auto')}
              className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'auto' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>
              Auto
            </button>
            <button onClick={() => s.setDarkMode('light')}
              className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'light' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>
              Light
            </button>
            <button onClick={() => s.setDarkMode('dark')}
              className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'dark' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>
              Dark
            </button>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {s.darkMode === 'auto' ? 'Ikut tema HP' : s.darkMode === 'light' ? 'Tema terang' : 'Tema gelap'}
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div className="space-y-3">
          <div className="card">
            <div className="font-bold mb-2">📤 Export / Backup</div>
            <button onClick={handleExport} className="w-full py-3 rounded-xl bg-green-600 text-white font-bold">⬇️ Export ke Downloads</button>
          </div>
          <div className="card">
            <div className="font-bold mb-2">📥 Restore</div>
            <label className="block"><input type="file" accept=".json" onChange={handleImport} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white" /></label>
          </div>
          <div className="card">
            <div className="font-bold mb-2">📊 Info</div>
            <div className="text-sm space-y-1"><div>SPBU: <b>{s.spbuList.length}</b></div><div>Produk: <b>{s.produkList.length}</b></div><div>History: <b>{s.history?.length || 0}</b></div></div>
          </div>
        </div>
      )}
    </div>
  )
}
