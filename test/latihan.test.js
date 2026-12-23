"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { LATIHAN_CASES, urutanLatihan, gradeLatihan } = require("../js/logika.js");
const kasus = (id) => LATIHAN_CASES.find((k) => k.id === id);

test("urutanLatihan dengan rng nol deterministik", () => {
  assert.deepEqual(urutanLatihan(() => 0), ["pingsan-napas-normal", "tidak-respon", "sadar"]);
});

test("jawaban sempurna kasus tidak-respon skor 3/3", () => {
  const g = gradeLatihan(kasus("tidak-respon"), { level: "tidak_respon", breathing: "abnormal", action: "cpr112" });
  assert.equal(g.skor, 3); assert.equal(g.maks, 3);
  assert.deepEqual(g.benar, { level: true, napas: true, tindakan: true });
  assert.equal(g.tindakanBenar, "cpr112");
});

test("napas salah pada kasus tidak-respon menghilangkan poin napas saja", () => {
  const g = gradeLatihan(kasus("tidak-respon"), { level: "tidak_respon", breathing: "normal", action: "cpr112" });
  assert.equal(g.skor, 2); assert.equal(g.benar.napas, false); assert.equal(g.benar.tindakan, true);
});

test("kasus sadar tanpa napas: tindakan cpr112 salah, maks 2", () => {
  const g = gradeLatihan(kasus("sadar"), { level: "awas", breathing: null, action: "cpr112" });
  assert.equal(g.skor, 1); assert.equal(g.maks, 2);
  assert.equal(g.benar.napas, null); assert.equal(g.tindakanBenar, "pantau");
});

test("kasus tak dikenal throw", () => {
  assert.throws(() => gradeLatihan(null, {}), /kasus tidak dikenal/);
  assert.throws(() => gradeLatihan({ id: "ngasal" }, {}), /kasus tidak dikenal/);
});
