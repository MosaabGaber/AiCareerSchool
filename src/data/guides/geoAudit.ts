import type { ArticleGuide } from '../leadMagnets';

/**
 * /guides/geo-audit
 * Text is kept exactly as written by the author. Inline `**bold**` and
 * `` `code` `` markers are rendered by ArticleGuidePageClient.
 */
export const geoAudit: ArticleGuide = {
  type: 'article',
  slug: 'geo-audit',
  tags: ['موقع', 'Claude Code'],
  badgeLabel: 'جايد مجاني من AI Career School',
  title: 'ازاي تخلي منتجك أو شركتك تظهر لما حد يسأل ChatGPT أو Claude',
  titleEmoji: '🤖',
  subtitle: 'أداة GEO المجانية: اعرف في دقيقة ليه الـ AI مش بيرشح موقعك، وإزاي تصلحه',
  seoTitle:
    'ازاي تخلي منتجك أو شركتك تظهر لما حد يسأل ChatGPT أو Claude | AI Career School',
  seoDescription:
    'أداة GEO المجانية: اعرف في دقيقة ليه الـ AI مش بيرشح موقعك، وإزاي تصلحه',
  publishedAt: '2026-12-04',
  intro: [
    {
      kind: 'p',
      text: 'ناس كتير بقت بتعمل سيرش على ChatGPT و Claude بدل جوجل، وبيسألوهم نشتري إيه أو نروح فين. وكل مرة بيرشحوا اسم منتج أو شركة.',
    },
    { kind: 'p', text: 'بدل ما تدفع إعلانات عشان تلاقي الناس، خلي الناس هي اللي تلاقيك.' },
    {
      kind: 'p',
      text: 'الجايد ده هيوريك إزاي تستخدم أداة **GEO** المجانية عشان تعرف في دقيقة ليه الـ AI مش بيرشح موقعك، وإزاي تصلحه 👇',
    },
  ],
  items: [
    {
      kind: 'section',
      heading: 'يعني إيه GEO؟ 💡',
      blocks: [
        {
          kind: 'p',
          text: '**GEO** اختصار لـ Generative Engine Optimization. يعني إنك تجهز موقعك عشان أدوات الـ AI (ChatGPT و Claude و Perplexity و Gemini و Google AI Overviews) تقدر تقراه وتفهمه وترشحه.',
        },
        { kind: 'p', text: 'زي الـ SEO بالظبط، بس للـ AI بدل جوجل.' },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 1: جهز الحاجات المطلوبة 🧰',
      blocks: [
        { kind: 'p', text: 'محتاج 3 حاجات على الكمبيوتر:' },
        {
          kind: 'ol',
          items: [
            {
              text: '**Claude Code:** محتاج اشتراك **Claude Pro** أو **Max**. نزله من الـ Terminal بالأمر ده:',
              blocks: [{ kind: 'code', text: 'npm install -g @anthropic-ai/claude-code' }],
            },
            { text: '**Python 3.8** أو أحدث: من python.org' },
            { text: '**Git:** من git-scm.com' },
          ],
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 2: سطّب أداة GEO 🔧',
      blocks: [
        { kind: 'p', text: '**على الماك أو لينكس:** افتح الـ Terminal والصق السطر ده:' },
        {
          kind: 'code',
          text: 'curl -fsSL https://raw.githubusercontent.com/zubair-trabzada/geo-seo-claude/main/install.sh | bash',
        },
        { kind: 'p', text: '**على الويندوز:** افتح **Git Bash** والصق السطر ده:' },
        {
          kind: 'code',
          text: 'curl -fsSL https://raw.githubusercontent.com/zubair-trabzada/geo-seo-claude/main/install-win.sh | bash',
        },
        { kind: 'p', text: 'وبس كده، الأداة اتسطبت جوه Claude Code ✅' },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 3: اعمل فحص لموقعك 🔍',
      blocks: [
        {
          kind: 'p',
          text: 'افتح الـ Terminal، واكتب `claude` عشان يفتح Claude Code. بعدها جرب الأمر السريع الأول:',
        },
        { kind: 'code', text: '/geo quick https://yoursite.com' },
        { kind: 'p', text: 'ده بيديك لمحة سريعة عن ظهورك على الـ AI في حوالي دقيقة.' },
        { kind: 'p', text: 'وبعدها اعمل الفحص الكامل:' },
        { kind: 'code', text: '/geo audit https://yoursite.com' },
        { kind: 'p', text: 'غيّر `yoursite.com` بلينك موقعك.' },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 4: افهم النتيجة 📊',
      blocks: [
        { kind: 'p', text: 'هيطلعلك تقييم من **100**، وأكتر 3 حاجات مخسراك. وهيقولك:' },
        {
          kind: 'table',
          head: ['بيشوف إيه', 'ليه مهم'],
          rows: [
            [
              'هل ChatGPT و Claude مسموحلهم يقروا موقعك',
              'لو موقعك مانعهم، عمرهم ما هيرشحوك',
            ],
            [
              'هل صفحاتك بتجاوب على أسئلة الناس',
              'الـ AI بيقتبس الصفحات اللي فيها إجابات واضحة ومباشرة',
            ],
            [
              'هل اسمك ومكانك ومواعيدك واللي بتبيعه واضحين',
              'عشان الـ AI يعرف يرشحك صح',
            ],
            ['البيانات المنظمة (Schema)', 'بتساعد الـ AI يفهم إنت مين وبتبيع إيه'],
            [
              'ظهور البراند بتاعك في أماكن تانية',
              'كل ما اسمك اتذكر أكتر، كل ما الـ AI وثق فيك أكتر',
            ],
          ],
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 5: صلّح المشاكل 🛠️',
      blocks: [
        {
          kind: 'p',
          text: 'الأداة هتديك قايمة بالتصليحات، والحاجات السريعة اللي بتجيب نتيجة في الأول. معظمها حاجات إنت أو اللي عملك الموقع تخلصوها في قعدة واحدة.',
        },
        {
          kind: 'p',
          text: 'ولو موقعك معمول بالكود ومتاح على جهازك، افتح فولدر الموقع في Claude Code وقوله:',
        },
        {
          kind: 'prompt',
          text: '"اقرا تقرير الـ GEO اللي عملته، وصلّح الحاجات السريعة الأول، وبعدها قولي إيه اللي فاضل."',
        },
        {
          kind: 'p',
          text: 'وبعد ما تخلص، اعمل `/geo audit` تاني وشوف التقييم اتغير قد إيه 🔥',
        },
        {
          kind: 'warning',
          text: '⚠️ **ملحوظة:** لو موقعك على WordPress أو Shopify أو Wix، ابعت التقرير للي عملك الموقع، أو نفذ التصليحات من لوحة التحكم.',
        },
      ],
    },
    {
      kind: 'cta',
      location: 'after_step_5',
      courseId: 'web-creation',
      courseName: 'Web Creation Course',
      heading: '🎓 عايز تعمل مواقع بتظهر على جوجل والـ AI من الأول؟',
      lines: [
        'في **كورس إنشاء المواقع بالذكاء الاصطناعي** من AI Career School، هتتعلم بالعربي ومن الصفر إزاي تعمل مواقع احترافية بالـ AI من غير ما تكتب كود، وتخليها تظهر على جوجل وعلى ChatGPT و Claude، وتبيعها لعملاء.',
      ],
      linkLine: '🔗 **aicareerschool.com/web-creation**',
      href: '/web-creation',
      buttonLabel: 'شوف الكورس',
    },
    {
      kind: 'section',
      heading: 'أوامر تانية مفيدة ⚡',
      blocks: [
        {
          kind: 'table',
          head: ['الأمر', 'بيعمل إيه'],
          rows: [
            ['`/geo quick <url>`', 'لمحة سريعة عن ظهورك على الـ AI في دقيقة'],
            ['`/geo audit <url>`', 'فحص كامل للموقع + قايمة التصليحات'],
            ['`/geo citability <url>`', 'قد إيه صفحاتك سهل الـ AI يقتبس منها'],
          ],
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخلاصة 💡',
      blocks: [
        {
          kind: 'p',
          text: 'الناس بقت بتسأل الـ AI قبل ما تشتري. واللي هيجهز موقعه دلوقتي هو اللي هيترشح الأول.',
        },
        {
          kind: 'p',
          text: 'جربها على موقعك النهاردة بالليل، وشوف بالظبط إيه اللي مخليك مش بتظهر.',
        },
      ],
    },
    {
      kind: 'cta',
      location: 'end_of_guide',
      courseId: 'web-creation',
      courseName: 'Web Creation Course',
      heading: '🚀 عايز تتعلم تبني مواقع زي دي وتبيعها؟',
      lines: [
        '**كورس إنشاء المواقع بالذكاء الاصطناعي** من AI Career School بيعلمك تعمل مواقع احترافية بالـ AI، وتجهزها للسيرش والـ AI، وتسعّرها وتبيعها لعملاء.',
      ],
      linkLine: '🔗 **aicareerschool.com/web-creation**',
      href: '/web-creation',
      buttonLabel: 'شوف الكورس',
    },
  ],
  credit: {
    text: 'الأداة مفتوحة المصدر ومجانية، من عمل Zubair Trabzada: ',
    linkText: 'github.com/zubair-trabzada/geo-seo-claude',
    href: 'https://github.com/zubair-trabzada/geo-seo-claude',
  },
};
