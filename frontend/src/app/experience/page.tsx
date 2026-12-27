import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { ExperienceSection } from "@/components/sections/ExperienceSection";


export default async function ExperiencePage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <ExperienceSection experiences={data.experiences} />
    </GrimoireShell>
  );
}
