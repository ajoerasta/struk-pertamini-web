function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// ===== Convert logo PNG → bitmap ESC/POS =====
export async function renderLogoToBitmap(maxWidth = 384) {
  try {
    const img = await loadImage('/logo-pertamina.png')
    const ratio = img.height / img.width
    const w = Math.min(maxWidth, img.width)
    const h = Math.round(w * ratio)
    // Sesuaikan kelipatan 8
    const width8 = Math.ceil(w / 8) * 8
    const height8 = h

    const canvas = document.createElement('canvas')
    canvas.width = width8
    canvas.height = height8
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width8, height8)
    ctx.drawImage(img, (width8 - w) / 2, 0, w, h)

    const imageData = ctx.getImageData(0, 0, width8, height8).data
    const bitmap = []
    for (let y = 0; y < height8; y++) {
      for (let x = 0; x < width8; x += 8) {
        let byte = 0
        for (let b = 0; b < 8; b++) {
          const idx = (y * width8 + x + b) * 4
          const r = imageData[idx], g = imageData[idx + 1], bl = imageData[idx + 2], a = imageData[idx + 3]
          const dark = (r + g + bl) / 3 < 180 && a > 100
          if (dark) byte |= (1 << (7 - b))
        }
        bitmap.push(byte)
      }
    }
    return { bitmap: new Uint8Array(bitmap), width: width8, height: height8 }
  } catch (e) {
    return null
  }
}

// ===== Render struk penuh (mode gambar) =====
export async function renderStrukToRaster(state, spbu, produk, waktuStr, total, template) {
  if (document.fonts) {
    try {
      await document.fonts.load('20px CorpoMono')
      await document.fonts.ready
    } catch {}
  }

  const cols = state.printerSize === 80 ? 48 : 32
  const lineHeight = 26
  const padding = 14
  const fontSize = state.printerSize === 80 ? 24 : 20
  const fontFamily = '"CorpoMono", "Share Tech Mono", monospace'

  let logoImg = null
  if (state.showLogo && template?.logo && template.logo !== 'Tanpa Logo') {
    try { logoImg = await loadImage('/logo-pertamina.png') } catch (e) { logoImg = null }
  }

  const lines = []
  if (template?.header) {
    template.header.forEach(h => { if (h) lines.push({ align: template.headerAlign.toLowerCase(), text: h }) })
  }
  lines.push({ align: 'center', text: spbu.noSpbu.replace(/,/g, '.'), tall: true })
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
  const logoH = logoImg ? 100 : 0
  const logoMb = logoImg ? 8 : 0
  const tallScaleY = 1.8
  const tallLineH = Math.round(lineHeight * tallScaleY)
  const height = lines.reduce((h, l) => h + (l.tall ? tallLineH : lineHeight), padding * 2 + logoH + logoMb)

  canvas.width = width
  canvas.height = height
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#000'
  ctx.textBaseline = 'top'

  let y = padding
  if (logoImg) {
    const logoW = Math.round(logoImg.width * (logoH / logoImg.height))
    const x = (width - logoW) / 2
    ctx.drawImage(logoImg, x, y, logoW, logoH)
    y += logoH + logoMb
  }

  for (const l of lines) {
    const isTall = !!l.tall
    const h = isTall ? tallLineH : lineHeight
    const fs = fontSize
    ctx.font = `${l.bold ? 'bold ' : ''}${fs}px ${fontFamily}`

    let x = padding
    if (l.align === 'center') x = (width - ctx.measureText(l.text).width) / 2
    else if (l.align === 'right') x = width - ctx.measureText(l.text).width - padding

    if (isTall) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(1, tallScaleY)
      ctx.fillText(l.text, 0, 0)
      ctx.restore()
    } else {
      ctx.fillText(l.text, x, y)
    }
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
        const dark = (r + g + bl) / 3 < 180 && a > 100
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
