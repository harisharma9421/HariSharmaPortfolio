import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { AboutSection } from "@/components/sections/AboutSection";


export default async function AboutPage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <AboutSection profile={data.profile} />
    </GrimoireShell>
  );
}
