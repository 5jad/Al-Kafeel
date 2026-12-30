// كل البيانات من alkafeel.edu.iq، قُرئت بتاريخ 2026-12-30. تحتاج تأكيد الجامعة قبل النشر.
export const SITE = 'https://alkafeel.edu.iq';
const preview = process.env.NEXT_PUBLIC_PREVIEW === '1';
export const COLLEGE_PROGRAMS: Record<string, string[]> = { medicine: ['med'], dentistry: ['dent'], pharmacy: ['pharm'], hmt: ['lab', 'rad', 'ana', 'card', 'laser', 'physio', 'opt'], eng: ['comp'], science: ['phys', 'ai', 'cyber'], law: [] };
export const ROUTES = {
  home: preview ? '#home' : '/',
  dentistry: preview ? '#dentistry' : '/programs/dentistry/',
  college: (id: string) => (preview ? `#college-${id}` : `/colleges/${id}/`),
  program: (p: string): string => { const c = Object.entries(COLLEGE_PROGRAMS).find(([, l]) => l.includes(p))![0]; return c === 'dentistry' ? ROUTES.dentistry : ROUTES.college(c) + (preview ? '' : `#${p}`); },
  at: (id: string) => (preview ? `#${id}` : `/#${id}`),
};

export const DOORS = [
  { title: 'أريد أن أدرس هنا', note: 'أدخل معدلك واعرف البرامج المتاحة لك', href: ROUTES.at('admission') },
  { title: 'أنا طالب في الجامعة', note: 'المواعيد والجداول والأنظمة', href: ROUTES.at('today') },
  { title: 'أنا باحث أو تدريسي', note: 'المجلات والمؤتمرات والمستودع الرقمي', href: ROUTES.at('research') },
  { title: 'أنا مراجع للعيادات', note: 'علاج الأسنان بأجور رمزية', href: ROUTES.at('clinics') },
];

export type Branch = 'bio' | 'app' | 'sci' | 'voc';
export const BRANCHES: { id: Branch; label: string }[] = [
  { id: 'bio', label: 'إحيائي' }, { id: 'app', label: 'تطبيقي' }, { id: 'sci', label: 'علمي' }, { id: 'voc', label: 'مهني' },
];
export type Program = { id: string; name: string; branches: Branch[]; am: number; pm?: number; check?: boolean; href?: string; voc?: { am: number; pm: number } };
const med: Branch[] = ['bio', 'sci'];
export const PROGRAMS: Program[] = [
  { id: 'med', name: 'الطب البشري', branches: med, am: 94.5 },
  { id: 'dent', name: 'طب الأسنان', branches: med, am: 89.5, href: ROUTES.dentistry },
  { id: 'pharm', name: 'الصيدلة', branches: med, am: 89.5 },
  { id: 'lab', name: 'تقنيات المختبرات الطبية', branches: med, am: 69.5, pm: 64.5 },
  { id: 'rad', name: 'تقنيات الأشعة', branches: med, am: 69.5, pm: 64.5 },
  { id: 'ana', name: 'تقنيات التخدير', branches: med, am: 69.5, pm: 64.5 },
  { id: 'card', name: 'تقنيات عناية القلب', branches: med, am: 69.5 },
  { id: 'laser', name: 'تقنيات التجميل والليزر', branches: med, am: 69.5 },
  { id: 'physio', name: 'التأهيل الطبي والعلاج الطبيعي', branches: med, am: 69.5 },
  { id: 'opt', name: 'تقنيات فحص البصر', branches: med, am: 69.5 },
  // شرط الفرع المهني منشور ببطاقة منفصلة وبحدود مختلفة
  { id: 'comp', name: 'هندسة تقنيات الحاسوب', branches: ['bio', 'app', 'sci', 'voc'], am: 62.5, pm: 59.5, voc: { am: 64.5, pm: 61.5 } },
  // الموقع يذكر "إعدادية" فقط بدون تحديد الفرع
  { id: 'phys', name: 'علوم الفيزياء الطبية', branches: ['bio', 'app', 'sci'], am: 59.5, check: true },
  { id: 'ai', name: 'علوم الذكاء الاصطناعي', branches: ['bio', 'app', 'sci'], am: 59.5, check: true },
  { id: 'cyber', name: 'علوم الأمن السيبراني', branches: ['bio', 'app', 'sci'], am: 59.5, check: true },
];

export const CALENDAR = [
  { from: '2027-01-17', to: '2027-01-30', label: 'العطلة الربيعية' },
  { from: '2027-01-31', to: '2027-05-13', label: 'الفصل الدراسي الثاني' },
  { from: '2027-05-16', to: '2027-05-16', label: 'بدء الامتحانات النهائية، الدور الأول' },
  { from: '2027-07-01', to: '2027-08-31', label: 'العطلة الصيفية' },
  { from: '2027-09-01', to: '2027-09-01', label: 'بدء امتحانات الدور الثاني' },
];
export const STUDENT_LINKS = [
  { label: 'الجداول الدراسية', href: `${SITE}/ar/tables` },
  { label: 'نظام السراج', href: 'https://learning.alkafeel.edu.iq/' },
  { label: 'مسار بولونيا', href: 'https://alkafeel.bis.edu.iq' },
  { label: 'التقويم الكامل', href: `${SITE}/ar/acadmic_calender` },
];

export type College = { id: string; name: string; text: string; depts?: string[]; href: string; site: string };
export const COLLEGES: College[] = [
  { id: 'medicine', name: 'الطب', text: 'ست سنوات باللغة الإنكليزية. تأسست الكلية عام 2022.', href: ROUTES.college('medicine'), site: 'https://mededu.alkafeel.edu.iq/ar' },
  { id: 'dentistry', name: 'طب الأسنان', text: 'خمس سنوات باللغة الإنكليزية، وتدريب سريري في عيادات الجامعة.', href: ROUTES.dentistry, site: 'https://dentistry.alkafeel.edu.iq/ar' },
  { id: 'pharmacy', name: 'الصيدلة', text: 'خمس سنوات باللغة الإنكليزية. تأسست الكلية عام 2016.', href: ROUTES.college('pharmacy'), site: 'https://pharmacy.alkafeel.edu.iq/ar' },
  { id: 'hmt', name: 'التقنيات الصحية والطبية', text: 'أربع سنوات باللغة الإنكليزية، في سبعة أقسام.', depts: ['المختبرات الطبية', 'الأشعة', 'التخدير', 'عناية القلب', 'التأهيل والعلاج الطبيعي', 'فحص البصر', 'التجميل والليزر'], href: ROUTES.college('hmt'), site: 'https://hmt.alkafeel.edu.iq/ar' },
  { id: 'eng', name: 'الهندسة التقنية', text: 'أربع سنوات باللغة الإنكليزية، صباحي ومسائي.', depts: ['هندسة تقنيات الحاسوب'], href: ROUTES.college('eng'), site: 'https://engineeringtech.alkafeel.edu.iq/ar' },
  { id: 'science', name: 'العلوم', text: 'أحدث كليات الجامعة، في ثلاثة أقسام.', depts: ['الأمن السيبراني', 'الذكاء الاصطناعي', 'الفيزياء الطبية'], href: ROUTES.college('science'), site: 'https://sciences.alkafeel.edu.iq/ar' },
  { id: 'law', name: 'القانون', text: 'أربع سنوات باللغة العربية، صباحي ومسائي.', href: ROUTES.college('law'), site: 'https://law.alkafeel.edu.iq/ar' },
];

export const CLINICS = [
  ['المداواة والمعالجة', 'الحشوات البسيطة وحشوات الجذور'], ['الجراحة', 'القلع والإجراءات الجراحية'], ['الأطفال', 'الأسنان اللبنية والوقاية'],
  ['اللثة', 'مختلف علاجات اللثة'], ['التقويم', 'التشخيص والأجهزة المتحركة'], ['الصناعة', 'التركيبات الجزئية والكاملة'], ['طب الفم', 'التشخيص ووصف الأدوية'],
];

export const NUMBERS = [
  { n: '7,403', label: 'طالباً وطالبة في السنة الحالية' },
  { n: '8,816', label: 'خريجاً وخريجة' },
  { n: '376', label: 'تدريسياً وتدريسية' },
  { n: '26', label: 'مختبراً' },
  { n: '6', label: 'المرتبة بين الجامعات والكليات الأهلية، التصنيف العراقي 2025' },
];

// ملخص من /ar/admission_un، والشروط المنشورة هناك لسنة 2025-2026
export const STEPS = [
  ['أنشئ حسابك', 'في نظام القبول المركزي للتعليم الأهلي، برقم موبايل فعال. فعّل رسائل SMS حتى تصلك التبليغات. يبدأ التسجيل في أيلول أو تشرين الأول.'],
  ['طابق بياناتك', 'إلكترونياً إذا كان عندك الرقم الامتحاني وكلمة السر. وإذا لم يكونا عندك، احجز موعداً في مركز تدقيق.'],
  ['اختر أربعة خيارات', 'مدة التقديم 10 أيام عمل من إطلاق الاستمارة، والمفاضلة حسب المعدل.'],
  ['تابع قبولك', 'تظهر القبولات حسب خياراتك، وتتحدث طوال مدة التقديم.'],
  ['سجّل خلال 10 أيام عمل', 'خذ كود التسجيل ومستمسكاتك إلى القسم الذي قُبلت فيه. إذا فاتت المدة يُلغى قبولك.'],
] as const;
export const DOCS = [
  ['وثيقة الإعدادية', 'الأصل، بتصديق المديرية العامة للتربية في محافظتك'],
  ['البطاقة الوطنية الموحدة', 'نسخة ملونة، أو شهادة الجنسية مع هوية الأحوال المدنية'],
  ['3 صور شخصية', 'صور حديثة'],
  ['استمارة الفحص الطبي', 'الأصل فقط، ولا تُقبل نسخة عنها'],
] as const;
export const HISTORY = [['2005', 'كلية الدراسات الإنسانية الجامعة'], ['2017', 'كلية الكفيل الجامعة'], ['2018', 'جامعة الكفيل']] as const;
export const JOURNALS = [
  { name: 'مَعين', text: 'مجلة محكمة للعلوم الطبية، تصدرها الجامعة باللغة الإنكليزية.', href: 'https://majms.alkafeel.edu.iq/journal/' },
  { name: 'الباهر', text: 'مجلة محكمة للعلوم الصرفة والهندسية، تصدر برعاية الجامعة.', href: 'https://bjeps.alkafeel.edu.iq/journal/' },
];
export const CONFERENCES = [2016, 2018, 2021, 2022, 2024, 2025, 2026];
export const FAQ = [
  ['كيف أحصل على الهوية أو الإيميل الجامعي؟', 'قدّم طلباً خطياً إلى رئيس القسم أو عميد الكلية، ثم راجع قسم تكنولوجيا المعلومات (IT).'],
  ['ضاعت هويتي الجامعية، ماذا أفعل؟', 'بلّغ قسم شؤون الطلبة في قسمك أو كليتك.'],
  ['حسابي أو كلمة المرور لا يعملان', 'راجع مسؤول شؤون الطلبة في كليتك أو قسمك.'],
  ['من أين آخذ جدولي الدراسي؟', 'من صفحة الجداول الدراسية، أو من شؤون الطلبة.'],
] as const;
export const MAP = 'https://maps.app.goo.gl/17xnYpVsCu4y6h4E7';
export const SOCIAL = [['فيسبوك', 'https://www.facebook.com/alkafeeleduiq'], ['إنستغرام', 'https://www.instagram.com/alkafeeleduiq/'], ['تيليغرام', 'https://telegram.me/alkafeeleduiq'], ['يوتيوب', 'https://www.youtube.com/@alkafeeleduiq']] as const;

export const NEWS = [
  { id: 4541, img: '/news/n1.webp', date: '30/12/2026', title: 'كلية طب الأسنان تتابع استعداداتها لامتحانات نصف السنة' },
  { id: 4540, img: '/news/n2.webp', date: '29/12/2026', title: 'جامعة الكفيل تبدأ امتحانات الفصل الدراسي الأول في كلية التقنيات الصحية والطبية' },
  { id: 4539, img: '/news/n3.webp', date: '28/12/2026', title: 'مركز التعليم المستمر ينظم ورشة حول الترقيات العلمية' },
  { id: 4538, img: '/news/n4.webp', date: '28/12/2026', title: 'كلية الطب تبحث أساليب التعامل مع مرضى الرضوح الجراحية' },
  { id: 4542, img: '/news/n5.webp', date: '27/12/2026', title: 'نشاط إرشادي يعزز اندماج طلبة المرحلة الأولى في الحياة الجامعية' },
];
