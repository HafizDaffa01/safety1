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

// Ringkasan label kemasan (BPOM) — bukan resep.
const MEDS = [
  { name: "Paracetamol", cat: "Bebas", kw: ["demam","panas","sakit kepala","nyeri","pegal"], dose: "Dewasa: 500 mg tiap 4–6 jam bila perlu. Maks. 4.000 mg/24 jam. Ikuti label.", warn: ["Jangan digabung produk lain berisi paracetamol.", "Hindari alkohol. Overdosis dapat merusak hati."], contra: ["Penyakit hati berat"] },
  { name: "Ibuprofen", cat: "Bebas", kw: ["nyeri","demam","nyeri haid","nyeri otot","pegal"], dose: "Dewasa: 200–400 mg tiap 4–6 jam setelah makan. Maks. 1.200 mg/24 jam tanpa resep.", warn: ["Dapat menyebabkan nyeri lambung.", "Hindari saat dehidrasi berat."], contra: ["Tukak lambung aktif","Penyakit ginjal berat","Alergi NSAID"] },
  { name: "Oralit", cat: "Bebas", kw: ["diare","muntah","dehidrasi","lemas","mencret"], dose: "1 sachet dalam 200 mL air matang. Minum sedikit-sedikit sesuai kebutuhan.", warn: ["Gunakan air matang."], contra: ["Gagal ginjal berat tanpa pengawasan"] },
  { name: "Antasida", cat: "Bebas", kw: ["maag","perut perih","kembung","nyeri lambung","heartburn"], dose: "Dewasa: 1–2 tablet kunyah 1 jam setelah makan dan sebelum tidur bila perlu.", warn: ["Beri jarak ±2 jam dari obat lain."], contra: ["Gagal ginjal berat"] },
  { name: "Cetirizine", cat: "Bebas terbatas", kw: ["alergi","gatal","bersin","pilek","biduran"], dose: "Dewasa & anak ≥12 th: 10 mg sekali sehari.", warn: ["Dapat menyebabkan kantuk. Hati-hati mengemudi."], contra: ["Alergi cetirizine","Gagal ginjal berat"] },
  { name: "Loratadine", cat: "Bebas terbatas", kw: ["alergi","gatal","bersin","pilek"], dose: "Dewasa & anak ≥12 th: 10 mg sekali sehari.", warn: ["Konsultasi jika hamil/menyusui."], contra: ["Alergi loratadine"] },
  { name: "Chlorpheniramine (CTM)", cat: "Bebas terbatas", kw: ["alergi","pilek","gatal","bersin"], dose: "Dewasa: 4 mg tiap 4–6 jam bila perlu. Maks. 24 mg/24 jam.", warn: ["Menyebabkan kantuk kuat. Jangan mengemudi."], contra: ["Glaukoma sudut sempit","Retensi urin","Bayi baru lahir"] },
  { name: "Povidone Iodine", cat: "Bebas", kw: ["luka","lecet","antiseptik","gores"], dose: "Oleskan pada luka bersih sesuai kemasan. Hanya luar, jangan ditelan.", warn: ["Hentikan jika iritasi."], contra: ["Alergi iodine","Luka dalam atau besar"] },
  { name: "Dextromethorphan", cat: "Bebas terbatas", kw: ["batuk","batuk kering"], dose: "Dewasa: 10–20 mg tiap 4–6 jam. Maks. 120 mg/24 jam.", warn: ["Bukan untuk batuk berdahak berat."], contra: ["Anak <6 tahun","Penggunaan MAOI <14 hari"] },
];

// Panduan luka statis (pengganti AI): jalan offline, selalu tersedia.
const WOUND = {
  sayat: ["Cuci tanganmu, lalu bilas luka dengan air bersih mengalir beberapa menit.", "Bersihkan kotoran di sekitar luka dengan air/sabun; jangan gosok luka dalam.", "Jika berdarah, tekan dengan kasa bersih 10–15 menit tanpa mengintip terus.", "Tutup dengan perban/kasa steril; ganti jika basah atau kotor.", "Cari bantuan jika luka dalam, tidak berhenti berdarah, atau tanda infeksi (bengkak, panas, nanah)."],
  bakar: ["Singkirkan sumber panas; lepas perhiasan sebelum bengkak (jika menempel, jangan paksa).", "Bilas dengan air bersih suhu ruang 20 menit — pakai timer di bawah.", "Jangan pakai es, odol, mentega, atau pasta apa pun.", "Tutup longgar dengan kain/kasa bersih lembap; jangan pecahkan lepuh.", "Hubungi 112 jika luka luas, di wajah/tangan, atau korban lemas."],
};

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

// Validasi keluaran AI: buang selain bentuk persis ini (pengganti validasi server).
function parseAssessment(text) {
  try {
    const o = JSON.parse(String(text).replace(/```(json)?/g, "").trim());
    const ok = o && ["poor", "ok", "good"].includes(o.imageQuality) && ["minor", "moderate", "urgent"].includes(o.severity)
      && Array.isArray(o.observable) && Array.isArray(o.immediateActions) && Array.isArray(o.avoid) && typeof o.escalate === "boolean";
    return ok ? o : null;
  } catch { return null; }
}

if (typeof module !== "undefined") module.exports = { evaluateAsnt, formatKompak, detectRedFlag, MEDS, WOUND, parseAssessment, LATIHAN_CASES, urutanLatihan, gradeLatihan };

// ---------- DOM ----------
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // Tab
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-tab]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
  }));
  const showTab = (n) => $(`[data-tab="${n}"]`).click();

  // Badge online/offline
  const badge = $("#offlineBadge");
  const setBadge = () => { badge.textContent = navigator.onLine ? "Online" : "Offline — tetap bisa P3K"; badge.classList.toggle("off", !navigator.onLine); };
  addEventListener("online", setBadge); addEventListener("offline", setBadge); setBadge();

  // Triase ASNT
  let level = null, breathing = null;
  const renderTriage = () => {
    $$("#asntButtons button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.level === level)));
    $("#breathingBox").hidden = !(level && level !== "awas" && !breathing);
    const out = level && (level === "awas" || breathing) ? evaluateAsnt(level, breathing || "normal") : null;
    $("#triageResult").hidden = !out;
    if (!out) return;
    $("#triageMessage").textContent = out.message;
    $("#recoveryText").hidden = !out.recoveryPosition;
    $("#call112Link").hidden = !out.call112;
    $("#toRjp").hidden = !out.cpr;
  };
  $$("#asntButtons button").forEach((b) => b.addEventListener("click", () => { level = b.dataset.level; breathing = null; renderTriage(); }));
  $("#breathNormal").addEventListener("click", () => { breathing = "normal"; renderTriage(); });
  $("#breathAbnormal").addEventListener("click", () => { breathing = "abnormal"; renderTriage(); });
  $("#resetTriage").addEventListener("click", () => { level = breathing = null; renderTriage(); });
  $("#toRjp").addEventListener("click", () => { showTab("rjp"); $("#metronomeBtn").focus(); });

  // Metronom RJP 110 BPM — lookahead scheduler Web Audio.
  // Tiap 25ms jadwalkan bunyi s.d. 0,12 dtk ke depan; tempo tidak meleset walau JS sibuk.
  const BPM = 110, STEP = 60 / BPM;
  let ctx = null, timer = null, nextTime = 0, beat = 0;
  const drawAt = [];
  const beep = (t) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 1100; g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .09);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .1);
  };
  const scheduler = () => {
    while (nextTime < ctx.currentTime + .12) {
      beep(nextTime); drawAt.push({ time: nextTime, beat: ++beat }); nextTime += STEP;
    }
    while (drawAt.length && drawAt[0].time <= ctx.currentTime) {
      const d = drawAt.shift();
      $("#beatCount").textContent = d.beat;
      const dot = $("#beatDot"); dot.classList.add("on"); setTimeout(() => dot.classList.remove("on"), 120);
    }
  };
  const stopMetro = () => { clearInterval(timer); timer = null; $("#metronomeBtn").textContent = "▶ Mulai metronom"; if (ctx) ctx.suspend(); };
  $("#metronomeBtn").addEventListener("click", () => {
    if (timer) return stopMetro();
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume(); nextTime = ctx.currentTime + .06; if (!beat) beat = 0;
    timer = setInterval(scheduler, 25); $("#metronomeBtn").textContent = "⏸ Berhenti";
  });
  $("#metronomeReset").addEventListener("click", () => { stopMetro(); beat = 0; drawAt.length = 0; $("#beatCount").textContent = "0"; });

  // Luka: red flag + panduan statis + Burn Timer 20 menit (bisa dari panduan, tanpa AI)
  $$(".redflag").forEach((c) => c.addEventListener("change", () => { $("#woundAlert").hidden = !$(".redflag:checked"); }));
  const renderWound = (kind) => {
    $$("[data-wound]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.wound === kind)));
    $("#woundSteps").innerHTML = WOUND[kind].map((s) => `<li>${s}</li>`).join("");
    $("#burnBox").hidden = kind !== "bakar";
  };
  $$("[data-wound]").forEach((b) => b.addEventListener("click", () => renderWound(b.dataset.wound)));
  renderWound("sayat");

  let burnEnd = null, burnTimer = null, burnLeft = 20 * 60;
  const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const renderBurn = () => { $("#burnClock").textContent = clock(burnLeft); $("#burnBtn").textContent = burnTimer ? "⏸ Jeda" : burnLeft === 1200 ? "▶ Mulai" : "▶ Lanjutkan"; };
  const stopBurn = () => { clearInterval(burnTimer); burnTimer = null; renderBurn(); };
  $("#burnBtn").addEventListener("click", () => {
    if (burnTimer) return stopBurn();
    if (burnLeft <= 0) burnLeft = 1200;
    burnEnd = Date.now() + burnLeft * 1000;
    burnTimer = setInterval(() => {
      burnLeft = Math.max(0, Math.ceil((burnEnd - Date.now()) / 1000)); renderBurn();
      if (!burnLeft) { stopBurn(); $("#burnBox").insertAdjacentHTML("beforeend", '<p class="alert">⏰ 20 menit selesai. Jika belum membaik, hubungi 112.</p>'); }
    }, 250);
    renderBurn();
  });
  $("#burnReset").addEventListener("click", () => { stopBurn(); burnLeft = 1200; renderBurn(); });

  // AI opsional (BYOK): kunci hanya di localStorage perangkat ini, tidak pernah ke repo/server.
  const aiCfg = () => ({ base: $("#aiBase").value.trim().replace(/\/+$/, ""), key: $("#aiKey").value.trim(), model: $("#aiModel").value.trim() });
  try {
    const c = JSON.parse(localStorage.getItem("safety1-ai") || "{}");
    if (c.base) $("#aiBase").value = c.base; if (c.key) $("#aiKey").value = c.key; if (c.model) $("#aiModel").value = c.model;
  } catch {}
  ["aiBase", "aiKey", "aiModel"].forEach((id) => $("#" + id).addEventListener("input", () => { try { localStorage.setItem("safety1-ai", JSON.stringify(aiCfg())); } catch {} }));

  let aiPhotoData = null;
  $("#aiPhoto").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { // perkecil agar payload ringan
      const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      aiPhotoData = cv.toDataURL("image/jpeg", .8);
      $("#aiStatus").textContent = "Foto siap (" + f.name + ")";
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $("#aiBtn").addEventListener("click", async () => {
    const { base, key, model } = aiCfg(), box = $("#aiResult"), st = $("#aiStatus");
    const gagal = (m) => { st.textContent = ""; box.innerHTML = `<div class="box warn" role="alert"><p>${m}</p><p class="sub">Panduan statis di atas tetap berlaku.</p></div>`; };
    if ($(".redflag:checked")) return gagal('Ada red flag — AI dilewati, hubungi <a href="tel:112">112</a> sekarang.');
    if (!base || !key || !model) return gagal("Isi Base URL, API key, dan model vision dulu (tersimpan hanya di perangkat ini).");
    if (!aiPhotoData) return gagal("Pilih/ambil foto luka dulu.");
    st.textContent = "Menghubungi AI… (maks. 20 detik)";
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(base + "/chat/completions", { method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify({ model, messages: [{ role: "user", content: [
          { type: "text", text: 'Kamu asisten P3K. Jawab HANYA JSON: {"imageQuality":"poor|ok|good","severity":"minor|moderate|urgent","observable":["..."],"immediateActions":["..."],"avoid":["..."],"escalate":true/false,"escalateReason":"..."} Jangan memberi diagnosis, nama obat, atau dosis. Jika foto buram/gelap/bukan luka, imageQuality="poor".' },
          { type: "image_url", image_url: { url: aiPhotoData } } ] }] }) });
      clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      const a = parseAssessment(j.choices?.[0]?.message?.content || "");
      if (!a) return gagal("Respons AI tidak valid dan dibuang. Coba lagi atau pakai panduan statis.");
      if (a.imageQuality === "poor") return gagal("AI menolak: kualitas foto buruk (buram/gelap/bukan luka). Ambil ulang foto yang terang & fokus.");
      const li = (arr) => arr.map((x) => `<li>${esc(x)}</li>`).join("");
      box.innerHTML = `<div class="box" role="status"><h3>Hasil AI — bukan diagnosis</h3>
        <p>Keparahan teramati: <strong>${a.severity}</strong></p>
        ${a.observable.length ? `<p><strong>Teramati:</strong></p><ul class="steps">${li(a.observable)}</ul>` : ""}
        <p><strong>Langkah segera:</strong></p><ol class="steps">${li(a.immediateActions)}</ol>
        ${a.avoid.length ? `<p><strong>Hindari:</strong></p><ul class="steps">${li(a.avoid)}</ul>` : ""}
        ${a.escalate ? `<p class="alert">Eskalasi: ${esc(a.escalateReason || "")} Hubungi <a href="tel:112">112</a>.</p>` : ""}
        <p class="sub">AI bisa salah. Jika ragu, ikuti panduan statis / hubungi 112.</p></div>`;
      st.textContent = "Selesai";
    } catch (err) { clearTimeout(t); gagal("AI gagal dihubungi (" + (err.name === "AbortError" ? "timeout 20 dtk" : esc(err.message)) + "). Cek kunci/provider dan izin CORS provider."); }
  });

  // ObatPedia: red flag mengunci hasil
  $("#medForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#medQuery").value.trim(), box = $("#medResult");
    if (!q) return (box.innerHTML = '<p class="sub">Tulis keluhan dulu ya.</p>');
    const flag = detectRedFlag(q);
    if (flag) return (box.innerHTML = `<div class="box warn" role="alert">🚨 “${q}” mengandung tanda bahaya (<b>${flag}</b>). Hasil obat dikunci — hubungi <a href="tel:112">112</a> sekarang.</div>`);
    const hits = MEDS.filter((m) => { const t = norm(q); return m.kw.some((k) => norm(k).split(" ").some((w) => t.includes(w))); });
    box.innerHTML = hits.length
      ? hits.map((m) => `<article class="med-card"><h3>${m.name} <span class="tag">${m.cat}</span></h3><p>${m.dose}</p><p><strong>Waspada:</strong> ${m.warn.join(" ")}</p><p><strong>Hindari bila:</strong> ${m.contra.join(", ")}</p></article>`).join("")
      : '<p class="sub">Tidak ada obat cocok di daftar label ini. Jangan tebak obat — konsultasi apoteker/dokter.</p>';
  });

  // KOMPAK: auto-simpan localStorage + salin
  const form = $("#kompakForm");
  const readKompak = () => Object.fromEntries(new FormData(form).entries());
  const renderKompak = () => { $("#kompakPreview").textContent = formatKompak(readKompak()); };
  try { Object.entries(JSON.parse(localStorage.getItem("kompak") || "{}")).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; }); } catch {}
  form.addEventListener("input", () => { try { localStorage.setItem("kompak", JSON.stringify(readKompak())); } catch {} renderKompak(); });
  renderKompak();
  $("#copyKompak").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(formatKompak(readKompak())); $("#copyStatus").textContent = "Tersalin ✓"; }
    catch { $("#copyStatus").textContent = "Gagal menyalin — salin manual dari kotak bawah."; }
  });
  $("#clearKompak").addEventListener("click", () => { form.reset(); localStorage.removeItem("kompak"); renderKompak(); $("#copyStatus").textContent = ""; });

  // Service worker (butuh http(s), tidak jalan dari file://)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
}
