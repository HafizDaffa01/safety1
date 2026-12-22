# Safety1

**Deterministik & offline — jalan tanpa AI, jaringan, atau API key.** Web app P3K untuk sekolah dan rumah: triase ASNT, cek napas, metronom RJP 110 BPM, panduan luka + Burn Timer, ObatPedia, dan form serah terima KOMPAK.

Versi ini sengaja simpel: **pure HTML/CSS/JS, tanpa framework dan tanpa build.**

## File

| File | Isi |
|---|---|
| `index.html` | Struktur halaman & tab (Triase, RJP, Luka, Obat, KOMPAK, Info) |
| `style.css` | Styling, target sentuh besar, fokus yang terlihat |
| `app.js` | Logika: triase ASNT, metronom 110 BPM (Web Audio lookahead), panduan luka, ObatPedia, KOMPAK |
| `sw.js` | Service worker cache-first — P3K tetap jalan offline setelah kunjungan pertama |

## Menjalankan

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Service worker butuh HTTP(S) — tidak aktif dari `file://`.

## Prinsip

- Jalur kritis deterministik tanpa AI/server: ASNT → cek napas → RJP 110 BPM + hubungi 112 → KOMPAK → selalu bisa dibuka.
- Red flag (nyeri dada, perdarahan hebat, tidak sadar, dll.) mengunci ObatPedia dan menyuruh hubungi 112.
- ObatPedia hanya ringkasan label kemasan (BPOM) — bukan resep; verifikasi ke apoteker.
- Panggilan darurat hanya lewat tombol pengguna (`tel:112`), tidak ada auto-dial.

## Disclaimer

Alat bantu pertolongan pertama untuk orang awam, bukan pengganti diagnosis/penanganan tenaga medis profesional.
