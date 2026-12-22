const ESC = 0x1B, GS = 0x1D, LF = 0x0A

export async function testRasterBox(printer) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms))

  // Kotak hitam 8x8 px — 17 byte total
  const testBox = new Uint8Array([
    0x1D, 0x76, 0x30, 0x00, // GS v 0 m=0
    0x01, 0x00,             // lebar = 1 byte (8 px)
    0x08, 0x00,             // tinggi = 8 px
    0xFF, 0xFF, 0xFF, 0xFF, // 4 baris hitam
    0xFF, 0xFF, 0xFF, 0xFF, // 4 baris hitam lagi
    0x0A                    // enter/feed
  ])

  // Kirim init + kotak + feed + cut
  await printer.write(new Uint8Array([ESC, 0x40]))
  await delay(100)
  await printer.write(testBox)
  await delay(300)
  await printer.write(new Uint8Array([ESC, 0x64, 4]))
  await printer.write(new Uint8Array([GS, 0x56, 0x00]))
}

// Test dengan chunk 20 byte (lebih kecil dari 100 byte default)
export async function testRasterBoxChunked(printer) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms))

  const testBox = new Uint8Array([
    0x1D, 0x76, 0x30, 0x00,
    0x01, 0x00,
    0x08, 0x00,
    0xFF, 0xFF, 0xFF, 0xFF,
    0xFF, 0xFF, 0xFF, 0xFF,
    0x0A
  ])

  await printer.write(new Uint8Array([ESC, 0x40]))
  await delay(200)

  // Kirim per 5 byte dengan delay
  for (let i = 0; i < testBox.length; i += 5) {
    const chunk = testBox.slice(i, i + 5)
    await printer.write(chunk)
    await delay(50)
  }

  await delay(200)
  await printer.write(new Uint8Array([ESC, 0x64, 4]))
  await printer.write(new Uint8Array([GS, 0x56, 0x00]))
}
