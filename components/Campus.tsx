'use client';
import { useEffect, useRef, useState } from 'react';

const SCENES = [
  { id: 'campus', at: '4%', src: '/photo/campus.webp', label: 'الساحة', alt: 'ساحة الحرم الجامعي بحدائقها ونافورتها من الأعلى' },
  { id: 'gate', at: '31%', src: '/photo/gate.webp', label: 'البوابة', alt: 'بوابة الجامعة المقوسة ومجسم النخلة' },
  { id: 'medicine', at: '76%', src: '/photo/medicine.webp', label: 'كلية الطب', alt: 'بناية كلية الطب بين الأشجار' },
  { id: 'lab', at: '62%', src: '/photo/lab.webp', label: 'المختبر', alt: 'مختبر بطاولات بيضاء وخزائن زرقاء' },
  { id: 'hall', at: '84%', src: '/photo/hall.webp', label: 'القاعة', alt: 'قاعة محاضرات مدرجة في كلية الصيدلة' },
];
export default function Campus() {
  const root = useRef<HTMLElement>(null), box = useRef<HTMLDivElement>(null), from = useRef(0);
  const [on, setOn] = useState(0), [seen, setSeen] = useState(1), [full, setFull] = useState(true);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const run = () => { raf = 0; const r = root.current!, h = innerHeight, p = Math.max(0, Math.min(1, (h * 0.35 - r.getBoundingClientRect().top) / (h * 1.05))), g = p * p * (3 - 2 * p); box.current!.style.setProperty('--g', String(g)); setFull(g > 0.6); };
    const go = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); };
  }, []);
  useEffect(() => { if (full) setSeen(SCENES.length); }, [full]);
  return (
    <section ref={root} id="campus" data-light={full ? 'top' : 'all'} className="relative h-[190svh] bg-sky motion-reduce:h-[100svh]">
      <div ref={box} className="sticky top-0 h-[100svh] overflow-hidden">
        <h2 className="h2 absolute inset-x-0 top-[9%] text-center transition-opacity duration-300" style={{ opacity: full ? 0 : 1 }}>ادخل الحرم الجامعي</h2>
        <div className="gate absolute inset-0 touch-pan-y bg-dusk" onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - from.current; if (Math.abs(d) > 45) setOn((i) => (i + (d > 0 ? 1 : -1) + SCENES.length) % SCENES.length); }}>
          {SCENES.map((s, i) => i < seen && <img key={s.id} src={s.src} alt={s.alt} data-on={on === i ? 1 : 0} aria-hidden={on !== i} draggable={false} className="scene" style={{ '--at': s.at } as React.CSSProperties} loading="lazy" />)}
          <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-transparent via-45% max-[899px]:from-night max-[899px]:via-night/55 max-[899px]:via-38% max-[899px]:to-62% transition-opacity duration-300" style={{ opacity: full ? 1 : 0 }} />
        </div>
        <div className="absolute inset-x-0 bottom-8 max-[1023px]:bottom-[92px] text-white transition-opacity duration-300" style={{ opacity: full ? 1 : 0, visibility: full ? 'visible' : 'hidden' }}>
          <div className="wrap flex items-end justify-between gap-8 max-[899px]:block">
            <div role="group" aria-label="أماكن الحرم" className="flex flex-wrap gap-x-8 max-[899px]:flex-nowrap max-[899px]:justify-between max-[899px]:gap-x-2">
              {SCENES.map((s, i) => <button key={s.id} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`min-h-14 whitespace-nowrap font-bold transition-[font-size,color] duration-300 ${on === i ? 'text-[clamp(24px,4.6vw,64px)] text-white' : 'text-[clamp(15px,1.7vw,24px)] text-[#C9DCEA] hover:text-white'}`}>{s.label}</button>)}
            </div>
            <a href="https://panorama.alkafeel.edu.iq" className="btn btn-glass shrink-0 max-[899px]:mt-3">جولة 360 درجة</a>
          </div>
        </div>
      </div>
    </section>
  );
}
