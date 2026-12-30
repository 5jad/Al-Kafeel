'use client';
import { useEffect, useRef, useState } from 'react';
import { CONFERENCES, HISTORY, JOURNALS, NUMBERS, SITE } from '@/data/site';

export function About() {
  const list = useRef<HTMLOListElement>(null), [lit, setLit] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setLit((n) => Math.max(n, [...list.current!.children].indexOf(e.target) + 1)); }), { rootMargin: '0px 0px -34% 0px' });
    [...list.current!.children].forEach((e) => io.observe(e)); return () => io.disconnect();
  }, []);
  return (
    <section id="about" data-light className="overflow-clip bg-sky py-20 min-[900px]:py-28">
      <div className="wrap">
        <h2 className="text-[clamp(20px,1.8vw,26px)] font-semibold text-slate">ثلاثة أسماء لجامعة واحدة</h2>
        <ol ref={list} className="names mt-8">
          {HISTORY.map(([y, n], i) => <li key={y} data-on={i < lit ? 1 : 0}><span className="yr">{y}</span><span className={['text-[clamp(23px,3.4vw,50px)]', 'text-[clamp(32px,5.2vw,78px)]', 'text-[clamp(52px,10vw,150px)] max-[899px]:text-[12.2vw]'][i]}>{n}</span></li>)}
        </ol>
        <p className="mt-10 max-w-[56ch] text-[clamp(18px,1.6vw,22px)]">جامعة أهلية تملكها العتبة العباسية المقدسة. رؤيتها الريادة في التعليم والنتاج العلمي البحثي وفق القيم الإسلامية والمعايير العالمية الرصينة. <a href={`${SITE}/ar/about`} className="lnk">عن الجامعة</a></p>
        <h3 id="numbers" className="sr-only">الجامعة بالأرقام</h3>
        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-9 border-t border-line pt-10 min-[900px]:grid-cols-5">
          {NUMBERS.map((x, i) => <div key={x.label} className={`flex flex-col-reverse justify-end ${i === 0 ? 'max-[899px]:col-span-2' : ''}`}><dt className="text-[16px] leading-7 text-slate">{x.label}</dt><dd className={`m-0 font-bold leading-[1.2] ${i === 0 ? 'text-[clamp(56px,4.8vw,70px)] max-[899px]:text-[84px]' : 'text-[clamp(44px,4.8vw,70px)]'}`}>{x.n}</dd></div>)}
        </dl>
        <p className="mt-6 text-[14px] text-slate">الأرقام من <a className="underline underline-offset-4" href={`${SITE}/ar/statistics`}>صفحة الإحصائيات</a> و<a className="underline underline-offset-4" href={`${SITE}/ar/ranks`}>صفحة التصنيفات</a> في موقع الجامعة.</p>
      </div>
    </section>
  );
}

const Y0 = 2016, Y1 = 2026;
export function Research() {
  return (
    <section id="research" className="overflow-clip bg-night py-20 text-white min-[900px]:py-28">
      <div className="wrap">
        <h2 className="h2">البحث العلمي</h2>
        <p className="mt-5 max-w-[54ch] text-[clamp(18px,1.6vw,22px)] text-[#CFE2F1]"><strong className="text-lamp">905</strong> بحوث في Scopus و<strong className="text-lamp">296</strong> بحثاً في Clarivate، ومجلتان علميتان محكمتان، وسبعة مؤتمرات دولية.</p>
        <ul className="mt-12 grid gap-x-16 gap-y-10 min-[900px]:grid-cols-2">
          {JOURNALS.map((j) => <li key={j.name}><a href={j.href} className="group block"><span className={`block font-bold leading-[1.35] transition-colors duration-200 group-hover:text-lamp text-[clamp(44px,6vw,88px)]`}>{j.name}</span><span className="mt-2 block max-w-[44ch] text-[#CFE2F1]">{j.text}</span><span className="lnk mt-1">صفحة المجلة</span></a></li>)}
        </ul>
        <h3 className="mt-16 text-[clamp(22px,2vw,28px)]">المؤتمر الدولي، من 2016 إلى 2026</h3>
        <div className="conf mt-6" role="list">
          {CONFERENCES.map((y, i) => <span role="listitem" key={y} style={{ '--x': (y - Y0) / (Y1 - Y0), '--s': i + 1 } as React.CSSProperties}><i aria-hidden="true" /><b>{y}</b></span>)}
        </div>
        <a href={`${SITE}/ar/research#conferences`} className="btn btn-glass mt-10">كل المؤتمرات</a>
      </div>
    </section>
  );
}
