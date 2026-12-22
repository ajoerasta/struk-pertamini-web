const ESC = 0x1B, GS = 0x1D, LF = 0x0A
export const textToBytes = (s) => { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 0xFF); return b }
export const cmdInit = () => [ESC, 0x40]
export const cmdAlign = (n) => [ESC, 0x61, n]
export const cmdBold = (on) => [ESC, 0x45, on ? 1 : 0]
export const cmdSize = (w, h) => [GS, 0x21, (w ? 0x10 : 0) | (h ? 0x01 : 0)]
export const cmdFeed = (n = 1) => [ESC, 0x64, n]
export const cmdCut = () => [GS, 0x56, 0x00]

// Return array of chunks (Uint8Array) supaya bisa dikirim dengan delay
export function buildStrukEscPosChunks(state, spbu, produk, waktuStr, total, template) {
  const chunks = []
  const line = s => [...textToBytes(s), LF]
  const cols = state.printerSize === 80 ? 48 : 32
  const pad = l => (l + ' ').padEnd(12, ' ').slice(0, 12)
  const twoColBytes = (l, r) => {
    const gap = Math.max(1, cols - l.length - r.length)
    return line(l + ' '.repeat(gap) + r)
  }

  const noSpbu = String(spbu.noSpbu || '')

  chunks.push(cmdInit())

  if (state.showLogo && template?.logo && template.logo !== 'Tanpa Logo') {
    chunks.push(cmdAlign(1))
    chunks.push(line('// ' + template.logo.toUpperCase()))
  }
  if (template?.header) {
    chunks.push(cmdAlign(template.headerAlign === 'Kiri' ? 0 : template.headerAlign === 'Kanan' ? 2 : 1))
    template.header.forEach(h => { if (h) chunks.push(line(h)) })
  }

  // NOMOR SPBU — GS! 0x01 (double height)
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
  chunks.push(line(`${pad('Nama Produk')}: ${produk?.nama || ''}`))
  chunks.push(line(`${pad('Harga/Liter')}: Rp. ${Number(produk?.harga || 0).toLocaleString('en-US')}`))
  chunks.push(line(`${pad('Volume')}: (L) ${Number(state.volume || 0).toFixed(3).replace('.', ',')}`))
  chunks.push(line(`${pad('Total Harga')}: Rp. ${Number(total || 0).toLocaleString('en-US')}`))
  if (state.fields.operator) chunks.push(line(`${pad('Operator')}: ${state.operator || ''}`))
  chunks.push(line('-'.repeat(cols)))

  chunks.push(line('CASH'))
  chunks.push(cmdAlign(2))
  chunks.push(line(state.cash ? Number(state.cash).toLocaleString('en-US') : ''))
  if (state.editCashChange) {
    chunks.push(cmdAlign(0))
    chunks.push(line('CHANGE'))
    chunks.push(cmdAlign(2))
    chunks.push(line(state.change ? Number(state.change).toLocaleString('en-US') : ''))
  }
  chunks.push(cmdAlign(0))
  chunks.push(line('-'.repeat(cols)))

  if (state.fields.noPlat) chunks.push(line(`${pad('No. Plat')}: ${state.noPlat || ''}`))
  if (state.fields.odo) chunks.push(line(`${pad('Odo/No. HP')}: ${state.odo || ''}`))
  chunks.push(line('-'.repeat(cols)))

  if (state.showAkhiran && template?.footer) {
    chunks.push(cmdAlign(template.footerAlign === 'Kiri' ? 0 : template.footerAlign === 'Kanan' ? 2 : 1))
    template.footer.forEach(f => { if (f) chunks.push(line(f.replace(/\[subsidi\]/g, Number(state.subsidi || 0).toLocaleString('en-US')))) })
  }

  chunks.push(cmdFeed(4))
  chunks.push(cmdCut())

  // Convert tiap chunk jadi Uint8Array
  return chunks.map(c => new Uint8Array(c))
}

// Fallback buat mode lama
export function buildStrukEscPos(state, spbu, produk, waktuStr, total, template) {
  const chunks = buildStrukEscPosChunks(state, spbu, produk, waktuStr, total, template)
  const totalLen = chunks.reduce((a, c) => a + c.length, 0)
  const out = new Uint8Array(totalLen)
  let offset = 0
  for (const c of chunks) { out.set(c, offset); offset += c.length }
  return out
}
