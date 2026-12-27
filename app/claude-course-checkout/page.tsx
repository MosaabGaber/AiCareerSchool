import type { Metadata } from 'next';
import { ClaudeCheckoutClient } from '../../src/components/claude-course/ClaudeCheckoutClient';
import { getClaudePricing } from '../../src/data/claudeCoursePricing';
import { getClaudeGroupSeatsLeft } from '../../src/lib/claudeSeats';

export const metadata: Metadata = {
  title: 'كورس Claude من الصفر للاحتراف — لايف | Checkout',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ClaudeCourseCheckout({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string | string[] }>;
}) {
  const { plan } = await searchParams;
  const seatsLeft = await getClaudeGroupSeatsLeft();
  return (
    <ClaudeCheckoutClient
      initialPlan={plan === 'private' ? 'private' : 'group'}
      groupFull={seatsLeft === 0}
      pricing={getClaudePricing()}
    />
  );
}
