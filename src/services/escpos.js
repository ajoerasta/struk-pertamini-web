const ESC = 0x1B, GS = 0x1D, LF = 0x0A
export const textToBytes = (s) => { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 0xFF); return b }
export const cmdInit = () => [ESC, 0x40]
export const cmdAlign = (n) => [ESC, 0x61, n]
export const cmdBold = (on) => [ESC, 0x45, on ? 1 : 0]
export const cmdSize = (w, h) => [GS, 0x21, (w ? 0x10 : 0) | (h ? 0x01 : 0)]
export const cmdFeed = (n = 1) => [ESC, 0x64, n]
export const cmdCut = () => [GS, 0x56, 0x00]

const DEFAULT_FOOTER = [
  'Anda mendapat subsidi dari',
  'Pemerintah sebesar Rp [subsidi]',
  '(Perhitungan Subsidi Unaudited',
  'atau Estimasi). Gunakan BBM',
  'Subsidi secara bijak.',
]

export function buildStrukEscPosChunks(state, spbu, produk, waktuStr, total) {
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
    footerLines.forEach(f => {
      chunks.push(line(f.replace(/\[subsidi\]/g, Number(totalSubsidi).toLocaleString('en-US'))))
    })
  }

  chunks.push(cmdFeed(4))
  chunks.push(cmdCut())
  return chunks.map(c => new Uint8Array(c))
}

export function buildStrukEscPos(state, spbu, produk, waktuStr, total) {
  const chunks = buildStrukEscPosChunks(state, spbu, produk, waktuStr, total)
  const totalLen = chunks.reduce((a, c) => a + c.length, 0)
  const out = new Uint8Array(totalLen)
  let offset = 0
  for (const c of chunks) { out.set(c, offset); offset += c.length }
  return out
}
