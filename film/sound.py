# مؤثرات فقط، بدون موسيقى. كلها مولدة هنا، فماكو حقوق لأحد
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;D=31.6;N=int(sr*D);out=np.zeros((N,2));rng=np.random.default_rng(4)
def band(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def put(x,t,g=1,pan=0):
    i=int(t*sr);n=min(len(x),N-i)
    if n<=0:return
    out[i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4);out[i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)
def sweep(d,f0,f1,peak=.5,q=.55):
    n=int(d*sr);x=rng.standard_normal(n);u=np.linspace(0,1,n);y=np.zeros(n);B=2048;w=np.hanning(B)
    for i in range(0,n-B,B//4):
        c=f0*(f1/f0)**(i/n);F=np.fft.rfft(x[i:i+B]*w);fr=np.fft.rfftfreq(B,1/sr);F*=np.exp(-(np.log(np.maximum(fr,1)/c)/q)**2);y[i:i+B]+=np.fft.irfft(F)*w
    e=np.where(u<peak,(u/peak)**2.2,((1-u)/(1-peak))**1.8);y*=e;return y/(np.abs(y).max()+1e-9)
def boom(d=2.2,f=52):
    t=np.arange(int(d*sr))/sr;ph=2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t*16)))/sr;return np.sin(ph)*np.exp(-t*2.4)*np.minimum(1,t/.008)
def tick(f=2600,d=.035):
    t=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*f*t)+.5*rng.standard_normal(len(t)))*np.exp(-t*190)
def pop(f):
    t=np.arange(int(.35*sr))/sr;return np.sin(2*np.pi*(f*t+18*np.exp(-t*40)))*np.exp(-t*13)*np.minimum(1,t/.004)
# هواء خفيف
w=band(rng.standard_normal(N),90,520);w/=np.abs(w).max();sl=.6+.4*np.sin(np.arange(N)/sr*.8);put(w*sl,0,.10,-.3);put(np.roll(w*sl,9000),0,.10,.3)
# النقاط تتجمع
put(sweep(2.5,280,3600,.86),0,.34)
for _ in range(90):
    a=rng.uniform(.2,2.4);t=np.arange(int(.12*sr))/sr;put(np.sin(2*np.pi*rng.uniform(3200,7600)*t)*np.exp(-t*50),a,.020*(a/2.4),rng.uniform(-.8,.8))
put(boom(),2.15,.62)
# سبع كليات
for i in range(7): put(sweep(.62,500 if i%2 else 380,2600,.42),4.1+i*.92-.08,.36,.45 if i%2 else -.45);put(boom(.5,84),4.1+i*.92+.24,.26)
# الشروق
put(sweep(1.7,160,2400,.72,.9),10.55,.46);put(boom(1.6,62),11.75,.36)
# القرص
K=[(0,50),(.65,59.5),(1.15,62.5),(1.75,69.5),(2.5,89.5),(3.1,94.5),(3.3,95)];last=50;lt=-1
for t in np.arange(0,3.3,.004):
    for (a,x),(b,y) in zip(K,K[1:]):
        if a<=t<=b: u=(t-a)/(b-a);v=x+(y-x)*u*u*(3-2*u)
    if abs(v-last)>=1 and t-lt>.04: put(tick(2100+v*12),11.75+t,.11);last=v;lt=t
for i,(t,_) in enumerate(K[1:6]): put(pop(520),11.75+t,.24)
# الموبايل والتمرير
put(sweep(1.0,240,1700,.5),15.55,.42);put(boom(.8,70),16.25,.3)
for t in (16.55,17.4,18.2,19.5): put(sweep(.7,600,1500,.45),t,.13)
# الحاسوب
put(sweep(.8,1500,300,.4),20.15,.3);put(sweep(1.0,240,1500,.6),20.7,.34);put(boom(.8,66),21.7,.28)
for t in (22.1,23.1,23.9): put(sweep(.6,500,2200,.42),t,.2)
# القوس
put(sweep(1.5,140,2600,.7,.9),26.2,.52);put(boom(3.4,46),27.35,.8)
for _ in range(60):
    a=rng.uniform(27.2,29);t=np.arange(int(.14*sr))/sr;put(np.sin(2*np.pi*rng.uniform(3000,7000)*t)*np.exp(-t*42),a,.015,rng.uniform(-.8,.8))
# صدى بسيط
ir=rng.standard_normal((int(1.6*sr),2))*np.exp(-np.arange(int(1.6*sr))/sr*4.2)[:,None]
L=N+len(ir);wet=np.stack([np.fft.irfft(np.fft.rfft(out[:,k],L)*np.fft.rfft(ir[:,k],L),L)[:N] for k in (0,1)],1);wet*=np.abs(out).max()/np.abs(wet).max()
out=out+.22*wet;f=np.ones(N);f[-int(1.2*sr):]=np.linspace(1,0,int(1.2*sr))**1.5;out*=f[:,None];out=np.tanh(out/np.abs(out).max()*1.5)*.8
wavfile.write('film/build/sound.wav',sr,(out*32767).astype(np.int16))
