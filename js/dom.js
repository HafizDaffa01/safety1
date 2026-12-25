"use strict";

// ---------- DOM ----------
if (typeof document !== "undefined") {
  let MEDS = [], WOUND = {};

  function initDom() {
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
    const setBadge = () => { badge.textContent = navigator.onLine ? "Online" : "Offline"; badge.classList.toggle("off", !navigator.onLine); };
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
    const stopMetro = () => { clearInterval(timer); timer = null; $("#metronomeBtn").textContent = "▶ Mulai metronom"; $("#rjpRing").classList.add("paused"); if (ctx) ctx.suspend(); };
    $("#metronomeBtn").addEventListener("click", () => {
      if (timer) return stopMetro();
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume(); nextTime = ctx.currentTime + .06; if (!beat) beat = 0;
      timer = setInterval(scheduler, 25); $("#metronomeBtn").textContent = "⏸ Berhenti"; $("#rjpRing").classList.remove("paused");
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
        if (!burnLeft) { stopBurn(); $("#burnBox").insertAdjacentHTML("beforeend", '<p class="alert">20 menit selesai. Jika belum membaik, hubungi 112.</p>'); }
      }, 250);
      renderBurn();
    });
    $("#burnReset").addEventListener("click", () => { stopBurn(); burnLeft = 1200; renderBurn(); });

    // Latihan skenario: state sesi di memori, penilaian dari gradeLatihan (logika murni).
    const fmtDurasi = (ms) => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
    const labelTindakan = { pantau: "Pantau saja, tidak perlu 112 sekarang", recovery112: "Hubungi 112 + posisi pemulihan", cpr112: "Hubungi 112 + mulai RJP 110 BPM" };
    let urutan = [], indeks = 0, skor = 0, maks = 0, mulaiPada = 0, timerId = null;
    let jawaban = { level: null, breathing: null, action: null };
    const kasusAktif = () => LATIHAN_CASES.find((k) => k.id === urutan[indeks]);
    const renderSkor = () => { $("#latihanSkor").textContent = `Skor: ${skor}/${maks}`; };
    const tampilKasus = () => {
      jawaban = { level: null, breathing: null, action: null };
      $("#latihanJudul").textContent = `Kasus ${indeks + 1} dari ${urutan.length}`;
      $("#latihanTeks").textContent = kasusAktif().teks;
      $("#latihanLevels").hidden = false;
      $("#latihanNapas").hidden = true;
      $("#latihanTindakan").hidden = true;
      $("#latihanFeedback").textContent = "";
      $("#latihanBerikutnya").hidden = true;
      $$("#latihanLevels button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      $("#latihanProgressBar").style.width = `${(indeks / urutan.length) * 100}%`;
      renderSkor();
    };
    const mulaiLatihan = () => {
      urutan = urutanLatihan(); indeks = 0; skor = 0; maks = 0; mulaiPada = Date.now();
      $("#latihanStart").hidden = true;
      $("#latihanHasil").hidden = true;
      $("#latihanBox").hidden = false;
      clearInterval(timerId);
      $("#latihanTimer").textContent = "00:00";
      timerId = setInterval(() => { $("#latihanTimer").textContent = fmtDurasi(Date.now() - mulaiPada); }, 500);
      tampilKasus();
    };
    $("#latihanStart").addEventListener("click", mulaiLatihan);
    $("#latihanUlang").addEventListener("click", mulaiLatihan);
    $$("#latihanLevels button").forEach((b) => b.addEventListener("click", () => {
      $$("#latihanLevels button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      jawaban.level = b.dataset.level;
      if (b.dataset.level === "awas") { jawaban.breathing = null; $("#latihanNapas").hidden = true; $("#latihanTindakan").hidden = false; }
      else { $("#latihanTindakan").hidden = true; $("#latihanNapas").hidden = false; }
    }));
    const pilihNapas = (v) => () => { jawaban.breathing = v; $("#latihanNapas").hidden = true; $("#latihanTindakan").hidden = false; };
    $("#latihanNapasNormal").addEventListener("click", pilihNapas("normal"));
    $("#latihanNapasAbnormal").addEventListener("click", pilihNapas("abnormal"));
    $$("#latihanTindakan button").forEach((b) => b.addEventListener("click", () => {
      jawaban.action = b.dataset.action;
      const g = gradeLatihan(kasusAktif(), jawaban);
      skor += g.skor; maks += g.maks;
      const kata = (ok) => (ok ? "Benar" : "Kurang tepat");
      let teks = `Level ASNT: ${kata(g.benar.level)}.`;
      if (g.benar.napas !== null) teks += ` Napas: ${kata(g.benar.napas)}.`;
      teks += ` Tindakan: ${kata(g.benar.tindakan)} — tindakan yang benar: ${labelTindakan[g.tindakanBenar]}. Skor kasus ini ${g.skor}/${g.maks}.`;
      $("#latihanFeedback").textContent = teks;
      $("#latihanLevels").hidden = true;
      $("#latihanTindakan").hidden = true;
      $("#latihanBerikutnya").textContent = indeks === urutan.length - 1 ? "Lihat hasil" : "Kasus berikutnya";
      $("#latihanBerikutnya").hidden = false;
      $("#latihanProgressBar").style.width = `${((indeks + 1) / urutan.length) * 100}%`;
      renderSkor();
    }));
    $("#latihanBerikutnya").addEventListener("click", () => {
      if (indeks < urutan.length - 1) { indeks++; tampilKasus(); }
      else {
        clearInterval(timerId); timerId = null;
        $("#latihanBox").hidden = true;
        $("#latihanHasil").hidden = false;
        $("#latihanRingkasan").textContent = `Skor akhir ${skor}/${maks} dalam waktu ${fmtDurasi(Date.now() - mulaiPada)}. Ulangi latihan untuk mengacak urutan kasusnya.`;
        $("#latihanStart").hidden = false;
      }
    });

    // ObatPedia: red flag mengunci hasil
    $("#medForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = $("#medQuery").value.trim(), box = $("#medResult");
      if (!q) return (box.innerHTML = '<p class="sub">Tulis keluhan dulu ya.</p>');
      const flag = detectRedFlag(q);
      if (flag) return (box.innerHTML = `<div class="box warn" role="alert">“${q}” mengandung tanda bahaya (<b>${flag}</b>). Hasil obat dikunci — hubungi <a href="tel:112">112</a> sekarang.</div>`);
      const hits = MEDS.filter((m) => { const t = norm(q); return m.kw.some((k) => norm(k).split(" ").some((w) => t.includes(w))); });
      box.innerHTML = hits.length
        ? hits.map((m) => `<article class="med-card"><h3>${m.name} <span class="tag">${m.cat}</span></h3><p>${m.dose}</p><p><strong>Waspada:</strong> ${m.warn.join(" ")}</p><p><strong>Hindari bila:</strong> ${m.contra.join(", ")}</p></article>`).join("")
        : '<p class="sub">Tidak ada obat cocok di daftar label ini. Jangan tebak obat — konsultasi apoteker/dokter.</p>';
    });

    // KOMPAK: 1 halaman — auto-simpan, cetak aktif saat semua field terisi
    const form = $("#kompakForm");
    const readKompak = () => Object.fromEntries(new FormData(form).entries());
    const renderKompak = () => { $("#kompakTanggal").textContent = new Date().toLocaleString("id-ID"); };

    // Isi ulang dari localStorage
    try { Object.entries(JSON.parse(localStorage.getItem("kompak") || "{}")).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; }); } catch {}

    const kompakLengkap = () => Object.values(readKompak()).every((v) => (v || "").trim().length > 0);
    function updateCetak() {
      const siap = kompakLengkap();
      $("#printKompak").disabled = !siap;
      $("#kompakStatus").textContent = siap ? "Semua field terisi. Tekan Cetak." : "Isi semua field untuk mengaktifkan Cetak.";
    }

    form.addEventListener("input", () => { try { localStorage.setItem("kompak", JSON.stringify(readKompak())); } catch {} renderKompak(); updateCetak(); });

    $("#printKompak").addEventListener("click", () => {
      if (!kompakLengkap()) return;
      renderKompak();
      try { if (typeof window.print === "function") { window.print(); return; } } catch (err) { /* fallback ke popup */ }
      showKompakFallback(formatKompak(readKompak()));
    });

    $("#clearKompak").addEventListener("click", () => {
      form.reset();
      localStorage.removeItem("kompak");
      renderKompak();
      updateCetak();
    });

    renderKompak();
    updateCetak();

    const showKompakFallback = (text) => {
      const ov = document.createElement("div");
      ov.className = "kompak-fallback";
      const box = document.createElement("div");
      box.innerHTML =
        "<h3>KETIDAKAN CETAK KOMPAK</h3>" +
        "<p>Pop-up ini berisi ringkasan KOMPAK sebagai fallback.</p>" +
        "<pre>" + text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</pre>" +
        "<button type=\"button\">Tutup</button>";
      box.querySelector("button").addEventListener("click", () => ov.remove());
      ov.appendChild(box);
      document.body.appendChild(ov);
    };
  }

  async function loadData() {
    const [medsResponse, woundResponse] = await Promise.all([
      fetch("data/meds.json"),
      fetch("data/wound.json"),
    ]);
    MEDS = await medsResponse.json();
    WOUND = await woundResponse.json();
    initDom();
  }

  loadData();

  // Daftarkan service worker untuk offline (hanya via HTTP, bukan file://)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
