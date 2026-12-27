import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import { connection } from 'next/server';
import { ClaudeCoursePageClient } from '../../src/components/claude-course/ClaudeCoursePageClient';
import { CLAUDE_COURSE as C, CLAUDE_FAQ, CLAUDE_PLANS } from '../../src/data/claudeCourse';
import { getClaudePricing, type ClaudePricing } from '../../src/data/claudeCoursePricing';
import { getClaudeGroupSeatsLeft } from '../../src/lib/claudeSeats';

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-claude-serif',
});

const TITLE = 'كورس Claude بالعربي من الصفر للاحتراف | AI Career School';
const description = (pricing: ClaudePricing) =>
  `اتعلم Claude من الصفر للاحتراف: من أول المحادثة لحد ما تعمل مواقع وتعدّل فيديوهات وتبني Agents، من غير ما تكتب كود. كورس لايف أونلاين بالعربي يبدأ ${C.startDateAr}. جروب بـ ${pricing.group.priceStr} جنيه أو 1 على 1 بـ ${pricing.private.priceStr} جنيه.`;
const SITE = 'https://www.aicareerschool.com';
const URL = `${SITE}${C.pagePath}`;
const IMAGE = `${SITE}/claude.jpg`;
const IMAGE_ALT = 'كورس Claude من الصفر للاحتراف';

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const desc = description(getClaudePricing());
  return {
    title: TITLE,
    description: desc,
    keywords:
      'كورس Claude, كورس Claude بالعربي, Claude Code, تعلم Claude, Claude in Chrome, كورس ذكاء اصطناعي لايف, AI Agents, AI Career School',
    alternates: { canonical: URL },
    openGraph: {
      title: TITLE,
      description: desc,
      url: URL,
      siteName: 'AI Career School',
      images: [{ url: IMAGE, width: 2752, height: 1536, alt: IMAGE_ALT }],
      locale: 'ar_EG',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: TITLE,
      description: desc,
      images: [{ url: IMAGE, alt: IMAGE_ALT }],
    },
  };
}

const provider = { '@type': 'Organization', name: 'AI Career School', url: SITE };

const courseSchema = (pricing: ClaudePricing) => ({
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'كورس Claude من الصفر للاحتراف',
  description: description(pricing),
  url: URL,
  image: IMAGE,
  inLanguage: 'ar',
  educationalLevel: 'Beginner',
  provider,
  offers: (['group', 'private'] as const).map((plan) => ({
    '@type': 'Offer',
    name: CLAUDE_PLANS[plan].label,
    category: 'Paid',
    price: String(pricing[plan].price),
    priceCurrency: 'EGP',
    availability: 'https://schema.org/LimitedAvailability',
    url: `${SITE}${C.checkoutPath}?plan=${plan}`,
  })),
  hasCourseInstance: {
    '@type': 'CourseInstance',
    courseMode: 'online',
    startDate: C.startDateIso,
    instructor: provider,
  },
});

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: CLAUDE_FAQ.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE },
    { '@type': 'ListItem', position: 2, name: 'كورس Claude من الصفر للاحتراف', item: URL },
  ],
};

export default async function ClaudeCoursePage() {
  // Render per request so the price switches at the deadline, never from a stale
  // cached page. The seat count itself is cached for 60 seconds.
  await connection();
  const pricing = getClaudePricing();
  const seatsLeft = await getClaudeGroupSeatsLeft();
  return (
    <div className={serif.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema(pricing)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <ClaudeCoursePageClient seatsLeft={seatsLeft} pricing={pricing} />
    </div>
  );
}
