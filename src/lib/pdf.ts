import { useStore } from "./store";

/** Kirill va o‘zbek harflari uchun Manrope PDFga joylanadi. */
let fonts: Promise<string[]> | null = null;
const load = async (w: number) => {
  const r = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/fonts/manrope-${w}.ttf`);
  if (!r.ok) throw new Error("font");
  const b = new Uint8Array(await r.arrayBuffer());
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s);
};

export interface PdfDoc { title: string; subtitle?: string; rows?: [string, string][]; sections?: { title: string; text: string }[] }

export async function makePdf(d: PdfDoc): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const [reg, bold] = await (fonts ??= Promise.all([load(400), load(700)]).catch((e) => { fonts = null; throw e; }));
  const clinic = useStore.getState().db!.clinic;
  const p = new jsPDF({ unit: "mm", format: "a4" });
  p.addFileToVFS("r.ttf", reg); p.addFont("r.ttf", "M", "normal");
  p.addFileToVFS("b.ttf", bold); p.addFont("b.ttf", "M", "bold");
  p.setFillColor(188, 0, 3); p.rect(0, 0, 210, 26, "F");
  p.setFont("M", "bold").setFontSize(15).setTextColor(255); p.text(clinic.name, 18, 13);
  p.setFont("M", "normal").setFontSize(9); p.text(`${clinic.phone}  ·  ${clinic.address}`, 18, 19.5);
  let y = 40;
  const line = (text: string, size: number, style: "normal" | "bold", color: number, x = 18, w = 174) => {
    p.setFont("M", style).setFontSize(size).setTextColor(color);
    for (const s of p.splitTextToSize(text, w) as string[]) {
      if (y > 278) { p.addPage(); y = 20; }
      p.text(s, x, y); y += size * 0.5;
    }
  };
  line(d.title, 17, "bold", 26);
  if (d.subtitle) { y += 1; line(d.subtitle, 10, "normal", 110); }
  y += 6;
  for (const [k, v] of d.rows ?? []) { const y0 = y; line(k, 10, "normal", 110, 18, 60); const y1 = y; y = y0; line(v, 10, "bold", 26, 82, 110); y = Math.max(y, y1) + 2.5; }
  for (const s of d.sections ?? []) { y += 4; line(s.title, 11, "bold", 26); y += 1; line(s.text || "-", 10, "normal", 60); }
  p.setFontSize(8).setTextColor(150); p.text("DEMO", 18, 290);
  return p.output("blob");
}
export async function downloadPdf(name: string, d: PdfDoc) {
  save(await makePdf(d), `${name}.pdf`);
}
export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
const note = { uz: "Bu demo uchun yaratilgan namuna hujjat.", ru: "Это образец документа для демо.", en: "This is a sample document made for the demo." };
export const samplePdf = (name: string) => makePdf({ title: name.replace(/\.pdf$/, ""), subtitle: note[useStore.getState().lang] });

export function downloadIcs(title: string, at: string, place: string) {
  const f = (n: number) => new Date(n).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const s = Date.parse(at), esc = (x: string) => x.replace(/[\\;,]/g, "\\$&");
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Klinika portali//UZ", "BEGIN:VEVENT", `UID:${s}@klinika`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(s)}`, `DTEND:${f(s + 1_800_000)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  save(new Blob([body], { type: "text/calendar" }), "qabul.ics");
}
