# بيانو هادئ ووتريات خفيفة، اللحن مؤلف لهذا الفيديو وعلى توقيت مشاهده.
# البيانو: Salamander Grand Piano V3, Alexander Holm (npm: @audio-samples/piano-velocity4)
# الوتريات: FluidR3 GM, Frank Wen, MIT (apt: fluid-soundfont-gm)
import numpy as np,subprocess,struct
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
from fractions import Fraction
sr=48000;D=31.6;N=int(sr*D);rng=np.random.default_rng(5);P=np.zeros((N+sr*6,2));B=.92;T0=4.1;dirS='film/build/samples/'
NAMES={'C':0,'D#':3,'F#':6,'A':9};SM={}
def samp(m):
    c=min(((o+1)*12+v for o in range(0,9) for v in NAMES.values() if 21<=(o+1)*12+v<=108),key=lambda x:(abs(x-m),x))
    if m not in SM:
        n=next(k for k,v in NAMES.items() if v==c%12);raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f'{dirS}{n}{c//12-1}v4.ogg','-t','9','-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout
        x=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float);e=np.abs(x).max(1);i=max(0,int(np.argmax(e>e.max()*.03))-60);x=x[i:]
        if c!=m: q=Fraction(2**((c-m)/12)).limit_denominator(400);x=resample_poly(x,q.numerator,q.denominator,axis=0)
        x[:48]*=np.linspace(0,1,48)[:,None];SM[m]=x
    return SM[m]
def note(m,t,d,v):
    t=max(0,t+rng.normal(0,.009));v*=rng.uniform(.92,1.07);x=samp(m);L=min(len(x),int((d+.9)*sr));i=int(t*sr);L=min(L,len(P)-i);k=np.arange(L)/sr
    P[i:i+L]+=x[:L]*(v*np.exp(-np.maximum(0,k-d)*5.5)*np.clip((d+.9-k)/.1,0,1))[:,None]
beat=lambda k:T0+k*B
# اليد اليسرى: كل كورد ضربتين، نغمات متفرقة
LH=[(0,(35,42,50,54)),(2,(31,38,47,50)),(4,(42,45,50,57)),(6,(33,40,45,52)),(8,(31,43,47,50)),(10,(42,45,50,57)),(12,(40,47,52,55)),(14,(33,45,49,52)),(16,(38,45,50,54)),(18,(35,42,50,54)),(20,(31,43,47,50)),(22,(33,45,49,52))]
for k,c in LH:
    for j,m in enumerate(c): note(m,beat(k+j*.5),2*B-j*.5*B+.25,(.62,.40,.44,.38)[j]*(1 if k<8 else 1.1))
for m,k in((38,-4),(45,-3.5),(50,-3),(43,-2),(50,-1.5),(45,-1)): note(m,beat(k),2.2,.42)
for k,c in((24,(26,38,45,50,57)),(26,(31,43,50,55,59)),(28,(26,38,45,50,54))):
    for j,m in enumerate(c): note(m,beat(k)+j*(.23 if k<28 else .3),(1.9 if k<28 else 5)-j*.2,(.66,.5,.42,.42,.4)[j]*(1.1 if k<28 else .8))
# اللحن
for k,d,m,v in((-4,1,78,.5),(-3,1,76,.46),(-2,1.9,74,.5),(0,1.5,74,.72),(1.5,.6,73,.55),(2,2,71,.68),(4,1.5,78,.78),(5.5,.6,76,.58),(6,2,73,.68),(8,1,71,.7),(9,1,74,.74),(10,2,78,.84),(12,1.5,79,.86),(13.5,.6,78,.62),(14,2,76,.76),(16,1,78,.76),(17,1,74,.66),(18,1.5,74,.7),(19.5,.6,76,.6),(20,1,71,.72),(21,1,74,.78),(22,1,76,.84),(23,1.1,81,.86),(24,2.1,81,.98),(24,2.1,78,.62),(26,1,79,.8),(27,1,76,.68),(28,5,78,.66),(28,5,74,.55)): note(m,beat(k),d*B+.12,v)
P=P[:N];P=sosfilt(butter(1,5200,fs=sr,output='sos'),P,axis=0);P=sosfilt(butter(1,35,'high',fs=sr,output='sos'),P,axis=0)
# الوتريات: ملف MIDI صغير نكتبه بإيدنا
ev=[(0,bytes([0xC0,49]))];TK=960 # تك بالثانية
def st(t,d,ns):
    for m in ns: ev.append((int(t*TK),bytes([0x90,m,52])));ev.append((int((t+d)*TK),bytes([0x80,m,0])))
for k,d,ns in((8,2,(55,62,71)),(10,2,(54,62,69)),(12,2,(52,59,67)),(14,2,(57,61,69)),(16,2,(50,62,66)),(18,2,(47,59,66)),(20,2,(55,62,71)),(22,2,(57,64,73)),(24,2,(50,57,66,74)),(26,2,(50,59,67,74)),(28,3.2,(50,57,66,74))): st(beat(k)-.18,d*B+.22,ns)
ev.sort(key=lambda e:e[0])
def vl(n):
    b=[n&127];n>>=7
    while n:b.append(n&127|128);n>>=7
    return bytes(b[::-1])
tr=b'\0\xff\x51\x03'+(500000).to_bytes(3,'big');last=0
for t,b in ev: tr+=vl(t-last)+b;last=t
tr+=b'\0\xff\x2f\0';open('film/build/st.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TK//2)+b'MTrk'+struct.pack('>I',len(tr))+tr)
subprocess.run(['fluidsynth','-niq','-r',str(sr),'-R','0','-C','0','-g','0.6','-F','film/build/st.wav',dirS+'FluidR3_GM.sf2','film/build/st.mid'],check=True)
_,s=wavfile.read('film/build/st.wav');s=s.astype(float)/32768;Q=np.zeros((N,2));n=min(N,len(s));Q[:n]=s[:n];Q=sosfilt(butter(2,2600,fs=sr,output='sos'),Q,axis=0)
# قاعة هادئة
n=int(3*sr);x=np.arange(n)/sr;ir=np.stack([sosfilt(butter(1,[200,3800],'band',fs=sr,output='sos'),rng.standard_normal(n)) for _ in(0,1)],1)*(np.exp(-x*2.3)*np.clip((x-.012)/.03,0,1))[:,None]
def hall(a):
    L=N+n;w=np.stack([np.fft.irfft(np.fft.rfft(a[:,k],L)*np.fft.rfft(ir[:,k],L),L)[:N] for k in(0,1)],1);return w*np.sqrt((a**2).mean()/(w**2).mean())
rm=lambda a:np.sqrt((a[int(12*sr):int(26*sr)]**2).mean())
t=np.arange(N)/sr;P/=rm(P);Q/=rm(Q);Q*=np.interp(t,[11,15,20,26,28,31],[.5,.7,.8,1.15,1.1,.8])[:,None]
mus=P+.32*hall(P)+.26*(Q+.4*hall(Q));mus*=np.interp(t,[0,29.6,31.6],[1,1,0])[:,None]**1.3
_,fx=wavfile.read('film/build/sound.wav');fx=sosfilt(butter(1,3000,fs=sr,output='sos'),fx/32768,axis=0)
out=mus*.10+fx*.2;print('peak',round(float(np.abs(out).max()),2),'rms/2s',[round(float(np.sqrt((mus[int(a*sr):int((a+2)*sr)]**2).mean())),2) for a in range(0,31,2)])
out*=.85/max(.85,np.abs(out).max());wavfile.write('film/build/mix.wav',sr,(out*32767).astype(np.int16))
wavfile.write('film/build/_p.wav',sr,(P/np.abs(P).max()*.9*32767).astype(np.int16))
