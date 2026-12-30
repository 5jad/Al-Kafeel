import { MAP, SITE, SOCIAL } from '@/data/site';
export { Header } from './Nav';

const LINKS = [['التحقق من شهادة', 'https://cert.alkafeel.edu.iq'], ['المكتبة والبحوث', `${SITE}/ar/research`], ['الشكاوى والمقترحات', `${SITE}/ar/suggestions`], ['الأسئلة الشائعة', `${SITE}/ar/faq`]];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(#061528,#0E2C52_46%,#3A5F92_74%,#B98683)] text-white">
      <div className="wrap relative z-10 grid gap-x-16 gap-y-10 pt-20 min-[900px]:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <img src="/brand/logo_un.png" alt="جامعة الكفيل" width={214} height={64} />
          <p className="mt-6 text-[clamp(22px,2.1vw,30px)] font-semibold leading-[1.6] text-balance">النجف الأشرف، حي النداء، عمود 23</p>
          <a href={MAP} className="btn btn-lamp mt-5">افتح الموقع على الخريطة</a>
        </div>
        <address className="not-italic"><h2 className="text-[18px] leading-8 text-[#B9D2E6]">تواصل</h2><a dir="ltr" className="flex min-h-11 w-fit items-center text-[20px] font-semibold" href="tel:+9647803880900">0780 388 0900</a><a className="flex min-h-11 w-fit items-center" href="mailto:info@alkafeel.edu.iq">info@alkafeel.edu.iq</a><ul className="mt-1 flex flex-wrap gap-x-6">{SOCIAL.map(([l, h]) => <li key={l}><a href={h} className="inline-flex min-h-11 items-center text-[#DCEBF7] underline-offset-4 hover:underline">{l}</a></li>)}</ul></address>
        <div><h2 className="text-[18px] leading-8 text-[#B9D2E6]">خدمات</h2><ul className="grid max-[899px]:grid-cols-2">{LINKS.map(([l, h]) => <li key={l}><a href={h} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{l}</a></li>)}</ul></div>
      </div>
      <div className="foot-photo" aria-hidden="true"><img src="/photo/dusk.webp" alt="" loading="lazy" width={1800} height={601} /></div>
    </footer>
  );
}
