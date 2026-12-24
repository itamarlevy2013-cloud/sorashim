# מוזיקת מתח ואפקטים מקוריים, מסונתזים. python3 audio.py out.wav
import sys,wave,numpy as np
SR=48000;D=30;N=SR*D;t=np.arange(N)/SR;r=np.random.default_rng(7)
def bp(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);y=np.fft.irfft(X,len(x));return y/np.abs(y).max()
def env(p): a,b=zip(*p); return np.interp(t,a,b)
def add(b,x,at,g):
    i=int(at*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=g*x
def boom(f=42,d=2.2):
    u=np.arange(int(SR*d))/SR;ph=2*np.pi*np.cumsum(f*(1+1.8*np.exp(-u*16)))/SR
    return np.sin(ph)*np.exp(-u*2.3)+.5*bp(r.normal(size=len(u)),30,900)*np.exp(-u*9)
# מוזיקה: רחש נמוך, צליל דיסוננטי ודופק שמאיץ
m=np.zeros(N)
for f,g in((36.7,.5),(55,.45),(73.4,.3),(77.8,.22),(110,.14),(116.5,.12)):
    for q in(-.25,.25): m+=g*np.sin(2*np.pi*(f+q)*t+r.random()*6)*(.75+.25*np.sin(2*np.pi*.13*t+f))
st=sum(np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*5.3*t))*g for f,g in((293.7,.5),(311.1,.5),(440,.25)))
m=m*.11*env([(0,0),(1.2,.35),(4,1),(16.4,1),(16.6,.15),(20,.6),(26,1.35),(28.1,1.4),(28.25,0),(30,0)])
m+=st*.035*env([(0,0),(9,0),(14,.6),(16.4,.9),(16.5,0),(20,.1),(28.1,1.6),(28.2,0),(30,0)])
b=4.2
while b<28:
    if not 16.3<b<19.6:
        for o,g in((0,.34),(.17,.2)): add(m,boom(50,.35),b+o,g*(.7 if b<20 else 1))
    b+=1.0 if b<14 else .85 if b<20 else max(.42,.8-(b-20)*.05)
s=np.zeros(N)
rain=bp(r.normal(size=N),900,9000);s+=rain*.16*env([(0,.03),(1.4,.05),(1.8,.5),(4,.8),(9,.8),(14,.35),(16,.2),(25,.3),(28.1,.6),(28.2,0),(30,0)])
wat=bp(r.normal(size=N),120,2200)*(.7+.3*np.sin(2*np.pi*.9*t)*np.sin(2*np.pi*2.3*t));s+=wat*.5*env([(0,0),(9.5,0),(11.4,.35),(14,.95),(14.15,0),(24.6,0),(25.1,1),(28.1,1.2),(28.2,0),(30,0)])
add(s,boom(38,2.6),1.45,.95)
sp=bp(r.normal(size=SR),700,7000)*np.exp(-np.arange(SR)/SR*7);add(s,sp,1.47,.5)
for k in np.arange(4,9,.23): # טיפות כבדות
    u=np.arange(int(.12*SR))/SR;add(s,np.sin(2*np.pi*(r.uniform(350,900)*u-900*u*u))*np.exp(-u*40)+.4*r.normal(size=len(u))*np.exp(-u*90),k+r.random()*.2,.13)
def tick(a,b,st_,g):
    for k in np.arange(a,b,st_):
        u=np.arange(int(.02*SR))/SR;add(s,r.normal(size=len(u))*np.exp(-u*420),k+r.random()*.02,g*r.uniform(.5,1))
tick(.1,1.35,.09,.05);tick(4.1,8.9,.07,.07);tick(20,25,.11,.07)
for at,g in((15.55,.5),(16.5,1.15)): add(s,boom(33,3),at,g)
s+=bp(r.normal(size=N),20,90)*.5*env([(0,0),(14,0),(16.4,1),(17.5,0),(30,0)])
s+=np.sin(2*np.pi*4150*t)*.035*env([(0,0),(16.6,0),(16.9,1),(18.4,.7),(19.9,0),(30,0)])
dr=np.arange(int(.35*SR))/SR;add(s,np.sin(2*np.pi*(700*dr+900*dr*dr))*np.exp(-dr*14),29.45,.12)
def out(x): return np.repeat((np.tanh(x)*.9)[:,None],2,1)
w=wave.open(sys.argv[1],'wb');w.setparams((2,2,SR,0,'NONE',''));w.writeframes((out(m+s*.8)*32767).astype('<i2').tobytes())
