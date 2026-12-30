// shoot.js <مجلد> <من> <إلى> <كل كم فريم> [fps]
const {chromium}=require('playwright');const [,,O,a,z,s='1',fps='30']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',String(e)));await p.goto('http://127.0.0.1:4180/');await p.evaluate(()=>{window.LIVE=170;return window.ready});const t0=Date.now();let n=0;
for(let f=+a;f<+z;f+=+s){await p.evaluate(t=>window.render(t),f/+fps);await p.screenshot({path:`${O}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:95});n++}
console.log(a,z,n,((Date.now()-t0)/n).toFixed(0)+'ms');await b.close()})()
