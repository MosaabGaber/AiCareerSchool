'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, Check, Copy, RotateCcw, Sparkles } from 'lucide-react';
import type {
  ArticleBlock,
  ArticleGuide,
  ArticleItem,
} from '../data/leadMagnets';
import { Footer } from './Footer';

interface ArticleGuidePageClientProps {
  guide: ArticleGuide;
}

const makeEventId = () =>
  'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/** Plain text for copying: drop inline markers and the outer quotes. */
function toCopyText(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim()
    .replace(/^"([\s\S]*)"$/, '$1');
}

/** Renders inline `**bold**` and `` `code` ``. Code chips are LTR. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={i} className="font-bold">
              <InlineCode text={part.slice(2, -2)} />
            </strong>
          );
        }
        return <InlineCode key={i} text={part} />;
      })}
    </>
  );
}

function InlineCode({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
          <code
            key={i}
            dir="ltr"
            className="inline-block px-1.5 py-0.5 mx-0.5 rounded-md bg-white border border-[#E5E5E5] text-[#111111] font-mono text-[0.85em] leading-snug"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function ArticleGuidePageClient({ guide }: ArticleGuidePageClientProps) {
  const viewTrackedRef = useRef(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ViewContent / view_item once per page load (same as other open guides)
  useEffect(() => {
    if (viewTrackedRef.current) return;
    viewTrackedRef.current = true;
    try {
      (window as any).fbq?.(
        'track',
        'ViewContent',
        { content_name: guide.slug, content_type: 'guide' },
        { eventID: makeEventId() }
      );
      (window as any).ttq?.track('ViewContent', {
        content_id: guide.slug,
        content_name: guide.title,
      });
      (window as any).gtag?.('event', 'view_item', {
        guide_slug: guide.slug,
      });
    } catch (err) {
      console.error('Tracking error:', err);
    }
  }, [guide.slug, guide.title]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  const handleCtaClick = (item: Extract<ArticleItem, { kind: 'cta' }>) => {
    try {
      (window as any).fbq?.(
        'track',
        'InitiateCheckout',
        {
          currency: 'EGP',
          content_name: item.courseName,
          ...(item.courseId && { course: item.courseId, content_ids: [item.courseId] }),
          guide_slug: guide.slug,
          cta_location: item.location,
        },
        { eventID: makeEventId() }
      );
      (window as any).ttq?.track('InitiateCheckout', {
        content_id: item.courseId ?? guide.slug,
        content_name: item.courseName,
        currency: 'EGP',
        ...(item.courseId && { course: item.courseId, cta_location: item.location }),
      });
      (window as any).gtag?.('event', 'begin_checkout', {
        guide_slug: guide.slug,
        course_name: item.courseName,
        ...(item.courseId && { course: item.courseId }),
        cta_location: item.location,
        currency: 'EGP',
      });
    } catch (err) {
      console.error('Tracking error:', err);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const copyButton = (key: string, text: string, variant: 'blue' | 'purple') => (
    <button
      type="button"
      onClick={() => handleCopy(key, text)}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
        copiedKey === key
          ? 'bg-neongreen text-[#111111]'
          : variant === 'purple'
            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
      }`}
    >
      {copiedKey === key ? (
        <>
          <Check className="w-4 h-4" />
          <span>✓ اتنسخ</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span>انسخ</span>
        </>
      )}
    </button>
  );

  const renderBlock = (block: ArticleBlock, key: string): React.ReactNode => {
    switch (block.kind) {
      case 'p':
        return (
          <p
            key={key}
            className={`text-[#111111] leading-relaxed ${
              block.large ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
            }`}
          >
            <Inline text={block.text} />
          </p>
        );
      case 'h3':
        return (
          <h3
            key={key}
            className="text-lg sm:text-xl font-outfit font-bold text-[#111111] leading-snug pt-2"
          >
            {block.text}
          </h3>
        );
      case 'ul':
        return (
          <ul key={key} className="space-y-3 text-[#111111] text-sm sm:text-base leading-relaxed">
            {block.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#067A4E] font-bold mt-0.5 shrink-0">•</span>
                <div className="flex-1 min-w-0 space-y-3">
                  <p>
                    <Inline text={item.text} />
                  </p>
                  {item.blocks?.map((b, i) => renderBlock(b, `${key}-${idx}-${i}`))}
                </div>
              </li>
            ))}
          </ul>
        );
      case 'ol':
        return (
          <ol key={key} className="space-y-4 text-[#111111] text-sm sm:text-base leading-relaxed">
            {block.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#E8FBF2] border border-[#067A4E]/30 text-[#067A4E] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0 space-y-3">
                  <p>
                    <Inline text={item.text} />
                  </p>
                  {item.blocks?.map((b, i) => renderBlock(b, `${key}-${idx}-${i}`))}
                </div>
              </li>
            ))}
          </ol>
        );
      case 'code':
        return (
          <div
            key={key}
            dir="ltr"
            className="flex items-center gap-3 rounded-xl border border-[#2A2A2E] bg-[#111111] p-3 pl-4"
          >
            <pre className="flex-1 min-w-0 overflow-x-auto font-mono text-xs sm:text-sm text-[#E8FBF2] leading-relaxed text-left whitespace-pre">
              {block.text}
            </pre>
            {copyButton(key, block.text, 'blue')}
          </div>
        );
      case 'prompt':
        return (
          <div
            key={key}
            className="rounded-2xl border-2 border-purple-300 bg-purple-50 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-purple-100/70 border-b border-purple-200">
              <span className="text-xs sm:text-sm font-bold text-purple-800">
                💬 البرومبت
              </span>
              {copyButton(key, toCopyText(block.text), 'purple')}
            </div>
            <p className="p-4 text-[#111111] text-sm sm:text-base leading-loose">
              <Inline text={block.text} />
            </p>
          </div>
        );
      case 'table':
        return (
          <div
            key={key}
            className="w-full max-w-full overflow-x-auto rounded-2xl border border-[#E5E5E5] bg-white"
          >
            <table className="w-full min-w-[440px] text-right text-sm text-[#111111]">
              <thead className="bg-[#F5F5F7]">
                <tr>
                  {block.head.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="px-4 py-3 font-bold whitespace-nowrap border-b border-[#E5E5E5]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-[#E5E5E5] last:border-b-0 align-top">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 leading-relaxed ${
                          cIdx === 0 ? 'whitespace-nowrap' : 'min-w-[220px]'
                        }`}
                      >
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'tip':
        return (
          <div
            key={key}
            className={`rounded-2xl border p-4 sm:p-5 text-[#111111] text-sm sm:text-base leading-relaxed whitespace-pre-line ${
              block.tone === 'purple'
                ? 'border-purple-200 bg-purple-50'
                : 'border-[#067A4E]/30 bg-[#E8FBF2]'
            }`}
          >
            <Inline text={block.text} />
          </div>
        );
      case 'warning':
        return (
          <div
            key={key}
            role="note"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 text-[#111111] text-sm sm:text-base leading-relaxed"
          >
            <Inline text={block.text} />
          </div>
        );
      case 'loop':
        return (
          <ol key={key} className="flex flex-col items-stretch max-w-md mx-auto w-full" aria-label="اللوب الأسبوعي">
            {block.steps.map((step, idx) => {
              const isLast = idx === block.steps.length - 1;
              return (
                <li key={idx} className="flex flex-col items-center">
                  {idx > 0 && (
                    <ArrowDown
                      aria-hidden="true"
                      className="w-5 h-5 my-1.5 text-[#067A4E]"
                    />
                  )}
                  <div
                    className={`w-full rounded-2xl px-4 py-3.5 text-center text-sm sm:text-base font-bold leading-relaxed shadow-sm ${
                      isLast
                        ? 'border-2 border-dashed border-[#067A4E]/50 bg-[#E8FBF2] text-[#04593A]'
                        : 'border border-[#E5E5E5] bg-white text-[#111111]'
                    }`}
                  >
                    {isLast && (
                      <RotateCcw aria-hidden="true" className="inline-block w-4 h-4 ml-1.5 -mt-0.5" />
                    )}
                    {step}
                  </div>
                </li>
              );
            })}
          </ol>
        );
    }
  };

  const renderItem = (item: ArticleItem, idx: number) => {
    if (item.kind === 'section') {
      return (
        <section
          key={idx}
          aria-label={item.heading}
          className="rounded-2xl sm:rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7] p-5 sm:p-8 shadow-sm space-y-4 min-w-0"
        >
          <h2 className="text-xl sm:text-2xl font-outfit font-bold text-[#111111] leading-snug">
            {item.heading}
          </h2>
          {item.blocks.map((b, i) => renderBlock(b, `s${idx}-${i}`))}
        </section>
      );
    }

    return (
      <section
        key={idx}
        className="rounded-2xl sm:rounded-3xl border-2 border-purple-500 bg-white p-6 sm:p-8 shadow-[0_12px_40px_rgba(147,51,234,0.15)] space-y-4 text-center"
      >
        <h3 className="text-xl sm:text-2xl font-outfit font-bold text-[#111111] leading-snug">
          {item.heading}
        </h3>
        {item.lines.map((line, i) => (
          <p key={i} className="text-[#111111] text-sm sm:text-base leading-relaxed">
            <Inline text={line} />
          </p>
        ))}
        {item.linkLine && (
          <p className="text-sm text-[#555555]" dir="auto">
            <Inline text={item.linkLine} />
          </p>
        )}
        <div className="pt-1">
          <Link
            href={item.href}
            onClick={() => handleCtaClick(item)}
            className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl ${
              item.buttonTone === 'orange'
                ? 'bg-orange-500 hover:bg-orange-400'
                : 'bg-purple-600 hover:bg-purple-500'
            } text-white font-outfit font-bold text-base transition-all shadow-sm hover:shadow-md`}
          >
            <span>{item.buttonLabel}</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </section>
    );
  };

  return (
    <>
      <main
        className="min-h-screen pt-28 sm:pt-32 pb-16 px-4 sm:px-6 relative z-10 bg-white text-[#111111]"
        dir="rtl"
      >
        <article className="max-w-3xl mx-auto space-y-8">
          <header className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8FBF2] border border-[#067A4E]/30 text-[#067A4E] text-xs sm:text-sm font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{guide.badgeLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-[2.6rem] font-outfit font-extrabold text-[#111111] leading-snug tracking-tight">
              {guide.title}
              {guide.titleEmoji ? ` ${guide.titleEmoji}` : ''}
            </h1>
            <div className="max-w-2xl mx-auto space-y-3 text-base sm:text-lg leading-relaxed">
              {guide.intro.map((block, i) =>
                block.kind === 'p' ? (
                  <p key={i} className="text-[#111111]">
                    <Inline text={block.text} />
                  </p>
                ) : (
                  renderBlock(block, `intro-${i}`)
                )
              )}
            </div>
          </header>

          {guide.items.map(renderItem)}

          {guide.credit && (
            <p className="text-center text-xs sm:text-sm text-[#777777] leading-relaxed">
              {guide.credit.text}
              <a
                href={guide.credit.href}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="underline underline-offset-2 hover:text-[#111111]"
              >
                {guide.credit.linkText}
              </a>
            </p>
          )}

          <p className="text-center">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#067A4E] underline underline-offset-4 hover:text-[#04593A]"
            >
              شوف باقي الجايدز المجانية
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
