import type { FileRef } from "../types";
import { AppError } from "../types";

/** Demoda yuklangan fayllar shu brauzerning IndexedDB omborida turadi. */
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("klinika-files", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("files");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
const run = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();
  return new Promise<T>((ok, no) => {
    const r = fn(db.transaction("files", mode).objectStore("files"));
    r.onsuccess = () => { ok(r.result); db.close(); };
    r.onerror = () => { no(r.error); db.close(); };
  });
};

export const MAX_FILE = 10 * 1024 * 1024;
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const FILE_TYPES = [...IMAGE_TYPES, "application/pdf"];

export async function putFile(f: File, allowed = FILE_TYPES): Promise<FileRef> {
  if (!allowed.includes(f.type)) throw new AppError("file_type");
  if (f.size > MAX_FILE) throw new AppError("file_size");
  const id = crypto.randomUUID();
  await run("readwrite", (s) => s.put(f, id));
  return { id, name: f.name, type: f.type, size: f.size };
}
export const getFile = (id: string) => run<Blob | undefined>("readonly", (s) => s.get(id));
export const clearFiles = () => run("readwrite", (s) => s.clear());
