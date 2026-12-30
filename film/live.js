// تصوير الموقع الحقيقي وهو ينزل، لقطة لكل فريم
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:2});await p.goto('http://127.0.0.1:4173/');await p.waitForTimeout(1200);
await p.evaluate(()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager'});document.documentElement.style.scrollBehavior='auto'});await p.waitForTimeout(700);
const y=await p.evaluate(()=>Object.fromEntries(['apply','campus','clinics','today'].map(i=>[i,document.getElementById(i).getBoundingClientRect().top+scrollY])));
const K=[[0,y.apply-28],[.45,y.apply-28],[1.25,y.apply+640],[2.0,y.campus-10],[3.0,y.campus+720],[3.25,y.campus+745],[3.95,y.clinics-28],[4.25,y.clinics],[5.0,y.today-28],[6.2,y.today]];
const N=170;for(let f=0;f<N;f++){const t=f/30;let v=K.at(-1)[1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);v=K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u);break}
await p.evaluate(v=>new Promise(r=>{scrollTo(0,v);requestAnimationFrame(()=>requestAnimationFrame(r))}),v);await p.screenshot({path:`film/build/live/${String(f).padStart(3,'0')}.jpg`,type:'jpeg',quality:90})}
console.log('live',N);await b.close()})()
