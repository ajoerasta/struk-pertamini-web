import { useAppStore } from '../store/useAppStore'

export default function BluetoothPicker({ onClose }) {
  const s = useAppStore()

  // Daftar device dari navigator.bluetooth (udah pernah dipasangin di HP)
  // Catatan: Web Bluetooth nggak bisa enumerate device otomatis tanpa permission
  // Kita tampilkan daftar dummy + tombol scan
  const devices = [
    { name: 'RPP02N', id: 'rpp1' },
    { name: 'RPP02N', id: 'rpp2' },
    { name: 'K12', id: 'k12' },
  ]

  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex items-end">
      <div className="w-full bg-white rounded-t-2xl overflow-hidden pb-6">
        <div className="bg-[#3b55d9] text-white px-5 py-4">
          <div className="text-2xl font-bold">Pilih Bluetooth</div>
        </div>

        <div className="px-5 py-3 border-b text-gray-600">Perangkat yg terpasang</div>

        {devices.map(d => (
          <button key={d.id}
            onClick={() => { s.setPrinter(d.name, true); onClose() }}
            className="w-full flex justify-between items-center px-5 py-4 border-b">
            <span>{d.name}</span>
            <span className="text-gray-400">›</span>
          </button>
        ))}

        <div className="p-4 flex justify-end">
          <button onClick={onClose} className="text-[#3b55d9] font-bold px-4 py-2">BATAL</button>
        </div>
      </div>
    </div>
  )
}
