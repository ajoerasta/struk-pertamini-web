const ESC = 0x1B, GS = 0x1D, LF = 0x0A
import { textToBytes, cmdInit, cmdAlign, cmdFeed, cmdCut } from './escpos'

const DEFAULT_FOOTER = [
  'Anda mendapat subsidi dari',
  'Pemerintah sebesar Rp [subsidi]',
  '(Perhitungan Subsidi Unaudited',
  'atau Estimasi). Gunakan BBM',
  'Subsidi secara bijak.',
]
const FOOTER_PENUTUP = ['', 'TERIMA KASIH', 'ATAS KUNJUNGAN', 'KE SPBU KAMI']

export function buildStrukEscPosChunksUlakKarang(state, spbu, produk, waktuStr, total) {
  const chunks = []
  const line = s => [...textToBytes(s), LF]
  const cols = state.printerSize === 80 ? 48 : 32
  const pad = l => (l + ' ').padEnd(20, ' ').slice(0, 20)
  const twoColBytes = (l, r) => {
    const gap = Math.max(1, cols - l.length - r.length)
    return line(l + ' '.repeat(gap) + r)
  }
  const noSpbu = String(spbu.noSpbu || '').replace(/,/g, '.')
  const totalSubsidi = (produk?.subsidi || 0) * (state.volume || 0)
  const hargaNormal = (produk?.harga || 0) + (produk?.subsidi || 0)
  const tanpaSubsidi = hargaNormal * (state.volume || 0)
  const hargaJual = produk?.harga || 0

  chunks.push(cmdInit())
  chunks.push(cmdAlign(1))
  chunks.push([GS, 0x21, 0x01])
  chunks.push(line(noSpbu))
  chunks.push([GS, 0x21, 0x00])
  chunks.push(line(spbu.nama))
  chunks.push(line(spbu.alamat))
  chunks.push(cmdAlign(0))
  chunks.push(twoColBytes(`Shift: ${state.shift || ''}`, `No. Trans: ${state.noTrans || ''}`))
  chunks.push(line(`Waktu: ${waktuStr}`))
  chunks.push(line('-'.repeat(cols)))
  if (state.fields.pulau) chunks.push(line(`${pad('Pulau/Pompa')}: ${state.pulau || ''}`))
  if (state.fields.operator) chunks.push(line(`${pad('Operator')}: ${state.operator || ''}`))
  chunks.push(line(`${pad('Jenis BBM')}: ${produk?.nama || ''}`))
  chunks.push(line(`${pad('Volume')}: ${Number(state.volume || 0).toFixed(2)} liter`))
  chunks.push(line('-'.repeat(cols)))
  chunks.push(line('Informasi Harga BBM (Rp/Liter)'))
  chunks.push(line(`${pad('Harga Non Subsidi')}: ${hargaNormal.toLocaleString('en-US')}`))
  chunks.push(line(`${pad('Subsidi Pemerintah')}: ${Number(produk?.subsidi || 0).toLocaleString('en-US')}`))
  chunks.push(line(`${pad('Harga Jual')}: ${hargaJual.toLocaleString('en-US')}`))
  chunks.push(line('-'.repeat(cols)))
  chunks.push(line('Total Penjualan (Rp)'))
  chunks.push(line(`${pad('Tanpa Subsidi')}: ${tanpaSubsidi.toLocaleString('en-US')}`))
  chunks.push(line(`${pad('Subsidi Pemerintah')}: ${totalSubsidi.toLocaleString('en-US')}`))
  chunks.push(line(`${pad('Dibayar Konsumen')}: ${(hargaJual * (state.volume || 0)).toLocaleString('en-US')}`))
  chunks.push(line('-'.repeat(cols)))
  chunks.push(line('CASH'))
  chunks.push(cmdAlign(2))
  chunks.push(line(state.cash ? Number(state.cash).toLocaleString('en-US') : ''))
  chunks.push(cmdAlign(0))
  chunks.push(line('-'.repeat(cols)))
  if (state.fields.noPlat) chunks.push(line(`${pad('No. Plat')}: ${state.noPlat || ''}`))
  if (state.fields.noHp) chunks.push(line(`${pad('No. HP')}: ${state.noHp || ''}`))
  chunks.push(line('-'.repeat(cols)))

  if (state.showAkhiran) {
    const footerLines = spbu.footerMode === 'manual'
      ? (spbu.footerManual || '').split('\n').filter(Boolean)
      : DEFAULT_FOOTER
    chunks.push(cmdAlign(1))
    footerLines.forEach(f => chunks.push(line(f.replace(/\[subsidi\]/g, Number(totalSubsidi).toLocaleString('en-US')))))
    FOOTER_PENUTUP.forEach(f => chunks.push(line(f)))
  }

  chunks.push(cmdFeed(4))
  chunks.push(cmdCut())
  return chunks.map(c => new Uint8Array(c))
}
