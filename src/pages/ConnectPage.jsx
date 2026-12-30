import { useState, useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import BluetoothPicker from '../components/BluetoothPicker'

export default function ConnectPage({ onConnect, onDisconnect, onTestPrint, onTestOpenDrawer, printerStatus }) {
  const s = useAppStore()
  const [supported, setSupported] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  useEffect(() => { setSupported('bluetooth' in navigator) }, [])

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-center pt-4 pb-2">
        <img src="./logo-nozel.png" alt="Struk Pertamini" className="w-16 h-16 object-contain" />
      </div>

      {!supported && (
        <div className="bg-red-100 border border-red-300 text-red-700 rounded-xl p-3 text-sm">
          ⚠️ Browser ini nggak support Web Bluetooth. Pakai Chrome Android via HTTPS.
        </div>
      )}

      <div className="card text-center">
        <div className="text-xs text-[var(--text-muted)]">Printer Status</div>
        <div className="font-bold text-lg">
          {s.printerConnected ? s.printerName : 'No Printer Connected'}
        </div>
      </div>

      <div className="card space-y-3">
        <div className="font-bold text-lg">Connection Type</div>
        <div className="grid grid-cols-2 border border-primary rounded-xl overflow-hidden">
          <button onClick={() => s.setConnectionType('bluetooth')}
            className={`py-2 text-sm font-medium ${s.connectionType === 'bluetooth' ? 'bg-primary text-white' : ''}`}>
            Bluetooth
          </button>
          <button onClick={() => s.setConnectionType('usb')}
            className={`py-2 text-sm font-medium ${s.connectionType === 'usb' ? 'bg-primary text-white' : ''}`}>
            USB
          </button>
        </div>

        <div className="font-bold text-lg">Printer Size</div>
        <div className="grid grid-cols-2 border border-primary rounded-xl overflow-hidden">
          <button onClick={() => s.setPrinterSize(58)}
            className={`py-2 text-sm font-medium ${s.printerSize === 58 ? 'bg-primary text-white' : ''}`}>
            58mm
          </button>
          <button onClick={() => s.setPrinterSize(80)}
            className={`py-2 text-sm font-medium ${s.printerSize === 80 ? 'bg-primary text-white' : ''}`}>
            80mm
          </button>
        </div>
      </div>

      <div className="card space-y-3">
        <div>
          <label className="text-xs text-[var(--text-muted)]">Pilih Bluetooth</label>
          <button onClick={() => setShowPicker(true)}
            className="w-full border border-[var(--border-color)] rounded-xl px-3 py-2 mt-1 text-sm text-left flex justify-between items-center">
            <span>{s.printerName || 'Pilih Printer'}</span>
            <span>▾</span>
          </button>
        </div>
        <button onClick={onConnect}
          disabled={!supported || printerStatus === 'scanning' || printerStatus === 'connecting'}
          className="w-full py-3 rounded-xl bg-primary text-white font-medium disabled:opacity-50">
          {printerStatus === 'scanning' ? '🔍 Mencari printer...' :
           printerStatus === 'connecting' ? '⏳ Menyambung...' :
           s.printerConnected ? '✅ Tersambung' : 'Sambung'}
        </button>
        {s.printerConnected && (
          <>
            <div className="flex gap-2">
              <button onClick={onTestPrint} className="flex-1 py-2 rounded-lg bg-gray-200 text-sm">🖨️ Cetak Test</button>
              <button onClick={onDisconnect} className="flex-1 py-2 rounded-lg bg-red-100 text-red-600 text-sm">❌ Putuskan</button>
            </div>
            <button onClick={onTestOpenDrawer} className="w-full py-2 rounded-lg bg-yellow-100 text-yellow-800 text-sm font-medium">
              🔓 Test Buka Laci
            </button>
          </>
        )}
      </div>

      <div className="pt-4 pb-4 text-center">
        <div className="text-xs text-[var(--text-muted)] mb-1">Powered by</div>
        <div className="flex items-center justify-center gap-2">
          <span className="font-bold text-base text-primary">QB Apps</span>
          <span className="text-base text-[var(--text-muted)]">×</span>
          <img src="./logo-deepseek.png" alt="DeepSeek" className="w-5 h-5 object-contain" />
          <span className="font-bold text-base text-primary">DeepSeek</span>
        </div>
      </div>

      {showPicker && <BluetoothPicker onClose={() => setShowPicker(false)} />}
    </div>
  )
}
