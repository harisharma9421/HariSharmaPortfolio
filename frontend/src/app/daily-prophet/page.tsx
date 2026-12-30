import type { Metadata } from "next";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { MagicalNewspaper } from "@/components/sections/MagicalNewspaper";

export const metadata: Metadata = {
  title: "The Daily Prophet — Developer Chronicles | Hari Sharma",
  description:
    "Live GitHub engineering chronicles for harisharma9421 featuring real commits, changed files, contribution calendar, and recently updated repositories.",
};

export default function DailyProphetPage() {
  return (
    <GrimoireShell>
      <MagicalNewspaper standalone />
    </GrimoireShell>
  );
}
