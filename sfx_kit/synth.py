import numpy as np, os, wave
class sf:
    @staticmethod
    def write(p,x,sr,subtype=None):
        d=(np.clip(x,-1,1)*32767).astype("<i2")
        w=wave.open(p,"wb");w.setnchannels(d.shape[1]);w.setsampwidth(2);w.setframerate(sr);w.writeframes(d.tobytes());w.close()
from scipy.signal import butter, sosfilt, lfilter
SR=48000; rng=np.random.default_rng(7)
out=os.path.join(os.path.dirname(__file__),'lib')
def t(d): return np.arange(int(SR*d))/SR
def env(n,a,r,curve=3):
    e=np.ones(n);na=max(1,int(a*SR));nr=max(1,int(r*SR))
    e[:na]=np.linspace(0,1,na);e[-nr:]=np.linspace(1,0,nr)**curve if nr<n else e[-nr:]
    return e
def bp(x,lo,hi,o=2):
    return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def noise(d): return rng.standard_normal(int(SR*d))
def norm(x,db=-3):
    x=x/ (np.abs(x).max()+1e-9); return x*10**(db/20)
def stereo(x,w=0.012):
    d=int(w*SR); r=np.concatenate([np.zeros(d),x])[:len(x)]; return np.stack([x,r],1)
def save(name,x,db=-3,st=True):
    x=norm(x,db); x[:48]*=np.linspace(0,1,48); x[-96:]*=np.linspace(1,0,96)
    sf.write(f'{out}/{name}.wav',stereo(x) if st else np.stack([x,x],1),SR,subtype='PCM_16')
def whoosh(d,f0,f1,name,db=-6):
    n=noise(d);tt=np.linspace(0,1,len(n));fc=f0*(f1/f0)**tt
    # time-varying bandpass via crossfaded bands
    bands=np.geomspace(min(f0,f1)*0.7,max(f0,f1)*1.3,10);y=np.zeros_like(n)
    for i in range(len(bands)-1):
        b=bp(n,bands[i],bands[i+1]*1.0,2);c=np.exp(-((np.log(fc)-np.log((bands[i]*bands[i+1])**.5))**2)/(2*0.28**2));y+=b*c
    e=np.sin(np.pi*tt)**1.6;save(name,y*e,db)
def tone(f,d,dec=8,harm=(1,.5,.25)):
    tt=t(d);return sum(a*np.sin(2*np.pi*f*(k+1)*tt) for k,a in enumerate(harm))*np.exp(-tt*dec)
# 1 whooshes
whoosh(.45,300,3500,'whoosh_short');whoosh(.9,200,2500,'whoosh_long');whoosh(.6,3500,300,'whoosh_reverse');whoosh(.35,1200,6000,'swish_fast')
# 2 pops / clicks
tt=t(.18);x=np.sin(2*np.pi*(700+900*np.exp(-tt*40))*tt)*np.exp(-tt*28);save('pop_soft',x+0.15*bp(noise(.18),1500,5000)*np.exp(-tt*60))
tt=t(.12);save('pop_bubble',np.sin(2*np.pi*(400+1600*(1-np.exp(-tt*55)))*tt)*np.exp(-tt*35))
tt=t(.05);save('click_ui',bp(noise(.05),2000,7000)*np.exp(-tt*120)+np.sin(2*np.pi*1800*tt)*np.exp(-tt*140)*.5)
tt=t(.03);save('tick',np.sin(2*np.pi*3200*tt)*np.exp(-tt*220),-8)
tt=t(.08);save('tick_tock',np.sin(2*np.pi*900*tt)*np.exp(-tt*70),-8)
# 3 transitions: slide + impact
tt=t(.5);x=np.sin(2*np.pi*(90*np.exp(-tt*5))*tt)*np.exp(-tt*9)+.4*lp(noise(.5),400)*np.exp(-tt*18);save('thud_soft',x)
tt=t(.9);x=np.sin(2*np.pi*(60+40*np.exp(-tt*8))*tt)*np.exp(-tt*5)+.35*lp(noise(.9),300)*np.exp(-tt*10);save('impact_deep',x,-2)
# 4 risers
def riser(d,name):
    tt=t(d);n=noise(d);f=np.linspace(0,1,len(tt));y=bp(n,400,6000)*f**2+0.25*np.sin(2*np.pi*(180+700*f**2)*tt)*f;save(name,y*(1-np.exp(-tt*8)),-6)
riser(1.5,'riser_1_5s');riser(.8,'riser_short')
# 5 chimes / sparkle / ding
def bell(f,d,dec,name,db=-5):
    tt=t(d);x=sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt*dec/(1+.6*i)) for i,(r,a) in enumerate([(1,1),(2.76,.45),(5.4,.25),(8.9,.12)]));save(name,x,db)
bell(1319,1.6,3.2,'chime_soft');bell(880,2.4,2.2,'bell_warm');bell(1760,.6,9,'ding_ui')
def sparkle(name,d=.9):
    y=np.zeros(int(SR*d));
    for k in range(9):
        p=int(rng.uniform(0,d*.7)*SR);f=rng.choice([2093,2349,2637,3136,3520,4186]);tt=t(.25);s=np.sin(2*np.pi*f*tt)*np.exp(-tt*16)*rng.uniform(.4,1);y[p:p+len(s)]+=s[:len(y)-p]
    save(name,y,-7)
sparkle('sparkle');sparkle('sparkle_long',1.6)
# 6 counters / number
tt=t(.06);save('counter_blip',np.sin(2*np.pi*1400*tt)*np.exp(-tt*60),-9)
def tri_up(name,f0,f1,d):
    tt=t(d);f=f0+(f1-f0)*(tt/d)**.7;ph=2*np.pi*np.cumsum(f)/SR;y=np.sin(ph)*.7+np.sin(2*ph)*.2;save(name,y*env(len(tt),.01,d*.4,1.5),-8)
tri_up('value_up',500,1800,.35);tri_up('value_down',1800,450,.35)
# 7 alert (over-limit)
tt=t(.5);y=np.sign(np.sin(2*np.pi*520*tt))*.5*(np.sin(2*np.pi*6*tt)>0)*np.exp(-tt*2);save('warning_buzz',lp(y,2500),-8)
# 8 electric hum / zap (3D electricity)
tt=t(1.2);y=.5*np.sin(2*np.pi*100*tt)+.3*np.sin(2*np.pi*200*tt)+.15*np.sin(2*np.pi*300*tt);y*=1+.2*np.sin(2*np.pi*7*tt);save('electric_hum',y*env(len(tt),.08,.3,1),-12)
tt=t(.25);z=hp(noise(.25),2500)*np.exp(-tt*14)*(rng.random(len(tt))>0.35);save('zap',z+0.3*np.sin(2*np.pi*(150+2000*np.exp(-tt*30))*tt)*np.exp(-tt*25),-6)
# 9 glow-on (bulb)
tt=t(.7);y=np.sin(2*np.pi*(300+500*(tt/.7)**2)*tt)*.4+.4*np.sin(2*np.pi*(600+1000*(tt/.7)**2)*tt);save('glow_on',y*env(len(tt),.35,.3,1.5),-9)
# 10 water drop / drip
tt=t(.25);save('drop',np.sin(2*np.pi*(900+1200*np.exp(-tt*35))*tt)*np.exp(-tt*22),-7)
# 11 camera/zoom
whoosh(.5,500,1800,'zoom_in',-8)
# 12 heart / soft thump
tt=t(.5);b=lambda p,a:np.pad(np.sin(2*np.pi*60*t(.18))*np.exp(-t(.18)*22),(p,len(tt)))[:len(tt)]*a
save('heartbeat',b(0,1)+b(int(.2*SR),.7),-4)
# 13 page / paper & ambience loops
n=noise(2.5);y=bp(n,200,2200)*(0.5+0.5*np.sin(2*np.pi*.4*t(2.5)+1));save('wind_soft',y,-14)
n=noise(6);y=lp(n,900)*.4;save('room_tone',y,-24)
# night ambience: crickets (amplitude pulsed tone) 
tt=t(6);cr=np.zeros_like(tt)
for f0,ph in((4300,0),(4600,.3)):cr+=np.sin(2*np.pi*f0*tt)*(np.sin(2*np.pi*(14+ph)*tt)>0.6)*(np.sin(2*np.pi*.8*tt+ph*9)>0)
save('night_crickets',cr*.4,-22)
# birds (day) chirps
y=np.zeros(int(SR*3))
for k in range(6):
    p=int(rng.uniform(0,2.4)*SR);tt=t(.18);f=rng.uniform(2800,4200);s=np.sin(2*np.pi*(f+900*np.sin(2*np.pi*20*tt))*tt)*np.exp(-tt*12);y[p:p+len(s)]+=s
save('birds',y,-18)
# water pour (watering)
y=bp(noise(2),1500,6500)*(0.7+0.3*np.sin(2*np.pi*9*t(2)));save('water_pour',y*env(int(SR*2),.1,.3,1),-14)
# prayer cloth / soft cloth movement
y=bp(noise(.7),300,1800)*np.sin(np.pi*np.linspace(0,1,int(SR*.7)))**2;save('cloth_move',y,-12)
# soft 'ameen' closing pad: warm chord swell
tt=t(3.5);y=sum(np.sin(2*np.pi*f*tt) for f in(220,277.2,330,440))*np.sin(np.pi*tt/3.5)**2*np.exp(-tt*.3);save('pad_close',y,-12)
print(sorted(os.listdir(out)),len(os.listdir(out)))
