const ESC = 0x1B, GS = 0x1D

export async function test1Box(printer) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms))

  // Kotak hitam 8x8 px — 17 byte total
  const box = new Uint8Array([
    0x1D, 0x76, 0x30, 0x00, // GS v 0 m=0
    0x01, 0x00,             // lebar 1 byte (8 px)
    0x08, 0x00,             // tinggi 8 px
    0xFF, 0xFF, 0xFF, 0xFF, // 4 baris hitam
    0xFF, 0xFF, 0xFF, 0xFF, // 4 baris lagi
    0x0A                    // enter
  ])

  await printer.write(new Uint8Array([ESC, 0x40])) // init
  await delay(200)
  await printer.write(box)
  await delay(300)
  await printer.write(new Uint8Array([ESC, 0x64, 3])) // feed 3
  await printer.write(new Uint8Array([GS, 0x56, 0x00])) // cut
}
