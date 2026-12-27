import { useAppStore } from '../store/useAppStore'

const FOOTER = ['Anda mendapat subsidi dari','Pemerintah sebesar Rp [subsidi]','(Perhitungan Subsidi Unaudited','atau Estimasi). Gunakan BBM','Subsidi secara bijak.']
const PENUTUP = ['', 'TERIMA KASIH', 'ATAS KUNJUNGAN', 'KE SPBU KAMI']

export default function StrukUlakKarang() {
  const s = useAppStore()
  const spbu = s.getActiveSpbu()
  const produk = s.produkList.find(p => p.id === s.selectedProdukId)
  const dt = new Date(s.waktu)
  const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
  const widthPx = s.printerSize === 80 ? 400 : 300
  const totalSubsidi = (produk?.subsidi || 0) * (s.volume || 0)
  const subsidiText = (str) => str.replace(/\[subsidi\]/g, Number(totalSubsidi).toLocaleString('en-US'))
  const noSpbuFmt = String(spbu.noSpbu || '').replace(/,/g, '.')
  const logoH = Math.round(40 * ((s.logoSize || 100) / 100))
  const hargaNormal = (produk?.harga || 0) + (produk?.subsidi || 0)
  const tanpaSubsidi = hargaNormal * s.volume
  const hargaJual = produk?.harga || 0
  const cols = s.printerSize === 80 ? 48 : 32
  const pad = l => (l + ' ').padEnd(12, ' ').slice(0, 12)
  const padL = l => (l + ' ').padEnd(19, ' ').slice(0, 19)
  const padRight = (l, r) => { const gap = Math.max(1, cols - l.length - r.length); return l + ' '.repeat(gap) + r }
  const RowMoney = ({ label, val }) => {
    const l = `${padL(label)}: `
    const r = Number(val || 0).toLocaleString('en-US')
    const moneyCols = cols - 3
    const gap = Math.max(1, moneyCols - l.length - r.length)
    return <div>{l + ' '.repeat(gap) + r}</div>
  }
  const Hr = () => <div className="text-black">{'-'.repeat(cols)}</div>

  return (
    <div className="flex justify-center bg-gray-50 py-3">
      <div className="struk-wrap bg-white px-2 py-2 text-black shadow-sm" style={{ width: widthPx + 'px', maxWidth: '100%', fontFamily: '"CorpoMono", "Courier New", monospace', fontSize: '12px', lineHeight: '1.35', whiteSpace: 'pre-wrap' }}>
        {s.showLogo && <div className="flex justify-center mb-1"><img src="./logo-pertamina.png" alt="Logo" className="object-contain" style={{ height: logoH + 'px' }} /></div>}
        <div className="text-center font-bold" style={{ fontSize: '24px', lineHeight: '1' }}>{noSpbuFmt}</div>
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
        <RowMoney label="Harga Non Subsidi" val={hargaNormal} />
        <RowMoney label="Subsidi Pemerintah" val={Number(produk?.subsidi || 0)} />
        <RowMoney label="Harga Jual" val={hargaJual} />
        <Hr />
        <div>Total Penjualan (Rp)</div>
        <RowMoney label="Tanpa Subsidi" val={tanpaSubsidi} />
        <RowMoney label="Subsidi Pemerintah" val={totalSubsidi} />
        <RowMoney label="Dibayar Konsumen" val={hargaJual * s.volume} />
        <Hr />
        <div>CASH</div>
        <div className="text-right">{s.cash ? Number(s.cash).toLocaleString('en-US') : ''}</div>
        <Hr />
        {s.fields.noPlat && <div>{`${pad('No. Plat')}: ${s.noPlat || ''}`}</div>}
        {s.fields.noHp && <div>{`${pad('No. HP')}: ${s.noHp || ''}`}</div>}
        {(s.fields.noPlat || s.fields.noHp) && <Hr />}
        {s.showAkhiran && FOOTER.map((f, i) => <div key={i} className="text-center">{subsidiText(f)}</div>)}
        {PENUTUP.map((f, i) => <div key={`p-${i}`} className="text-center">{f}</div>)}
      </div>
    </div>
  )
}
