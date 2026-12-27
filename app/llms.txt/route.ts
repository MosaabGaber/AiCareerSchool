import { CLAUDE_COURSE } from '../../src/data/claudeCourse';
import { CLAUDE_PRICING, getClaudePricing } from '../../src/data/claudeCoursePricing';

// Served per request so the Claude course price is always the current one.
export const dynamic = 'force-dynamic';

export function GET() {
  const { isLaunch, group, private: oneOnOne } = getClaudePricing();
  const deadline = CLAUDE_PRICING.launchDeadline.slice(0, 10);
  const claudePrice = isLaunch
    ? `Launch price until ${deadline}: ${group.priceStr} EGP for the live group (then ${group.oldPriceStr}) or ${oneOnOne.priceStr} EGP for private 1-on-1 sessions (then ${oneOnOne.oldPriceStr}).`
    : `Price: ${group.priceStr} EGP for the live group or ${oneOnOne.priceStr} EGP for private 1-on-1 sessions.`;

  return new Response(
    `# AI Career School

> The first Arabic-language online academy for AI-powered content creation. Based in Cairo, Egypt. Over 1,200 students across the MENA region.

## Courses

- [AI Content Creation](https://www.aicareerschool.com/ai-content): Learn AI image, video, UGC, and commercial production using Kling, Veo, Runway, ElevenLabs, and Midjourney. 10 phases, 9+ hours. Price: 1,200 EGP. Language: Arabic.
- [Web Creation with AI](https://www.aicareerschool.com/web-creation): Build professional 3D websites, e-commerce stores, and learn SEO using AI tools. 5 phases. Price: 1,200 EGP. Language: Arabic.
- [Claude from Zero to Pro — Live](https://www.aicareerschool.com/claude-course): Live online Arabic course on Claude for beginners, starting ${CLAUDE_COURSE.startDateEn}. 10 modules: Claude basics and prompting, Claude for work (files, research, data), creating documents inside Claude, Skills and Connectors, Claude in Chrome, Claude Code basics, building and publishing a website with Claude Code, video editing with Claude, a first automation and agent, and selling these skills as freelance services. No coding needed; sessions are recorded. ${claudePrice} Payment: InstaPay or Vodafone Cash. Not affiliated with Anthropic.
- [AI Agents & Automations — Live](https://www.aicareerschool.com/ai-agents): Live online course, one session per week for a month (4 live sessions, recorded). Build AI agents and no-code automations with Claude and Claude Code for customer replies, lead follow-up, content and daily reports, plus how to sell these systems to clients. No coding needed. Price: 5,000 EGP (was 7,500). Payment: InstaPay or Vodafone Cash. Language: Arabic.
- [AI for Real Estate](https://www.aicareerschool.com/real-estate): AI-powered real estate photography, video tours, and interior design visualization. Price: 1,500 EGP. Language: Arabic.

## For Companies

- [AI Transformation for Companies](https://www.aicareerschool.com/business): B2B program for companies in Egypt and MENA. Three parts in one program: hands-on AI training for every employee on their own workflow (Claude, ChatGPT, automation tools), building AI systems, agents and automations for each department on the company's own data and tools, and updating the team's way of working. Covers marketing, sales, customer service, HR, finance and operations. Process: company analysis, custom written plan, training plus building, handover with follow-up support. Packages: Starter (1–2 departments), Growth (3–4 departments), Whole Company. Price depends on company size and number of departments; quoted after a free 30-minute consultation call. Training online or on-site. Language: Arabic.

## Blog

- [AI Content Creation: Complete Beginner's Guide (2026)](https://www.aicareerschool.com/blog/ai-content-creation-beginners-guide): Step-by-step guide to AI content creation with free tools for images, video, and voice, a full worked example, and a 30-day starter plan.
- [Earning Online with AI in Egypt (2026)](https://www.aicareerschool.com/blog/earn-online-with-ai-egypt-2026): Practical freelancing guide for Egypt covering in-demand AI services, platforms, withdrawing money, taxes, and a 60-day plan to the first client.
- [Is an AI Course Worth It in 2026? + Top 7 Courses](https://www.aicareerschool.com/blog/ai-course-worth-it-2026): Honest breakdown of when an AI course is worth paying for, red flags to avoid, and a comparison of 7 free and paid AI courses.
- [How to Earn from AI in 2026](https://www.aicareerschool.com/blog/earn-from-ai-2026): Practical guide to 7 beginner-friendly ways to generate real income using AI tools without coding experience.
- [Top 10 AI Tools for Video & Images in 2026](https://www.aicareerschool.com/blog/best-ai-tools-video-images-2026): Comprehensive comparison of the best AI tools including Seedance 2.5, Kling 3.0, Gemini Omni, Midjourney, and ElevenLabs with pricing and use cases.
- [Build a Professional Website with AI Without Code in 2026](https://www.aicareerschool.com/blog/build-website-ai-no-code-2026): Step-by-step tutorial on building professional websites and e-commerce stores using AI builders like Framer and Wix with SEO optimization.

## Key Facts

- All courses are 100% in Arabic
- No prior experience required
- Content updated every 3-5 days with latest AI tools
- Lifetime access included
- Completion certificate provided
- Payment methods: Visa, Mastercard, Instapay, Vodafone Cash, Telda

## Contact

- Website: https://www.aicareerschool.com
- Instagram: https://www.instagram.com/aicareer.school
- TikTok: https://www.tiktok.com/@ai.career.school
- WhatsApp: https://wa.link/hc7cmh
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
}
