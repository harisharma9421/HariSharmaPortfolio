import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { ResumeSection } from "@/components/sections/ResumeSection";


export default async function ResumePage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <ResumeSection resume={data.activeResume} profile={data.profile} />
    </GrimoireShell>
  );
}
