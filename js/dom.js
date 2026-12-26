"use strict";
/* Safety1 — interaksi halaman (DOM). Aturan P3K ada di js/logika.js. */

if (typeof document !== "undefined") {
  let MEDS = [], WOUND = {};

  function initDom() {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];

    // Tab: tampilkan panel yang dipilih, sembunyikan sisanya.
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-tab]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
    }));
    const showTab = (n) => $(`[data-tab="${n}"]`).click();

    // Triase ASNT: pilih level -> cek napas bila perlu -> tampilkan hasil.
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

    // Metronom RJP 110 BPM: satu ketukan tiap 545 ms (60000 / 110).
    const STEP_MS = Math.round(60000 / 110);
    let ctx = null, timer = null, beat = 0;
    const beep = () => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 1100;
      g.gain.setValueAtTime(.9, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .09);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .1);
    };
    const ketuk = () => {
      beat++;
      beep();
      $("#beatCount").textContent = beat;
      const dot = $("#beatDot"); dot.classList.add("on"); setTimeout(() => dot.classList.remove("on"), 120);
    };
    const stopMetro = () => {
      clearInterval(timer); timer = null;
      $("#metronomeBtn").textContent = "▶ Mulai metronom"; $("#rjpRing").classList.add("paused");
      if (ctx) ctx.suspend();
    };
    $("#metronomeBtn").addEventListener("click", () => {
      if (timer) return stopMetro();
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      ketuk(); // bunyi langsung saat ditekan, tanpa nunggu 545 ms
      timer = setInterval(ketuk, STEP_MS);
      $("#metronomeBtn").textContent = "⏸ Berhenti"; $("#rjpRing").classList.remove("paused");
    });
    $("#metronomeReset").addEventListener("click", () => { stopMetro(); beat = 0; $("#beatCount").textContent = "0"; });

    // Luka: red flag + panduan statis + Burn Timer 20 menit.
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
    const renderBurn = () => {
      $("#burnClock").textContent = clock(burnLeft);
      $("#burnBtn").textContent = burnTimer ? "⏸ Jeda" : burnLeft === 1200 ? "▶ Mulai" : "▶ Lanjutkan";
      $("#burnDone").hidden = burnLeft > 0;
    };
    const stopBurn = () => { clearInterval(burnTimer); burnTimer = null; renderBurn(); };
    $("#burnBtn").addEventListener("click", () => {
      if (burnTimer) return stopBurn();
      if (burnLeft <= 0) burnLeft = 1200;
      burnEnd = Date.now() + burnLeft * 1000;
      burnTimer = setInterval(() => {
        burnLeft = Math.max(0, Math.ceil((burnEnd - Date.now()) / 1000)); renderBurn();
        if (!burnLeft) stopBurn();
      }, 250);
      renderBurn();
    });
    $("#burnReset").addEventListener("click", () => { stopBurn(); burnLeft = 1200; renderBurn(); });

    // ObatPedia: cari nama + kata kunci, live dengan debounce 300 ms; red flag mengunci hasil.
    const medBox = $("#medResult");
    const cariObat = (q) => {
      q = q.trim();
      if (!q) return (medBox.innerHTML = '<p class="sub">Tulis keluhan atau nama obat dulu ya.</p>');
      const flag = detectRedFlag(q);
      if (flag) return (medBox.innerHTML = `<div class="box warn" role="alert">“${q}” mengandung tanda bahaya (<b>${flag}</b>). Hasil obat dikunci — hubungi <a href="tel:112">112</a> sekarang.</div>`);
      const hits = searchMeds(MEDS, q);
      medBox.innerHTML = hits.length
        ? hits.map((m) => `<article class="med-card"><h3>${m.name} <span class="tag">${m.cat}</span></h3><p>${m.dose}</p><p><strong>Waspada:</strong> ${m.warn.join(" ")}</p><p><strong>Hindari bila:</strong> ${m.contra.join(", ")}</p></article>`).join("")
        : '<p class="sub">Tidak ada obat cocok di daftar label ini. Jangan tebak obat — konsultasi apoteker/dokter.</p>';
    };
    let medTimer = null;
    $("#medQuery").addEventListener("input", () => {
      clearTimeout(medTimer);
      medTimer = setTimeout(() => cariObat($("#medQuery").value), 300);
    });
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
}
