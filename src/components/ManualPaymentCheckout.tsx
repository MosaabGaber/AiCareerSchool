'use client';

// Shared InstaPay / Vodafone Cash checkout.
// Same design, logos, InstaPay address, Vodafone Cash number, screenshot upload,
// Supabase `leads` table + `payment-screenshots` bucket and WhatsApp success
// screen as the existing live checkouts (e.g. CheckoutPageAiContentLive),
// driven by props so new courses don't need another copy of the page.
// Card / Paymob is intentionally not offered here.

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { InfoModal } from './InfoModal';

const supabaseUrl = 'https://xgadpsudjrlgrvhofqkd.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYWRwc3VkanJsZ3J2aG9mcWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MzM4MDIsImV4cCI6MjA5MDMwOTgwMn0.ZkjHb1XNa7Svt_sngzVT_uG7KFshoNAOpVV_D-xWJTA';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const PIXEL_ID = '916550307848753';
const INSTAPAY_URL = 'https://ipn.eg/S/mosaabgaber2/instapay/6i3fZF';
const INSTAPAY_HANDLE = '@mosaabgaber2';
const VODAFONE_CASH_NUMBER = '01008176408';
const WHATSAPP_NUMBER = '201065716446';

export interface ManualPaymentCheckoutProps {
  /** Arabic course name shown in the order summary */
  courseName: string;
  /** English course name used in tracking */
  courseNameEn: string;
  /** Identifier saved in the `leads.page` column and used as content_id */
  courseId: string;
  price: number;
  oldPrice?: number;
  /** Where "Back" goes */
  backHref: string;
  /** Pre-filled WhatsApp message on the success screen */
  whatsappText: string;
  /** Optional plan id (e.g. 'group' / 'private') added to the tracking events */
  plan?: string;
  /** Optional content shown at the top of the page, e.g. a plan switcher */
  headerSlot?: React.ReactNode;
}

type Method = 'instapay' | 'vodafone';

const fmt = (n: number) => n.toLocaleString('en-US');

const makeEventId = () =>
  'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

export function ManualPaymentCheckout({
  courseName,
  courseNameEn,
  courseId,
  price,
  oldPrice,
  backHref,
  whatsappText,
  plan,
  headerSlot,
}: ManualPaymentCheckoutProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Method>('instapay');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const priceStr = fmt(price);
  const planParams = plan ? { plan } : {};
  const oldPriceStr = oldPrice ? fmt(oldPrice) : null;

  const identify = () => {
    (window as any).fbq?.('init', PIXEL_ID, { em: email, ph: phoneNumber });
  };

  const saveLead = async () => {
    try {
      if (!email && !phoneNumber) return;

      let query = supabase.from('leads').select('id');
      if (email && phoneNumber) {
        query = query.or(`email.eq.${email},phone_number.eq.${phoneNumber}`);
      } else if (email) {
        query = query.eq('email', email);
      } else if (phoneNumber) {
        query = query.eq('phone_number', phoneNumber);
      }

      const { data: existingLeads } = await query.limit(1);

      if (existingLeads && existingLeads.length > 0) {
        await supabase
          .from('leads')
          .update({ name: fullName, email, phone_number: phoneNumber, page: courseId })
          .eq('id', existingLeads[0].id);
      } else {
        await supabase
          .from('leads')
          .insert([{ name: fullName, email, phone_number: phoneNumber, page: courseId }]);
      }

      identify();
    } catch (err) {
      console.error('Failed to auto-save lead:', err);
    }
  };

  const trackSubmitSuccess = () => {
    try {
      identify();
      (window as any).fbq?.(
        'track',
        'Lead',
        { value: price, currency: 'EGP', content_name: courseNameEn, content_ids: [courseId], ...planParams },
        { eventID: makeEventId() }
      );
      (window as any).ttq?.track('SubmitForm', {
        value: price,
        currency: 'EGP',
        content_id: courseId,
        content_type: 'product',
        content_name: courseNameEn,
        ...planParams,
      });
      (window as any).gtag?.('event', 'generate_lead', {
        value: price,
        currency: 'EGP',
        course_id: courseId,
        payment_method: paymentMethod,
        ...planParams,
      });
    } catch (err) {
      console.error('Tracking error:', err);
    }
  };

  const uploadScreenshot = async (file: File) => {
    // Same fields as the other checkouts, but make sure they're filled in
    // before we accept a payment screenshot.
    if (formRef.current && !formRef.current.reportValidity()) return;

    setIsUploading(true);
    setUploadError('');
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${fullName.replace(/\s+/g, '_')}.${fileExt}`;
      const { error } = await supabase.storage.from('payment-screenshots').upload(fileName, file);
      if (error) throw error;

      const { data: urlData } = supabase.storage.from('payment-screenshots').getPublicUrl(fileName);
      const screenshotUrl = urlData.publicUrl;

      if (email || phoneNumber) {
        let query = supabase.from('leads').select('id');
        if (email) query = query.eq('email', email);
        else query = query.eq('phone_number', phoneNumber);
        const { data: existingLeads } = await query.limit(1);
        if (existingLeads && existingLeads.length > 0) {
          await supabase.from('leads').update({ screenshot_url: screenshotUrl, page: courseId }).eq('id', existingLeads[0].id);
        } else {
          await supabase.from('leads').insert([{ name: fullName, email, phone_number: phoneNumber, page: courseId, screenshot_url: screenshotUrl }]);
        }
      }

      // Payment is confirmed manually, so this is a Lead, never a Purchase.
      trackSubmitSuccess();
      await saveLead();
      setUploadSuccess(true);
    } catch (err) {
      setUploadError('حدث خطأ أثناء الرفع. حاول تاني.');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const onInstapayLinkClick = () => {
    (window as any).fbq?.('track', 'AddToCart', { value: price, currency: 'EGP', content_name: courseNameEn, ...planParams }, { eventID: makeEventId() });
    (window as any).ttq?.track('AddToCart', { value: price, currency: 'EGP', content_id: courseId, content_type: 'product', ...planParams });
  };

  const instructions = (method: Method) => (
    <>
      {method === 'instapay' ? (
        <>
          <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">
            ادفع {priceStr} جنيه عن طريق InstaPay على{' '}
            <a href={INSTAPAY_URL} target="_blank" rel="noopener noreferrer" className="text-[#1a9a46] underline" dir="ltr" style={{ display: 'inline-block' }}>{INSTAPAY_HANDLE}</a>
          </p>
          <p className="text-gray-600 text-sm mb-4 text-left">
            Pay EGP {priceStr} via InstaPay to{' '}
            <a href={INSTAPAY_URL} target="_blank" rel="noopener noreferrer" className="text-[#1a9a46] font-semibold underline">{INSTAPAY_HANDLE}</a>
          </p>
          <a
            href={INSTAPAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onInstapayLinkClick}
            className="w-full block text-center bg-gray-100 hover:bg-gray-200 text-black px-4 py-3 rounded-lg transition-colors text-sm font-medium border border-gray-200"
          >
            Open Instapay Link
          </a>
        </>
      ) : (
        <>
          <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">
            ادفع {priceStr} جنيه على رقم فودافون كاش <span className="text-[#1a9a46]">{VODAFONE_CASH_NUMBER}</span>
          </p>
          <p className="text-gray-600 text-sm mb-4 text-left">
            Pay EGP {priceStr} to Vodafone Cash number <span className="text-[#1a9a46] font-semibold">{VODAFONE_CASH_NUMBER}</span>
          </p>
        </>
      )}

      <div className="mt-4 border-t border-gray-200 pt-4">
        {!uploadSuccess ? (
          <>
            <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">احفظ صورة التحويل</p>
            <p className="text-gray-600 text-sm mb-5 text-left">Save the transaction screenshot</p>

            <p className="text-black font-semibold text-sm mb-2 text-right" dir="rtl">
              ارفع صورة التحويل هنا بعد الدفع و هنتواصل معاك و هندخلك الكورس
            </p>
            <p className="text-gray-600 text-xs mb-3 text-left">
              Upload your payment screenshot here after paying and we will contact you to enter the course
            </p>
            <label className="w-full flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-[#1a9a46] hover:bg-[#f0fdf4] transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm text-gray-500">{screenshotFile ? screenshotFile.name : 'اختار الصورة / Choose image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setScreenshotFile(file);
                }}
              />
            </label>
            {screenshotFile && (
              <button
                type="button"
                onClick={() => uploadScreenshot(screenshotFile)}
                disabled={isUploading}
                className="w-full mt-3 bg-[#1a9a46] hover:bg-[#15803d] disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all text-sm"
              >
                {isUploading ? 'جاري الرفع...' : 'ارفع صورة التحويل'}
              </button>
            )}
            {uploadError && <p className="text-red-500 text-xs mt-2 text-center">{uploadError}</p>}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="w-12 h-12 bg-[#f0fdf4] rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#1a9a46]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-[#1a9a46] font-bold text-sm text-center" dir="rtl">تم رفع الصورة بنجاح! هنتواصل معاك قريباً.</p>
            <p className="text-gray-500 text-xs text-center">Screenshot uploaded successfully! We will contact you soon.</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] text-white rounded-xl w-full py-3 font-bold text-sm flex items-center justify-center gap-2 mt-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
              </svg>
              انا اشتركت، تواصل معانا على الواتساب 💬
            </a>
          </div>
        )}
      </div>
    </>
  );

  const methodButton = (method: Method, logo: string, alt: string, label: string) => (
    <button
      type="button"
      onClick={() => setPaymentMethod(method)}
      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer min-h-[120px] ${paymentMethod === method
        ? 'border-[#1a9a46] bg-[#f0fdf4]'
        : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
    >
      <img src={logo} alt={alt} className="h-8 w-auto" />
      <span className="font-semibold text-black leading-tight text-sm text-center">{label}</span>
    </button>
  );

  const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-black placeholder-gray-400 focus:outline-none focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366] transition-colors';

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 relative z-10 py-20">
      <div className="absolute top-24 md:top-20 left-8 z-[100]">
        <button
          onClick={() => router.push(backHref)}
          className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full border border-gray-200 cursor-pointer"
        >
          <ArrowLeft size={20} />
          <span className="font-medium text-sm">Back to Course</span>
        </button>
      </div>

      <div className="relative w-full max-w-4xl">
        {/* Order Summary Bar */}
        <div className="w-full bg-[#f7f7f7] border border-gray-200 rounded-xl px-4 md:px-6 py-4 flex justify-between items-center mb-8 mt-20">
          <span className="flex items-center gap-2 text-black">
            <span className="font-medium">Order summary</span>
            <ChevronDown size={18} className="text-gray-500" />
          </span>
          <div className="flex items-center gap-3">
            {oldPriceStr && <span className="text-gray-500 line-through text-sm">EGP {oldPriceStr}</span>}
            <span className="text-black font-bold text-lg">EGP {priceStr}</span>
          </div>
        </div>

        {headerSlot}

        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-outfit font-bold text-black mb-4" dir="rtl">
            احجز مكانك في الكورس
          </h1>
          <p className="text-xl md:text-2xl font-bold text-[#1a9a46] mb-4" dir="rtl">
            {courseName}
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 md:p-8 mb-6 border border-gray-100">
          <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-4 mb-8">
              <div className="text-center mb-6">
                <p className="text-lg md:text-xl text-gray-800">Step #1: Fill in your details below</p>
              </div>

              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={(e) => { if (e.target.value) saveLead(); }}
                placeholder="Your Full Name / اسمك بالكامل"
                className={inputClass}
                required
              />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                onBlur={(e) => { if (e.target.value) saveLead(); }}
                placeholder="Your Phone Number / رقم تليفونك"
                className={inputClass}
                required
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={(e) => { if (e.target.value) saveLead(); }}
                placeholder="Your Email Address / بريدك الإلكتروني"
                className={inputClass}
                required
              />
            </div>

            <div className="flex flex-col-reverse md:flex-row-reverse gap-8 items-start border-t border-gray-200 pt-8 mt-4">
              {/* Payment Summary Box */}
              <div className="w-full md:w-[320px] shrink-0 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-black font-bold text-xl mb-6">Order Summary</h3>
                <div className="text-gray-800 mb-6 font-medium text-base" dir="rtl">{courseName}</div>
                <div className="border-t border-gray-200 pt-4 flex justify-between items-center mt-auto">
                  <span className="text-black font-bold text-lg">Total:</span>
                  <span className="flex items-center gap-2">
                    {oldPriceStr && <span className="text-gray-400 line-through text-sm">EGP {oldPriceStr}</span>}
                    <span className="text-[#1a9a46] font-bold text-xl">EGP {priceStr}</span>
                  </span>
                </div>
              </div>

              {/* Payment Methods Section */}
              <div className="flex-1 w-full">
                <div className="text-center md:text-left mb-6">
                  <p className="text-lg md:text-xl text-gray-800">
                    Step #2: Pay <span className="text-[#1a9a46] font-bold">EGP {priceStr}</span>
                    {oldPriceStr && <> instead of <span className="line-through text-gray-500">LE {oldPriceStr}</span></>}
                  </p>
                  <h3 className="text-black text-xl font-bold mt-8 mb-4">Payment Methods:</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 items-start">
                  <div className="flex flex-col gap-4">
                    {methodButton('instapay', '/payment/insta.png', 'InstaPay', 'Pay with Instapay')}
                    {paymentMethod === 'instapay' && (
                      <div className="sm:hidden bg-white rounded-xl border-2 border-gray-200 p-6 mt-4 shadow-sm">
                        {instructions('instapay')}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-4">
                    {methodButton('vodafone', '/payment/voda.png', 'Vodafone Cash', 'Pay with Vodafone Cash')}
                    {paymentMethod === 'vodafone' && (
                      <div className="sm:hidden bg-white rounded-xl border-2 border-gray-200 p-6 mt-4 shadow-sm">
                        {instructions('vodafone')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Desktop: full-width instruction panel below the grid */}
                <div className="hidden sm:block bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm mb-8">
                  {instructions(paymentMethod)}
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      <footer className="w-full max-w-4xl mt-12 mb-4 border-t border-gray-200 pt-6">
        <div className="flex flex-row items-center justify-center gap-6 text-sm text-gray-500">
          <Link href="/contact" className="hover:text-black transition-colors cursor-pointer">Contact</Link>
          <button onClick={() => setIsRefundOpen(true)} className="hover:text-black transition-colors cursor-pointer">
            Refund Policy
          </button>
        </div>
      </footer>

      <InfoModal
        isOpen={isRefundOpen}
        onClose={() => setIsRefundOpen(false)}
        title="AI Career School - Refund Policy"
        content="Refunds are handled on a case-by-case basis. If you're not satisfied with your purchase, please contact us within 2 days of purchase at: theaicareerschool@gmail.com — Include your full name, purchase date, and reason for the refund request. Refunds are processed within 5-7 business days if approved. Once refunded, course access will be revoked immediately. For any questions, contact us at theaicareerschool@gmail.com"
      />
    </div>
  );
}
