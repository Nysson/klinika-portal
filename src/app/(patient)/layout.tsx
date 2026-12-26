import type { ReactNode } from "react";
import { Shell } from "@/components/shell/shell";
export default function L({ children }: { children: ReactNode }) { return <Shell role="patient">{children}</Shell>; }
