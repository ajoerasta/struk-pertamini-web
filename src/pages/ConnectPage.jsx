import { useState, useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import BluetoothPicker from '../components/BluetoothPicker'

export default function ConnectPage({ onConnect, onDisconnect, onTestPrint, onTestBox, onTestBoxChunked, printerStatus }) {
  const s = useAppStore()
  const [supported, setSupported] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  useEffect(() => { setSupported('bluetooth' in navigator) }, [])

  return (
    <div className="p-4 space-y-4">
      <div className="rounded-2xl p-4 flex items-center gap-3 text-white bg-primary shadow-lg">
        <div className="text-2xl">☰</div>
        <div>
          <div className="text-xs opacity-80">Printer Status</div>
          <div className="font-bold text-lg">
            {s.printerConnected ? s.printerName : 'No Printer Connected'}
          </div>
        </div>
      </div>

      {!supported && (
        <div className="bg-red-100 border border-red-300 text-red-700 rounded-xl p-3 text-sm">
          ⚠️ Browser ini nggak support Web Bluetooth. Pakai Chrome Android via HTTPS.
        </div>
      )}

      <div className="card bg-[#f3f0fa] flex justify-center py-6">
        <div className="w-24 h-24 rounded-full bg-white shadow flex flex-col items-center justify-center text-center">
          <div className="text-sm font-bold text-primary">Struk</div>
          <div className="text-xs text-orange">Pertamini</div>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="font-bold text-lg">Connection Type</div>
        <div className="grid grid-cols-2 border border-primary rounded-xl overflow-hidden">
          <button onClick={() => s.setConnectionType('bluetooth')}
            className={`py-2 text-sm font-medium ${s.connectionType === 'bluetooth' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
            Bluetooth
          </button>
          <button onClick={() => s.setConnectionType('usb')}
            className={`py-2 text-sm font-medium ${s.connectionType === 'usb' ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
            USB
          </button>
        </div>

        <div className="font-bold text-lg">Printer Size</div>
        <div className="grid grid-cols-2 border border-primary rounded-xl overflow-hidden">
          <button onClick={() => s.setPrinterSize(58)}
            className={`py-2 text-sm font-medium ${s.printerSize === 58 ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
            58mm
          </button>
          <button onClick={() => s.setPrinterSize(80)}
            className={`py-2 text-sm font-medium ${s.printerSize === 80 ? 'bg-primary text-white' : 'bg-white text-gray-700'}`}>
            80mm
          </button>
        </div>
      </div>

      <div className="card space-y-3">
        <div>
          <label className="text-xs text-gray-500">Pilih Bluetooth</label>
          <button onClick={() => setShowPicker(true)}
            className="w-full border border-gray-400 rounded-xl px-3 py-2 mt-1 text-sm text-left flex justify-between items-center">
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
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button onClick={onTestPrint} className="flex-1 py-2 rounded-lg bg-gray-200 text-sm">🖨️ Cetak Test</button>
              <button onClick={onDisconnect} className="flex-1 py-2 rounded-lg bg-red-100 text-red-600 text-sm">❌ Putuskan</button>
            </div>
            <button onClick={onTestBox} className="w-full py-2 rounded-lg bg-blue-100 text-blue-800 text-sm font-medium">
              ⬛ Test Kotak Hitam 17 byte (Raster)
            </button>
            <button onClick={onTestBoxChunked} className="w-full py-2 rounded-lg bg-purple-100 text-purple-800 text-sm font-medium">
              ⬛ Test Kotak Hitam Chunked (per 5 byte)
            </button>
          </div>
        )}
      </div>

      {showPicker && <BluetoothPicker onClose={() => setShowPicker(false)} />}
    </div>
  )
}
