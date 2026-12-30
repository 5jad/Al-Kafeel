// زجاج البار: خريطة إزاحة تكسر الخلفية عند الحواف مثل عدسة.
// Chromium فقط يطبق فلتر SVG على backdrop-filter. باقي المتصفحات تاخذ نسخة الـ CSS.
const NS = 'http://www.w3.org/2000/svg';
let n = 0;

export function refract(el: HTMLElement, band = 20, power = 46) {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [];
  if (!brands.some((b) => b.brand === 'Chromium') || matchMedia('(prefers-reduced-transparency: reduce)').matches) return () => {};
  const id = `glass-${++n}`, svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
  document.body.append(svg);
  let last = '';
  const draw = () => {
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h || last === `${w}x${h}`) return; last = `${w}x${h}`;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d')!, img = g.createImageData(w, h), r = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5, cx = Math.max(r, Math.min(w - r, px)), dx = px - cx, dy = y + 0.5 - r, len = Math.hypot(dx, dy) || 1;
      const t = Math.max(0, 1 - Math.max(0, r - len) / band), m = t * t, o = (y * w + x) * 4;
      img.data[o] = 128 - 127 * m * (dx / len); img.data[o + 1] = 128 - 127 * m * (dy / len); img.data[o + 2] = 128; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${power}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    el.style.setProperty('--refract', `url(#${id})`); el.dataset.refract = '1';
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe(el);
  return () => { ro.disconnect(); svg.remove(); };
}
