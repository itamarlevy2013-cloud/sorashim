# אפקטים בלבד, בלי מוזיקה: הקלדה, גליץ', כיבוי. שימוש: python3 sfx.py out.wav
import numpy as np, wave, sys
SR=48000; N=25*SR; out=np.zeros(N); rg=np.random.default_rng(7)
def add(t,x,g=1.):
    i=int(t*SR); x=x[:N-i]; out[i:i+len(x)]+=x*g
def band(x,lo,hi):
    f=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); f[(q<lo)|(q>hi)]=0; return np.fft.irfft(f,len(x))
def key(g=1.):
    n=int(.075*SR); t=np.arange(n)/SR; p=rg.uniform(.85,1.2)
    c=band(rg.normal(size=n),1600,7500)*np.exp(-t*170)*.55
    b=np.sin(2*np.pi*190*p*t)*np.exp(-t*75)*.5
    u=band(rg.normal(size=n),900,3500)*np.exp(-np.abs(t-.045)*260)*.2
    return (c+b+u)*g*rg.uniform(.75,1)
def glitch(d):
    n=int(d*SR); x=np.zeros(n); i=0
    while i<n:
        m=int(rg.uniform(.012,.05)*SR); t=np.arange(m)/SR; k=rg.integers(4); f=rg.uniform(90,2400)
        s=[np.sign(np.sin(2*np.pi*f*t)),np.repeat(rg.uniform(-1,1,m//18+1),18)[:m],np.sin(2*np.pi*f*t)*np.sign(np.sin(2*np.pi*55*t)),np.zeros(m)][k]
        x[i:i+m]=s[:n-i]; i+=m
    x=band(x,60,9000); f=int(.004*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); return x
for i in range(27): add(.12+(i+1)/27*1.58,key(),.55)
for i in range(10): add(2.0+(i+1)/10*.35,key(),.8)
for t,d,g in [(1.92,.12,.16),(2.35,.13,.18),(2.83,.33,.24),(14.78,.4,.09),(19.0,.32,.24),(20.05,.12,.12),(21.6,.1,.1),(22.0,.12,.1)]: add(t,glitch(d),g)
for t in np.arange(9.05,10.95,.105): add(t+rg.uniform(-.02,.02),key(),.2)
for i in range(20): add(17.85+(i+1)/20*.45,key(),.35)
# כיבוי טלוויזיה: מתג, צניחת צליל, פריקה סטטית
n=int(.75*SR); t=np.arange(n)/SR; f=60+7000*np.exp(-t*9); add(19.3,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.5)*np.minimum(1,t*200),.22)
n=int(.4*SR); t=np.arange(n)/SR; add(19.3,np.sin(2*np.pi*(52*t+3*(1-np.exp(-t*30))))*np.exp(-t*11),.85); add(19.3,key(),1.2)
n=int(1.3*SR); t=np.arange(n)/SR; add(19.6,band(rg.normal(size=n),2500,10000)*np.exp(-t*3.2)*(.35+.65*(rg.random(n//400+1)>.6).repeat(400)[:n]),.09)
out=np.tanh(out*1.1); out*=.85/np.abs(out).max()
w=wave.open(sys.argv[1],'wb'); w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(out[:,None],2,1)*32767).astype('<i2').tobytes())
