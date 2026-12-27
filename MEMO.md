# MEMO — Struk Pertamini Web (Transfer Konteks Sesi)

**Terakhir update:** 28 Desember 2026
**Fungsi file ini:** Jembatan konteks dari sesi sebelumnya ke sesi baru.
Baca file ini + fetch raw URL di dalamnya SEBELUM mulai kerja.

---

## 1. Identitas Project

- **Nama:** Struk Pertamini Web
- **Repo:** https://github.com/ajoerasta/struk-pertamini-web
- **Live:** https://ajoerasta.github.io/struk-pertamini-web/
- **Stack:** React + Vite + Tailwind + PWA + Web Bluetooth ESC/POS
- **Deploy:** GitHub Pages via Actions
- **Owner:** ajoerasta (kerja di Termux Android, susah edit inline)

---

## 2. ATURAN KERJA WAJIB (BACA DULU!)

1. **File berubah = HAPUS file lama -> BIKIN file baru (full file, no diff/patch).**
2. **JANGAN nulis kode sebelum user bilang "gas" / approve.**
3. **Perintah Termux dalam 1 blok panjang** (`rm` + `cat > file << 'EOF' ... EOF` + `git add` + `commit` + `push`).
4. **Setelah patch, kasih ringkasan perubahan** + instruksi cek.
5. **No. Plat / No. HP jangan diubah** kecuali diminta.
6. **LoginPage / RBAC BELUM DIPAKAI** — jangan sentuh dulu.
7. **Kalau ada masalah / tampilan aneh** — tunggu screenshot + deskripsi.
8. **Format struk referensi:** colon sejajar, angka rata kanan, CASH kiri + angka kanan bawah, footer subsidi center, footer penutup cuma Ulak Karang.
9. **Raw URL = cara AI baca file.** `raw.githubusercontent.com/...` bisa; `tree/` gagal.
10. **User pakai bahasa Indonesia santai** (gw/lu, bro, gas).

---

## 3. Status Terakhir

### Fitur utama:
- Connect printer (Web Bluetooth) — bottom sheet gelap + animasi pulse + history printer (`printer-last-name`)
- Template transaksi (tanggal, jam, pulau, shift, noTrans random, operator, plat, odo, noHp)
- Cash <-> Volume auto-sync
- Produk: DEXLITE 14200, PERTAMAX 12800, PERTALITE 10000 subsidi 3150
- Multi SPBU: Ulak Karang, Muara Kalaban, Default
- Preview + Cetak per layout (3 komponen + 3 service ESC/POS)
- Logo raster (canvas -> GS v 0) via `receiptImage.js`
- History + print ulang + load ke form
- Setting CRUD (Produk, SPBU, Logo, Tema, Backup/Restore JSON)
- Dark mode auto + toggle, teal #2DD4BF, swipe tab, icon nav besar
- Disable CASH/CHANGE, Odo & No. HP terpisah

### Patch yang udah dikerjain (28 Des 2026):
1. Ganti logo ConnectPage -> QB Apps (`public/logo-nozel.png` 256x256)
2. Bottom sheet Bluetooth baru (`BluetoothPicker.jsx`, `printerService.js`, `ConnectPage.jsx`)
3. `padL` 19 + `lineMoney` rata kanan + `moneyCols = cols - 3` (6 file)
4. Garis pemisah bawah CASH — hindari dobel kalau No. Plat & No. HP OFF (6 file)
5. Splash — teks "QB APPS" -> logo QB Apps (`w-16 h-16`)
6. ConnectPage kredit vertikal + logo QB Apps (`w-11 h-11`) + x + DeepSeek

### Yang BELUM / Pending:
- Test print **Ulak Karang** & **Default** — Muara Kalaban udah OK
- Login / RBAC — LoginPage belum dipakai
- Fitur upload struk buat SPBU baru (ditunda)
- File test lama (`escposTest*.js`) — belum dibersihin
- `LineKV.jsx` — kayaknya unused
- APK — PWABuilder / Capacitor

---

## 4. Keputusan Penting

| Item | Nilai |
|---|---|
| `pad` | 12 |
| `padL` | 19 |
| `moneyCols` | `cols - 3` (cols=32 -> 29) |
| Volume Muara Kalaban | `toFixed(1)` + ` Liter` |
| Volume Default & Ulak Karang | `toFixed(2)` + ` liter` |
| Footer penutup Ulak Karang | `['', 'TERIMA KASIH', 'ATAS KUNJUNGAN', 'KE SPBU KAMI']` |
| Footer subsidi | 5 baris, muncul kalau `showAkhiran` |
| CASH | label kiri, angka kanan bawah, tanpa colon |
| Garis bawah CASH | 1 garis kalau No. Plat & No. HP OFF |
| `printer-last-name` | localStorage |
| Layout branch | `App.jsx` (`getChunks`) + `PreviewPage.jsx` (`renderStruk`) |
| Logo raster | `receiptImage.js` (canvas -> bitmap -> GS v 0) |
| `showLogo` | default true, `logoSize` 100, `logoH = 40 * logoSize/100` |

---

## 5. Struktur App

Tab (BottomNav): Connect, Template, Print, Riwayat, Setting.

**Cetak (`handlePrint` di App.jsx):**
1. `cmdInit`
2. Kalau `showLogo` -> `renderLogoToBitmap` -> `buildRasterSeparate` -> tulis header + data
3. `getChunks(spbu, produk, waktuStr, total)` -> branch layout
4. Tulis chunks satu-satu, delay 80ms
5. `addHistory`

**Swipe:** `onTouchStart/End`, dx > 60 && |dx| > |dy|*1.5 -> pindah tab.

---

## 6. Batasan Web Bluetooth

- Dialog Chrome **wajib muncul** saat `requestDevice()`.
- **Refresh = koneksi putus** — nggak bisa auto-reconnect.
- `localStorage` cuma nyimpen **nama** printer.
- Auto-reconnect beneran cuma mungkin di **APK via Capacitor**.
- `printerService.js` pakai `writeValue` / `writeValueWithoutResponse`, chunk 100 byte, delay 20ms.

---

## 7. File Penting + Raw URL (Fetch ini di sesi baru)

https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/CONTEXT.md
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/MEMO.md
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/App.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/store/useAppStore.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/services/escpos.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/services/escposUlakKarang.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/services/escposMuaraKalaban.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/services/printerService.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/services/receiptImage.js
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/components/StrukPertamina4.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/components/StrukUlakKarang.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/components/StrukMuaraKalaban.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/components/BluetoothPicker.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/components/Splash.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/pages/ConnectPage.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/pages/TemplatePage.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/pages/PreviewPage.jsx
https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/src/pages/SettingPage.jsx

---

## 8. Cara Pakai MEMO di Sesi Baru

> "Baca https://raw.githubusercontent.com/ajoerasta/struk-pertamini-web/main/MEMO.md — ikuti ATURAN KERJA di dalamnya. Fetch raw URL file penting di MEMO. Lanjut dari status terakhir. Yang mau dikerjain: [deskripsi]."
