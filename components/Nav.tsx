'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import EmblemSvg from './EmblemSvg';
import { CLINICS, COLLEGES, MAP, PROGRAMS, ROUTES, SITE, STUDENT_LINKS } from '@/data/site';

const NAV = [['colleges', 'الكليات'], ['admission', 'القبول'], ['campus', 'الحرم'], ['clinics', 'العيادات'], ['today', 'الطلبة'], ['about', 'الجامعة'], ['news', 'الأخبار']] as const;

// بحث عربي متسامح: يوحد الهمزات والتاء المربوطة ويشيل التشكيل
const plain = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
type Item = { t: string; n: string; h: string; k?: string };
const INDEX: Item[] = [
  ...COLLEGES.map((c) => ({ t: `كلية ${c.name}`, n: c.text, h: c.href })),
  ...PROGRAMS.map((p) => ({ t: p.name, n: `برنامج دراسي، الحد الأدنى ${p.am}`, h: ROUTES.program(p.id), k: 'قسم معدل' })),
  ...CLINICS.map(([t, n]) => ({ t: `عيادة ${t}`, n, h: ROUTES.at('clinics'), k: 'اسنان علاج' })),
  ...STUDENT_LINKS.map((l) => ({ t: l.label, n: 'خدمات الطلبة', h: l.href, k: 'طالب جدول' })),
  { t: 'التقويم الكامل', n: 'خدمات الطلبة', h: `${SITE}/ar/acadmic_calender`, k: 'عطله امتحانات موعد' },
  { t: 'اعرف برامجك من معدلك', n: 'حاسبة القبول', h: ROUTES.at('admission'), k: 'معدل قبول حاسبه' },
  { t: 'التقديم على الجامعة', n: 'الشروط والخطوات', h: `${SITE}/ar/admission_un`, k: 'قبول تسجيل شروط' },
  { t: 'حجز موعد في العيادات', n: 'السبت إلى الأربعاء، من 8:00 إلى 3:00', h: `${SITE}/ar/clinic`, k: 'دوام اسنان' },
  { t: 'التحقق من شهادة', n: 'خدمة إلكترونية', h: 'https://cert.alkafeel.edu.iq', k: 'وثيقه تخرج' },
  { t: 'جولة 360 درجة', n: 'الحرم الجامعي', h: 'https://panorama.alkafeel.edu.iq', k: 'بانوراما' },
  { t: 'البحث العلمي', n: 'المجلات والمؤتمرات والمستودع الرقمي', h: ROUTES.at('research'), k: 'مجله مؤتمر معين الباهر' },
  { t: 'خطوات التقديم والمستمسكات', n: 'خمس خطوات وقائمة بملفك', h: ROUTES.at('apply'), k: 'قبول تسجيل اوراق وثيقه' },
  { t: 'عن الجامعة', n: 'التاريخ والأرقام', h: ROUTES.at('about'), k: 'تاسيس احصائيات تصنيف رؤيه' },
  { t: 'موقع الجامعة على الخريطة', n: 'النجف الأشرف، حي النداء، عمود 23', h: MAP, k: 'عنوان وين مكان' },
  { t: 'آخر الأخبار', n: 'أخبار الجامعة', h: ROUTES.at('news') },
];

const Lens = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg>;

const RIGHT = NAV.slice(0, 4), LEFT = NAV.slice(4);
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
// تبويبات الموبايل: بوابة، قرص المعدل، سن، تقويم
const TABS = [
  { id: 'colleges', label: 'الكليات', icon: <path d="M3 21h18M5 21V11a7 7 0 0 1 14 0v10M9.5 21v-7a2.5 2.5 0 0 1 5 0v7" /> },
  { id: 'admission', label: 'القبول', icon: <><path d="M3 18a9 9 0 0 1 18 0" /><path d="m12 18 4-5.5" /><path d="M12 4.5V3M4.6 8.6 3.4 7.7M19.4 8.6l1.2-.9" /></> },
  { id: 'clinics', label: 'العيادات', icon: <path d="M12 5.5C10 3.8 5 3 4.5 8c-.3 3 1.3 4.300 1.700 7.500C6.600 18.700 7 21 8.500 21c2 0 1.500-5.500 3.500-5.500s1.500 5.500 3.500 5.500c1.500 0 1.900-2.300 2.300-5.500.4-3.200 2-4.500 1.700-7.500C19 3 14 3.800 12 5.500Z" /> },
  { id: 'today', label: 'الطلبة', icon: <><rect x="3.500" y="5" width="17" height="16" rx="3" /><path d="M3.500 10h17M8 3v4M16 3v4M8 15h3" /></> },
] as const;

export function Header() {
  const [at, setAt] = useState(-1), [q, setQ] = useState(''), [sel, setSel] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), top = useRef<HTMLElement>(null), low = useRef<HTMLElement>(null);

  // القسم الحالي، وتقدم الخط الذهبي على حافة البار
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const d = document.documentElement, p = String(Math.min(1, Math.max(0, scrollY / (d.scrollHeight - innerHeight || 1))));
      top.current?.style.setProperty('--p', p); low.current?.style.setProperty('--p', p);
      const y = innerHeight * 0.45, tops = NAV.map(([id]) => document.getElementById(id)?.getBoundingClientRect().top ?? NaN);
      if (tops.some(Number.isNaN)) { setAt(document.querySelector('[data-college]') ? 0 : -1); return; }
      let i = -1; tops.forEach((t, k) => { if (t <= y) i = k; });
      setAt(i);
    };
    const go = () => { raf ||= requestAnimationFrame(run); };
    run(); const t = setTimeout(run, 400);
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); addEventListener('hashchange', go);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); removeEventListener('hashchange', go); };
  }, []);

  // القائمة ما تفتح الكيبورد بالموبايل، والبحث يركز على الحقل
  const open = (search: boolean) => { setQ(''); setSel(0); box.current?.setAttribute('autofocus', ''); dlg.current?.showModal(); if (search) field.current?.focus(); };
  const close = () => dlg.current?.close();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); if (dlg.current?.open) close(); else open(true); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);

  const hits = useMemo(() => {
    const w = plain(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    return INDEX.map((i) => { const t = plain(i.t), a = `${t} ${plain(i.n)} ${plain(i.k ?? '')}`; return { i, s: w.every((x) => a.includes(x)) ? (w.every((x) => t.includes(x)) ? (t.startsWith(w[0]) ? 3 : 2) : 1) : 0 }; }).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 7).map((x) => x.i);
  }, [q]);
  const key = (e: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (s + 1) % hits.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (s - 1 + hits.length) % hits.length); }
    if (e.key === 'Enter') { e.preventDefault(); const h = hits[sel]?.h; close(); if (h) location.href = h; }
  };

  return (
    <>
      <p className="fixed inset-x-0 top-0 z-50 m-0 h-7 overflow-hidden whitespace-nowrap bg-night px-2 text-center text-[clamp(10px,2.85vw,13px)] leading-7 text-lamp">نموذج مقترح غير رسمي. الموقع الرسمي للجامعة: <a className="underline" href={SITE}>alkafeel.edu.iq</a></p>

      {/* الكمبيوتر: بار بعرض الشاشة، والشعار داخل قوس البوابة */}
      <header ref={top} className="gatebar gatebar-top max-[1023px]:hidden">
        <Edge d="M0 1C58 1 82 5 106 15C130 25 156 27 170 37C184 27 210 25 234 15C258 5 282 1 340 1" w={340} h={38} />
        <nav aria-label="القائمة الرئيسية" className="relative mx-auto grid h-full max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-6">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => open(true)} aria-label="ابحث في الموقع" title="Ctrl K" className="-ms-2 grid h-11 w-11 place-items-center rounded-full transition-colors duration-200 hover:text-lamp"><Lens /></button>
            <Links items={RIGHT} from={0} at={at} />
          </div>
          <a href={ROUTES.home} aria-label="جامعة الكفيل، الرئيسية" className="mx-5 translate-y-[9px] min-[1200px]:mx-10"><img src="/brand/logo_un.png" alt="جامعة الكفيل" width={187} height={56} className="h-14 w-auto max-w-none" /></a>
          <div className="flex items-center justify-between">
            <Links items={LEFT} from={4} at={at} />
            <a href={`${SITE}/ar/admission_un`} className="flex h-11 items-center rounded-full bg-leaf px-6 font-semibold transition-colors duration-200 hover:bg-[#2B6B32]">التقديم</a>
          </div>
        </nav>
      </header>

      {/* الموبايل: أربع تبويبات، والقائمة داخل القوس */}
      <a href={ROUTES.home} aria-label="جامعة الكفيل، الرئيسية" className="absolute start-5 top-10 z-30 min-[1024px]:hidden"><img src="/brand/logo_un.png" alt="جامعة الكفيل" className="h-[44px] w-auto" /></a>
      <nav ref={low} aria-label="التنقل السريع" className="gatebar gatebar-low min-[1024px]:hidden">
        <Edge d="M0 29C22 29 32 26 42 19C52 11 66 11 75 1C84 11 98 11 108 19C118 26 128 29 150 29" w={150} h={30} />
        <ul className="relative mx-auto grid h-[62px] max-w-[560px] grid-cols-[1fr_1fr_88px_1fr_1fr]">
          {TABS.map((t, i) => { const on = at >= 0 && NAV[at][0] === t.id; return (
            <li key={t.id} style={{ gridColumn: i < 2 ? i + 1 : i + 2, gridRow: 1 }}><a href={ROUTES.at(t.id)} aria-current={on ? 'location' : undefined} className={`flex h-full flex-col items-center justify-center gap-0.5 text-[12.5px] font-semibold leading-5 transition-colors duration-300 ${on ? 'text-lamp' : 'text-[#C9DCEA]'}`}><svg width="24" height="24" viewBox="0 0 24 24" {...line} aria-hidden="true">{t.icon}</svg>{t.label}</a></li>); })}
          <li style={{ gridColumn: 3, gridRow: 1 }}><button type="button" onClick={() => open(false)} className="relative -mt-[22px] flex h-[84px] w-full flex-col items-center justify-end pb-[9px] text-[12.5px] font-semibold leading-5 text-white"><EmblemSvg className="mb-0.5 h-[48px] w-auto" />القائمة</button></li>
        </ul>
      </nav>

      <dialog ref={dlg} aria-label="القائمة والبحث" className="palette" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div ref={box} tabIndex={-1} className="flex h-full max-h-[inherit] flex-col p-5 outline-none min-[1024px]:p-7">
          <div className="flex items-center gap-3 border-b-2 border-white/25 pb-3 focus-within:border-lamp">
            <Lens />
            <input ref={field} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={key} type="text" enterKeyHint="search" role="combobox" aria-expanded={hits.length > 0} aria-controls="hits" aria-activedescendant={hits.length ? `hit-${sel}` : undefined} aria-label="ابحث عن كلية أو برنامج أو خدمة" placeholder="ابحث عن كلية أو برنامج أو خدمة" className="min-w-0 flex-1 bg-transparent text-[clamp(18px,2.2vw,24px)] outline-none placeholder:text-[#9DB9CF]" />
            <button type="button" onClick={close} className="min-h-11 px-2 font-semibold">إغلاق</button>
          </div>
          {q.trim() ? (
            hits.length ? <ul id="hits" role="listbox" aria-label="النتائج" className="mt-3 overflow-auto">{hits.map((r, i) => <li key={r.t + r.h} id={`hit-${i}`} role="option" aria-selected={sel === i}><a href={r.h} tabIndex={-1} onClick={close} onMouseMove={() => setSel(i)} className={`block rounded-[16px] px-4 py-3 ${sel === i ? 'bg-white/12' : ''}`}><span className="block font-semibold">{r.t}</span><span className="block text-[14px] leading-6 text-[#B9D2E6]">{r.n}</span></a></li>)}</ul>
              : <p id="hits" className="mt-6 text-[#D3E5F3]">لا توجد نتيجة لـ "{q.trim()}". جرّب اسم الكلية أو القسم، أو اتصل على <a dir="ltr" className="underline" href="tel:+9647803880900">0780 388 0900</a>.</p>
          ) : (
            <nav aria-label="أقسام الموقع" className="mt-4 overflow-auto"><ul className="grid grid-cols-2">{NAV.map(([id, l], i) => <li key={id}><a href={ROUTES.at(id)} onClick={close} className={`flex min-h-[58px] items-center text-[clamp(26px,3vw,36px)] font-bold transition-colors duration-200 hover:text-lamp ${at === i ? 'text-lamp' : ''}`}>{l}</a></li>)}</ul><div className="mt-5 flex items-center justify-between gap-4"><a href={`${SITE}/ar/admission_un`} className="btn flex-1 bg-leaf text-white hover:bg-[#2B6B32] min-[1024px]:flex-none">التقديم</a><a lang="en" href={`${SITE}/en`} className="inline-flex min-h-11 items-center px-4 font-semibold text-[#B9D2E6]">English</a></div></nav>
          )}
        </div>
      </dialog>
    </>
  );
}

// حافة البار: خط مستقيم، قوس البوابة، خط مستقيم. الذهبي يمشي عليها حسب --p
function Edge({ d, w, h }: { d: string; w: number; h: number }) {
  return (
    <div className="edge" aria-hidden="true">
      <i style={{ '--k': 0 } as React.CSSProperties} />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}><path className="fill" d={`${d}Z`} /><path className="rim" d={d} /><path className="gold" d={d} pathLength={1} /></svg>
      <i style={{ '--k': 2 } as React.CSSProperties} />
    </div>
  );
}

function Links({ items, from, at }: { items: readonly (readonly [string, string])[]; from: number; at: number }) {
  return <ul className="flex">{items.map(([id, l], i) => <li key={id}><a href={ROUTES.at(id)} aria-current={at === from + i ? 'location' : undefined} className={`flex h-[62px] items-center whitespace-nowrap px-2.5 font-medium transition-colors duration-300 min-[1200px]:px-4 ${at === from + i ? 'text-lamp' : 'text-[#DCEBF7] hover:text-white'}`}>{l}</a></li>)}</ul>;
}
