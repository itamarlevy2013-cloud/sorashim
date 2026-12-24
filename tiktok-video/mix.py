# מערבב קריינות + אפקטים. python3 mix.py sfx.wav out.wav
import subprocess,sys,wave,os,numpy as np
SR=48000;N=25*SR;D=os.path.dirname(os.path.abspath(__file__))
# קובץ, קטע במקור (שניות), מהירות, זמן התחלה בסרטון
CUES=[('1a',0,9,1.2,.1),('1b',3.0,9,1.05,2.0),('2',0,9,1.0,3.2),('3',0,9,1.0,7.25),('4',0,2.12,1.12,11.15),('4',2.13,9,1.1,13.02),('5',0,9,1.0,15.2),('6',0,9,1.0,20.0),('7',0,9,1.0,22.3)]
v=np.zeros(N)
for f,a,b,sp,t in CUES:
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-to',str(b),'-i',f'{D}/voice/{f}.mp3','-af',f'highpass=f=80,atempo={sp}','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,'<f4').astype(float); h=480; e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)); on=np.where(e>e.max()*.03)[0]
    i0=max(0,on[0]*h-960); i1=min(len(x),(on[-1]+1)*h+1920); x=x[i0:i1].copy(); k=240; x[:k]*=np.linspace(0,1,k); x[-1440:]*=np.linspace(1,0,1440)
    x*=(.095 if f!='7' else .085)/np.sqrt((x[np.abs(x)>.01]**2).mean()); i=int(t*SR); v[i:i+len(x)]+=x[:N-i]
    print(f'{f}: {t:.2f}-{t+len(x)/SR:.2f}')
w=wave.open(sys.argv[1]); s=np.frombuffer(w.readframes(N),'<i2')[::2]/32768.
env=np.convolve(np.abs(v),np.ones(4800)/4800,'same'); duck=1-.6*np.clip(env/.03,0,1)
m=np.tanh((v*2.1+s*.55*duck)*1.0)
o=wave.open(sys.argv[2],'wb'); o.setparams((2,2,SR,0,'NONE','')); o.writeframes((np.repeat((m*.9)[:,None],2,1)*32767).astype('<i2').tobytes())
