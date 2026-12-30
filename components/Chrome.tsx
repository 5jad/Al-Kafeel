import { SITE } from '@/data/site';
export { Header } from './Nav';

export function Footer() {
  return (
    <footer className="relative overflow-hidden max-[1023px]:pb-20 bg-[linear-gradient(#061528,#0E2C52_52%,#3A5F92_82%,#B98683)] text-white">
      <div className="wrap relative z-10 grid gap-10 pt-20 min-[900px]:grid-cols-[1.4fr_1fr_1fr]">
        <div><img src="/brand/logo_un.png" alt="جامعة الكفيل" width={214} height={64} /><p className="mt-5 max-w-[34ch] text-[#CFE2F1]">جامعة أهلية تابعة للعتبة العباسية المقدسة، تأسست سنة 2005.</p></div>
        <address className="not-italic leading-[44px]">النجف الأشرف، حي النداء، عمود 23<br /><a dir="ltr" className="inline-flex min-h-11 items-center" href="tel:+9647803880900">0780 388 0900</a><br /><a className="inline-flex min-h-11 items-center" href="mailto:info@alkafeel.edu.iq">info@alkafeel.edu.iq</a></address>
        <ul>{[['التحقق من شهادة', 'https://cert.alkafeel.edu.iq'], ['البحث العلمي', `${SITE}/ar/research`], ['الشكاوى والمقترحات', `${SITE}/ar/suggestions`], ['الأسئلة الشائعة', `${SITE}/ar/faq`]].map(([l, h]) => <li key={l}><a href={h} className="lnk">{l}</a></li>)}</ul>
      </div>
      <img src="/photo/dusk.webp" alt="" loading="lazy" width={1800} height={601} className="relative left-1/2 mt-4 w-[max(100%,1000px)] max-w-none -translate-x-1/2" />
    </footer>
  );
}
