import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { printer } from '../services/printerService'

export default function BluetoothPicker({ onClose }) {
  const s = useAppStore()
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')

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
    <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
      <div className="w-full bg-white rounded-t-2xl overflow-hidden pb-6">
        <div className="bg-[#3b55d9] text-white px-5 py-4">
          <div className="text-2xl font-bold">Pilih Bluetooth</div>
        </div>

        <div className="px-5 py-3 border-b text-gray-600">Perangkat yang terpasang</div>

        {s.printerName && (
          <div className="px-5 py-4 border-b flex justify-between items-center">
            <span>{s.printerName}</span>
            <span className="text-xs text-green-600">✅ Tersambung</span>
          </div>
        )}

        {error && (
          <div className="px-5 py-3 text-red-600 text-sm">{error}</div>
        )}

        <div className="p-4 space-y-2">
          <button onClick={handleScan} disabled={scanning}
            className="w-full py-3 rounded-xl bg-primary text-white font-medium disabled:opacity-50">
            {scanning ? '🔍 Mencari printer...' : '🔗 Scan Printer Baru'}
          </button>
          <button onClick={onClose}
            className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-medium">
            BATAL
          </button>
        </div>
      </div>
    </div>
  )
}
