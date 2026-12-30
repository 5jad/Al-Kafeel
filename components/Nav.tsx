'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { refract } from '@/lib/glass';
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

export function Header() {
  const [at, setAt] = useState(-1), [tone, setTone] = useState([false, false]), [q, setQ] = useState(''), [sel, setSel] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null), arc = useRef<SVGSVGElement>(null), sun = useRef<HTMLSpanElement>(null), dock = useRef<HTMLSpanElement>(null), bar = useRef<HTMLElement>(null), low = useRef<HTMLDivElement>(null);

  // الشمس تمشي على القوس حسب مكانك الفعلي بالصفحة
  useEffect(() => {
    let raf = 0, late = 0;
    const run = () => {
      raf = 0;
      // لون الزجاج يتبع القسم اللي وراه
      const zones = [...document.querySelectorAll<HTMLElement>('[data-light]')].map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, e.dataset.light === 'dawn' ? 1 : e.dataset.light === 'top' ? 2 : 0]; });
      const lit = (v: number) => zones.some(([a, b, k]) => !(k === 2 && v > innerHeight / 2) && (k === 1 ? a <= innerHeight * (v < innerHeight / 2 ? 0.57 : 0.75) : a <= v) && v <= b), t = lit(74), d = lit(innerHeight - 44);
      setTone((o) => (o[0] === t && o[1] === d ? o : [t, d]));
      const y = innerHeight * 0.45, tops = NAV.map(([id]) => document.getElementById(id)?.getBoundingClientRect().top ?? NaN);
      if (tops.some(Number.isNaN)) { setAt(document.querySelector('[data-college]') ? 0 : -1); sun.current?.style.setProperty('opacity', '0'); dock.current?.style.setProperty('--p', '0'); return; }
      let i = -1; tops.forEach((t, k) => { if (t <= y) i = k; });
      const n = NAV.length, next = i + 1 < n ? tops[i + 1] : document.documentElement.getBoundingClientRect().bottom, f = i < 0 ? 0 : Math.min(1, Math.max(0, (y - tops[i]) / (next - tops[i] || 1)));
      const p = i < 0 ? 0 : Math.min(1, (i + f) / (n - 1));
      setAt(i); dock.current?.style.setProperty('--p', String(p));
      const ul = list.current, s = sun.current;
      if (ul && s && ul.offsetWidth) {
        const c = [...ul.children].map((e) => (e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth / 2), j = Math.max(0, i), x = j + 1 < n ? c[j] + (c[j + 1] - c[j]) * Math.max(0, (f - 0.5) * 2) : c[j];
        const W = ul.offsetWidth, u = x / W; s.style.opacity = i < 0 ? '0' : '1'; s.style.transform = `translate(${x - 6}px,${14 - 4 * 11 * u * (1 - u) - 6}px)`;
      }
    };
    const go = () => { raf ||= requestAnimationFrame(run); clearTimeout(late); late = window.setTimeout(run, 180); };
    run(); const t = setTimeout(run, 400);
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); addEventListener('hashchange', go);
    return () => { clearTimeout(t); clearTimeout(late); cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); removeEventListener('hashchange', go); };
  }, []);

  useEffect(() => { const a = refract(bar.current!), b = refract(low.current!); return () => { a(); b(); }; }, []);

  const open = () => { setQ(''); setSel(0); dlg.current?.showModal(); };
  const close = () => dlg.current?.close();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); if (dlg.current?.open) close(); else open(); } };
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

      {/* الكمبيوتر: كبسولة عائمة وفوق روابطها قوس الشمس */}
      <header ref={bar} data-tone={tone[0] ? 'light' : 'dark'} className="glass fixed left-1/2 top-10 z-40 flex h-[68px] -translate-x-1/2 items-center gap-4 rounded-full pe-3 ps-6 max-[1023px]:hidden">
        <a href={ROUTES.home} aria-label="جامعة الكفيل، الرئيسية" className="shrink-0"><img src={tone[0] ? '/brand/logo.png' : '/brand/logo_un.png'} alt="جامعة الكفيل" width={140} height={42} className="h-[42px] w-[122px] max-w-none object-contain" /></a>
        <nav aria-label="القائمة الرئيسية" className="relative">
          <svg ref={arc} viewBox="0 0 100 14" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-[14px] w-full" aria-hidden="true"><path d="M0 14Q50 -8 100 14" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="1" vectorEffect="non-scaling-stroke" /></svg>
          <span ref={sun} className="nav-sun" aria-hidden="true" />
          <ul ref={list} className="relative flex">{NAV.map(([id, l], i) => <li key={id}><a href={ROUTES.at(id)} aria-current={at === i ? 'location' : undefined} className={`flex h-[66px] items-center whitespace-nowrap px-3 pt-3 font-medium transition-colors duration-300 min-[1180px]:px-[18px] ${at === i ? (tone[0] ? 'text-deep' : 'text-lamp') : 'opacity-90 hover:opacity-100'}`}>{l}</a></li>)}</ul>
        </nav>
        <button type="button" onClick={open} aria-label="ابحث في الموقع" title="Ctrl K" className="grid h-11 w-11 shrink-0 place-items-center chip rounded-full transition-colors duration-200"><Lens /></button>
        <a href={`${SITE}/ar/admission_un`} className="flex h-11 shrink-0 items-center rounded-full bg-leaf px-6 font-semibold text-white transition-colors duration-200 hover:bg-[#2B6B32]">التقديم</a>
      </header>

      {/* الموبايل: الشعار فوق، والبار بمتناول الإبهام */}
      <a href={ROUTES.home} aria-label="جامعة الكفيل، الرئيسية" className="absolute start-5 top-10 z-30 min-[1024px]:hidden"><img src="/brand/logo_un.png" alt="جامعة الكفيل" className="h-[44px] w-auto" /></a>
      <div ref={low} data-tone={tone[1] ? 'light' : 'dark'} className="glass fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto flex h-16 max-w-[460px] items-center justify-between gap-2 rounded-full p-2 min-[1024px]:hidden">
        <button type="button" onClick={open} className="flex h-12 items-center gap-2.5 chip rounded-full px-5 font-semibold"><Lens />القائمة</button>
        <span ref={dock} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1 text-[13px] leading-5"><span className="truncate">{at < 0 ? 'جامعة الكفيل' : NAV[at][1]}</span><span className="relative h-[3px] w-full max-w-[84px] rounded-full bg-current/25" aria-hidden="true"><i className="dock-sun" /></span></span>
        <a href={`${SITE}/ar/admission_un`} className="flex h-12 items-center rounded-full bg-leaf px-6 font-semibold text-white">التقديم</a>
      </div>

      <dialog ref={dlg} aria-label="القائمة والبحث" className="palette" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="flex h-full flex-col p-5 min-[1024px]:p-7">
          <div className="flex items-center gap-3 border-b-2 border-white/25 pb-3 focus-within:border-lamp">
            <Lens />
            <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={key} type="text" enterKeyHint="search" role="combobox" aria-expanded={hits.length > 0} aria-controls="hits" aria-activedescendant={hits.length ? `hit-${sel}` : undefined} aria-label="ابحث عن كلية أو برنامج أو خدمة" placeholder="ابحث عن كلية أو برنامج أو خدمة" className="min-w-0 flex-1 bg-transparent text-[clamp(18px,2.2vw,24px)] outline-none placeholder:text-[#9DB9CF]" />
            <button type="button" onClick={close} className="min-h-11 px-2 font-semibold">إغلاق</button>
          </div>
          {q.trim() ? (
            hits.length ? <ul id="hits" role="listbox" aria-label="النتائج" className="mt-3 overflow-auto">{hits.map((r, i) => <li key={r.t + r.h} id={`hit-${i}`} role="option" aria-selected={sel === i}><a href={r.h} tabIndex={-1} onClick={close} onMouseMove={() => setSel(i)} className={`block rounded-[16px] px-4 py-3 ${sel === i ? 'bg-white/12' : ''}`}><span className="block font-semibold">{r.t}</span><span className="block text-[14px] leading-6 text-[#B9D2E6]">{r.n}</span></a></li>)}</ul>
              : <p id="hits" className="mt-6 text-[#D3E5F3]">لا توجد نتيجة لـ "{q.trim()}". جرّب اسم الكلية أو القسم، أو اتصل على <a dir="ltr" className="underline" href="tel:+9647803880900">0780 388 0900</a>.</p>
          ) : (
            <nav aria-label="أقسام الموقع" className="mt-4 overflow-auto"><ul className="grid min-[1024px]:grid-cols-2">{NAV.map(([id, l], i) => <li key={id}><a href={ROUTES.at(id)} onClick={close} className={`flex min-h-[58px] items-center text-[clamp(26px,3vw,36px)] font-bold transition-colors duration-200 hover:text-lamp ${at === i ? 'text-lamp' : ''}`}>{l}</a></li>)}</ul><a lang="en" href={`${SITE}/en`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-[#B9D2E6]">English</a></nav>
          )}
        </div>
      </dialog>
    </>
  );
}
