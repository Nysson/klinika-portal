import { fmtMoney, phoneKey, pick } from "@/lib/format";
import { addMonths, dayKey, fmtDate, fmtTime } from "@/lib/time";
import type { Department, Doctor, L3, Notice, NoticeType, Patient, PortalApi, Service, Session, SmsKey, Snapshot } from "../types";
import { AppError } from "../types";
import { mutate, readDb, resetDb } from "./db";
import { clearFiles } from "./files";
import { ADMIN, DEMO_CODE, DEMO_PHONES, DOCTOR, defaultPrefs } from "./seed";

let n = 0;
const uid = (p: string) => `${p}${Date.now().toString(36)}${(n++).toString(36)}`;
const iso = () => new Date().toISOString();
const delay = () => new Promise((r) => setTimeout(r, 200 + Math.random() * 150));
const write = async <T,>(fn: (db: Snapshot) => T) => { await delay(); return mutate(fn); };
const need = <T,>(v: T | undefined): T => { if (v === undefined) throw new AppError("not_found"); return v; };
const byId = <T extends { id: string }>(a: T[], id: string) => need(a.find((x) => x.id === id));
/** Bor bo'lsa yangilaydi, bo'lmasa qo'shadi */
const upsert = <T extends { id: string }>(a: T[], v: Partial<T> & { id?: string }, make: () => T) => {
  const cur = v.id ? a.find((x) => x.id === v.id) : undefined;
  if (cur) Object.assign(cur, v); else a.push({ ...make(), ...v } as T);
};

function notify(db: Snapshot, patientId: string, type: NoticeType, title: L3, body: L3, href: string, sms?: SmsKey, at?: string) {
  const p = byId(db.patients, patientId);
  const prefs = db.prefs[p.ownerId] ?? defaultPrefs();
  if (prefs.portal[type]) db.notices.unshift({ id: uid("n"), patientId, type, title, body, href, at: iso(), read: false } satisfies Notice);
  if (sms && prefs.sms[type]) {
    const text = db.templates[sms][prefs.lang]
      .replaceAll("{clinic}", db.clinic.name).replaceAll("{date}", at ? fmtDate(at) : "").replaceAll("{time}", at ? fmtTime(at) : "")
      .replaceAll("{link}", `portal.example/t/${Math.random().toString(36).slice(2, 6)}`);
    db.sms.unshift({ id: uid("s"), phone: p.phone, key: sms, text, at: iso() });
  }
}
const when = (at: string): L3 => { const s = `${fmtDate(at)}, ${fmtTime(at)}`; return [s, s, s]; };
const assertFree = (db: Snapshot, doctorId: string, at: string, except?: string) => {
  if (Date.parse(at) < Date.now() || db.appointments.some((a) => a.id !== except && a.doctorId === doctorId && a.at === at && a.status === "upcoming")) throw new AppError("slot_taken");
};
const sessionFor = (phone: string): Session | null => {
  const k = phoneKey(phone);
  if (k === phoneKey(DEMO_PHONES.doctor)) return { role: "doctor", userId: DOCTOR, activePatientId: "" };
  if (k === phoneKey(DEMO_PHONES.admin)) return { role: "admin", userId: ADMIN, activePatientId: "" };
  const p = readDb().patients.find((x) => x.relation === "self" && x.active && phoneKey(x.phone) === k);
  return p ? { role: "patient", userId: p.id, activePatientId: p.id } : null;
};

export const demoApi: PortalApi = {
  async requestCode(phone) { await delay(); if (!sessionFor(phone)) throw new AppError("unknown_phone"); },
  async signIn(phone, code) {
    await delay();
    const s = sessionFor(phone);
    if (!s) throw new AppError("unknown_phone");
    if (code !== DEMO_CODE) throw new AppError("bad_code");
    return s;
  },
  book: (i) => write((db) => {
    assertFree(db, i.doctorId, i.at);
    const d = byId(db.doctors, i.doctorId);
    const id = uid("a");
    db.appointments.push({ id, patientId: i.patientId, doctorId: i.doctorId, at: i.at, kind: i.kind, reason: i.reason, status: "upcoming", confirmed: false, online: i.online ?? true, price: i.kind === "video" ? d.videoPrice : d.price });
    notify(db, i.patientId, "appointment", ["Qabulga yozildingiz", "Вы записаны на прием", "Visit booked"], [`${d.name}, ${when(i.at)[0]}`, `${d.name}, ${when(i.at)[0]}`, `${d.name}, ${when(i.at)[0]}`], "/appointments", "booked", i.at);
    notify(db, i.patientId, "checkin", ["Anketani oldindan to‘ldiring", "Заполните анкету заранее", "Check in before your visit"], when(i.at), "/check-in", "checkin");
    return id;
  }),
  reschedule: (id, at) => write((db) => {
    const a = byId(db.appointments, id);
    assertFree(db, a.doctorId, at, id);
    a.at = at; a.confirmed = false;
    notify(db, a.patientId, "appointment", ["Qabul ko‘chirildi", "Прием перенесен", "Visit rescheduled"], when(at), "/appointments", "moved", at);
  }),
  cancel: (id, reason) => write((db) => {
    const a = byId(db.appointments, id);
    a.status = "cancelled"; a.cancelReason = reason;
    notify(db, a.patientId, "appointment", ["Qabul bekor qilindi", "Прием отменен", "Visit cancelled"], when(a.at), "/appointments", "cancelled", a.at);
  }),
  markNoShow: (id) => write((db) => { byId(db.appointments, id).status = "noshow"; }),
  sendMessage: (patientId, doctorId, from, text, files) => write((db) => {
    db.messages.push({ id: uid("m"), patientId, doctorId, from, text, files, at: iso(), read: false });
    if (from === "doctor") {
      const d = byId(db.doctors, doctorId);
      const short = text.slice(0, 80) || files[0]?.name || "";
      notify(db, patientId, "message", [`${d.name} yozdi`, `${d.name}: сообщение`, `Message from ${d.name}`], [short, short, short], "/messages");
    }
  }),
  async readMessages(patientId, doctorId, by) {
    const unread = (m: Snapshot["messages"][number]) => m.patientId === patientId && m.doctorId === doctorId && m.from !== by && !m.read;
    if (readDb().messages.some(unread)) mutate((db) => {
      db.messages.filter(unread).forEach((m) => { m.read = true; });
      if (by === "patient") db.notices.forEach((x) => { if (x.patientId === patientId && x.type === "message") x.read = true; });
    });
  },
  async readNotices(ids) { mutate((db) => db.notices.forEach((x) => { if (ids.includes(x.id)) x.read = true; })); },
  setReminder: (id, on, time) => write((db) => { Object.assign(byId(db.prescriptions, id), { reminder: on, reminderTime: time }); }),
  requestRx: (rxId, action, pharmacy) => write((db) => {
    const r = byId(db.prescriptions, rxId);
    if (db.rxRequests.some((q) => q.rxId === rxId && q.status === "pending")) throw new AppError("invalid");
    if (action === "refill" && r.refills < 1) throw new AppError("invalid");
    db.rxRequests.unshift({ id: uid("q"), rxId, patientId: r.patientId, doctorId: r.doctorId, action, pharmacy, status: "pending", at: iso() });
  }),
  resolveRx: (id, approve, reason) => write((db) => {
    const q = byId(db.rxRequests, id), r = byId(db.prescriptions, q.rxId);
    if (q.status !== "pending") throw new AppError("invalid");
    q.status = approve ? "approved" : "rejected"; q.reason = reason;
    if (approve && q.action === "refill") r.refills -= 1;
    if (approve && q.action === "renew") { r.expires = addMonths(dayKey(Date.now()), 6); r.refills = Math.max(r.refills, 3); }
    notify(db, q.patientId, "rx", approve ? ["Retsept so‘rovi tasdiqlandi", "Запрос по рецепту одобрен", "Prescription request approved"] : ["Retsept so‘rovi rad etildi", "Запрос по рецепту отклонен", "Prescription request declined"], reason ? [reason, reason, reason] : [r.name, r.name, r.name], "/prescriptions", "rx");
  }),
  createRx: (i) => write((db) => {
    db.prescriptions.unshift({ id: uid("r"), ...i, reminder: false, reminderTime: "09:00" });
    notify(db, i.patientId, "rx", ["Yangi retsept", "Новый рецепт", "New prescription"], [i.name, i.name, i.name], "/prescriptions");
  }),
  completeVisit: (i) => write((db) => {
    const a = byId(db.appointments, i.appointmentId);
    if (a.status !== "upcoming") throw new AppError("invalid");
    a.status = "completed";
    db.visits.unshift({ id: uid("v"), patientId: a.patientId, doctorId: a.doctorId, at: iso(), diagnosis: i.diagnosis, treatment: i.treatment, notes: i.notes, files: i.files });
    if (i.rx) db.prescriptions.unshift({ id: uid("r"), patientId: a.patientId, doctorId: a.doctorId, ...i.rx, reminder: false, reminderTime: "09:00" });
    const pol = db.policies.find((p) => p.patientId === a.patientId && p.tier === "primary" && p.status === "verified");
    const insurance = pol ? Math.min(Math.round((a.price * (100 - pol.share)) / 100), pol.limit - pol.used) : 0;
    if (pol) pol.used += insurance;
    const inv = `INV-${2100 + db.invoices.length}`;
    db.invoices.unshift({ id: inv, patientId: a.patientId, title: ["Shifokor qabuli", "Прием врача", "Doctor visit"], at: iso(), insurance, due: a.price - insurance, status: "due" });
    notify(db, a.patientId, "billing", ["Yangi hisob", "Новый счет", "New invoice"], [inv, inv, inv], "/billing", "billing");
  }),
  addLab: (i) => write((db) => {
    const id = uid("l");
    db.labs.unshift({ id, ...i });
    if (i.released) labNotice(db, i.patientId, i.name);
  }),
  updateLab: (id, comment, release) => write((db) => {
    const l = byId(db.labs, id), first = release && !l.released;
    if (comment !== pick(l.comment, "uz")) l.comment = comment;
    if (first) { l.released = true; labNotice(db, l.patientId, l.name); }
  }),
  pay: (ids, via, fail) => write((db) => {
    if (fail) throw new AppError("pay_failed");
    ids.forEach((id) => { const v = byId(db.invoices, id); if (v.status === "due") Object.assign(v, { status: "paid", paidAt: iso(), via }); });
  }),
  addPayMethod: (i) => write((db) => { db.payMethods.push({ ...i, id: uid("c"), isDefault: !db.payMethods.some((c) => c.ownerId === i.ownerId) }); }),
  removePayMethod: (id) => write((db) => { db.payMethods = db.payMethods.filter((c) => c.id !== id); }),
  createInvoice: (i) => write((db) => {
    const id = `INV-${2100 + db.invoices.length}`;
    db.invoices.unshift({ id, ...i, at: iso(), status: "due" });
    const s = `${id}, ${fmtMoney(i.due, "uz")}`;
    notify(db, i.patientId, "billing", ["Yangi hisob", "Новый счет", "New invoice"], [s, s, s], "/billing", "billing");
  }),
  setInvoice: (id, status) => write((db) => { const v = byId(db.invoices, id); v.status = status; if (status === "paid") { v.paidAt = iso(); v.via = "cash"; } }),
  submitPolicy: (id, files) => write((db) => { const p = byId(db.policies, id); p.status = "pending"; if (files.length) p.files = files; }),
  resolvePolicy: (id, ok) => write((db) => {
    const p = byId(db.policies, id);
    p.status = ok ? "verified" : "rejected";
    notify(db, p.patientId, "billing", ok ? ["Polis tasdiqlandi", "Полис подтвержден", "Policy verified"] : ["Polis tasdiqlanmadi", "Полис не подтвержден", "Policy not verified"], [p.number, p.number, p.number], "/insurance");
  }),
  async saveCheckIn(c) {
    mutate((db) => {
      const i = db.checkIns.findIndex((x) => x.appointmentId === c.appointmentId);
      if (i < 0) db.checkIns.push(c); else db.checkIns[i] = c;
      if (c.doneAt) {
        byId(db.appointments, c.appointmentId).confirmed = true;
        const p = byId(db.patients, c.patientId);
        Object.assign(p, { allergies: c.data.allergies, medications: c.data.medications, emergencyName: c.data.emergencyName, emergencyPhone: c.data.emergencyPhone });
      }
    });
  },
  addFamily: (i) => write((db) => {
    const id = uid("p"), owner = byId(db.patients, i.ownerId);
    db.patients.push({ ...i, id, phone: owner.phone, card: `DEMO-${50200 + db.patients.length}`, heightCm: 0, active: true });
    return id;
  }),
  savePatient: (p) => write((db) => {
    const id = uid("p");
    upsert<Patient>(db.patients, p, () => ({ id, ownerId: id, name: "", birth: "1990-01-01", phone: "", relation: "self", card: `DEMO-${50200 + db.patients.length}`, heightCm: 0, active: true }));
  }),
  addDoc: (patientId, folder, file) => write((db) => { db.docs.unshift({ id: uid("f"), patientId, folder, file, at: iso() }); }),
  removeDoc: (id) => write((db) => { db.docs = db.docs.filter((d) => d.id !== id); }),
  async savePrefs(owner, p) { mutate((db) => { db.prefs[owner] = p; }); },
  createTicket: (patientId, subject, text) => write((db) => { db.tickets.unshift({ id: uid("t"), patientId, subject, text, at: iso(), status: "open" }); }),
  replyTicket: (id, reply) => write((db) => {
    const t = byId(db.tickets, id);
    t.reply = reply; t.status = "closed";
    notify(db, t.patientId, "message", ["Yordam xizmati javob berdi", "Ответ службы поддержки", "Support replied"], [reply, reply, reply], "/notifications");
  }),
  saveDoctor: (d) => write((db) => upsert<Doctor>(db.doctors, d, () => ({ id: uid("d"), name: "", deptId: db.departments[0].id, rating: 5, years: 0, langs: ["uz"], price: 0, videoPrice: 0, active: true, daysOff: [], hours: { 0: null, 1: ["09:00", "17:00"], 2: ["09:00", "17:00"], 3: ["09:00", "17:00"], 4: ["09:00", "17:00"], 5: ["09:00", "17:00"], 6: null } }))),
  saveDepartment: (d) => write((db) => upsert<Department>(db.departments, d, () => ({ id: uid("b"), name: ["", "", ""], active: true }))),
  saveService: (s) => write((db) => upsert<Service>(db.services, s, () => ({ id: uid("x"), deptId: db.departments[0].id, name: "", price: 0 }))),
  removeService: (id) => write((db) => { db.services = db.services.filter((s) => s.id !== id); }),
  saveTemplate: (key, v) => write((db) => { db.templates[key] = v; }),
  saveClinic: (c) => write((db) => { db.clinic = c; }),
  async reset() { await clearFiles(); resetDb(); },
};

function labNotice(db: Snapshot, patientId: string, name: L3) {
  notify(db, patientId, "lab", ["Yangi tahlil natijasi", "Новый результат анализа", "New lab result"], name, "/labs", "lab");
}

/** Har rolga faqat o'ziga tegishli ma'lumot beriladi. 2-bosqichda buni server qiladi. */
export function scope(db: Snapshot, s: Session): Snapshot {
  const busy = db.appointments.filter((a) => a.status === "upcoming").map((a) => ({ doctorId: a.doctorId, at: a.at }));
  if (s.role === "admin") return { ...db, busy, messages: [], visits: [], labs: db.labs, checkIns: [] };
  const mine = s.role === "patient"
    ? new Set(db.patients.filter((p) => p.ownerId === s.userId).map((p) => p.id))
    : new Set([...db.appointments, ...db.messages, ...db.prescriptions, ...db.labs].filter((x) => x.doctorId === s.userId).map((x) => x.patientId));
  const own = <T extends { patientId: string }>(a: T[]) => a.filter((x) => mine.has(x.patientId));
  const doc = s.role === "doctor";
  return {
    ...db, busy,
    patients: db.patients.filter((p) => mine.has(p.id)),
    appointments: own(db.appointments).filter((a) => !doc || a.doctorId === s.userId),
    messages: own(db.messages).filter((m) => !doc || m.doctorId === s.userId),
    visits: own(db.visits), labs: own(db.labs).filter((l) => doc || l.released), vitals: own(db.vitals), prescriptions: own(db.prescriptions),
    rxRequests: own(db.rxRequests).filter((q) => !doc || q.doctorId === s.userId),
    invoices: doc ? [] : own(db.invoices), payMethods: db.payMethods.filter((c) => c.ownerId === s.userId),
    policies: own(db.policies), checkIns: own(db.checkIns), docs: own(db.docs), notices: doc ? [] : own(db.notices),
    sms: [], tickets: doc ? [] : own(db.tickets), prefs: doc ? {} : { [s.userId]: db.prefs[s.userId] ?? defaultPrefs() },
  };
}

