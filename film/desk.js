// desk.js <من> <إلى> : تصوير نسخة الحاسوب، ووقت المشهد الثلاثي الأبعاد محسوب بالفريم
const {chromium}=require('playwright');const [,,a,z]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.25});p.on('pageerror',e=>console.log('ERR',String(e)));
await p.addInitScript(()=>{let R=7;Math.random=()=>{R=(R*16807)%2147483647;return R/2147483647};window.__t=1;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(()=>f(window.__t))});
await p.goto('http://127.0.0.1:4173/');await p.waitForTimeout(1200);
await p.evaluate(()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager'});document.documentElement.style.scrollBehavior='auto';const t=document.querySelector('.track');t.style.scrollSnapType='none';t.style.scrollBehavior='auto'});
const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
await p.waitForTimeout(3200); // تجهيز بقية الأشكال
const y=await p.evaluate(()=>Object.fromEntries(['admission','clinics'].map(i=>[i,document.getElementById(i).getBoundingClientRect().top+scrollY])));
const K=[[0,0],[.95,0],[1.75,1125],[3.45,1125],[4.25,y.admission-60],[5.35,y.admission-60],[6.05,y.clinics-60],[9,y.clinics-60]],C=[[0,0],[1.95,0],[2.45,1],[2.75,1],[3.25,2],[9,2]],A=[[0,60],[4.2,60],[5.3,95],[9,95]];
const val=(K,t)=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);return K[i-1][1]+(K[i][1]-K[i-1][1])*u*u*(3-2*u)}return K.at(-1)[1]};
// تسخين: الشعار يتجمع قبل أول لقطة
for(let k=0;k<45;k++){await p.evaluate(()=>{window.__t+=50});await next()}
const base=2251;const t0=Date.now();
for(let f=+a;f<+z;f++){const t=f/30;await p.evaluate(([T,y,c,v])=>{window.__t=T;scrollTo(0,y);const k=document.querySelector('.track');k.scrollLeft=-c*k.clientWidth;const i=document.getElementById('avg-range');if(+i.value!==v){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,v);i.dispatchEvent(new Event('input',{bubbles:true}))}},[base+t*1000,val(K,t),val(C,t),Math.round(val(A,t)*2)/2]);
await next();if(f===+a){await p.waitForTimeout(900);await next()}await p.screenshot({path:`film/build/desk/${String(f).padStart(3,'0')}.jpg`,type:'jpeg',quality:90})}
console.log(a,z,((Date.now()-t0)/(z-a)).toFixed(0)+'ms');await b.close()})()
