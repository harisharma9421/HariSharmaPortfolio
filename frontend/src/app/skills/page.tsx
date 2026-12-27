import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { SkillsSection } from "@/components/sections/SkillsSection";


export default async function SkillsPage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <SkillsSection skills={data.skills} />
    </GrimoireShell>
  );
}
