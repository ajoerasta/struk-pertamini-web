import { useAppStore } from '../store/useAppStore'

export default function HistoryPage({ onLoadToForm, onReprint }) {
  const s = useAppStore()
  const history = s.history || []

  function handleReprint(item) {
    if (onReprint) onReprint(item)
  }

  function handleEdit(item) {
    if (onLoadToForm) onLoadToForm(item)
  }

  function formatDate(iso) {
    const d = new Date(iso)
    return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
  }

  if (history.length === 0) {
    return (
      <div className="p-4">
        <div className="bg-primary text-white rounded-2xl p-4 mb-4">
          <div className="text-xs opacity-80">Riwayat</div>
          <div className="font-bold text-lg">Belum ada transaksi</div>
        </div>
        <div className="card text-center text-gray-500 py-12">
          Belum ada transaksi yang tercatat.
          <br />Setelah cetak struk, transaksi akan muncul di sini.
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="bg-primary text-white rounded-2xl p-4 flex justify-between items-center">
        <div>
          <div className="text-xs opacity-80">Riwayat Transaksi</div>
          <div className="font-bold text-lg">{history.length} transaksi</div>
        </div>
        <button onClick={() => { if (confirm('Hapus semua history?')) s.clearHistory() }}
          className="bg-white/20 text-white rounded-lg px-3 py-1 text-sm">
          🗑️ Clear
        </button>
      </div>

      {history.map(item => {
        const d = item.data || {}
        return (
          <div key={item.id} className="card space-y-2">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="font-bold text-sm">{d.spbuNama || 'SPBU'}</div>
                <div className="text-xs text-gray-500">{formatDate(item.createdAt)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500">No. Trans</div>
                <div className="font-mono text-sm">{d.noTrans || '-'}</div>
              </div>
            </div>
            <div className="flex justify-between text-sm border-t pt-2">
              <div>
                <div className="text-xs text-gray-500">Produk</div>
                <div className="font-medium">{d.produkNama || '-'}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Volume</div>
                <div className="font-medium">{Number(d.volume || 0).toFixed(3)} L</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500">Total</div>
                <div className="font-bold text-green-600">Rp {Number(d.cash || 0).toLocaleString('en-US')}</div>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => handleReprint(item)}
                className="flex-1 py-2 rounded-lg bg-primary text-white text-sm font-medium">
                🖨️ Print Ulang
              </button>
              <button onClick={() => handleEdit(item)}
                className="flex-1 py-2 rounded-lg bg-orange/15 text-orange text-sm font-medium">
                ✎ Edit
              </button>
              <button onClick={() => { if (confirm('Hapus transaksi ini?')) s.deleteHistory(item.id) }}
                className="px-3 py-2 rounded-lg bg-red-100 text-red-600 text-sm">
                ✕
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
