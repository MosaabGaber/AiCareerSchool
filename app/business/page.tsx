import type { Metadata } from 'next';
import { BusinessPageClient } from '../../src/components/business/BusinessPageClient';
import { CORPORATE, CORPORATE_FAQ } from '../../src/data/corporate';

const TITLE = 'برنامج تحويل الشركات بالذكاء الاصطناعي | تدريب وسيستمات AI للشركات | AI Career School';
const DESCRIPTION =
  'برنامج واحد بيعلّم كل موظف في شركتك الذكاء الاصطناعي على شغله الحقيقي، وبيبني لكل قسم سيستمات و AI Agents و Automations شغالة، وبيطوّر طريقة شغلكم. للتسويق والمبيعات وخدمة العملاء والموارد البشرية والمالية والعمليات. احجز مكالمة استشارية مجانية.';
const SITE = 'https://www.aicareerschool.com';
const URL = `${SITE}${CORPORATE.pagePath}`;
const IMAGE = `${SITE}/og-image.png`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    'تدريب الشركات على الذكاء الاصطناعي, الذكاء الاصطناعي للشركات, تحويل الشركات بالذكاء الاصطناعي, AI للشركات في مصر, AI Agents للشركات, أتمتة الشركات, Automation, تدريب موظفين AI, AI Career School',
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'AI Career School',
    images: [{ url: IMAGE, width: 1200, height: 630, alt: CORPORATE.nameAr }],
    locale: 'ar_EG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: IMAGE, alt: CORPORATE.nameAr }],
  },
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: CORPORATE.nameAr,
  alternateName: 'AI Transformation for Companies',
  serviceType: 'AI training and AI automation for companies',
  description: DESCRIPTION,
  url: URL,
  inLanguage: 'ar',
  provider: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'AI Career School', url: SITE },
  areaServed: [{ '@type': 'Country', name: 'Egypt' }, { '@type': 'Place', name: 'MENA' }],
  audience: { '@type': 'BusinessAudience', audienceType: 'Business owners, CEOs, managers and HR teams' },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'باقات البرنامج',
    itemListElement: ['البداية', 'النمو', 'الشركة بالكامل'].map((name) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: `${CORPORATE.nameAr} — ${name}` },
    })),
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: CORPORATE_FAQ.map((f) => ({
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
    { '@type': 'ListItem', position: 2, name: 'للشركات', item: URL },
  ],
};

export default function BusinessPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <BusinessPageClient />
    </>
  );
}
