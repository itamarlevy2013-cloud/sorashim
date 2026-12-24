# קריינות מעל מוזיקה ואפקטים. python3 mix.py bed.wav out.wav
import subprocess,sys,wave,os,numpy as np
SR=48000;N=30*SR;D=os.path.dirname(os.path.abspath(__file__))
# קובץ, קטע במקור, מהירות, זמן בסרטון
CUES=[('1',0,9,1,.4),('2',0,9,1,4.25),('3',0,1.88,1,9.7),('3',1.9,9,1,11.85),('4',0,9,1,14.2),('5',0,9,1,20.4),('6',0,2.2,1,25.25),('6',2.45,9,1.1,28.25)]
v=np.zeros(N)
for f,a,b,sp,t in CUES:
    p=f'{D}/voice/{f}.mp3'
    if not os.path.exists(p): print('חסר',f); continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-to',str(b),'-i',p,'-af',f'highpass=f=80,atempo={sp}','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    h=480;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));on=np.where(e>e.max()*.03)[0]
    x=x[max(0,on[0]*h-960):(on[-1]+1)*h+1920].copy();x[:240]*=np.linspace(0,1,240);x[-1440:]*=np.linspace(1,0,1440)
    x*=.16/np.sqrt((x[np.abs(x)>.01]**2).mean());i=int(t*SR);v[i:i+len(x)]+=x[:N-i];print(f'{f}: {t:.2f}-{t+len(x)/SR:.2f}')
w=wave.open(sys.argv[1]);s=np.frombuffer(w.readframes(N),'<i2')[::2]/32768.
k=int(.18*SR);env=np.convolve((np.abs(v)>.01).astype(float),np.ones(k)/k,'same');duck=1-.78*np.clip(env*2,0,1)
bed=s*duck;m=np.tanh(v*1.6+bed*.8);on=np.abs(v)>.02
print('קול מעל רקע dB',round(20*np.log10(np.sqrt((v[on]**2).mean())*1.6/np.sqrt((bed[on]**2).mean())/.8),1))
o=wave.open(sys.argv[2],'wb');o.setparams((2,2,SR,0,'NONE',''));o.writeframes((np.repeat((m*.95)[:,None],2,1)*32767).astype('<i2').tobytes())
