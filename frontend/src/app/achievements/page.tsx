import certificateManifest from "@/data/certificates.json";
import type { Certificate } from "@/types/portfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { LivingGallery } from "@/components/certificates/LivingGallery";


const CERTIFICATES = certificateManifest.certificates as Certificate[];

export default async function AchievementsPage() {
  return (
    <GrimoireShell>
      <LivingGallery certificates={CERTIFICATES} />
    </GrimoireShell>
  );
}
