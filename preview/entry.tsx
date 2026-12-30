import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Footer, Header } from '@/components/Chrome';
import College from '@/components/College';
import Dentistry from '@/components/Dentistry';
import Home from '@/components/Home';

function App() {
  const [h, setH] = useState(location.hash.slice(1));
  useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const dent = h === 'dentistry', col = h.startsWith('college-') ? h.slice(8) : '';
  useEffect(() => { if (dent || col || !h || h === 'home') scrollTo({ top: 0, behavior: 'instant' }); else document.getElementById(h)?.scrollIntoView(); }, [h, dent, col]);
  return <><Header />{dent ? <Dentistry /> : col ? <College key={col} id={col} /> : <Home />}<Footer /></>;
}
createRoot(document.getElementById('root')!).render(<App />);
