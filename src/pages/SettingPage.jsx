import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function SettingPage() {
  const s = useAppStore()
  const [tab, setTab] = useState('produk')
  const [pForm, setPForm] = useState({ nama: '', harga: '', subsidi: '' })
  const [pEdit, setPEdit] = useState(null)
  const [sForm, setSForm] = useState({ label: '', noSpbu: '', nama: '', alamat: '' })
  const [sEdit, setSEdit] = useState(null)

  const currentUser = s.currentUser
  const isMaster = currentUser?.role === 'master'

  // Ganti password
  const [oldPass, setOldPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [pwMsg, setPwMsg] = useState('')

  // Kelola user
  const [uForm, setUForm] = useState({ username: '', password: '', role: 'operator' })
  const [uEdit, setUEdit] = useState(null)
  const [uMsg, setUMsg] = useState('')

  async function submitProduk() {
    if (!pForm.nama || !pForm.harga) return
    const payload = { nama: pForm.nama.toUpperCase(), harga: Number(pForm.harga), subsidi: Number(pForm.subsidi || 0) }
    if (pEdit) { s.updateProduk(pEdit, payload); setPEdit(null) } else { s.addProduk(payload) }
    setPForm({ nama: '', harga: '', subsidi: '' })
  }
  function editProduk(item) { setPForm({ nama: item.nama, harga: String(item.harga), subsidi: String(item.subsidi || 0) }); setPEdit(item.id) }

  function submitSpbu() {
    if (!sForm.nama) return
    if (sEdit) { s.updateSpbu(sEdit, sForm); setSEdit(null) } else { s.addSpbu(sForm) }
    setSForm({ label: '', noSpbu: '', nama: '', alamat: '' })
  }
  function editSpbu(item) {
    setSForm({ label: item.label || '', noSpbu: item.noSpbu || '', nama: item.nama || '', alamat: item.alamat || '' })
    setSEdit(item.id)
  }

  async function submitGantiPassword() {
    if (!oldPass || !newPass || !confirmPass) { setPwMsg('Isi semua kolom'); return }
    if (newPass !== confirmPass) { setPwMsg('Password baru tidak sama'); return }
    if (newPass.length < 6) { setPwMsg('Password minimal 6 karakter'); return }
    const ok = await s.changePassword(currentUser.id, oldPass, newPass)
    if (ok) { setPwMsg('✅ Password berhasil diganti'); setOldPass(''); setNewPass(''); setConfirmPass('') }
    else { setPwMsg('❌ Password lama salah') }
  }

  async function submitUser() {
    if (!uForm.username || (!uEdit && !uForm.password)) { setUMsg('Isi username & password'); return }
    if (uEdit) {
      s.updateUser(uEdit, { username: uForm.username, role: uForm.role })
      setUEdit(null)
    } else {
      await s.addUser(uForm.username, uForm.password, uForm.role)
    }
    setUForm({ username: '', password: '', role: 'operator' })
    setUMsg('✅ User disimpan')
  }

  function editUser(item) {
    setUForm({ username: item.username, password: '', role: item.role })
    setUEdit(item.id)
  }

  async function resetUserPw(item) {
    const newPw = prompt(`Reset password untuk ${item.username}? Masukkan password baru (min 6):`)
    if (!newPw || newPw.length < 6) return
    await s.resetUserPassword(item.id, newPw)
    setUMsg(`✅ Password ${item.username} direset`)
  }

  function handleLogout() {
    if (confirm('Logout sekarang?')) s.logout()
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
      <div className="bg-primary text-white rounded-2xl p-4 flex justify-between items-center">
        <div>
          <div className="text-xs opacity-80">Pengaturan</div>
          <div className="font-bold text-lg">Setting</div>
        </div>
        <div className="text-right text-xs opacity-90">
          <div>{currentUser?.username}</div>
          <div className="opacity-70">{currentUser?.role}</div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        <button onClick={() => setTab('produk')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'produk' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Produk</button>
        <button onClick={() => setTab('spbu')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'spbu' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>SPBU</button>
        <button onClick={() => setTab('logo')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'logo' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Logo</button>
        <button onClick={() => setTab('tema')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'tema' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Tema</button>
        <button onClick={() => setTab('akun')} className={`flex-1 min-w-[60px] py-2 rounded-lg text-xs font-medium ${tab === 'akun' ? 'bg-primary text-white' : 'bg-[var(--bg-card)] text-[var(--text-main)]'}`}>Akun</button>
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
            <input placeholder="Label (mis: SPBU S. Parman)" value={sForm.label} onChange={(e) => setSForm({ ...sForm, label: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="No. SPBU" value={sForm.noSpbu} onChange={(e) => setSForm({ ...sForm, noSpbu: e.target.value.replace(/,/g, '.') })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Nama SPBU (struk)" value={sForm.nama} onChange={(e) => setSForm({ ...sForm, nama: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input placeholder="Alamat" value={sForm.alamat} onChange={(e) => setSForm({ ...sForm, alamat: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <div className="flex gap-2 pt-2">
              <button onClick={submitSpbu} className="flex-1 py-3 rounded-xl bg-primary text-white font-bold">{sEdit ? 'SIMPAN' : 'TAMBAH SPBU'}</button>
              {sEdit && <button onClick={() => { setSEdit(null); setSForm({ label:'',noSpbu:'',nama:'',alamat:'' }) }} className="px-4 py-3 rounded-xl bg-gray-200 text-gray-700 font-bold">Batal</button>}
            </div>
          </div>
          <div className="space-y-2">
            {s.spbuList.map(spbu => (
              <div key={spbu.id} className={`card ${s.activeSpbuId === spbu.id ? 'ring-2 ring-primary' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-sm">{spbu.label || spbu.nama}</div>
                    <div className="text-xs text-[var(--text-muted)]">{spbu.noSpbu} · {spbu.alamat}</div>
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
              <label className="flex items-center gap-3"><input type="checkbox" checked={s.autoOpenDrawer !== false} onChange={(e) => s.setAutoOpenDrawer(e.target.checked)} className="w-5 h-5" /><span className="text-sm">Auto Buka Laci (Cash Drawer)</span></label>
              <div className="text-xs text-[var(--text-muted)] mb-1">Ukuran Logo: {s.logoSize || 100}%</div>
              <input type="range" min="50" max="150" step="5" value={s.logoSize || 100} onChange={(e) => s.setLogoSize(Number(e.target.value))} className="w-full" />
            </div>
          )}
        </div>
      )}

      {tab === 'tema' && (
        <div className="card space-y-3">
          <div className="font-bold">Tema Aplikasi</div>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => s.setDarkMode('auto')} className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'auto' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>Auto</button>
            <button onClick={() => s.setDarkMode('light')} className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'light' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>Light</button>
            <button onClick={() => s.setDarkMode('dark')} className={`py-3 rounded-lg text-sm font-medium ${s.darkMode === 'dark' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'}`}>Dark</button>
          </div>
        </div>
      )}

      {tab === 'akun' && (
        <>
          <div className="card space-y-3">
            <div className="font-bold">🔐 Ganti Password</div>
            <input type="password" placeholder="Password lama" value={oldPass} onChange={(e) => setOldPass(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input type="password" placeholder="Password baru (min 6)" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            <input type="password" placeholder="Konfirmasi password baru" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
            {pwMsg && <div className="text-xs text-center">{pwMsg}</div>}
            <button onClick={submitGantiPassword} className="w-full py-3 rounded-xl bg-primary text-white font-bold">Ganti Password</button>
          </div>

          {isMaster && (
            <div className="card space-y-3">
              <div className="font-bold">👥 Kelola User</div>
              <input placeholder="Username" value={uForm.username} onChange={(e) => setUForm({ ...uForm, username: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />
              {!uEdit && <input type="password" placeholder="Password" value={uForm.password} onChange={(e) => setUForm({ ...uForm, password: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]" />}
              <select value={uForm.role} onChange={(e) => setUForm({ ...uForm, role: e.target.value })} className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm bg-[var(--bg-card)]">
                <option value="operator">Operator</option>
                <option value="master">Master</option>
              </select>
              {uMsg && <div className="text-xs text-center">{uMsg}</div>}
              <div className="flex gap-2">
                <button onClick={submitUser} className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold">{uEdit ? 'SIMPAN' : 'TAMBAH USER'}</button>
                {uEdit && <button onClick={() => { setUEdit(null); setUForm({ username:'',password:'',role:'operator' }) }} className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 text-sm font-bold">Batal</button>}
              </div>

              <div className="space-y-2 mt-3">
                {s.users.map(u => (
                  <div key={u.id} className="border border-[var(--border-color)] rounded-xl p-3">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <div className="font-bold text-sm">{u.username}</div>
                        <div className="text-xs text-[var(--text-muted)]">{u.role}{u.id === currentUser?.id ? ' · (kamu)' : ''}</div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => editUser(u)} className="flex-1 py-2 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">✎ Edit</button>
                      <button onClick={() => resetUserPw(u)} className="flex-1 py-2 rounded-lg bg-orange/10 text-orange text-xs font-semibold">🔑 Reset</button>
                      {u.id !== currentUser?.id && (
                        <button onClick={() => { if (confirm(`Hapus user "${u.username}"?`)) s.deleteUser(u.id) }} className="flex-1 py-2 rounded-lg bg-red-100 text-red-600 text-xs font-semibold">🗑️ Hapus</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <button onClick={handleLogout} className="w-full py-3 rounded-xl bg-red-500 text-white font-bold">🚪 Logout</button>
          </div>
        </>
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
            <div className="text-sm space-y-1"><div>SPBU: <b>{s.spbuList.length}</b></div><div>Produk: <b>{s.produkList.length}</b></div><div>User: <b>{s.users.length}</b></div><div>History: <b>{s.history?.length || 0}</b></div></div>
          </div>
        </div>
      )}
    </div>
  )
}
