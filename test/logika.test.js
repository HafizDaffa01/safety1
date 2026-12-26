"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateAsnt, detectRedFlag, searchMeds } = require("../js/logika.js");
const meds = require("../data/meds.json");

test("evaluateAsnt: awas tidak darurat", () => {
  const r = evaluateAsnt("awas");
  assert.equal(r.emergency, false);
  assert.equal(r.cpr, false);
  assert.equal(r.call112, false);
});

test("evaluateAsnt: napas abnormal → RJP + 112", () => {
  const r = evaluateAsnt("tidak_respon", "abnormal");
  assert.equal(r.emergency, true);
  assert.equal(r.cpr, true);
  assert.equal(r.call112, true);
  assert.equal(r.recoveryPosition, false);
});

test("evaluateAsnt: napas normal → posisi pemulihan + 112", () => {
  const r = evaluateAsnt("suara", "normal");
  assert.equal(r.cpr, false);
  assert.equal(r.call112, true);
  assert.equal(r.recoveryPosition, true);
});

test("detectRedFlag: menemukan tanda bahaya", () => {
  assert.equal(detectRedFlag("Saya nyeri dada sejak tadi"), "nyeri dada");
  assert.equal(detectRedFlag("cuma demam"), null);
});

test("searchMeds: cari nama dan keluhan", () => {
  assert.ok(searchMeds(meds, "paracetamol").some((m) => m.name === "Paracetamol"));
  assert.ok(searchMeds(meds, "demam").length > 0);
  assert.deepEqual(searchMeds(meds, ""), []);
  assert.deepEqual(searchMeds(meds, "zzzzz"), []);
});
