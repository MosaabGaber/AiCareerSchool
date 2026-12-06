import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import { ClaudeCoursePageClient } from '../../src/components/claude-course/ClaudeCoursePageClient';
import { CLAUDE_COURSE as C, CLAUDE_FAQ, CLAUDE_PLANS } from '../../src/data/claudeCourse';
import { getClaudeGroupSeatsLeft } from '../../src/lib/claudeSeats';

// Seats left is read from Supabase on the server and refreshed every 60s.
export const revalidate = 60;

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-claude-serif',
});

const TITLE = 'كورس Claude بالعربي من الصفر للاحتراف | AI Career School';
const DESCRIPTION =
  'اتعلم Claude من الصفر للاحتراف: من أول المحادثة لحد ما تعمل مواقع وتعدّل فيديوهات وتبني Agents، من غير ما تكتب كود. كورس لايف أونلاين بالعربي يبدأ 20 ديسمبر. جروب بـ 1,200 جنيه أو 1 على 1 بـ 5,000 جنيه.';
const SITE = 'https://www.aicareerschool.com';
const URL = `${SITE}${C.pagePath}`;
const IMAGE = `${SITE}/claude.jpg`;
const IMAGE_ALT = 'كورس Claude من الصفر للاحتراف';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    'كورس Claude, كورس Claude بالعربي, Claude Code, تعلم Claude, Claude in Chrome, كورس ذكاء اصطناعي لايف, AI Agents, AI Career School',
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'AI Career School',
    images: [{ url: IMAGE, width: 2752, height: 1536, alt: IMAGE_ALT }],
    locale: 'ar_EG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: IMAGE, alt: IMAGE_ALT }],
  },
};

const provider = { '@type': 'Organization', name: 'AI Career School', url: SITE };

const courseSchema = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'كورس Claude من الصفر للاحتراف',
  description: DESCRIPTION,
  url: URL,
  image: IMAGE,
  inLanguage: 'ar',
  educationalLevel: 'Beginner',
  provider,
  offers: (['group', 'private'] as const).map((plan) => ({
    '@type': 'Offer',
    name: CLAUDE_PLANS[plan].label,
    category: 'Paid',
    price: String(CLAUDE_PLANS[plan].price),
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
};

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
  const seatsLeft = await getClaudeGroupSeatsLeft();
  return (
    <div className={serif.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <ClaudeCoursePageClient seatsLeft={seatsLeft} />
    </div>
  );
}
