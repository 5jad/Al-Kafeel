'use client';
import { useEffect, useRef } from 'react';
import type { Frame, Pose } from '@/lib/light';

export type Mode = 'live' | 'static';
export function canLight() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return false;
  try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; }
}
export default function LightCanvas({ shapes, pose, frame, sway }: { shapes: string[]; pose: (i: number, w: number, h: number) => Pose; frame: () => Frame; sway: (i: number) => number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined, dead = false;
    import('@/lib/light').then((m) => { if (!dead && ref.current) stop = m.startLight(ref.current, { shapes, pose, frame, sway }); });
    return () => { dead = true; stop?.(); };
    // الإعدادات ثابتة طول عمر المشهد
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} className="light" aria-hidden="true" />;
}
