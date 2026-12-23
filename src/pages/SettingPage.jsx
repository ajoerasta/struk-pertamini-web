import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function SettingPage() {
  const s = useAppStore()
  const [tab, setTab] = useState('produk')

  const [pForm, setPForm] = useState({ nama: '', harga: '', subsidi: '' })
  const [pEdit, setPEdit] = useState(null)
  const [sForm, setSForm] = useState({ noSpbu: '', nama: '', alamat: '' })
  const [sEdit, setSEdit] = useState(null)

  function submitProduk() {
    if (!pForm.nama || !pForm.harga) return
    const payload = { nama: pForm.nama.toUpperCase(), harga: Number(pForm.harga), subsidi: Number(pForm.subsidi || 0) }
    if (pEdit) { s.updateProduk(pEdit, payload); setPEdit(null) }
    else { s.addProduk(payload) }
    setPForm({ nama: '', harga: '', subsidi: '' })
  }
  function editProduk(item) {
    setPForm({ nama: item.nama, harga: String(item.harga), subsidi: String(item.subsidi || 0) })
    setPEdit(item.id)
  }
  function submitSpbu() {
    if (!sForm.nama) return
    if (sEdit) { s.updateSpbu(sEdit, sForm); setSEdit(null) }
    else { s.addSpbu(sForm) }
    setSForm({ noSpbu: '', nama: '', alamat: '' })
  }
  function editSpbu(item) {
    setSForm({ noSpbu: item.noSpbu, nama: item.nama, alamat: item.alamat })
    setSEdit(item.id)
  }

  return (
    <div className="p-4 space-y-4">
      <div className="bg-primary text-white rounded-2xl p-4">
        <div className="text-xs opacity-80">Pengaturan</div>
        <div className="font-bold text-lg">Setting</div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTab('produk')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab === 'produk' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>Produk</button>
        <button onClick={() => setTab('spbu')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab === 'spbu' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>SPBU</button>
        <button onClick={() => setTab('logo')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab === 'logo' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>Logo</button>
      </div>

      {tab === 'produk' && (
        <>
          <div className="card space-y-2">
            <div className="font-bold">{pEdit ? 'Edit Produk' : 'Tambah Produk'}</div>
            <input placeholder="Nama BBM" value={pForm.nama} onChange={(e) => setPForm({ ...pForm, nama: e.target.value })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Harga Jual" type="number" value={pForm.harga} onChange={(e) => setPForm({ ...pForm, harga: e.target.value })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Subsidi (Rp)" type="number" value={pForm.subsidi} onChange={(e) => setPForm({ ...pForm, subsidi: e.target.value })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <button onClick={submitProduk} className="w-full py-2 rounded-xl bg-blue-600 text-white text-sm font-bold">
              {pEdit ? 'SIMPAN' : 'TAMBAH PRODUK'}
            </button>
          </div>

          <div className="space-y-2">
            {s.produkList.map(p => (
              <div key={p.id} className="card">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-sm">{p.nama}</div>
                    <div className="text-xs text-gray-500">
                      Rp {p.harga.toLocaleString('en-US')}/L
                      {p.subsidi > 0 && ` · Subsidi Rp ${p.subsidi.toLocaleString('en-US')}`}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editProduk(p)}
                    className="flex-1 py-3 rounded-lg bg-blue-100 text-blue-700 text-base font-semibold">
                    ✎ Edit
                  </button>
                  <button onClick={() => { if (confirm(`Hapus produk "${p.nama}"?`)) s.deleteProduk(p.id) }}
                    className="flex-1 py-3 rounded-lg bg-red-100 text-red-600 text-base font-semibold">
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'spbu' && (
        <>
          <div className="card space-y-2">
            <div className="font-bold">{sEdit ? 'Edit SPBU' : 'Tambah SPBU'}</div>
            <input placeholder="No. SPBU (mis: 13.251.503)" value={sForm.noSpbu}
              onChange={(e) => setSForm({ ...sForm, noSpbu: e.target.value.replace(/,/g, '.') })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Nama SPBU" value={sForm.nama}
              onChange={(e) => setSForm({ ...sForm, nama: e.target.value })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Alamat" value={sForm.alamat}
              onChange={(e) => setSForm({ ...sForm, alamat: e.target.value })}
              className="w-full border border-gray-400 rounded-xl px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button onClick={submitSpbu} className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold">
                {sEdit ? 'SIMPAN' : 'TAMBAH SPBU'}
              </button>
              {sEdit && (
                <button onClick={() => { setSEdit(null); setSForm({ noSpbu: '', nama: '', alamat: '' }) }}
                  className="px-3 py-2 rounded-xl bg-gray-200 text-sm">Batal</button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {s.spbuList.map(spbu => (
              <div key={spbu.id} className={`card ${s.activeSpbuId === spbu.id ? 'ring-2 ring-primary' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-sm">{spbu.nama}</div>
                    <div className="text-xs text-gray-500">{spbu.noSpbu} · {spbu.alamat}</div>
                  </div>
                  {s.activeSpbuId === spbu.id && (
                    <span className="px-2 py-1 text-xs rounded bg-primary text-white">Aktif</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {s.activeSpbuId !== spbu.id && (
                    <button onClick={() => s.setActiveSpbu(spbu.id)}
                      className="flex-1 py-3 rounded-lg bg-primary/10 text-primary text-base font-semibold">
                      ✓ Pakai
                    </button>
                  )}
                  <button onClick={() => editSpbu(spbu)}
                    className="flex-1 py-3 rounded-lg bg-blue-100 text-blue-700 text-base font-semibold">
                    ✎ Edit
                  </button>
                  <button onClick={() => { if (confirm(`Hapus SPBU "${spbu.nama}"?`)) s.deleteSpbu(spbu.id) }}
                    className="flex-1 py-3 rounded-lg bg-red-100 text-red-600 text-base font-semibold">
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'logo' && (
        <div className="card space-y-4">
          <div className="font-bold">Pengaturan Logo</div>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={s.showLogo} onChange={(e) => s.setShowLogo(e.target.checked)} className="w-5 h-5" />
            <span className="text-sm">Tampilkan Logo</span>
          </label>
          {s.showLogo && (
            <div>
              <div className="text-xs text-gray-500 mb-1">Ukuran Logo: {s.logoSize || 100}%</div>
              <input type="range" min="50" max="150" step="5"
                value={s.logoSize || 100}
                onChange={(e) => s.setLogoSize(Number(e.target.value))}
                className="w-full" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
