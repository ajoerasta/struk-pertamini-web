# Struk Pertamini Web — Context

## Status
- App jalan di GitHub Pages: https://ajoerasta.github.io/struk-pertamini-web/
- React + Vite + Tailwind + PWA
- Web Bluetooth printer (ESC/POS)
- Deploy via GitHub Actions

## Fitur
- Connect printer (Web Bluetooth)
- Template transaksi (tanggal/jam, shift, no trans, operator, plat, odo, no hp)
- Produk (nama, harga, subsidi) — auto hargaNormal = harga + subsidi
- Multi SPBU (label, no SPBU, nama, alamat, layout)
- Format struk per SPBU:
  - Default (Pertamina Baru) — S. Parman tanpa footer penutup
  - Ulak Karang (S. Parman) — dengan footer penutup "TERIMA KASIH..."
  - Muara Kalaban — 1 desimal
- History + Print ulang
- Backup/Restore JSON
- Dark mode auto (HP) + toggle
- Teal #2DD4BF, swipe antar tab, icon nav besar

## SPBU Default (Hardcode)
1. Ulak Karang — layout UlakKarang — label "SPBU S. Parman" — nama "SPBU S. Parman - Padang"
2. Muara Kalaban — layout MuaraKalaban — label "SPBU Muara Kalaban" — nama "SPBU Muara Kalaban - Padang"

## SPBU Baru (Manual Setting → SPBU)
- Layout: Default (Pertamina Baru)
- Footer: hardcode default (subsidi otomatis)

## SPBU Setting — Form
- Label (tampil di Template)
- No SPBU
- Nama (tampil di Print/struk)
- Alamat
- Layout fixed (nggak tampil di form)
- Footer dihapus dari form (hardcode di component)

## Alur
- Setting → SPBU (CRUD)
- Template → pilih SPBU → isi data → produk → nominal → Cetak
- Print → SPBU aktif read-only → preview → cetak
- Riwayat → history
- Setting → Produk, SPBU, Logo, Tema, Backup

## To-Do
- [ ] Fix pad 12 (Pulau/Pompa, Operator, Jenis BBM, Volume) — masih lebar di cetak
- [ ] Format S. Parman — implementasi lengkap
- [ ] Format Muara Kalaban — implementasi lengkap
- [ ] Format SPBU lain (Shell, VIVO, dll) — nanti
- [ ] APK — PWABuilder / Capacitor
- [ ] Dark mode toggle — udah ✅
- [ ] Disable CASH/CHANGE — udah ✅
- [ ] Odo & No. HP terpisah — udah ✅

## File Penting
- `src/store/useAppStore.js` — store
- `src/services/escpos*.js` — ESC/POS per layout
- `src/components/Struk*.jsx` — preview per layout
- `src/pages/TemplatePage.jsx` — pilih SPBU + isi transaksi
- `src/pages/PreviewPage.jsx` — preview + cetak
- `src/pages/SettingPage.jsx` — Produk, SPBU, Logo, Tema, Backup
- `src/App.jsx` — routing + conditional cetak
