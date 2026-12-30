import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer, Header } from '@/components/Chrome';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'جامعة الكفيل، نموذج مقترح غير رسمي', template: '%s | نموذج مقترح غير رسمي' },
  description: 'نموذج مقترح غير رسمي لإعادة تصميم موقع جامعة الكفيل في النجف الأشرف.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#061528' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ar" dir="rtl"><head><link rel="preload" href="/fonts/alexandria-arabic-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="" /></head><body><Header />{children}<Footer /></body></html>;
}
