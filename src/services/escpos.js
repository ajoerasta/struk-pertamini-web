const ESC = 0x1B, GS = 0x1D, LF = 0x0A
export const textToBytes = (s) => { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 0xFF); return b }
export const cmdInit = () => [ESC, 0x40]
export const cmdAlign = (n) => [ESC, 0x61, n]
export const cmdBold = (on) => [ESC, 0x45, on ? 1 : 0]
export const cmdSize = (w, h) => [GS, 0x21, (w ? 0x10 : 0) | (h ? 0x01 : 0)]
export const cmdFeed = (n = 1) => [ESC, 0x64, n]
export const cmdCut = () => [GS, 0x56, 0x00]

// ESC ! mode: bold (0x08) + double height (0x10) + fontB (0x01) + doubleW (0x20)
export const cmdEscMode = (bold, doubleH, fontB, doubleW) =>
  [ESC, 0x21, (bold ? 0x08 : 0) | (doubleH ? 0x10 : 0) | (fontB ? 0x01 : 0) | (doubleW ? 0x20 : 0)]

export function buildStrukEscPos(state, spbu, produk, waktuStr, total, template) {
  const bytes = []
  const push = a => bytes.push(...a)
  const line = s => { push(textToBytes(s)); push([LF]) }
  const cols = state.printerSize === 80 ? 48 : 32
  const pad = l => (l + ' ').padEnd(12, ' ').slice(0, 12)
  const twoCol = (l, r) => { const gap = Math.max(1, cols - l.length - r.length); line(l + ' '.repeat(gap) + r) }

  const noSpbu = String(spbu.noSpbu || '').replace(/\./g, ',')

  push(cmdInit())
  if (state.showLogo && template?.logo && template.logo !== 'Tanpa Logo') {
    push(cmdAlign(1)); line('// ' + template.logo.toUpperCase())
  }
  if (template?.header) {
    push(cmdAlign(template.headerAlign === 'Kiri' ? 0 : template.headerAlign === 'Kanan' ? 2 : 1))
    template.header.forEach(h => h && line(h))
  }

  // NOMOR SPBU — ESC ! 0x18 (bold + double height)
  push(cmdAlign(1), cmdEscMode(true, true, false, false))
  line(noSpbu)
  push(cmdEscMode(false, false, false, false))
  line(spbu.nama)
  line(spbu.alamat)

  push(cmdAlign(0))
  twoCol(`Shift: ${state.shift || ''}`, `No. Trans: ${state.noTrans || ''}`)
  line(`Waktu: ${waktuStr}`)
  line('-'.repeat(cols))

  if (state.fields.pulau) line(`${pad('Pulau/Pompa')}: ${state.pulau || ''}`)
  line(`${pad('Nama Produk')}: ${produk?.nama || ''}`)
  line(`${pad('Harga/Liter')}: Rp. ${Number(produk?.harga || 0).toLocaleString('en-US')}`)
  line(`${pad('Volume')}: (L) ${Number(state.volume || 0).toFixed(3).replace('.', ',')}`)
  line(`${pad('Total Harga')}: Rp. ${Number(total || 0).toLocaleString('en-US')}`)
  if (state.fields.operator) line(`${pad('Operator')}: ${state.operator || ''}`)
  line('-'.repeat(cols))

  line('CASH'); push(cmdAlign(2)); line(state.cash ? Number(state.cash).toLocaleString('en-US') : '')
  if (state.editCashChange) { push(cmdAlign(0)); line('CHANGE'); push(cmdAlign(2)); line(state.change ? Number(state.change).toLocaleString('en-US') : '') }
  push(cmdAlign(0)); line('-'.repeat(cols))

  if (state.fields.noPlat) line(`${pad('No. Plat')}: ${state.noPlat || ''}`)
  if (state.fields.odo) line(`${pad('Odo/No. HP')}: ${state.odo || ''}`)
  line('-'.repeat(cols))

  if (state.showAkhiran && template?.footer) {
    push(cmdAlign(template.footerAlign === 'Kiri' ? 0 : template.footerAlign === 'Kanan' ? 2 : 1))
    template.footer.forEach(f => { if (!f) return; line(f.replace(/\[subsidi\]/g, Number(state.subsidi || 0).toLocaleString('en-US'))) })
  }
  push(cmdFeed(4), cmdCut())
  return new Uint8Array(bytes)
}
