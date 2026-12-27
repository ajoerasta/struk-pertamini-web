import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { printer } from '../services/printerService'

export default function BluetoothPicker({ onClose }) {
  const s = useAppStore()
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')
  const lastPrinter = printer.getLastPrinter()

  async function handleScan() {
    setScanning(true)
    setError('')
    try {
      const name = await printer.connect()
      useAppStore.setState({ printerName: name, printerConnected: true })
      onClose()
    } catch (err) {
      if (err.name === 'NotFoundError') {
        setError('Dibatalkan')
      } else {
        setError('Gagal: ' + err.message)
      }
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-[200] flex items-end backdrop-blur-sm"
         onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full bg-[var(--bg-card)] rounded-t-3xl overflow-hidden pb-6 animate-slide-up">

        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute inset-0 rounded-full bg-teal-400/30 animate-ping" />
              <div className="relative w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-2xl">
                🛜
              </div>
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-[var(--text-main)]">Sambungkan Printer</div>
              <div className="text-xs text-[var(--text-muted)]">Pilih printer Bluetooth</div>
            </div>
            <button onClick={onClose}
              className="w-9 h-9 rounded-full bg-[var(--bg-app)] flex items-center justify-center text-[var(--text-muted)]">
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pt-4 space-y-3">

          {lastPrinter && !scanning && (
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 p-3 flex items-center gap-3">
              <div className="text-2xl">🖨️</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-[var(--text-main)] truncate">{lastPrinter}</div>
                <div className="text-[10px] text-teal-400">Terakhir dipakai</div>
              </div>
              <span className="text-teal-400 text-lg">✓</span>
            </div>
          )}

          {s.printerConnected && (
            <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-3 flex items-center gap-3">
              <div className="text-2xl">✅</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-[var(--text-main)] truncate">{s.printerName}</div>
                <div className="text-[10px] text-green-400">Tersambung</div>
              </div>
            </div>
          )}

          {scanning && (
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-app)] p-3 text-center space-y-1">
              <div className="text-sm text-[var(--text-main)]">⏳ Membuka pemindai Bluetooth...</div>
              <div className="text-xs text-[var(--text-muted)]">👆 Pilih printer di daftar yang muncul</div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          <button
            onClick={handleScan}
            disabled={scanning}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-400 to-teal-600 text-white font-bold text-base shadow-lg shadow-teal-500/30 disabled:opacity-60 active:scale-[0.98] transition">
            {scanning ? '⏳ Mencari printer...' : '🔍 Cari Printer Baru'}
          </button>

          <button onClick={onClose}
            className="w-full py-3 rounded-2xl bg-[var(--bg-app)] text-[var(--text-muted)] font-medium">
            Batal
          </button>
        </div>
      </div>
    </div>
  )
}
