export type Lang = "uz" | "ru" | "en";
/** Uch tildagi matn: [uz, ru, en] */
export type L3 = [string, string, string];
export type Text = string | L3;

export type Role = "patient" | "doctor" | "admin";
export type Relation = "self" | "daughter" | "son" | "mother" | "father" | "spouse";

export interface Session { role: Role; userId: string; activePatientId: string }

export interface FileRef { id: string; name: string; type: string; size: number }

export interface Patient {
  id: string; ownerId: string; name: string; birth: string; phone: string; relation: Relation;
  card: string; heightCm: number; active: boolean;
  allergies?: string; medications?: string; emergencyName?: string; emergencyPhone?: string;
}
export interface Department { id: string; name: L3; active: boolean }
export interface Service { id: string; deptId: string; name: Text; price: number }
/** 0 = yakshanba. null = ishlamaydi */
export type WeekHours = Record<number, [string, string] | null>;
export interface Doctor {
  id: string; name: string; deptId: string; rating: number; years: number; langs: Lang[];
  price: number; videoPrice: number; active: boolean; hours: WeekHours; daysOff: string[];
}
export type ApptStatus = "upcoming" | "completed" | "cancelled" | "noshow";
export interface Appointment {
  id: string; patientId: string; doctorId: string; at: string; kind: "clinic" | "video"; reason: Text;
  status: ApptStatus; confirmed: boolean; online: boolean; price: number; cancelReason?: string;
}
export interface Message {
  id: string; patientId: string; doctorId: string; from: "patient" | "doctor"; text: Text;
  files: FileRef[]; at: string; read: boolean;
}
export interface Visit {
  id: string; patientId: string; doctorId: string; at: string;
  diagnosis: Text; treatment: Text; notes: Text; files: FileRef[];
}
export interface LabResult {
  id: string; patientId: string; doctorId: string; name: L3; value: number; unit: string;
  min: number | null; max: number | null; at: string; comment: Text; released: boolean;
}
export interface Vital {
  patientId: string; at: string; sys: number; dia: number; weight: number; pulse: number;
  glucose: number; chol: number; ldl: number; hdl: number;
}
export interface Prescription {
  id: string; patientId: string; doctorId: string; name: string; dose: string; instructions: Text;
  refills: number; expires: string; reminder: boolean; reminderTime: string;
}
export type RxAction = "refill" | "renew" | "pharmacy";
export interface RxRequest {
  id: string; rxId: string; patientId: string; doctorId: string; action: RxAction;
  status: "pending" | "approved" | "rejected"; reason?: string; pharmacy?: string; at: string;
}
export type PayVia = "click" | "payme" | "card" | "cash";
export interface Invoice {
  id: string; patientId: string; title: Text; at: string; insurance: number; due: number;
  status: "due" | "paid" | "refunded"; paidAt?: string; via?: PayVia;
}
export type CardBrand = "Uzcard" | "Humo" | "Visa" | "Mastercard";
export interface PayMethod { id: string; ownerId: string; brand: CardBrand; last4: string; exp: string; isDefault: boolean }
export interface Policy {
  id: string; patientId: string; tier: "primary" | "secondary"; company: string; number: string; program: string;
  from: string; to: string; limit: number; used: number; share: number;
  status: "verified" | "pending" | "rejected" | "unverified"; files: FileRef[];
}
export interface CheckIn {
  appointmentId: string; patientId: string; step: number; data: Record<string, string>;
  idFile?: FileRef; signature?: string; doneAt?: string;
}
export type Folder = "forms" | "labs" | "bills" | "other";
export interface Doc { id: string; patientId: string; folder: Folder; at: string; file: FileRef }
export type NoticeType = "appointment" | "lab" | "rx" | "billing" | "message" | "checkin";
export interface Notice {
  id: string; patientId: string; type: NoticeType; title: L3; body: L3; href: string; at: string; read: boolean;
}
export type SmsKey = "booked" | "remind24" | "remind2" | "lab" | "rx" | "billing" | "checkin" | "moved" | "cancelled";
export interface SmsLog { id: string; phone: string; key: SmsKey; text: string; at: string }
export interface Ticket { id: string; patientId: string; subject: string; text: string; at: string; status: "open" | "closed"; reply?: string }
export interface Prefs { lang: Lang; portal: Record<NoticeType, boolean>; sms: Record<NoticeType, boolean> }
export interface Clinic { name: string; phone: string; address: string; hours: string }

export interface Snapshot {
  clinic: Clinic; patients: Patient[]; departments: Department[]; services: Service[]; doctors: Doctor[];
  appointments: Appointment[]; messages: Message[]; visits: Visit[]; labs: LabResult[]; vitals: Vital[];
  prescriptions: Prescription[]; rxRequests: RxRequest[]; invoices: Invoice[]; payMethods: PayMethod[];
  policies: Policy[]; checkIns: CheckIn[]; docs: Doc[]; notices: Notice[]; sms: SmsLog[]; tickets: Ticket[];
  prefs: Record<string, Prefs>; templates: Record<SmsKey, Record<Lang, string>>;
  /** Shifokor band vaqtlari: boshqa bemorlarning ma'lumotisiz, faqat vaqt */
  busy: { doctorId: string; at: string }[];
}

export type ErrorCode = "slot_taken" | "not_found" | "bad_code" | "unknown_phone" | "pay_failed" | "file_type" | "file_size" | "invalid";
export class AppError extends Error {
  constructor(public code: ErrorCode) { super(code); }
}

export interface BookInput { patientId: string; doctorId: string; at: string; kind: "clinic" | "video"; reason: string; online?: boolean }
export interface NewVisit { appointmentId: string; diagnosis: string; treatment: string; notes: string; files: FileRef[]; rx?: Omit<NewRx, "patientId" | "doctorId"> }
export interface NewRx { patientId: string; doctorId: string; name: string; dose: string; instructions: string; refills: number; expires: string }

/** Butun portal shu interfeys orqali ishlaydi. Demo va haqiqiy API bir xil metodlarni beradi. */
export interface PortalApi {
  requestCode(phone: string): Promise<void>;
  signIn(phone: string, code: string): Promise<Session>;
  book(i: BookInput): Promise<string>;
  reschedule(id: string, at: string): Promise<void>;
  cancel(id: string, reason: string): Promise<void>;
  markNoShow(id: string): Promise<void>;
  sendMessage(patientId: string, doctorId: string, from: "patient" | "doctor", text: string, files: FileRef[]): Promise<void>;
  readMessages(patientId: string, doctorId: string, by: "patient" | "doctor"): Promise<void>;
  readNotices(ids: string[]): Promise<void>;
  setReminder(rxId: string, on: boolean, time: string): Promise<void>;
  requestRx(rxId: string, action: RxAction, pharmacy?: string): Promise<void>;
  resolveRx(id: string, approve: boolean, reason?: string): Promise<void>;
  createRx(i: NewRx): Promise<void>;
  completeVisit(i: NewVisit): Promise<void>;
  addLab(i: Omit<LabResult, "id">): Promise<void>;
  updateLab(id: string, comment: string, release: boolean): Promise<void>;
  pay(invoiceIds: string[], via: PayVia, fail?: boolean): Promise<void>;
  addPayMethod(i: Omit<PayMethod, "id" | "isDefault">): Promise<void>;
  removePayMethod(id: string): Promise<void>;
  createInvoice(i: { patientId: string; title: string; insurance: number; due: number }): Promise<void>;
  setInvoice(id: string, status: Invoice["status"]): Promise<void>;
  submitPolicy(id: string, files: FileRef[]): Promise<void>;
  resolvePolicy(id: string, ok: boolean): Promise<void>;
  saveCheckIn(c: CheckIn): Promise<void>;
  addFamily(i: Pick<Patient, "ownerId" | "name" | "birth" | "relation">): Promise<string>;
  savePatient(p: Partial<Patient> & { id?: string }): Promise<void>;
  addDoc(patientId: string, folder: Folder, file: FileRef): Promise<void>;
  removeDoc(id: string): Promise<void>;
  savePrefs(ownerId: string, p: Prefs): Promise<void>;
  createTicket(patientId: string, subject: string, text: string): Promise<void>;
  replyTicket(id: string, reply: string): Promise<void>;
  saveDoctor(d: Partial<Doctor> & { id?: string }): Promise<void>;
  saveDepartment(d: Partial<Department> & { id?: string }): Promise<void>;
  saveService(s: Partial<Service> & { id?: string }): Promise<void>;
  removeService(id: string): Promise<void>;
  saveTemplate(key: SmsKey, v: Record<Lang, string>): Promise<void>;
  saveClinic(c: Clinic): Promise<void>;
  reset(): Promise<void>;
}
