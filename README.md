# Safety1

**Deterministik & offline — jalan tanpa AI, jaringan, atau API key.** Web app P3K untuk sekolah dan rumah: triase ASNT, cek napas, metronom RJP 110 BPM, panduan luka + Burn Timer, ObatPedia, dan form serah terima KOMPAK.

Versi ini sengaja simpel: **pure HTML/CSS/JS, tanpa framework dan tanpa build.**

## File

| File | Isi |
|---|---|
| `index.html` | Struktur halaman & tab (Triase, RJP, Luka, Obat, KOMPAK, Info) |
| `style.css` | Styling, target sentuh besar, fokus yang terlihat |
| `js/logika.js` | Logika murni: triase ASNT, format KOMPAK, latihan skenario (dapat diuji Node) |
| `js/dom.js` | Wiring DOM: tab, event listener, metronom Web Audio, ObatPedia, panduan luka |
| `data/meds.json` | Katalog obat (ObatPedia) |
| `data/wound.json` | Panduan luka statis |
| `sw.js` | Service worker untuk offline |

## Menjalankan

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```


## Prinsip

- Jalur kritis deterministik tanpa AI/server: ASNT → cek napas → RJP 110 BPM + hubungi 112 → KOMPAK → selalu bisa dibuka.
- Red flag (nyeri dada, perdarahan hebat, tidak sadar, dll.) mengunci ObatPedia dan menyuruh hubungi 112.
- ObatPedia hanya ringkasan label kemasan (BPOM) — bukan resep; verifikasi ke apoteker.
- Panggilan darurat hanya lewat tombol pengguna (`tel:112`), tidak ada auto-dial.

## Disclaimer

Alat bantu pertolongan pertama untuk orang awam, bukan pengganti diagnosis/penanganan tenaga medis profesional.
