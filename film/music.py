# همهمة بأصوات تشبه الكورال، بدون إيقاع ولا آلات. مؤلفة ومولدة هنا بالكامل، على توقيت مشاهد الفيديو
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sr=48000;D=31.6;N=int(sr*D);rng=np.random.default_rng(11);dry=np.zeros((N,2))
VOW={'ah':((640,130,1),(1080,160,.5),(2550,260,.16)),'oo':((340,90,1),(760,130,.28),(2300,260,.05)),'mm':((260,90,1),(900,200,.10),(2100,300,.02))}
def voice(m,t,d,g,vow='ah',n=5,att=.55,rel=1.3,spread=.8):
    L=int((d+rel)*sr);i=int(t*sr);L=min(L,N-i)
    if L<=0:return
    x=np.arange(L)/sr;f0=440*2**((m-69)/12)
    a=np.clip(x/att,0,1);r=np.clip((x-d)/rel,0,1);env=(a*a*(3-2*a))*(1-r*r*(3-2*r))*(1+.10*np.sin(np.pi*np.clip(x/d,0,1)))
    for s in range(n):
        det=rng.normal(0,5.5)/1200;vib=(9/1200)*np.clip((x-.35)/.8,0,1)*np.sin(2*np.pi*rng.uniform(4.6,5.6)*x+rng.uniform(0,6.28));dr=(5/1200)*np.sin(2*np.pi*rng.uniform(.15,.4)*x+rng.uniform(0,6.28))
        ph=2*np.pi*np.cumsum(f0*2**(det+vib+dr))/sr;y=np.zeros(L)
        for k in range(1,int(min(26,4200/f0))+1):
            f=k*f0;w=k**-1.05*(.05+sum(q*np.exp(-.5*((f-c)/(b*1.5))**2) for c,b,q in VOW[vow]));y+=w*np.sin(k*ph+rng.uniform(0,6.28))
        y/=np.sqrt((y**2).mean())+1e-9;late=int(rng.uniform(0,.035)*sr);y=np.roll(y*env,late);y[:late]=0
        p=rng.uniform(-spread,spread);G=g/np.sqrt(n);dry[i:i+L,0]+=y*G*np.cos((p+1)*np.pi/4);dry[i:i+L,1]+=y*G*np.sin((p+1)*np.pi/4)
# نغمة ثابتة واطية
for t,d,m in((0,4.2,38),(4.02,1.95,38),(5.94,1.86,34),(7.78,1.86,41),(9.62,2,36),(11.6,2,41),(13.6,2,34),(15.6,2.4,43),(18,2.5,36),(20.5,2.5,38),(23,1.7,34),(24.7,2.3,36),(27.1,3.4,38)): voice(m,t,d,.15,'mm',3,.7,1.3,.25);voice(m+12,t,d,.10,'mm',3,.6,1.3,.4)
# الكورد
CH=[(1.9,2.2,(57,62,65)),(4.02,1.92,(57,62,65)),(5.94,1.84,(58,62,65)),(7.78,1.84,(57,60,65)),(9.62,1.95,(55,60,64)),(11.6,2,(57,60,65)),(13.6,2,(58,62,65)),(15.6,2.4,(55,58,62)),(18,2.5,(55,60,64)),(20.5,2.5,(57,62,65)),(23,1.7,(58,62,65)),(24.7,2.3,(55,60,64)),(27.1,3.2,(57,62,66,69))]
for t,d,ns in CH:
    for m in ns: voice(m,t,d,.075 if t<27 else .095,'ah',4,.6,1.4,.9)
# اللحن
for t,d,m in((2.2,1.7,69),(4.1,1.7,69),(5.94,.85,70),(6.86,.85,69),(7.78,1.7,72),(9.62,1.8,67),(11.6,.95,69),(12.6,.95,72),(13.6,1.9,74),(15.6,1.1,70),(16.8,1.1,69),(18,2.3,67),(20.5,1.2,69),(21.75,1.2,65),(23,1.6,74),(24.7,2,76),(27.1,3.2,74)): voice(m,t,d,.15,'oo',4,.32,.9,.35)
# قاعة واسعة
n=int(3.4*sr);x=np.arange(n)/sr;ir=np.stack([sosfilt(butter(2,[180,5200],'band',fs=sr,output='sos'),rng.standard_normal(n)) for _ in(0,1)],1)*(np.exp(-x*1.9)*np.clip(x/.02,0,1))[:,None]
L=N+n;wet=np.stack([np.fft.irfft(np.fft.rfft(dry[:,k],L)*np.fft.rfft(ir[:,k],L),L)[:N] for k in(0,1)],1);wet*=np.sqrt((dry**2).mean()/(wet**2).mean())
mix=.62*dry+.62*wet;t=np.arange(N)/sr
mix*=np.interp(t,[0,2.2,4,10.6,11.6,20.4,24.5,27.2,29.5,31.6],[.35,.8,.85,.95,.85,.85,1,1.2,1.1,0])[:,None]
r,fx=wavfile.read('film/build/sound.wav');mix/=np.sqrt((mix**2).mean());out=mix*.12+fx/32768*.5
print('peak',np.abs(out).max(),'music rms by 2s',[round(float(np.sqrt((mix[int(a*sr):int((a+2)*sr)]**2).mean())),2) for a in range(0,31,2)])
out=np.tanh(out*1.1)/1.1;wavfile.write('film/build/mix.wav',sr,(np.clip(out,-1,1)*32767).astype(np.int16))
