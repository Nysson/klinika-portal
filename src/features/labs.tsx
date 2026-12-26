"use client";
import { Area, CartesianGrid, ComposedChart, Legend, Line, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge, Card, type Tone } from "@/components/ui";
import { labStatus, type LabStatus } from "@/lib/domain";
import { fmtNum } from "@/lib/format";
import { useNow, useT } from "@/lib/store";
import { DAY, fmtDate } from "@/lib/time";
import type { LabResult, Vital } from "@/services/types";

export function LabBadge({ r }: { r: Pick<LabResult, "value" | "min" | "max"> }) {
  const { t } = useT();
  const m: Record<LabStatus, [Tone, string]> = { normal: ["ok", t("Me’yorda", "Норма", "Normal")], watch: ["warn", t("Diqqat", "Внимание", "Monitor")], abnormal: ["bad", t("Me’yordan tashqari", "Вне нормы", "Out of range")] };
  const [tone, text] = m[labStatus(r)];
  return <Badge tone={tone}>{text}</Badge>;
}

/** Natija me'yor oralig'ining qayerida turganini ko'rsatadi */
export function RangeBar({ r }: { r: LabResult }) {
  const { t, lang } = useT();
  if (r.min == null && r.max == null) return null;
  const lo = r.min ?? 0, hi = r.max ?? r.value * 1.5, pad = (hi - lo) * 0.35;
  const a = Math.max(0, Math.min(lo - pad, r.value - pad / 3)), b = Math.max(hi + pad, r.value + pad / 3);
  const pos = (v: number) => ((v - a) / (b - a)) * 100;
  const st = labStatus(r), dot = st === "normal" ? "bg-[#059669]" : st === "watch" ? "bg-[#d97706]" : "bg-danger";
  return (
    <div className="mt-4">
      <div className="relative h-2 rounded-full bg-[#fde8e8]" aria-hidden><span className="absolute h-2 rounded-full bg-[#a7f3d0]" style={{ left: `${pos(lo)}%`, width: `${pos(hi) - pos(lo)}%` }} /><span className={`absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-white shadow ${dot}`} style={{ left: `${pos(r.value)}%` }} /></div>
      <p className="mt-2 text-xs text-ink3">{t("Me’yor", "Норма", "Range")}: {fmtNum(lo, lang)}–{fmtNum(hi, lang)} {r.unit}</p>
    </div>
  );
}

type Row = Record<string, string | number>;
export function Trend({ title, data, lines, norm, domain, area }: { title: string; data: Row[]; lines: [key: string, name: string, color: string][]; norm?: [number, number]; domain: [number, number]; area?: boolean }) {
  const { t } = useT();
  const axis = { tick: { fontSize: 11, fill: "#64748b" }, axisLine: false, tickLine: false } as const;
  return (
    <Card title={title}>
      {data.length < 2 ? <p className="grid h-52 place-items-center text-sm text-ink2">{t("Grafik uchun kamida 2 ta o‘lchov kerak", "Для графика нужно минимум 2 измерения", "At least 2 measurements are needed for a chart")}</p> : (
        <div className="h-60" role="img" aria-label={`${title}: ${data.map((d) => `${d.label} ${lines.map((x) => d[x[0]]).join("/")}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 240 }}>
            <ComposedChart data={data} margin={{ top: 6, right: 12, left: -14, bottom: 0 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 4" />
              <XAxis dataKey="label" {...axis} dy={6} /><YAxis domain={domain} {...axis} />
              {norm && <ReferenceArea y1={Math.max(norm[0], domain[0])} y2={Math.min(norm[1], domain[1])} fill="#10b981" fillOpacity={0.07} />}
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #f0e8e8", fontSize: 13 }} />
              {area && <Area dataKey={lines[0][0]} tooltipType="none" legendType="none" type="monotone" stroke="none" fill={lines[0][2]} fillOpacity={0.09} isAnimationActive={false} />}
              {lines.map(([k, name, c]) => <Line key={k} dataKey={k} name={name} type="monotone" stroke={c} strokeWidth={2.2} dot={{ r: 3.5, fill: "#fff", strokeWidth: 2 }} isAnimationActive={false} />)}
              {lines.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} formatter={(v) => <span style={{ color: "#6b5c5c" }}>{v}</span>} />}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
export function Trends({ vitals, months }: { vitals: Vital[]; months: number }) {
  const { t, lang } = useT();
  const now = useNow();
  const data: Row[] = vitals.filter((v) => Date.parse(v.at) > now - months * 31 * DAY).map((v) => ({ ...v, label: fmtDate(v.at).slice(0, 5) }));
  const w = data.map((d) => Number(d.weight));
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Trend title={`${t("Qon bosimi", "Давление", "Blood pressure")}, ${t("mm sim. ust.", "мм рт. ст.", "mmHg")}`} data={data} domain={[50, 150]} lines={[["sys", t("Yuqori", "Верхнее", "Systolic"), "#bc0003"], ["dia", t("Pastki", "Нижнее", "Diastolic"), "#e58a8c"]]} />
      <Trend area title={`${t("Vazn", "Вес", "Weight")}, ${lang === "ru" ? "кг" : "kg"}`} data={data} domain={w.length ? [Math.floor(Math.min(...w)) - 2, Math.ceil(Math.max(...w)) + 2] : [0, 100]} lines={[["weight", t("Vazn", "Вес", "Weight"), "#bc0003"]]} />
      <Trend title={`${t("Glyukoza", "Глюкоза", "Glucose")}, mmol/L`} data={data} domain={[3, 8]} norm={[3.9, 5.9]} lines={[["glucose", t("Glyukoza", "Глюкоза", "Glucose"), "#059669"]]} />
      <Trend title={`${t("Xolesterin", "Холестерин", "Cholesterol")}, mmol/L`} data={data} domain={[0, 6]} lines={[["chol", t("Umumiy", "Общий", "Total"), "#bc0003"], ["ldl", "LDL", "#d97706"], ["hdl", "HDL", "#059669"]]} />
    </div>
  );
}
