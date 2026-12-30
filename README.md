# نموذج مقترح غير رسمي: جامعة الكفيل (النسخة الثانية)

نموذج تصميم فقط. لا يُنشر باسم الجامعة أو شعارها أو صورها قبل موافقتها.

- `npm install` ثم `npm run dev`
- `npm run build` يطلع موقع ثابت داخل `out/`
- `npm run preview` يطلع `alkafeel-preview.html`، ملف واحد ينفتح بدون سيرفر

## الملفات المهمة
- `lib/shapes.ts` المجسمات (الشعار، القلب، السن، الكبسولة، DNA، المعالج، الذرة، الميزان)
- `lib/light.ts` محرك النور (three.js)
- `components/Nav.tsx` البار (كبسولة على الكمبيوتر، ودوك سفلي على الموبايل) والبحث
- `lib/glass.ts` زجاج البار: انكسار حقيقي على Chromium، ونسخة CSS على Safari وFirefox
- `components/Apply.tsx` خطوات التقديم وقائمة المستمسكات، و`components/About.tsx` تاريخ الجامعة والبحث العلمي
- `components/College.tsx` صفحات الكليات، و`components/Dentistry.tsx` صفحة طب الأسنان
- `components/Sky.tsx` المشهد الأول: غروب، كليات، شروق
- `data/site.ts` البيانات، مقروءة من alkafeel.edu.iq بتاريخ 2026-12-30 وتحتاج تأكيد الجامعة
- `public/photo` صور من موقع الجامعة. صورة الغروب مقصوصة السماء ومعدلة الألوان، ومحذوف منها رافعة بناء وسارية
