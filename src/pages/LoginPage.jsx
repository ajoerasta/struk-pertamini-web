import { useState, useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

export default function LoginPage() {
  const login = useAppStore(s => s.login)
  const initAuth = useAppStore(s => s.initAuth)
  const authReady = useAppStore(s => s.authReady)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => { initAuth() }, [initAuth])

  async function submit() {
    if (!username.trim() || !password.trim()) { setErr('Isi username & password'); return }
    setErr('')
    setLoading(true)
    const ok = await login(username.trim(), password)
    setLoading(false)
    if (!ok) setErr('Username atau password salah')
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <div className="text-lg mb-2">Memuat...</div>
          <div className="text-xs text-white/50">Inisialisasi akun</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-6"
      style={{ background: 'radial-gradient(circle at 20% 10%, #5b21b6 0%, transparent 45%), radial-gradient(circle at 80% 90%, #3b0764 0%, transparent 50%), linear-gradient(160deg, #0b0614 0%, #050507 60%, #000 100%)' }}>
      <div className="flex justify-center mb-6">
        <img src="./logo-nozel.png" alt="Logo" className="w-20 h-20 object-contain" />
      </div>
      <div className="text-3xl font-extrabold bg-gradient-to-r from-white to-teal-300 bg-clip-text text-transparent text-center">
        Struk Pertamini
      </div>
      <div className="text-sm text-white/55 mt-1 mb-8 text-center">
        Masuk untuk mulai cetak struk
      </div>

      <div className="mb-4">
        <label className="block text-xs text-white/65 mb-1.5 font-medium">Username</label>
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Masukkan username" autoComplete="username"
          className="w-full bg-white/5 border border-teal-400/30 rounded-xl px-4 py-3.5 text-sm text-white placeholder-white/30 outline-none focus:border-teal-400" />
      </div>

      <div className="mb-4">
        <label className="block text-xs text-white/65 mb-1.5 font-medium">Password</label>
        <div className="relative">
          <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Masukkan password" autoComplete="current-password"
            className="w-full bg-white/5 border border-teal-400/30 rounded-xl px-4 py-3.5 pr-12 text-sm text-white placeholder-white/30 outline-none focus:border-teal-400" />
          <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 text-lg">
            {showPw ? '🙈' : '👁'}
          </button>
        </div>
      </div>

      {err && <div className="text-red-400 text-xs mb-3">{err}</div>}

      <button onClick={submit} disabled={loading}
        className="w-full py-3.5 rounded-xl font-bold text-white disabled:opacity-60 active:scale-[0.98] transition"
        style={{ background: 'linear-gradient(90deg,#14b8a6,#2DD4BF)', boxShadow: '0 8px 24px rgba(45,212,191,.45)' }}>
        {loading ? 'Memproses...' : 'Masuk'}
      </button>

      <div className="text-center text-xs text-white/40 mt-6">
        Default: admin / admin123
      </div>
    </div>
  )
}
