import type { ArticleGuide } from '../leadMagnets';
import { CLAUDE_COURSE } from '../claudeCourse';

/**
 * /guides/youtube-agent
 * Text is kept exactly as written by the author. Inline `**bold**` and
 * `` `code` `` markers are rendered by ArticleGuidePageClient.
 */
export const youtubeAgent: ArticleGuide = {
  type: 'article',
  slug: 'youtube-agent',
  tags: ['فيديو', 'Claude Code'],
  badgeLabel: 'جايد مجاني من AI Career School',
  title: 'خلي Claude يدير قناتك على يوتيوب: 11 Skill مجانية',
  titleEmoji: '🎬',
  subtitle: 'سكريبتات وعناوين وأفكار ثامبنيل ومونتاج وخطة أسبوعية، كلها بـ Claude ومجاناً',
  seoTitle: 'خلي Claude يدير قناتك على يوتيوب: 11 Skill مجانية | AI Career School',
  seoDescription:
    'سكريبتات وعناوين وأفكار ثامبنيل ومونتاج وخطة أسبوعية، كلها بـ Claude ومجاناً',
  publishedAt: '2026-12-07',
  intro: [
    {
      kind: 'p',
      text: 'ناس كتير بتستخدم Claude عشان يساعدهم يدير قنواتهم على يوتيوب، بس محدش بيوريك إزاي بالظبط.',
    },
    {
      kind: 'p',
      text: 'في الجايد ده هتعرف تسطب **YouTube Agent Skill**، وهي أداة مجانية فيها **11 Skill**، كل واحدة ليها شغلانة، كأن عندك تيم صغير جوه Claude 👇',
    },
  ],
  items: [
    {
      kind: 'section',
      heading: 'إيه هي الـ 11 Skill؟ 🤖',
      blocks: [
        {
          kind: 'table',
          head: ['الأمر', 'بيعمل إيه'],
          rows: [
            [
              '`/yt-script`',
              'بياخد فكرتك ويطلعلك 5 هوكس من 21 فورمولا، ويقيّمهم، ويكتبلك السكريبت كامل',
            ],
            [
              '`/yt-package`',
              'بيختارلك عنوان وفكرة ثامبنيل مع بعض، ويتأكد إنهم واضحين ومش بيتقصوا',
            ],
            [
              '`/yt-edit`',
              'بيقرا الترانسكريبت ويقولك تقص فين: السكوت، والكلام الزيادة، والإعادات، بالتوقيت',
            ],
            ['`/yt-comment`', 'بيقسم الكومنتات، ويكتب ردود بأسلوبك، ويقترح كومنت تثبته'],
            ['`/yt-plan`', 'بيعملك خطة الأسبوع على حسب الوقت اللي عندك'],
            ['`/yt-viral`', 'بيدور على أكتر الفيديوهات اللي نجحت في مجالك، ويحللها'],
            [
              '`/yt-retention`',
              'بيقرا إحصائيات المشاهدة ويقولك الناس بتمشي فين وتعدّل إيه',
            ],
            ['`/yt-shorts`', 'بيطلع Shorts من الفيديو الطويل، ويكتب بداية جديدة لكل واحد'],
            [
              '`/yt-seo`',
              'بيكتب الوصف، ويقترح تاجز، والكلمات اللي الفيديو المفروض يظهر بيها',
            ],
            ['`/yt-chapters`', 'بيعمل تشابترز للفيديو من الترانسكريبت'],
            ['`/yt-audit`', 'بيراجع القناة كلها ويقولك أهم حاجة تصلحها'],
          ],
        },
        {
          kind: 'tip',
          tone: 'purple',
          text: '💡 **أقوى واحدة: `/yt-viral`**\nبتشوف إيه الفيديوهات اللي نجحت أكتر من العادي في مجالك، وتحلل عناوينها وهوكسها، وبعدين تكتب أفكار زيها لجمهورك وبأسلوبك. فمش هتقعد ساعات تدور على أفكار.',
        },
        {
          kind: 'warning',
          text: '⚠️ **ملحوظة مهمة:** الأداة بتجهزلك كل حاجة (السكريبت، العنوان، أفكار الثامبنيل، المونتاج، الخطة)، بس **مش بتنشر لوحدها**. إنت اللي بترفع الفيديو، وده أأمن لقناتك.',
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 1: جهز الحاجات المطلوبة 🧰',
      blocks: [
        {
          kind: 'ol',
          items: [
            {
              text: '**Claude Code:** محتاج اشتراك **Claude Pro** أو **Max**. نزله من الـ Terminal:',
              blocks: [{ kind: 'code', text: 'npm install -g @anthropic-ai/claude-code' }],
            },
            { text: '**Python 3:** من python.org' },
            { text: '**Git:** من git-scm.com' },
          ],
        },
        { kind: 'p', text: 'مش محتاج أي API Key، ولا تسجيل، ولا تربط أي حساب ✅' },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 2: سطّب الأداة 🔧',
      blocks: [
        {
          kind: 'p',
          text: '**الطريقة الأسهل:** افتح Claude Code (اكتب `claude` في الـ Terminal)، والصق الأمرين دول واحد ورا التاني:',
        },
        { kind: 'code', text: '/plugin marketplace add Jakeschincariol/youtube-agent-skill' },
        { kind: 'code', text: '/plugin install youtube-agent' },
        { kind: 'p', text: '**أو الطريقة اليدوية:** افتح الـ Terminal والصق:' },
        {
          kind: 'code',
          text: 'git clone https://github.com/Jakeschincariol/youtube-agent-skill.git\ncp -r youtube-agent-skill/skills/yt-* ~/.claude/skills/',
        },
        {
          kind: 'p',
          text: '**أو خلي Claude يسطبها لوحده:** افتح Claude Code وقوله:',
        },
        {
          kind: 'prompt',
          text: '"سطّبلي الـ Skill دي: https://github.com/jakeschincariol/youtube-agent-skill"',
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 3: علّمه أسلوبك 🗣️',
      blocks: [
        {
          kind: 'p',
          text: 'عشان كل حاجة تطلع بأسلوبك إنت، قول لـ Claude Code:',
        },
        {
          kind: 'prompt',
          text: '"افتح ملف voice.md بتاع الـ YouTube Agent، واسألني أسئلة عن أسلوبي وقناتي وجمهوري، واملاه بإجاباتي."',
        },
      ],
    },
    {
      kind: 'section',
      heading: 'الخطوة 4: ابدأ استخدمها 🚀',
      blocks: [
        { kind: 'p', text: 'جرب الأوامر دي بالترتيب:' },
        {
          kind: 'ol',
          items: [
            { text: '**راجع قناتك الأول:**', blocks: [{ kind: 'code', text: '/yt-audit' }] },
            {
              text: '**هات أفكار من اللي نجح في مجالك:**',
              blocks: [{ kind: 'code', text: '/yt-viral' }],
            },
            {
              text: '**اكتب سكريبت لأحسن فكرة:**',
              blocks: [{ kind: 'code', text: '/yt-script' }],
            },
            {
              text: '**اختار العنوان وفكرة الثامبنيل:**',
              blocks: [{ kind: 'code', text: '/yt-package' }],
            },
            {
              text: '**بعد ما تصوّر، طلّع مكان القص من الترانسكريبت:**',
              blocks: [{ kind: 'code', text: '/yt-edit' }],
            },
            { text: '**خطط الأسبوع كله:**', blocks: [{ kind: 'code', text: '/yt-plan' }] },
          ],
        },
        {
          kind: 'tip',
          tone: 'purple',
          text: '💡 **مش عندك Claude Code؟** تقدر تفتح أي ملف `SKILL.md` من الـ GitHub، وتنسخه وتلصقه في شات Claude العادي. هيشتغل، بس من غير الأدوات الإضافية.',
        },
      ],
    },
    {
      kind: 'cta',
      location: 'after_step_4',
      courseId: 'claude-course',
      courseName: 'Claude Course',
      heading: '🎓 عايز تتعلم Claude صح وتعمل بيه أكتر من كده؟',
      lines: [
        'في **كورس Claude من الصفر للاحتراف** من AI Career School، هتتعلم بالعربي تسطب وتستخدم Skills زي دي، وتعمل مواقع وأبلكيشنز، وتعدّل فيديوهات، وتصمم، وتعمل إعلانات، كله بـ Claude ومن غير ما تكتب كود.',
        `📅 لايف أونلاين — الجروب بيبدأ ${CLAUDE_COURSE.startDateAr}`,
      ],
      linkLine: '🔗 **aicareerschool.com/claude-course**',
      href: '/claude-course',
      buttonLabel: 'احجز مكانك',
    },
    {
      kind: 'section',
      heading: 'الخلاصة 💡',
      blocks: [
        {
          kind: 'p',
          text: 'بدل ما تقعد ساعات تدور على أفكار وتكتب سكريبتات وتفكر في عناوين، Claude بيعمل الشغل ده كله، وإنت بتركز في التصوير والنشر.',
        },
        {
          kind: 'p',
          text: 'جربها النهارده على قناتك، وابدأ بـ `/yt-audit` عشان تعرف أهم حاجة محتاج تصلحها.',
        },
      ],
    },
    {
      kind: 'cta',
      location: 'end_of_guide',
      courseId: 'claude-course',
      courseName: 'Claude Course',
      heading: '🚀 جاهز تبدأ؟',
      lines: [
        '**كورس Claude من الصفر للاحتراف** بيعلمك كل حاجة في Claude خطوة بخطوة، من أول المحادثة لحد ما تبني Agents وسيستمات بتشتغل بدالك.',
      ],
      linkLine: '🔗 **aicareerschool.com/claude-course**',
      href: '/claude-course',
      buttonLabel: 'احجز مكانك',
    },
  ],
  credit: {
    text: 'الأداة مفتوحة المصدر ومجانية (MIT)، من عمل Jakeschincariol: ',
    linkText: 'github.com/jakeschincariol/youtube-agent-skill',
    href: 'https://github.com/jakeschincariol/youtube-agent-skill',
  },
};
