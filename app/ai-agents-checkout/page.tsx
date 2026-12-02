import type { Metadata } from 'next';
import { ManualPaymentCheckout } from '../../src/components/ManualPaymentCheckout';
import { AI_AGENTS_COURSE } from '../../src/data/aiAgentsCourse';

export const metadata: Metadata = {
  title: 'كورس الـ AI Agents والـ Automations — لايف | Checkout',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AiAgentsCheckout() {
  return (
    <ManualPaymentCheckout
      courseName={AI_AGENTS_COURSE.name}
      courseNameEn={AI_AGENTS_COURSE.nameEn}
      courseId={AI_AGENTS_COURSE.id}
      price={AI_AGENTS_COURSE.price}
      oldPrice={AI_AGENTS_COURSE.oldPrice}
      backHref={AI_AGENTS_COURSE.pagePath}
      whatsappText="انا اشتركت في كورس الـ AI Agents والـ Automations اللايف و رفعت صورة التحويل"
    />
  );
}
