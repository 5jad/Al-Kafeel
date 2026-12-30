import { About, Research } from './About';
import Admission from './Admission';
import Apply from './Apply';
import Campus from './Campus';
import { Clinics, News, Students } from './Sections';
import Sky from './Sky';
export default function Home() { return <main className="bg-sky"><Sky /><Admission /><Apply /><Campus /><Clinics /><Students /><About /><Research /><News /></main>; }
