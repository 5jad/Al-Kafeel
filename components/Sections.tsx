'use client';
import { useEffect, useState } from 'react';
import Head from './Head';
import { CALENDAR, CLINICS, FAQ, NEWS, SITE, STUDENT_LINKS } from '@/data/site';

export function Clinics() {
  return (
    <section id="clinics" className="sec bg-white">
      <div className="wrap">
        <Head title="عيادات الأسنان مفتوحة للجميع">يراجعها أكثر من 1,500 شخص شهرياً، ويعالجهم الطلبة ضمن تدريبهم السريري.</Head>
        <div className="grid items-center gap-x-20 gap-y-10 min-[900px]:grid-cols-2">
          <img src="/photo/clinic.webp" alt="عيادة أسنان تعليمية في الجامعة، يعمل فيها الطلبة على كراسي العلاج" loading="lazy" width={1300} height={900} className="aspect-[13/9] w-full rounded-[28px] object-cover min-[900px]:aspect-[1/1]" />
          <div>
            <p className="text-[clamp(18px,1.5vw,21px)]"><strong className="block text-[clamp(44px,5vw,72px)] font-bold leading-[1.25] text-deep">2,000 دينار</strong>للخدمة الكاملة في أي عيادة.</p>
            <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-7">
              {CLINICS.map(([n, t]) => <div key={n}><dt className="font-semibold leading-7">{n}</dt><dd className="m-0 text-[15px] leading-7 text-slate">{t}</dd></div>)}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"><a href={`${SITE}/ar/clinic`} className="btn bg-ink text-white hover:bg-deep">احجز موعداً</a><p className="font-semibold">السبت إلى الأربعاء، من 8:00 إلى 3:00</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const show = (s: string) => { const [y, m, d] = s.split('-').map(Number); return `${d}/${m}/${y}`; };
const unit = (n: number) => (n > 2 && n <= 10 ? 'أيام' : 'يوماً');

export function Students() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { const d = new Date(); setNow(new Date(d.getFullYear(), d.getMonth(), d.getDate())); }, []);
  const next = now ? CALENDAR.find((c) => day(c.from) >= now) : CALENDAR[0];
  const n = now && next ? Math.round((day(next.from).getTime() - now.getTime()) / 864e5) : null;
  return (
    <section id="today" className="sec bg-sky">
      <div className="wrap">
        <Head title="للطلبة" link={['التقويم الكامل', `${SITE}/ar/acadmic_calender`]}>أقرب موعد في التقويم، والأنظمة التي تحتاجها كل يوم.</Head>
        <div className="grid gap-x-20 gap-y-8 min-[900px]:grid-cols-2">
          <div className="flex min-h-[230px] flex-col justify-center rounded-[28px] bg-white px-7 py-8 min-[900px]:px-10">
            {next ? <>
              <p className="text-[clamp(88px,9vw,132px)] font-bold leading-none text-deep" style={{ minHeight: '1em' }}>{n === null ? '' : n === 0 ? 'اليوم' : n === 1 ? 'غداً' : n}</p>
              <h3 className="mt-4 text-[clamp(22px,2.1vw,30px)] leading-[1.45]">{n !== null && n > 1 ? `${n === 2 ? 'يومان' : unit(n)} على ${next.label}` : next.label}</h3>
              <p className="mt-1 text-slate">{next.from === next.to ? show(next.from) : <>من {show(next.from)} إلى {show(next.to)}</>}</p>
            </> : <p className="text-[22px]">لا توجد مواعيد قادمة. راجع التقويم الكامل.</p>}
          </div>
          <ul className="grid content-stretch border-b border-line">{STUDENT_LINKS.map((l) => <li key={l.label} className="border-t border-line"><a href={l.href} className="flex h-full min-h-[60px] items-center text-[clamp(19px,1.7vw,24px)] font-semibold transition-colors duration-200 hover:text-deep">{l.label}</a></li>)}</ul>
        </div>
        <h3 className="mt-16 text-[clamp(24px,2.3vw,34px)]">أسئلة الطلبة</h3>
        <div className="mt-5 grid gap-x-20 min-[900px]:grid-cols-2">{FAQ.map(([q, t]) => <details key={q} name="faq" className="faq border-t border-line"><summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3 text-[18px] font-semibold leading-8">{q}</summary><p className="max-w-[60ch] pb-5 text-slate">{t}</p></details>)}</div>
      </div>
    </section>
  );
}

export function News() {
  return (
    <section id="news" className="sec overflow-clip bg-white">
      <div className="wrap"><Head title="آخر الأخبار" link={['كل الأخبار', `${SITE}/news`]} /></div>
      <ul className="rail-x flex snap-x snap-proximity gap-5 overflow-x-auto pb-4 ps-[max(20px,calc((100vw-1280px)/2))] pe-5 scroll-ps-[max(20px,calc((100vw-1280px)/2))]" tabIndex={0} aria-label="آخر الأخبار، مرر أفقياً">
        {NEWS.map((n, i) => (
          <li key={n.id} className={`shrink-0 snap-start ${i ? 'w-[min(78vw,340px)]' : 'w-[min(86vw,640px)]'}`}>
            <a href={`${SITE}/news/${n.id}`} className="group block">
              <span className="block h-[clamp(260px,34vw,430px)] overflow-hidden rounded-[28px]"><img src={n.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
              <span className="mt-4 block text-[15px] text-slate">{n.date}</span>
              <h3 className={`mt-1 leading-[1.5] transition-colors duration-200 group-hover:text-deep ${i ? 'text-[19px]' : 'text-[clamp(21px,2.1vw,29px)]'}`}>{n.title}</h3>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
