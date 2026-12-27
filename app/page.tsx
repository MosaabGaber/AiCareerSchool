import { connection } from 'next/server';
import { HomePageClient } from '../src/components/HomePageClient';
import { getClaudePricing } from '../src/data/claudeCoursePricing';

export default async function HomePage() {
  // Render per request: the Claude course card shows the current price.
  await connection();
  return <HomePageClient claudePricing={getClaudePricing()} />;
}
