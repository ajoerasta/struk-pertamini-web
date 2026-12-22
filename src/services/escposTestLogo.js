const ESC = 0x1B, GS = 0x1D, LF = 0x0A
const textToBytes = (s) => { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 0xFF); return b }

// Bitmap simple: kotak hitam 32x16 (4 byte per row, 16 rows)
function makeSimpleBitmap() {
  const width = 32 // 4 byte/row
  const height = 16
  const bitmap = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x += 8) {
      bitmap.push(0xFF) // semua hitam
    }
  }
  return { bitmap: new Uint8Array(bitmap), width, height }
}

export async function runAllLogoRasterTests(printer) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms))
  const write = async (arr) => {
    await printer.write(new Uint8Array(arr))
    await delay(150)
  }
  const line = (s) => [...textToBytes(s), LF]

  await write([ESC, 0x40])
  await write([ESC, 0x61, 1])
  await write(line('=== TEST LOGO RASTER ==='))
  await write(line(''))

  const { bitmap, width, height } = makeSimpleBitmap()
  const bytesPerRow = Math.ceil(width / 8)

  // 1. GS v 0 (raster bit image)
  await write(line('--- GS v 0 ---'))
  await write([GS, 0x76, 0x30, 0x00, bytesPerRow, 0, height, 0])
  await write([...bitmap])
  await write(line(''))

  // 2. GS v 0 + delay antar perintah
  await write(line('--- GS v 0 + delay ---'))
  await write([GS, 0x76, 0x30, 0x00])
  await delay(200)
  await write([bytesPerRow, 0, height, 0])
  await delay(200)
  await write([...bitmap])
  await write(line(''))

  // 3. ESC * 0 (24-dot single density)
  await write(line('--- ESC * 0 ---'))
  await write([ESC, 0x2A, 0x00, bytesPerRow, 0])
  await write([...bitmap.slice(0, bytesPerRow * 3)]) // 1 band = 24 dot
  await write(line(''))

  // 4. ESC * 1 (24-dot double density)
  await write(line('--- ESC * 1 ---'))
  await write([ESC, 0x2A, 0x01, bytesPerRow, 0])
  await write([...bitmap.slice(0, bytesPerRow * 3)])
  await write(line(''))

  // 5. ESC * 32 (24-dot double density, mode 32)
  await write(line('--- ESC * 32 ---'))
  await write([ESC, 0x2A, 0x20, bytesPerRow, 0])
  await write([...bitmap.slice(0, bytesPerRow * 3)])
  await write(line(''))

  // 6. ESC K (8-dot single density)
  await write(line('--- ESC K ---'))
  await write([ESC, 0x4B, bytesPerRow, 0])
  await write([...bitmap.slice(0, bytesPerRow * 8)])
  await write(line(''))

  // 7. ESC L (8-dot double density)
  await write(line('--- ESC L ---'))
  await write([ESC, 0x4C, bytesPerRow, 0])
  await write([...bitmap.slice(0, bytesPerRow * 8)])
  await write(line(''))

  // 8. GS v 0 dengan multiple rasters kecil
  await write(line('--- GS v 0 multi ---'))
  for (let i = 0; i < 4; i++) {
    await write([GS, 0x76, 0x30, 0x00, bytesPerRow, 0, 4, 0])
    await write([...bitmap.slice(0, bytesPerRow * 4)])
    await delay(100)
  }
  await write(line(''))

  await write([ESC, 0x64, 4])
  await write([GS, 0x56, 0x00])
}
