import { getPortfolioData } from "@/lib/serverPortfolio";
import { RecruiterExecutiveView } from "@/components/sections/RecruiterExecutiveView";


export default async function RecruiterPage() {
  const data = await getPortfolioData();
  return <RecruiterExecutiveView data={data} />;
}
