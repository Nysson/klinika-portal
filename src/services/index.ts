import type { PortalApi } from "./types";
import { demoApi } from "./demo/api";

export const DATA_MODE = process.env.NEXT_PUBLIC_DATA_MODE ?? "demo";
if (DATA_MODE !== "demo") throw new Error("API rejimi 2-bosqichda qo'shiladi (PROMPTLAR.md, Prompt 14)");

/** 2-bosqichda shu yerda apiClient tanlanadi. Sahifalar o'zgarmaydi. */
export const api: PortalApi = demoApi;
export * from "./types";
