import emblem from '@/data/emblem.json';
const d = (polys: number[][][][]) => polys.map((p) => p.map((r) => 'M' + r.map((q) => q.join(' ')).join('L') + 'Z').join('')).join('');
export default function EmblemSvg({ className }: { className?: string }) {
  const E = emblem as unknown as { rings: number[][][][][]; leaf: number[][][][] };
  return <svg viewBox="-15 -18 30 33" className={className} aria-hidden="true">{E.rings.map((r, i) => <path key={i} d={d(r)} fillRule="evenodd" fill="#7CCBF2" stroke="#7CCBF2" strokeWidth=".06" />)}<path d={d(E.leaf)} fill="#6FCF78" /></svg>;
}
