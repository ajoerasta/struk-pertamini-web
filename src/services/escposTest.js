const ESC = 0x1B, GS = 0x1D, LF = 0x0A
const textToBytes = (s) => { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 0xFF); return b }

export async function runAllTests(printer, noSpbu) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms))
  const write = async (arr) => {
    await printer.write(new Uint8Array(arr))
    await delay(100)
  }

  const line = (s) => [...textToBytes(s), LF]

  // Init
  await write([ESC, 0x40])
  await write([ESC, 0x61, 1])
  await write(line('=== TEST KOMBINASI ==='))
  await write(line(''))

  const tests = [
    // 1. GS ! 0x01 (double height)
    {
      name: 'GS! 0x01',
      on: [[GS, 0x21, 0x01]],
      off: [[GS, 0x21, 0x00]]
    },
    // 2. GS ! 0x11 (double W+H)
    {
      name: 'GS! 0x11',
      on: [[GS, 0x21, 0x11]],
      off: [[GS, 0x21, 0x00]]
    },
    // 3. ESC ! 0x10 (double H)
    {
      name: 'ESC! 0x10',
      on: [[ESC, 0x21, 0x10]],
      off: [[ESC, 0x21, 0x00]]
    },
    // 4. ESC ! 0x18 (bold + double H)
    {
      name: 'ESC! 0x18',
      on: [[ESC, 0x21, 0x18]],
      off: [[ESC, 0x21, 0x00]]
    },
    // 5. ESC ! 0x11 (Font B + double H)
    {
      name: 'ESC! 0x11',
      on: [[ESC, 0x21, 0x11]],
      off: [[ESC, 0x21, 0x00]]
    },
    // 6. ESC M 1 + GS ! 0x01 (Font B + double H)
    {
      name: 'ESC M 1 + GS! 0x01',
      on: [[ESC, 0x4D, 0x01], [GS, 0x21, 0x01]],
      off: [[ESC, 0x4D, 0x00], [GS, 0x21, 0x00]]
    },
    // 7. ESC M 1 + ESC ! 0x10
    {
      name: 'ESC M 1 + ESC! 0x10',
      on: [[ESC, 0x4D, 0x01], [ESC, 0x21, 0x10]],
      off: [[ESC, 0x4D, 0x00], [ESC, 0x21, 0x00]]
    },
    // 8. ESC - underline + bold + GS! 0x01
    {
      name: 'Underline + Bold + GS!0x01',
      on: [[ESC, 0x2D, 0x01], [ESC, 0x45, 0x01], [GS, 0x21, 0x01]],
      off: [[ESC, 0x2D, 0x00], [ESC, 0x45, 0x00], [GS, 0x21, 0x00]]
    },
    // 9. Bold + GS! 0x01 (2 perintah terpisah)
    {
      name: 'Bold + GS! 0x01',
      on: [[ESC, 0x45, 0x01], [GS, 0x21, 0x01]],
      off: [[ESC, 0x45, 0x00], [GS, 0x21, 0x00]]
    },
    // 10. ESC ! 0x20 (double W)
    {
      name: 'ESC! 0x20',
      on: [[ESC, 0x21, 0x20]],
      off: [[ESC, 0x21, 0x00]]
    },
    // 11. ESC ! 0x08 (bold only)
    {
      name: 'ESC! 0x08',
      on: [[ESC, 0x21, 0x08]],
      off: [[ESC, 0x21, 0x00]]
    },
    // 12. ESC ! 0x30 (double W + H)
    {
      name: 'ESC! 0x30',
      on: [[ESC, 0x21, 0x30]],
      off: [[ESC, 0x21, 0x00]]
    }
  ]

  for (const t of tests) {
    await write(line(`--- ${t.name} ---`))
    for (const cmd of t.on) await write(cmd)
    await write(line(noSpbu))
    for (const cmd of t.off) await write(cmd)
    await write(line(''))
  }

  await write([ESC, 0x64, 4])
  await write([GS, 0x56, 0x00])
}
