import type { ArticleGuide } from '../leadMagnets';

/**
 * /guides/motion-graphics-ad
 * Open guide (no form) that leads to /claude-course.
 * Text is kept exactly as written by the author.
 */
export const motionGraphicsAd: ArticleGuide = {
  type: 'article',
  slug: 'motion-graphics-ad',
  tags: ['فيديو', 'Claude Code'],
  badgeLabel: 'جايد مجاني من AI Career School',
  title: 'اعمل إعلان Motion Graphics كامل بـ Claude',
  titleEmoji: '🎬',
  subtitle:
    'الـ Skill اللي بتخلي Claude يكتب السكريبت ويرتب المشاهد ويحرك الكاميرا ويظبط الصوت لوحده',
  seoTitle: 'اعمل إعلان Motion Graphics كامل بـ Claude | AI Career School',
  seoDescription:
    'الـ Skill اللي بتخلي Claude يكتب السكريبت ويرتب المشاهد ويحرك الكاميرا ويظبط الصوت لوحده',
  publishedAt: '2026-12-15',
  intro: [
    {
      kind: 'p',
      text: 'تتخيل Claude يعملك إعلان كامل بالسكريبت والمشاهد وحركة الكاميرا والصوت، وإنت بس كاتب طلب واحد؟',
    },
    {
      kind: 'p',
      text: 'ده بالظبط اللي بتعمله **الـ Motion Graphics Skill**. بتضيفها لـ Claude Code، وتطلب الإعلان اللي عايزه، وهو يعمل كل حاجة.',
    },
  ],
  items: [
    {
      kind: 'section',
      heading: 'الـ Skill بتعمل إيه؟',
      blocks: [
        {
          kind: 'ul',
          items: [
            { text: '✍️ **بتكتب السكريبت:** نص إعلاني قصير ومقنع لأي منتج أو براند' },
            { text: '🎞️ **بترتب المشاهد:** تقسيم الإعلان لمشاهد بترتيب يشد المشاهد' },
            { text: '🎥 **بتحرك الكاميرا:** حركات وانتقالات احترافية بين المشاهد' },
            { text: '🔊 **بتظبط الصوت:** فويس أوفر وموسيقى متظبطين على الإيقاع' },
            { text: '📱 **بتطلع فيديو جاهز:** مقاسات السوشيال ميديا، جاهز للنشر' },
          ],
        },
      ],
    },
    {
      kind: 'section',
      heading: 'إزاي بتشتغل؟ 3 خطوات بس',
      blocks: [
        {
          kind: 'ol',
          items: [
            { text: '**نزّل الـ Skill** من اللينك اللي هيوصلك' },
            { text: '**ضيفها لـ Claude Code**' },
            {
              text: '**اكتب طلبك**، مثلاً: "اعملي إعلان 20 ثانية لتطبيق توصيل أكل، بالعربي المصري، بفويس أوفر وموسيقى حماسية"',
            },
          ],
        },
        { kind: 'p', text: 'وClaude يعمل الباقي كله 🔥' },
      ],
    },
    {
      kind: 'cta',
      location: 'get_skill_free',
      courseId: 'claude-course',
      courseName: 'Claude Course',
      buttonTone: 'orange',
      heading: '🎁 إزاي تاخد الـ Skill دي مجاناً؟',
      lines: [
        '**اشترك في كورس Claude من الصفر للاحتراف، وهتاخد الـ Skill دي مجاناً، وهتتعلم إزاي تستخدمها خطوة بخطوة.**',
        'وفي الكورس كمان هتتعلم تعمل بـ Claude مواقع وأبلكيشنز، وتعدّل فيديوهات، وتصمم وتعمل إعلانات، وتبني موظفين AI يشتغلوا بدالك، من غير ما تكتب كود.',
      ],
      href: '/claude-course',
      buttonLabel: 'اشترك واحصل على الـ Skill مجاناً',
    },
    {
      kind: 'section',
      heading: 'ليه تتعلمها جوه الكورس؟',
      blocks: [
        {
          kind: 'ul',
          items: [
            { text: 'هتعرف تكتب الطلب الصح عشان تطلع إعلانات بجودة عالية من أول مرة' },
            { text: 'هتعرف تعدّل وتظبط النتيجة على براندك أو براند عميلك' },
            { text: 'هتعرف إزاي تبيع الإعلانات دي لعملاء وتكسب منها' },
          ],
        },
      ],
    },
    {
      kind: 'cta',
      location: 'end_of_guide',
      courseId: 'claude-course',
      courseName: 'Claude Course',
      buttonTone: 'orange',
      heading: 'جاهز تعمل إعلانات زي دي؟',
      lines: [],
      href: '/claude-course',
      buttonLabel: 'احجز مكانك في كورس Claude',
    },
  ],
};
