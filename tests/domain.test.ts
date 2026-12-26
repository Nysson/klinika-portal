import { describe, expect, it } from "vitest";
import { canEnterVideo, freeSlots, labStatus, matches, nextSlot, outstanding, smsParts } from "@/lib/domain";
import { fmtMoney, som } from "@/lib/format";
import { addMonths, dayKey, makeIso } from "@/lib/time";
import { buildSeed } from "@/services/demo/seed";
import type { Doctor, Invoice } from "@/services/types";

const doc = { id: "d", active: true, daysOff: ["2026-03-04"], hours: { 0: null, 1: ["09:00", "11:00"], 2: ["09:00", "11:00"], 3: ["09:00", "11:00"], 4: null, 5: null, 6: null } } as unknown as Doctor;
const now = Date.parse(makeIso("2026-03-02", "09:10")); // dushanba

describe("bo'sh vaqtlar", () => {
  it("o'tgan vaqtni bermaydi", () => expect(freeSlots(doc, "2026-03-02", [], now)).toEqual(["09:30", "10:00", "10:30"].map((h) => makeIso("2026-03-02", h))));
  it("band vaqtni bermaydi, boshqa shifokornikiga qaramaydi", () => {
    const at = makeIso("2026-03-03", "09:30");
    expect(freeSlots(doc, "2026-03-03", [{ doctorId: "d", at }], now)).not.toContain(at);
    expect(freeSlots(doc, "2026-03-03", [{ doctorId: "x", at }], now)).toContain(at);
  });
  it("dam olish kuni va o'chirilgan shifokorda bo'sh", () => {
    expect(freeSlots(doc, "2026-03-04", [], now)).toEqual([]);
    expect(freeSlots(doc, "2026-03-05", [], now)).toEqual([]);
    expect(freeSlots({ ...doc, active: false }, "2026-03-03", [], now)).toEqual([]);
  });
  it("eng yaqin vaqtni topadi", () => expect(nextSlot({ ...doc, daysOff: ["2026-03-02"] }, [], now)).toBe(makeIso("2026-03-03", "09:00")));
});

describe("tahlil holati", () => {
  it.each([[4, "normal"], [5.2, "normal"], [5.5, "watch"], [7, "abnormal"], [1.8, "watch"], [1, "abnormal"]])("%s -> %s", (value, s) => expect(labStatus({ value, min: 2, max: 5.2 })).toBe(s));
  it("chegara bo'lmasa me'yorda", () => expect(labStatus({ value: 9, min: null, max: null })).toBe("normal"));
});

describe("pul", () => {
  it("faqat ochiq hisoblar qo'shiladi", () => expect(outstanding([{ due: 5, status: "due" }, { due: 7, status: "paid" }, { due: 3, status: "due" }, { due: 9, status: "refunded" }] as Invoice[])).toBe(8));
  it("tiyindan so'mga", () => expect(fmtMoney(som(116_000), "uz").replace(/\s/g, " ")).toContain("116 000"));
});

it("video xona 10 daqiqa oldin ochiladi", () => {
  const at = new Date(now + 600_000).toISOString();
  expect(canEnterVideo(at, now)).toBe(true);
  expect(canEnterVideo(at, now - 1000)).toBe(false);
});
it("SMS bo'laklari", () => { expect(smsParts("a".repeat(160)).parts).toBe(1); expect(smsParts("a".repeat(161)).parts).toBe(2); expect(smsParts("я".repeat(71)).parts).toBe(2); });
it("qidiruv apostrofga qaramaydi", () => expect(matches("ogriq", "Bosh og‘rig‘i ogʻriq")).toBe(true));
it("Toshkent kuni va oy oxiri", () => { expect(dayKey("2026-03-01T20:00:00Z")).toBe("2026-03-02"); expect(addMonths("2026-01-31", 1)).toBe("2026-02-28"); });

describe("demo ma'lumot haftaning har kuni to'g'ri", () => {
  for (let i = 0; i < 7; i++) it(`kun ${i}`, () => {
    const t = now + i * 86_400_000, db = buildSeed(t);
    const up = db.appointments.filter((a) => a.status === "upcoming");
    expect(new Set(up.map((a) => a.doctorId + a.at)).size).toBe(up.length);
    expect(new Set(db.appointments.map((a) => a.id)).size).toBe(db.appointments.length);
    expect(up.filter((a) => a.doctorId === "d1" && dayKey(a.at) === dayKey(t))).toHaveLength(2);
    expect(up.some((a) => a.patientId === "p1" && a.kind === "video")).toBe(true);
    for (const a of db.appointments) expect(db.patients.some((p) => p.id === a.patientId)).toBe(true);
  });
});
