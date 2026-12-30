import type { ReactNode } from 'react';
// كل الأقسام تبدأ بنفس الرأس: نفس المقاس، نفس المحاذاة، نفس المسافة
export default function Head({ title, children, link }: { title: string; children?: ReactNode; link?: readonly [string, string] }) {
  return <div className="mb-10 flex items-end justify-between gap-x-6 gap-y-2 max-[899px]:flex-wrap min-[900px]:mb-14"><div><h2 className="h2">{title}</h2>{children && <p className="lead">{children}</p>}</div>{link && <a href={link[1]} className="lnk shrink-0">{link[0]}</a>}</div>;
}
