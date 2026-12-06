'use client';

// One checkout, two plans. The shared InstaPay / Vodafone Cash checkout does
// the rest; this only adds the plan switcher and passes the plan's props.

import { useState } from 'react';
import { ManualPaymentCheckout } from '../ManualPaymentCheckout';
import { CLAUDE_COURSE as C, CLAUDE_PLANS, type ClaudePlan } from '../../data/claudeCourse';

export function ClaudeCheckoutClient({ initialPlan, groupFull }: { initialPlan: ClaudePlan; groupFull: boolean }) {
  const [plan, setPlan] = useState<ClaudePlan>(groupFull ? 'private' : initialPlan);
  const p = CLAUDE_PLANS[plan];

  const choose = (next: ClaudePlan) => {
    if (next === plan || (next === 'group' && groupFull)) return;
    setPlan(next);
    // keep the URL shareable without a navigation
    window.history.replaceState(null, '', `${C.checkoutPath}?plan=${next}`);
  };

  const option = (key: ClaudePlan) => {
    const o = CLAUDE_PLANS[key];
    const on = plan === key;
    const disabled = key === 'group' && groupFull;
    return (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={on}
        disabled={disabled}
        onClick={() => choose(key)}
        className={`flex-1 rounded-lg px-3 py-3 text-center transition-all duration-200 ${
          on
            ? 'bg-white border-2 border-[#1a9a46] shadow-sm'
            : 'border-2 border-transparent hover:bg-white/70'
        } ${disabled ? 'cursor-not-allowed opacity-50 hover:bg-transparent' : 'cursor-pointer'}`}
      >
        <span className="block font-bold text-black text-sm md:text-base">{o.label}</span>
        <span className="mt-0.5 flex items-baseline justify-center gap-1.5 text-xs md:text-sm text-gray-600">
          {disabled ? (
            'الجروب اكتمل'
          ) : (
            <>
              <span className={on ? 'text-[#1a9a46] font-bold' : ''}>{o.priceStr} جنيه</span>
              {o.oldPriceStr && <span className="line-through text-gray-400">{o.oldPriceStr}</span>}
            </>
          )}
        </span>
      </button>
    );
  };

  const switcher = (
    <div dir="rtl" className="mb-8">
      <p className="text-center text-sm text-gray-600 mb-3">اختار الباقة</p>
      <div role="radiogroup" aria-label="اختار الباقة" className="flex gap-2 rounded-xl border border-gray-200 bg-[#f7f7f7] p-1.5 max-w-md mx-auto">
        {option('group')}
        {option('private')}
      </div>
    </div>
  );

  return (
    <ManualPaymentCheckout
      courseName={p.name}
      courseNameEn={p.nameEn}
      courseId={p.id}
      price={p.price}
      oldPrice={p.oldPrice}
      backHref={C.pagePath}
      plan={plan}
      headerSlot={switcher}
      whatsappText={`انا اشتركت في كورس Claude (${plan === 'group' ? 'لايف جروب' : 'لايف 1 على 1'}) و رفعت صورة التحويل`}
    />
  );
}
