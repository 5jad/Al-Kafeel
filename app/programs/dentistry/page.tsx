import type { Metadata } from 'next';
import Dentistry from '@/components/Dentistry';
export const metadata: Metadata = { title: 'طب الأسنان' };
export default function Page() { return <Dentistry />; }
