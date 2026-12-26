"use client";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar, Button, Card, Empty, LinkBtn, Page, Select, card, cx } from "@/components/ui";
import { canEnterVideo } from "@/lib/domain";
import { useNow, usePatient, useT } from "@/lib/store";
import { fmtDate, fmtTime } from "@/lib/time";

export default function VideoVisit() {
  const { t, l } = useT();
  const p = usePatient(), now = useNow();
  const a = p.appointments.filter((x) => x.status === "upcoming" && x.kind === "video" && Date.parse(x.at) > now - 3_600_000).sort((x, y) => x.at.localeCompare(y.at))[0];
  const video = useRef<HTMLVideoElement>(null), bar = useRef<HTMLDivElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null), [err, setErr] = useState(""), [cams, setCams] = useState<MediaDeviceInfo[]>([]), [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [cam, setCam] = useState(true), [mic, setMic] = useState(true), [call, setCall] = useState(false);
  useEffect(() => { if (video.current) video.current.srcObject = stream; }, [stream, call]);
  useEffect(() => () => stream?.getTracks().forEach((x) => x.stop()), [stream]);
  useEffect(() => {
    if (!stream?.getAudioTracks().length) return;
    const ctx = new AudioContext(), an = ctx.createAnalyser(), data = new Uint8Array(256);
    ctx.createMediaStreamSource(stream).connect(an);
    let raf = 0;
    const loop = () => { an.getByteTimeDomainData(data); const v = Math.max(...data) - 128; if (bar.current) bar.current.style.width = `${Math.min(100, v * 2.2)}%`; raf = requestAnimationFrame(loop); };
    loop();
    return () => { cancelAnimationFrame(raf); void ctx.close(); };
  }, [stream]);
  const start = async (camId?: string, micId?: string) => {
    setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: camId ? { deviceId: { exact: camId } } : true, audio: micId ? { deviceId: { exact: micId } } : true });
      setStream(s); setCam(true); setMic(true);
      const d = await navigator.mediaDevices.enumerateDevices();
      setCams(d.filter((x) => x.kind === "videoinput")); setMics(d.filter((x) => x.kind === "audioinput"));
      return true;
    } catch (e) {
      setErr((e as Error).name === "NotAllowedError" ? t("Ruxsat berilmagan. Manzil satridagi qulf belgisini bosib, kamera va mikrofonga ruxsat bering, keyin qayta urinib ko‘ring.", "Доступ запрещен. Нажмите на замок в адресной строке, разрешите камеру и микрофон и повторите.", "Access was blocked. Click the lock icon in the address bar, allow camera and microphone, then try again.") : t("Kamera yoki mikrofon topilmadi. Ulanganini va boshqa dastur ishlatmayotganini tekshiring.", "Камера или микрофон не найдены. Проверьте подключение и не заняты ли они другой программой.", "No camera or microphone found. Check that they are connected and not used by another app."));
      return false;
    }
  };
  const stop = () => { setStream(null); setCall(false); };
  const toggle = (k: "video" | "audio") => { const on = k === "video" ? !cam : !mic; stream?.getTracks().filter((x) => x.kind === k).forEach((x) => { x.enabled = on; }); if (k === "video") setCam(on); else setMic(on); };
  const title = t("Video qabul", "Видеоприем", "Video visit");
  if (!a) return <Page width="max-w-4xl" title={title}><Card><Empty icon={Video} title={t("Video qabul rejalashtirilmagan", "Видеоприемов не запланировано", "No video visits scheduled")} action={<LinkBtn href="/appointments/book">{t("Yozilish", "Записаться", "Book")}</LinkBtn>} /></Card></Page>;
  const d = p.doctor(a.doctorId), can = canEnterVideo(a.at, now), left = Math.max(0, Math.round((Date.parse(a.at) - now) / 60_000));
  const wait = left >= 1440 ? t(`${Math.floor(left / 1440)} kun qoldi`, `Осталось дней: ${Math.floor(left / 1440)}`, `${Math.floor(left / 1440)} days to go`) : left >= 60 ? t(`${Math.floor(left / 60)} soat ${left % 60} daqiqa qoldi`, `Осталось ${Math.floor(left / 60)} ч ${left % 60} мин`, `${Math.floor(left / 60)} h ${left % 60} min to go`) : t(`${left} daqiqa qoldi`, `Осталось ${left} мин`, `${left} min to go`);
  const ctl = (on: boolean, On: typeof Mic, Off: typeof Mic, k: "audio" | "video", name: string) => <button type="button" aria-pressed={on} aria-label={name} onClick={() => toggle(k)} className={cx("grid size-12 place-items-center rounded-full", on ? "bg-white/20 text-white hover:bg-white/30" : "bg-white text-primary")}>{on ? <On className="size-5" /> : <Off className="size-5" />}</button>;
  return (
    <Page width="max-w-4xl" title={title} sub={`${d.name}, ${l(p.dept(d.deptId).name)}`}>
      <section className={cx(card, "overflow-hidden")}>
        <div className="grad-video relative grid min-h-72 place-items-center p-6 text-center text-white sm:min-h-96">
          <div><Avatar name={d.name} className="mx-auto mb-4 size-20 text-2xl ring-3 ring-white" />
            <h2 className="text-2xl font-bold">{call ? d.name : t("Kutish xonasi", "Комната ожидания", "Waiting room")}</h2>
            <p className="mt-1 text-sm text-white/90">{call ? t("Demo: shifokor o‘rnida rasm turadi", "Демо: вместо врача показано изображение", "Demo: a placeholder stands in for the doctor") : wait}</p></div>
          {stream && <video ref={video} autoPlay muted playsInline className={cx("absolute right-4 bottom-4 w-32 -scale-x-100 rounded-xl border-2 border-white/60 bg-black object-cover sm:w-52", !cam && "opacity-0")} />}
          {call && <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3 max-sm:justify-start max-sm:pl-4">{ctl(mic, Mic, MicOff, "audio", t("Mikrofon", "Микрофон", "Microphone"))}{ctl(cam, Camera, CameraOff, "video", t("Kamera", "Камера", "Camera"))}<button type="button" onClick={stop} aria-label={t("Chiqish", "Выйти", "Leave")} className="grid size-12 place-items-center rounded-full bg-danger text-white"><PhoneOff className="size-5" /></button></div>}
        </div>
        {!call && <div className="flex flex-wrap items-center justify-between gap-4 p-5"><p className="text-sm text-ink2">{fmtDate(a.at)}, {fmtTime(a.at)} · {l(a.reason)}</p><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => stream ? stop() : start()}>{stream ? t("Sinovni to‘xtatish", "Остановить проверку", "Stop test") : t("Kamera va mikrofonni sinash", "Проверить камеру и микрофон", "Test camera & mic")}</Button><Button disabled={!can} onClick={async () => { if (stream || await start()) setCall(true); }}>{t("Kirish", "Войти", "Enter visit")}</Button></div>{!can && <p className="w-full text-xs text-ink3">{t("Kirish tugmasi qabuldan 10 daqiqa oldin yoqiladi.", "Кнопка входа станет активной за 10 минут до приема.", "You can enter 10 minutes before the visit.")}</p>}</div>}
      </section>
      {err && <p role="alert" className="mt-4 rounded-xl bg-[#fef2f2] p-4 text-sm font-medium text-[#c10007]">{err}</p>}
      {stream && !call && <Card className="mt-5" title={t("Qurilmalar", "Устройства", "Devices")}><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Select label={t("Kamera", "Камера", "Camera")} value={stream.getVideoTracks()[0]?.getSettings().deviceId} onChange={(e) => start(e.target.value, stream.getAudioTracks()[0]?.getSettings().deviceId)}>{cams.map((x, i) => <option key={x.deviceId} value={x.deviceId}>{x.label || `${i + 1}`}</option>)}</Select><Select label={t("Mikrofon", "Микрофон", "Microphone")} value={stream.getAudioTracks()[0]?.getSettings().deviceId} onChange={(e) => start(stream.getVideoTracks()[0]?.getSettings().deviceId, e.target.value)}>{mics.map((x, i) => <option key={x.deviceId} value={x.deviceId}>{x.label || `${i + 1}`}</option>)}</Select></div><p className="mt-4 mb-2 text-sm text-ink2">{t("Biror narsa ayting, chiziq qimirlashi kerak", "Скажите что-нибудь, полоска должна двигаться", "Say something, the bar should move")}</p><div className="h-2.5 overflow-hidden rounded-full bg-mutebg"><div ref={bar} className="h-full w-0 rounded-full bg-[#059669]" /></div></Card>}
    </Page>
  );
}
