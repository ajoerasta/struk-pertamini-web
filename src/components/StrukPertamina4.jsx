import { useAppStore } from '../store/useAppStore'
import LineKV from './LineKV'

const formatRp = (n) => 'Rp. ' + Number(n || 0).toLocaleString('en-US')
const formatLiter = (n) => Number(n || 0).toFixed(3).replace('.', ',')

export default function StrukPertamina4() {
  const s = useAppStore()
  const spbu = s.getActiveSpbu()
  const produk = s.produkList.find(p => p.id === s.selectedProdukId)
  const tpl = s.getActiveTemplate()
  const dt = new Date(s.waktu)
  const waktuStr = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}:${String(dt.getSeconds()).padStart(2,'0')}`
  const total = (produk?.harga || 0) * s.volume
  const widthPx = s.printerSize === 80 ? 400 : 300
  const Hr = () => <div className="border-t border-dashed border-black my-1 w-full" />

  const subsidiText = (str) => str.replace(/\[subsidi\]/g, Number(s.subsidi || 0).toLocaleString('en-US'))

  return (
    <div className="flex justify-center bg-gray-50 py-3">
      <div className="struk-wrap bg-white px-3 py-3 text-black text-[12px] leading-[1.35] shadow-sm"
        style={{ width: widthPx + 'px', maxWidth: '100%' }}>
        {s.showLogo && tpl?.logo && tpl.logo !== 'Tanpa Logo' && (
          <div className="flex justify-center items-center gap-2 mb-1">
            <svg viewBox="0 0 40 24" className="w-7 h-4">
              <polygon points="4,20 14,4 20,4 10,20" fill="#000"/>
              <polygon points="14,20 24,4 30,4 20,20" fill="#000"/>
            </svg>
            <span className="font-bold tracking-wider text-[13px]">{tpl.logo.toUpperCase()}</span>
          </div>
        )}
        {tpl?.header?.filter(Boolean).map((h, i) => (
          <div key={i} className={tpl.headerAlign === 'Kiri' ? 'text-left' : tpl.headerAlign === 'Kanan' ? 'text-right' : 'text-center'}>{h}</div>
        ))}
        <div className="text-center font-bold leading-none tracking-tight mb-1"
          style={{ fontFamily: '"Oswald", sans-serif', fontSize: '28px', transform: 'scaleX(0.85)' }}>
          {spbu.noSpbu}
        </div>
        <div className="text-center font-bold text-[13px]">{spbu.nama}</div>
        <div className="text-center text-[12px]">{spbu.alamat}</div>
        <div className="flex justify-between w-full mt-1">
          <span>Shift: {s.shift || ''}</span>
          <span className="text-right">No. Trans: {s.noTrans || ''}</span>
        </div>
        {s.fields.tanggal && <div>Waktu: {waktuStr}</div>}
        <Hr />
        {s.fields.pulau && <LineKV label="Pulau/Pompa" value={s.pulau || ''} />}
        <LineKV label="Nama Produk" value={produk?.nama || ''} />
        <LineKV label="Harga/Liter" value={formatRp(produk?.harga || 0)} />
        <LineKV label="Volume" value={`(L) ${formatLiter(s.volume)}`} />
        <LineKV label="Total Harga" value={formatRp(total)} />
        {s.fields.operator && <LineKV label="Operator" value={s.operator || ''} />}
        <Hr />
        <div>CASH</div>
        <div className="w-full text-right">{s.cash ? Number(s.cash).toLocaleString('en-US') : ''}</div>
        {s.editCashChange && (
          <>
            <div>CHANGE</div>
            <div className="w-full text-right">{s.change ? Number(s.change).toLocaleString('en-US') : ''}</div>
          </>
        )}
        <Hr />
        {s.fields.noPlat && <LineKV label="No. Plat" value={s.noPlat || ''} />}
        {s.fields.odo && <LineKV label="Odo/No. HP" value={s.odo || ''} />}
        <Hr />
        {s.showAkhiran && tpl?.footer?.filter(Boolean).map((f, i) => (
          <div key={i} className={tpl.footerAlign === 'Kiri' ? 'text-left' : tpl.footerAlign === 'Kanan' ? 'text-right' : 'text-center'}>
            {subsidiText(f)}
          </div>
        ))}
      </div>
    </div>
  )
}
