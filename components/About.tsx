'use client';
import { useEffect, useRef, useState } from 'react';
import Head from './Head';
import { CONFERENCES, HISTORY, JOURNALS, NUMBERS, SITE } from '@/data/site';

export function About() {
  const list = useRef<HTMLOListElement>(null), [lit, setLit] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setLit((n) => Math.max(n, [...list.current!.children].indexOf(e.target) + 1)); }), { rootMargin: '0px 0px -34% 0px' });
    [...list.current!.children].forEach((e) => io.observe(e)); return () => io.disconnect();
  }, []);
  return (
    <section id="about" className="sec overflow-clip bg-white">
      <div className="wrap">
        <Head title="ثلاثة أسماء لجامعة واحدة" link={['عن الجامعة', `${SITE}/ar/about`]}>جامعة أهلية تملكها العتبة العباسية المقدسة. رؤيتها الريادة في التعليم والنتاج العلمي البحثي وفق القيم الإسلامية والمعايير العالمية الرصينة.</Head>
        <ol ref={list} className="names">
          {HISTORY.map(([y, n], i) => <li key={y} data-on={i < lit ? 1 : 0}><span className="yr">{y}</span><span className={['text-[clamp(23px,3.4vw,50px)]', 'text-[clamp(30px,4.6vw,66px)]', 'text-[clamp(52px,8vw,116px)] max-[899px]:text-[12.2vw]'][i]}>{n}</span></li>)}
        </ol>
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
    <section id="research" className="sec overflow-clip bg-sky">
      <div className="wrap">
        <Head title="البحث العلمي" link={['كل المؤتمرات', `${SITE}/ar/research#conferences`]}>905 بحوث في Scopus و296 بحثاً في Clarivate، ومجلتان محكمتان، وسبعة مؤتمرات دولية.</Head>
        <ul className="grid gap-x-20 gap-y-10 min-[900px]:grid-cols-2">
          {JOURNALS.map((j) => <li key={j.name}><a href={j.href} className="group block"><span className="block text-[clamp(40px,4.6vw,66px)] font-bold leading-[1.35] text-deep">{j.name}</span><span className="mt-2 block max-w-[44ch] text-slate">{j.text}</span><span className="lnk mt-1">صفحة المجلة</span></a></li>)}
        </ul>
        <h3 className="mt-16 text-[clamp(22px,2vw,28px)]">المؤتمر الدولي، من 2016 إلى 2026</h3>
        <div className="conf mt-6" role="list">
          {CONFERENCES.map((y, i) => <span role="listitem" key={y} style={{ '--x': (y - Y0) / (Y1 - Y0), '--s': i + 1 } as React.CSSProperties}><i aria-hidden="true" /><b>{y}</b></span>)}
        </div>
      </div>
    </section>
  );
}
