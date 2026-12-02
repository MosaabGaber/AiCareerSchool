import type { Metadata } from 'next';
import { AiAgentsPageClient } from '../../src/components/ai-agents/AiAgentsPageClient';
import { AI_AGENTS_COURSE as C, AI_AGENTS_FAQ } from '../../src/data/aiAgentsCourse';

const TITLE = 'كورس AI Agents و Automations لايف | AI Career School';
const DESCRIPTION =
  'اتعلم تبني AI Agents و Automations تشتغل بدالك 24 ساعة: الرد على العملاء، متابعة الليدز، المحتوى والتقارير. كورس لايف أونلاين بالعربي، سيشن كل أسبوع لمدة شهر، من غير برمجة. 5,000 جنيه بدل 7,500.';
const URL = 'https://www.aicareerschool.com/ai-agents';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    'كورس AI Agents, كورس Automations, أتمتة بالذكاء الاصطناعي, Claude, Claude Code, كورس لايف ذكاء اصطناعي, AI Career School',
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'AI Career School',
    images: [{ url: 'https://www.aicareerschool.com/og-image.png', width: 1200, height: 630 }],
    locale: 'ar_EG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['https://www.aicareerschool.com/og-image.png'],
  },
};

const courseSchema = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: C.name,
  description: DESCRIPTION,
  url: URL,
  inLanguage: 'ar',
  educationalLevel: 'Beginner',
  provider: {
    '@type': 'Organization',
    name: 'AI Career School',
    url: 'https://www.aicareerschool.com',
  },
  offers: {
    '@type': 'Offer',
    category: 'Paid',
    price: String(C.price),
    priceCurrency: 'EGP',
    availability: 'https://schema.org/LimitedAvailability',
    url: `https://www.aicareerschool.com${C.checkoutPath}`,
  },
  hasCourseInstance: {
    '@type': 'CourseInstance',
    courseMode: 'online',
    courseSchedule: {
      '@type': 'Schedule',
      repeatFrequency: 'P1W',
      repeatCount: 4,
    },
    instructor: {
      '@type': 'Organization',
      name: 'AI Career School',
      url: 'https://www.aicareerschool.com',
    },
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: AI_AGENTS_FAQ.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: 'https://www.aicareerschool.com' },
    { '@type': 'ListItem', position: 2, name: 'كورس AI Agents و Automations', item: URL },
  ],
};

export default function AiAgentsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <AiAgentsPageClient />
    </>
  );
}
