'use client';
import { useEffect, useState } from 'react';
import { CALENDAR, CLINICS, NEWS, NUMBERS, SITE, STUDENT_LINKS } from '@/data/site';

export function Clinics() {
  return (
    <section id="clinics" className="bg-white">
      <div className="grid min-[900px]:grid-cols-2">
        <div className="relative min-h-[320px] overflow-hidden min-[900px]:min-h-[820px]"><img src="/photo/clinic.webp" alt="عيادة أسنان تعليمية في الجامعة، يعمل فيها الطلبة على كراسي العلاج" loading="lazy" width={1300} height={900} className="absolute inset-0 h-full w-full object-cover" /></div>
        <div className="flex flex-col justify-center px-5 py-16 min-[900px]:max-w-[660px] min-[900px]:px-16">
          <h2 className="text-[clamp(32px,3.7vw,54px)]">عيادات الأسنان مفتوحة للجميع</h2>
          <p className="mt-6 text-[clamp(18px,1.5vw,21px)]">الخدمة الكاملة بـ <strong className="whitespace-nowrap text-[1.7em] font-bold leading-none text-deep">2,000 دينار</strong> في أي عيادة. يراجعها أكثر من 1,500 شخص شهرياً، ويعالجهم الطلبة ضمن تدريبهم السريري.</p>
          <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5">
            {CLINICS.map(([n, t]) => <div key={n}><dt className="font-semibold leading-7">{n}</dt><dd className="m-0 text-[15px] leading-7 text-slate">{t}</dd></div>)}
          </dl>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3"><a href={`${SITE}/ar/clinic`} className="btn bg-ink text-white hover:bg-deep">احجز موعداً</a><p className="font-semibold">السبت إلى الأربعاء، من 8:00 إلى 3:00</p></div>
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
    <section id="today" className="bg-dusk text-white">
      <div className="wrap grid items-center gap-x-16 gap-y-10 py-20 min-[900px]:grid-cols-[auto_1fr_auto] min-[900px]:py-24">
        {next ? <>
          <p className="text-[clamp(96px,16vw,220px)] font-bold leading-none text-lamp" style={{ minWidth: '1.2em' }}>{n === null ? '' : n === 0 ? 'اليوم' : n === 1 ? 'غداً' : n}</p>
          <div>
            <h2 className="text-[clamp(28px,3.4vw,48px)]">{n !== null && n > 1 ? `${n === 2 ? 'يومان' : unit(n)} على ${next.label}` : next.label}</h2>
            <p className="mt-3 text-[20px] text-[#CFE2F1]">{next.from === next.to ? show(next.from) : <>من {show(next.from)} إلى {show(next.to)}</>}</p>
          </div>
        </> : <p className="text-[24px]">لا توجد مواعيد قادمة. راجع التقويم الكامل.</p>}
        <ul className="grid gap-1 max-[899px]:grid-cols-2">{STUDENT_LINKS.map((l) => <li key={l.label}><a href={l.href} className="lnk text-[19px] max-[899px]:text-[17px]">{l.label}</a></li>)}</ul>
      </div>
    </section>
  );
}

export function Numbers() {
  const size = ['min-[900px]:text-[clamp(90px,12.5vw,184px)]', 'min-[900px]:text-[clamp(90px,12.5vw,184px)]', 'min-[900px]:text-[clamp(60px,7vw,104px)]', 'min-[900px]:text-[clamp(60px,7vw,104px)]'];
  return (
    <section id="numbers" className="bg-sky py-20 min-[900px]:py-28">
      <div className="wrap">
        <h2 className="sr-only">الجامعة بالأرقام</h2>
        <ul className="grid gap-x-16 gap-y-10 min-[900px]:grid-cols-2 min-[900px]:gap-y-14">
          {NUMBERS.map((x, i) => <li key={x.label} className={i > 1 ? 'min-[900px]:flex min-[900px]:items-center min-[900px]:gap-8' : ''}><p className={`text-[80px] font-bold leading-[1.05] ${size[i]} ${i % 2 ? 'text-kafeel' : 'text-ink'}`}>{x.n}</p><div><p className="mt-2 max-w-[34ch] text-[19px] leading-8">{x.label}</p><a href={x.href} className="lnk text-[15px]">{x.src}</a></div></li>)}
        </ul>
      </div>
    </section>
  );
}

export function News() {
  return (
    <section id="news" className="overflow-clip bg-white py-20 min-[900px]:py-28">
      <div className="wrap flex items-end justify-between gap-4"><h2 className="h2">آخر الأخبار</h2><a href={`${SITE}/news`} className="lnk shrink-0">كل الأخبار</a></div>
      <ul className="rail-x mt-8 flex snap-x snap-proximity gap-5 overflow-x-auto pb-4 ps-[max(20px,calc((100vw-1280px)/2))] pe-5 scroll-ps-[max(20px,calc((100vw-1280px)/2))]" tabIndex={0} aria-label="آخر الأخبار، مرر أفقياً">
        {NEWS.map((n, i) => (
          <li key={n.id} className={`shrink-0 snap-start ${i ? 'w-[min(78vw,340px)]' : 'w-[min(86vw,640px)]'}`}>
            <a href={`${SITE}/news/${n.id}`} className="group block">
              <span className="block h-[clamp(260px,34vw,430px)] overflow-hidden rounded-[24px]"><img src={n.img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>
              <span className="mt-4 block text-[15px] text-slate">{n.date}</span>
              <h3 className={`mt-1 leading-[1.5] transition-colors duration-200 group-hover:text-deep ${i ? 'text-[19px]' : 'text-[clamp(21px,2.1vw,29px)]'}`}>{n.title}</h3>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
