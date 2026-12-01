import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  allGuides,
  getGuideBySlug,
  getGuidePublishedAt,
  type Guide,
} from '../../../src/data/leadMagnets';
import { LeadMagnetPageClient } from '../../../src/components/LeadMagnetPageClient';
import { CourseTeaserPageClient } from '../../../src/components/CourseTeaserPageClient';
import { ArticleGuidePageClient } from '../../../src/components/ArticleGuidePageClient';

const SITE_URL = 'https://www.aicareerschool.com';

function GuideJsonLd({ guide }: { guide: Guide }) {
  const url = `${SITE_URL}/guides/${guide.slug}`;
  const publishedAt = getGuidePublishedAt(guide);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.seoDescription,
    inLanguage: 'ar',
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: `${SITE_URL}/og-image.png`,
    ...(publishedAt ? { datePublished: publishedAt, dateModified: publishedAt } : {}),
    author: { '@type': 'Organization', name: 'AI Career School', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'AI Career School',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/og-image.png` },
    },
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'الجايدز المجانية', item: `${SITE_URL}/guides` },
      { '@type': 'ListItem', position: 3, name: guide.title, item: url },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
    </>
  );
}

interface GuidePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return allGuides.map((guide) => ({
    slug: guide.slug,
  }));
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title: 'الجايد غير موجود | AI Career School',
    };
  }

  const canonicalUrl = `https://www.aicareerschool.com/guides/${guide.slug}`;

  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      url: canonicalUrl,
      siteName: 'AI Career School',
      images: [
        {
          url: 'https://www.aicareerschool.com/og-image.png',
          width: 1200,
          height: 630,
        },
      ],
      locale: 'ar_EG',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: ['https://www.aicareerschool.com/og-image.png'],
    },
  };
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  return (
    <>
      <GuideJsonLd guide={guide} />
      {guide.type === 'course-teaser' ? (
        <CourseTeaserPageClient guide={guide} />
      ) : guide.type === 'article' ? (
        <ArticleGuidePageClient guide={guide} />
      ) : (
        <LeadMagnetPageClient guide={guide} />
      )}
    </>
  );
}
