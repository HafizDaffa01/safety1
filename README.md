# Safety1

**Deterministik, tanpa AI — jalan tanpa API key.** Web app P3K untuk sekolah dan rumah: **Triase ASNT**, **RJP 110 BPM**, **Panduan Luka + Burn Timer**, dan **ObatPedia**.

Versi ini sengaja simpel: **pure HTML/CSS/JS, tanpa framework dan tanpa build.**

## File

| File | Isi |
|---|---|
| `index.html` | Struktur halaman & 4 tab (Triase, RJP, Luka, Obat) |
| `style.css` | Styling, target sentuh besar, fokus yang terlihat |
| `js/logika.js` | Logika murni: triase ASNT, deteksi red flag, pencarian obat (diuji Node) |
| `js/dom.js` | Wiring DOM: tab, tombol, metronom Web Audio, panduan luka, ObatPedia |
| `data/meds.json` | Katalog obat (ObatPedia) |
| `data/wound.json` | Panduan luka statis |
| `test/logika.test.js` | Test logika murni |
| `docs/belajar.md` | Penjelasan kode untuk dipelajari & dijelaskan di final |

## Menjalankan

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Test logika:

```bash
node --test test/logika.test.js
```

## Prinsip

- Jalur kritis deterministik tanpa AI/server AI: ASNT → cek napas → RJP 110 BPM + hubungi 112.
- Red flag (nyeri dada, perdarahan hebat, tidak sadar, dll.) mengunci ObatPedia dan menyuruh hubungi 112.
- ObatPedia hanya ringkasan label kemasan (BPOM) — bukan resep; verifikasi ke apoteker.
- Panggilan darurat hanya lewat tombol pengguna (`tel:112`), tidak ada auto-dial.

## Disclaimer

Alat bantu pertolongan pertama untuk orang awam, bukan pengganti diagnosis/penanganan tenaga medis profesional.
