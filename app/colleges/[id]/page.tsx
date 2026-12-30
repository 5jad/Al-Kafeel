import type { Metadata } from 'next';
import College from '@/components/College';
import { COLLEGES } from '@/data/site';

export const dynamicParams = false;
// طب الأسنان إلها صفحة خاصة بـ /programs/dentistry
export const generateStaticParams = () => COLLEGES.filter((c) => c.id !== 'dentistry').map((c) => ({ id: c.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; return { title: `كلية ${COLLEGES.find((c) => c.id === id)!.name}` }; }
export default async function Page({ params }: P) { return <College id={(await params).id} />; }
