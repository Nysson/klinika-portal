"use client";
import { Download, FileText, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { Button, Card, Empty, FileDrop, Modal, Page, Pills, Select, openFile, useAction } from "@/components/ui";
import { fmtSize } from "@/lib/format";
import { usePatient, useT } from "@/lib/store";
import { fmtDate } from "@/lib/time";
import { api, type Doc, type FileRef, type Folder } from "@/services";

export default function Documents() {
  const { t } = useT();
  const p = usePatient();
  const { busy, run } = useAction();
  const [f, setF] = useState<"all" | Folder>("all"), [up, setUp] = useState(false), [files, setFiles] = useState<FileRef[]>([]), [folder, setFolder] = useState<Folder>("other"), [del, setDel] = useState<Doc | null>(null);
  const names: [Folder, string][] = [["forms", t("Anketalar", "Анкеты", "Forms")], ["labs", t("Tahlillar", "Анализы", "Labs")], ["bills", t("Hisoblar", "Счета", "Bills")], ["other", t("Boshqa", "Другое", "Other")]];
  const list = p.docs.filter((d) => f === "all" || d.folder === f);
  return (
    <Page width="max-w-4xl" title={t("Hujjatlar", "Документы", "Documents")} sub={t("Fayllaringiz bir joyda", "Ваши файлы в одном месте", "All your files in one place")} action={<Button onClick={() => setUp(true)}><Upload className="size-4" />{t("Yuklash", "Загрузить", "Upload")}</Button>}>
      <div className="mb-5"><Pills label={t("Papka", "Папка", "Folder")} value={f} onChange={setF} items={[["all", `${t("Hammasi", "Все", "All")} (${p.docs.length})`], ...names]} /></div>
      <Card className="divide-y divide-line py-1">
        {list.map((d) => <div key={d.id} className="flex items-center gap-3 py-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-primary"><FileText className="size-[18px]" /></span><button type="button" onClick={() => run(() => openFile(d.file))} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold hover:underline">{d.file.name}</span><span className="text-xs text-ink3">{names.find((n) => n[0] === d.folder)![1]} · {fmtDate(d.at)} · {fmtSize(d.file.size)}</span></button><button type="button" onClick={() => run(() => openFile(d.file, true))} aria-label={`${t("Yuklab olish", "Скачать", "Download")} ${d.file.name}`} className="grid size-11 place-items-center rounded-xl text-ink2 hover:bg-soft"><Download className="size-4" /></button><button type="button" onClick={() => setDel(d)} aria-label={`${t("O‘chirish", "Удалить", "Delete")} ${d.file.name}`} className="grid size-11 place-items-center rounded-xl text-ink3 hover:text-danger"><Trash2 className="size-4" /></button></div>)}
        {!list.length && <Empty icon={FileText} title={t("Bu papkada fayl yo‘q", "В этой папке пусто", "This folder is empty")} />}
      </Card>
      <Modal open={up} onClose={() => { setUp(false); setFiles([]); }} title={t("Hujjat yuklash", "Загрузить документ", "Upload documents")}><div className="space-y-4"><Select label={t("Papka", "Папка", "Folder")} value={folder} onChange={(e) => setFolder(e.target.value as Folder)}>{names.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</Select><FileDrop multiple files={files} onChange={setFiles} /><Button full busy={busy} disabled={!files.length} onClick={async () => { if (await run(async () => { for (const x of files) await api.addDoc(p.me.id, folder, x); }, t("Saqlandi", "Сохранено", "Saved"))) { setUp(false); setFiles([]); } }}>{t("Saqlash", "Сохранить", "Save")}</Button></div></Modal>
      <Modal open={!!del} onClose={() => setDel(null)} title={t("Hujjat o‘chirilsinmi?", "Удалить документ?", "Delete this document?")}><p className="mb-5 text-sm text-ink2">{del?.file.name}</p><Button full busy={busy} onClick={async () => { if (del && await run(() => api.removeDoc(del.id), t("O‘chirildi", "Удалено", "Deleted"))) setDel(null); }}>{t("O‘chirish", "Удалить", "Delete")}</Button></Modal>
    </Page>
  );
}
