import { getPortfolioData } from "@/lib/serverPortfolio";
import { PortfolioHomeClient } from "@/components/sections/PortfolioHomeClient";


export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioHomeClient data={data} />;
}
