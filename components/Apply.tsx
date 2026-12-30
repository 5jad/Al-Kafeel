'use client';
import { useEffect, useRef, useState } from 'react';
import Head from './Head';
import { DOCS, SITE, STEPS } from '@/data/site';

export default function Apply() {
  const list = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(0), [have, setHave] = useState<string[]>([]);
  useEffect(() => {
    let raf = 0;
    const run = () => { raf = 0; const ol = list.current!, end = (ol.lastElementChild as HTMLElement).offsetHeight, b = ol.getBoundingClientRect(), y = innerHeight * 0.62; ol.style.setProperty('--p', String(Math.max(0, Math.min(1, (y - b.top) / (b.height - end))))); ol.style.setProperty('--end', `${end - 22}px`); setLit([...ol.children].filter((e) => e.getBoundingClientRect().top < y).length); };
    const go = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, []);
  const left = DOCS.length - have.length;
  return (
    <section id="apply" className="sec bg-white">
      <div className="wrap">
        <Head title="من النتيجة إلى المقعد">خمس خطوات للتقديم، وأربعة مستمسكات تجهزها قبلها.</Head>
        <div className="grid items-start gap-x-24 gap-y-14 min-[900px]:grid-cols-[1.25fr_1fr]">
        <div>
          <ol ref={list} className="path">
            {STEPS.map(([t, d], i) => <li key={t} data-on={i < lit ? 1 : 0}><span className="dot">{i + 1}</span><h3 className="text-[clamp(21px,2vw,28px)] leading-[1.5]">{t}</h3><p className="mt-1 max-w-[52ch] text-slate">{d}</p></li>)}
          </ol>
        </div>
        <div className="rounded-[28px] bg-sky px-6 py-8 min-[900px]:sticky min-[900px]:top-32 min-[900px]:px-9 min-[900px]:py-10">
          <h3 className="text-[clamp(26px,2.5vw,36px)]">جهّز ملفك</h3>
          <p aria-live="polite" className="mt-2 text-slate">{left === 0 ? 'ملفك كامل. احتفظ بنسخ من كل المستمسكات.' : have.length ? `باقي ${left === 1 ? 'مستمسك واحد' : left === 2 ? 'مستمسكان' : `${left} مستمسكات`}.` : 'أشّر على كل مستمسك صار عندك.'}</p>
          <ul className="mt-5">
            {DOCS.map(([t, d]) => { const on = have.includes(t); return (
              <li key={t} className="border-t border-line"><label className="flex cursor-pointer gap-4 py-4 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lamp">
                <input type="checkbox" checked={on} onChange={() => setHave(on ? have.filter((x) => x !== t) : [...have, t])} className="sr-only" />
                <span aria-hidden="true" className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${on ? 'border-lamp bg-lamp text-night' : 'border-[#7D9BB0] bg-white'}`}>{on && <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m2.5 7.5 3 3 6-7" /></svg>}</span>
                <span><span className="block font-semibold leading-8">{t}</span><span className="block text-[15px] leading-7 text-slate">{d}</span></span>
              </label></li>); })}
          </ul>
          <a href={`${SITE}/ar/admission_un`} className="btn mt-5 w-full bg-leaf text-white hover:bg-[#2B6B32]">الشروط الكاملة</a>
          <p className="mt-4 text-[14px] leading-7 text-slate">ملخص من صفحة القبول في موقع الجامعة، والشروط فيها لسنة 2025-2026. راجع الصفحة قبل التقديم.</p>
        </div>
        </div>
      </div>
    </section>
  );
}
