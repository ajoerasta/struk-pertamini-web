export async function renderStrukToRaster(state, spbu, produk, waktuStr, total, template) {
  const cols = state.printerSize === 80 ? 48 : 32
  const lineHeight = 22
  const padding = 12
  const fontSize = state.printerSize === 80 ? 20 : 15
  const fontFamily = '"CorpoMono", monospace'

  const lines = []
  if (state.showLogo && template?.logo && template.logo !== 'Tanpa Logo') {
    lines.push({ align: 'center', text: '// ' + template.logo.toUpperCase(), bold: true })
  }
  if (template?.header) {
    template.header.forEach(h => { if (h) lines.push({ align: template.headerAlign.toLowerCase(), text: h }) })
  }
  lines.push({ align: 'center', text: spbu.noSpbu, tall: true, bold: true })
  lines.push({ align: 'center', text: spbu.nama, bold: true })
  lines.push({ align: 'center', text: spbu.alamat })

  const rightText = `No. Trans: ${state.noTrans || ''}`
  const leftText = `Shift: ${state.shift || ''}`
  lines.push({ align: 'left', text: leftText.padEnd(cols - rightText.length) + rightText })
  lines.push({ align: 'left', text: `Waktu: ${waktuStr}` })
  lines.push({ align: 'left', text: '-'.repeat(cols) })

  const pad = l => (l + ' ').padEnd(12, ' ').slice(0, 12)
  if (state.fields.pulau) lines.push({ align: 'left', text: `${pad('Pulau/Pompa')}: ${state.pulau || ''}` })
  lines.push({ align: 'left', text: `${pad('Nama Produk')}: ${produk?.nama || ''}` })
  lines.push({ align: 'left', text: `${pad('Harga/Liter')}: Rp. ${Number(produk?.harga || 0).toLocaleString('en-US')}` })
  lines.push({ align: 'left', text: `${pad('Volume')}: (L) ${Number(state.volume || 0).toFixed(3).replace('.', ',')}` })
  lines.push({ align: 'left', text: `${pad('Total Harga')}: Rp. ${Number(total || 0).toLocaleString('en-US')}` })
  if (state.fields.operator) lines.push({ align: 'left', text: `${pad('Operator')}: ${state.operator || ''}` })
  lines.push({ align: 'left', text: '-'.repeat(cols) })

  lines.push({ align: 'left', text: 'CASH' })
  lines.push({ align: 'right', text: state.cash ? Number(state.cash).toLocaleString('en-US') : '' })
  if (state.editCashChange) {
    lines.push({ align: 'left', text: 'CHANGE' })
    lines.push({ align: 'right', text: state.change ? Number(state.change).toLocaleString('en-US') : '' })
  }
  lines.push({ align: 'left', text: '-'.repeat(cols) })

  if (state.fields.noPlat) lines.push({ align: 'left', text: `${pad('No. Plat')}: ${state.noPlat || ''}` })
  if (state.fields.odo) lines.push({ align: 'left', text: `${pad('Odo/No. HP')}: ${state.odo || ''}` })
  lines.push({ align: 'left', text: '-'.repeat(cols) })

  if (state.showAkhiran && template?.footer) {
    template.footer.forEach(f => {
      if (f) lines.push({
        align: template.footerAlign.toLowerCase(),
        text: f.replace(/\[subsidi\]/g, Number(state.subsidi || 0).toLocaleString('en-US'))
      })
    })
  }

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const width = state.printerSize === 80 ? 576 : 384
  const height = lines.reduce((h, l) => h + (l.tall ? lineHeight * 2 : lineHeight), padding * 2)

  canvas.width = width
  canvas.height = height
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#000'
  ctx.textBaseline = 'top'

  let y = padding
  for (const l of lines) {
    const h = l.tall ? lineHeight * 2 : lineHeight
    const fs = l.tall ? fontSize * 2 : fontSize
    ctx.font = `${l.bold ? 'bold ' : ''}${fs}px ${fontFamily}`

    let x = padding
    if (l.align === 'center') x = (width - ctx.measureText(l.text).width) / 2
    else if (l.align === 'right') x = width - ctx.measureText(l.text).width - padding
    ctx.fillText(l.text, x, y)
    y += h
  }

  const imageData = ctx.getImageData(0, 0, width, height).data
  const bitmap = []
  for (let yy = 0; yy < height; yy++) {
    for (let xx = 0; xx < width; xx += 8) {
      let byte = 0
      for (let b = 0; b < 8; b++) {
        const px = xx + b
        if (px >= width) break
        const idx = (yy * width + px) * 4
        const r = imageData[idx], g = imageData[idx + 1], bl = imageData[idx + 2], a = imageData[idx + 3]
        const dark = (r + g + bl) / 3 < 128 && a > 128
        if (dark) byte |= (1 << (7 - b))
      }
      bitmap.push(byte)
    }
  }
  return { bitmap: new Uint8Array(bitmap), width, height }
}

export function buildRasterEscPos({ bitmap, width, height }) {
  const bytes = []
  bytes.push(0x1D, 0x76, 0x30, 0x00)
  const bytesPerRow = Math.ceil(width / 8)
  bytes.push(bytesPerRow & 0xFF, (bytesPerRow >> 8) & 0xFF)
  bytes.push(height & 0xFF, (height >> 8) & 0xFF)
  for (let i = 0; i < bitmap.length; i++) bytes.push(bitmap[i])
  return new Uint8Array(bytes)
}
