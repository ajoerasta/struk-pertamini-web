function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Render logo PNG → bitmap (sama seperti sebelumnya)
export async function renderLogoToBitmap(maxWidth = 384) {
  try {
    const img = await loadImage('/logo-pertamina.png')
    const ratio = img.height / img.width
    const w = Math.min(maxWidth, img.width)
    const h = Math.round(w * ratio)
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

// ===== KUNCI: kirim header & bitmap TERPISAH (seperti app asli) =====
export function buildRasterSeparate({ bitmap, width, height }) {
  const bytesPerRow = Math.ceil(width / 8)
  const header = new Uint8Array([
    0x1D, 0x76, 0x30, 0x00,                        // GS v 0 m=0
    bytesPerRow & 0xFF, (bytesPerRow >> 8) & 0xFF, // pL, pH
    height & 0xFF, (height >> 8) & 0xFF            // hL, hH
  ])
  return { header, data: bitmap }
}

// Fallback — 1 paket (untuk mode gambar penuh)
export function buildRasterEscPos({ bitmap, width, height }) {
  const bytes = []
  bytes.push(0x1D, 0x76, 0x30, 0x00)
  const bytesPerRow = Math.ceil(width / 8)
  bytes.push(bytesPerRow & 0xFF, (bytesPerRow >> 8) & 0xFF)
  bytes.push(height & 0xFF, (height >> 8) & 0xFF)
  for (let i = 0; i < bitmap.length; i++) bytes.push(bitmap[i])
  return new Uint8Array(bytes)
}
