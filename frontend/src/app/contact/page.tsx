import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { ContactSection } from "@/components/sections/ContactSection";

export default async function ContactPage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <ContactSection profile={data.profile} />
    </GrimoireShell>
  );
}
