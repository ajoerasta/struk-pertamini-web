import { useAppStore } from '../store/useAppStore'

const formatRp = (n) => 'Rp. ' + Number(n || 0).toLocaleString('en-US')
const formatLiter = (n) => Number(n || 0).toFixed(3).replace('.', ',')

const DEFAULT_FOOTER = [
  'Anda mendapat subsidi dari',
  'Pemerintah sebesar Rp [subsidi]',
  '(Perhitungan Subsidi Unaudited',
  'atau Estimasi). Gunakan BBM',
  'Subsidi secara bijak.',
]

export default function StrukPertamina4() {
  const s = useAppStore()
  const spbu = s.getActiveSpbu()
  const produk = s.produkList.find(p => p.id === s.selectedProdukId)
  const dt = new Date(s.waktu)
  const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
  const total = (produk?.harga || 0) * s.volume
  const widthPx = s.printerSize === 80 ? 400 : 300
  const totalSubsidi = (produk?.subsidi || 0) * (s.volume || 0)
  const subsidiText = (str) => str.replace(/\[subsidi\]/g, Number(totalSubsidi).toLocaleString('en-US'))
  const noSpbuFmt = String(spbu.noSpbu || '').replace(/,/g, '.')
  const logoH = Math.round(40 * ((s.logoSize || 100) / 100))

  // Layout S. Parman
  const hargaNormal = (produk?.harga || 0) + (produk?.subsidi || 0)
  const tanpaSubsidi = hargaNormal * s.volume
  const hargaJual = produk?.harga || 0

  const footerLines = spbu.footerMode === 'manual'
    ? (spbu.footerManual || '').split('\n').filter(Boolean)
    : DEFAULT_FOOTER

  const cols = s.printerSize === 80 ? 48 : 32
  const pad = l => (l + ' ').padEnd(20, ' ').slice(0, 20)
  const padRight = (l, r) => {
    const gap = Math.max(1, cols - l.length - r.length)
    return l + ' '.repeat(gap) + r
  }
  const Hr = () => <div className="text-black">{'-'.repeat(cols)}</div>

  return (
    <div className="flex justify-center bg-gray-50 py-3">
      <div
        className="struk-wrap bg-white px-2 py-2 text-black shadow-sm"
        style={{
          width: widthPx + 'px',
          maxWidth: '100%',
          fontFamily: '"CorpoMono", "Courier New", monospace',
          fontSize: '12px',
          lineHeight: '1.35',
          whiteSpace: 'pre-wrap',
        }}
      >
        {s.showLogo && (
          <div className="flex justify-center mb-1">
            <img src="./logo-pertamina.png" alt="Logo" className="object-contain" style={{ height: logoH + 'px' }} />
          </div>
        )}
        <div className="text-center font-bold" style={{ fontSize: '24px', lineHeight: '1' }}>
          {noSpbuFmt}
        </div>
        <div className="text-center font-bold">{spbu.nama}</div>
        <div className="text-center">{spbu.alamat}</div>
        <div>{padRight(`Shift: ${s.shift || ''}`, `No. Trans: ${s.noTrans || ''}`)}</div>
        {s.fields.tanggal && <div>{`Waktu: ${waktuStr}`}</div>}
        <Hr />
        {s.fields.pulau && <div>{`${pad('Pulau/Pompa')}: ${s.pulau || ''}`}</div>}
        {s.fields.operator && <div>{`${pad('Operator')}: ${s.operator || ''}`}</div>}
        <div>{`${pad('Jenis BBM')}: ${produk?.nama || ''}`}</div>
        <div>{`${pad('Volume')}: ${Number(s.volume || 0).toFixed(2)} liter`}</div>
        <Hr />
        <div>Informasi Harga BBM (Rp/Liter)</div>
        <div>{`${pad('Harga Non Subsidi')}: ${hargaNormal.toLocaleString('en-US')}`}</div>
        <div>{`${pad('Subsidi Pemerintah')}: ${Number(produk?.subsidi || 0).toLocaleString('en-US')}`}</div>
        <div>{`${pad('Harga Jual')}: ${hargaJual.toLocaleString('en-US')}`}</div>
        <Hr />
        <div>Total Penjualan (Rp)</div>
        <div>{`${pad('Tanpa Subsidi')}: ${tanpaSubsidi.toLocaleString('en-US')}`}</div>
        <div>{`${pad('Subsidi Pemerintah')}: ${totalSubsidi.toLocaleString('en-US')}`}</div>
        <div>{`${pad('Dibayar Konsumen')}: ${(hargaJual * s.volume).toLocaleString('en-US')}`}</div>
        <Hr />
        <div>CASH</div>
        <div className="text-right">{s.cash ? Number(s.cash).toLocaleString('en-US') : ''}</div>
        <Hr />
        {s.fields.noPlat && <div>{`${pad('No. Plat')}: ${s.noPlat || ''}`}</div>}
        {s.fields.noHp && <div>{`${pad('No. HP')}: ${s.noHp || ''}`}</div>}
        <Hr />
        {s.showAkhiran && footerLines.map((f, i) => (
          <div key={i} className="text-center">{subsidiText(f)}</div>
        ))}
      </div>
    </div>
  )
}
