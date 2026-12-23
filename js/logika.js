"use strict";
/* Safety1 vanilla — logika murni di atas (bisa diuji Node), DOM di bawahnya. */

// ---------- Logika murni (port dari lib/triage.ts, lib/kompak.ts) ----------
const RED_FLAGS = ["muntah darah","bab berdarah","berak darah","nyeri dada","sesak napas","pingsan","kejang","pendarahan hebat","perdarahan hebat","tidak sadar","luka bakar luas","nyeri kepala hebat","leher kaku"];
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const detectRedFlag = (t) => RED_FLAGS.find((f) => norm(t).includes(f)) || null;

function evaluateAsnt(level, breathing) {
  if (level === "awas") return { emergency: false, cpr: false, call112: false, recoveryPosition: false,
    message: "Korban sadar dan responsif. Pantau kondisi dan cari bantuan jika memburuk." };
  if (breathing === "abnormal") return { emergency: true, cpr: true, call112: true, recoveryPosition: false,
    message: "Napas tidak normal. Mulai kompresi dada 110 BPM dan hubungi 112 sekarang." };
  return { emergency: true, cpr: false, call112: true, recoveryPosition: true,
    message: "Napas normal. Posisikan pemulihan, pantau napas, dan tetap hubungi 112." };
}

const KOMPAK_LABELS = [["keluhan","KELUHAN"],["obat","OBAT"],["makanan","MAKANAN"],["penyakit","PENYAKIT"],["alergi","ALERGI"],["kejadian","KEJADIAN"]];
const formatKompak = (d) => KOMPAK_LABELS.map(([k, l]) => `${l}: ${(d[k] || "").trim() || "-"}`).join("\n");

// Latihan skenario: kasus memakai ulang evaluateAsnt sebagai kunci jawaban.
const LATIHAN_CASES = [
  { id: "sadar", teks: "Temanmu jatuh dari tangga, sekarang duduk sadar dan menjawab dengan jelas.", level: "awas", breathing: null, action: "pantau" },
  { id: "pingsan-napas-normal", teks: "Korban hanya bergerak saat kamu panggil pelan. Dadanya naik-turun teratur selama kamu amati 10 detik.", level: "suara", breathing: "normal", action: "recovery112" },
  { id: "tidak-respon", teks: "Korban tidak bergerak saat dipanggil dan disentuh. Dadanya tidak naik-turun — napasnya tidak normal.", level: "tidak_respon", breathing: "abnormal", action: "cpr112" },
];
function urutanLatihan(rng = Math.random) {
  const ids = LATIHAN_CASES.map((k) => k.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
function gradeLatihan(kasus, jawaban) {
  if (!kasus || !LATIHAN_CASES.some((k) => k.id === kasus.id)) throw new Error("kasus tidak dikenal");
  const ev = evaluateAsnt(kasus.level, kasus.breathing);
  const tindakanBenar = ev.cpr ? "cpr112" : ev.recoveryPosition ? "recovery112" : "pantau";
  const benar = {
    level: jawaban.level === kasus.level,
    napas: kasus.breathing === null ? null : jawaban.breathing === kasus.breathing,
    tindakan: jawaban.action === tindakanBenar,
  };
  return { skor: Object.values(benar).filter(Boolean).length, maks: 2 + (kasus.breathing ? 1 : 0), benar, tindakanBenar };
}

if (typeof module !== "undefined") module.exports = { evaluateAsnt, formatKompak, detectRedFlag, LATIHAN_CASES, urutanLatihan, gradeLatihan };

// Browser: expose global bindings untuk js/dom.js yang menggunakannya
if (typeof document !== "undefined") {
  window.RED_FLAGS = RED_FLAGS;
  window.norm = norm;
  window.detectRedFlag = detectRedFlag;
  window.evaluateAsnt = evaluateAsnt;
  window.KOMPAK_LABELS = KOMPAK_LABELS;
  window.formatKompak = formatKompak;
  window.LATIHAN_CASES = LATIHAN_CASES;
  window.urutanLatihan = urutanLatihan;
  window.gradeLatihan = gradeLatihan;
}
