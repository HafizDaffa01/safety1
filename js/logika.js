"use strict";
/* Safety1 — logika murni (tanpa DOM), bisa diuji dengan Node. */

// Tanda bahaya yang mengunci ObatPedia dan menyuruh hubungi 112.
const RED_FLAGS = ["muntah darah","bab berdarah","berak darah","nyeri dada","sesak napas","pingsan","kejang","pendarahan hebat","perdarahan hebat","tidak sadar","luka bakar luas","nyeri kepala hebat","leher kaku"];
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const detectRedFlag = (t) => RED_FLAGS.find((f) => norm(t).includes(f)) || null;

// Aturan triase ASNT: tentukan apakah darurat, perlu RJP, dan perlu 112.
function evaluateAsnt(level, breathing) {
  if (level === "awas") return { emergency: false, cpr: false, call112: false, recoveryPosition: false,
    message: "Korban sadar dan responsif. Pantau kondisi dan cari bantuan jika memburuk." };
  if (breathing === "abnormal") return { emergency: true, cpr: true, call112: true, recoveryPosition: false,
    message: "Napas tidak normal. Mulai kompresi dada 110 BPM dan hubungi 112 sekarang." };
  return { emergency: true, cpr: false, call112: true, recoveryPosition: true,
    message: "Napas normal. Posisikan pemulihan, pantau napas, dan tetap hubungi 112." };
}

// Cari obat: semua kata di query harus ada di gabungan nama + kata kunci obat.
function searchMeds(meds, query) {
  const q = norm(query || "");
  if (!q) return [];
  const kata = q.split(" ");
  return meds.filter((m) => {
    const sumber = norm(m.name + " " + m.kw.join(" "));
    return kata.every((k) => sumber.includes(k));
  });
}

// Form serah terima KOMPAK: 6 pertanyaan -> teks tercetak (K-O-M-P-A-K).
const KOMPAK_LABELS = [["keluhan","KELUHAN"],["obat","OBAT"],["makanan","MAKANAN"],["penyakit","PENYAKIT"],["alergi","ALERGI"],["kejadian","KEJADIAN"]];
const formatKompak = (d) => KOMPAK_LABELS.map(([k, l]) => `${l}: ${(d[k] || "").trim() || "-"}`).join("\n");

if (typeof module !== "undefined") module.exports = { evaluateAsnt, detectRedFlag, searchMeds, formatKompak };

// Browser: buat fungsi tersedia global untuk js/dom.js.
if (typeof document !== "undefined") {
  window.evaluateAsnt = evaluateAsnt;
  window.detectRedFlag = detectRedFlag;
  window.searchMeds = searchMeds;
  window.formatKompak = formatKompak;
}
