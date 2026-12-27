import { getPortfolioData } from "@/lib/serverPortfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { GitHubProjectsView } from "@/components/sections/GitHubProjectsView";


export default async function ProjectsPage() {
  const data = await getPortfolioData();
  return (
    <GrimoireShell>
      <ProjectsSection projects={data.projects} showSeeAllLink={false} />
      <GitHubProjectsView username="harisharma9421" />
    </GrimoireShell>
  );
}
