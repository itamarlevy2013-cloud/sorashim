# python3 build.py <clips> <work> <audio.wav> <out.mp4>
import subprocess,sys,os,hashlib
from concurrent.futures import ThreadPoolExecutor
clips,W,A,O=sys.argv[1:]
G="eq=contrast=1.08:saturation=.95:brightness=.02,vignette=PI/8"
# קליפ, התחלה, מהירות, אורך, cx, cy, חיתוך גובה, זום סופי, רעידה(זמן), תוספת
S=[('29295613',1.35,.85,1.4,.53,.5,.5,1.06,None,''),
('39619516',.92,.5,2.6,.76,.5,1,1.06,0.05,''),
('29295613',11.7,1.15,2.4,.56,.34,.5,1.05,None,''),
('39619516',7.45,.5,.9,.2,.5,1,1.03,0,''),
('29295613',16.6,1.15,1.7,.66,.42,.5,1.05,None,''),
('26727295',1.0,1.0,2.7,.74,.35,.7,1.05,None,''),
('4171514',6,.8,2.3,.35,.55,.9,1.12,None,''),
('29295613',1.6,.6,1.3,.53,.5,.5,1.08,None,"eq=brightness='-.22*t/1.3':eval=frame"),
('3964370',1.75,.75,1.6,.6,.5,1,1.10,1.25,''),
('BLACK',0,1,.2,0,0,0,1,None,''),
('29295613',2.6,.45,2.9,.53,.5,.5,1.03,0,"hue=s='min(1,.15+t*.35)'"),
('37546818',0.2,.75,5.0,.55,.31,.62,1.08,None,"colorbalance=rm=.06:bm=-.06"),
('20597832',42,1,1.2,.5,.5,1,1.15,0,"colorbalance=rm=.08:bm=-.06"),
('26727295',22.25,.9,2.0,.5,.5,1,1.9,None,"fade=out:st=1.75:d=0.25"),
('15942993',0,.6,1.8,.4,.62,.36,1.08,None,"eq=brightness=-.16:contrast=1.15:saturation=.7,vignette=PI/3.4,fade=in:d=0.35,fade=out:st=1.45:d=0.35")]
def seg(a):
    i,(c,ss,sp,d,cx,cy,h,z,sh,x)=a; n=round(d*30); o=f'{W}/{hashlib.md5(repr((a[1],G)).encode()).hexdigest()}.mp4'
    if os.path.exists(o): return o
    enc=['-frames:v',str(n),'-an','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p',o]
    if c=='BLACK': cmd=['-f','lavfi','-i','color=black:s=1080x1920:r=30']+enc
    else:
        k=f"exp(-7*max(t-{sh},0))*gte(t,{sh})" if sh is not None else '0'
        zz=f"(1+({z}-1)*pow(t/{d},{2.5 if z>1.5 else 1}))"
        vf=(f"setpts=(PTS-STARTPTS)/{sp},fps=30,crop=w='trunc(ih*{h}*9/32)*2':h='trunc(ih*{h}/2)*2':x='min(max(iw*{cx}-ow/2,0),iw-ow)':y='min(max(ih*{cy}-oh/2,0),ih-oh)',"
            f"scale=w='trunc(1080*{zz}*1.06/2)*2':h='trunc(1920*{zz}*1.06/2)*2':eval=frame:flags=lanczos,"
            f"crop=1080:1920:x='(iw-ow)/2+28*sin(t*71)*{k}':y='(ih-oh)/2+45*sin(t*93)*{k}',unsharp=5:5:.5,{G}"+(','+x if x else '')+',setsar=1')
        cmd=['-ss',str(ss),'-t',str(d*sp+1),'-i',f'{clips}/{c}.mp4','-vf',vf]+enc
    subprocess.run(['ffmpeg','-v','error','-y','-threads','2']+cmd[:-1]+[o+'.tmp.mp4'],check=True); os.rename(o+'.tmp.mp4',o); return o
with ThreadPoolExecutor(3) as e: L=list(e.map(seg,enumerate(S)))
open(f'{W}/l.txt','w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in L))
T=[('c1',.4,1.5),('c2',1.52,3.9),('c3',4.25,6.4),('c4',6.45,8.8),('c5',9.7,11.7),('c6',11.85,13.9),('c7',14.2,15.25),('c8',15.3,17.0),('c9',20.4,22.2),('c10',22.25,24.8),('c11',25.25,26.1),('c12',26.15,27.7),('c13',28.25,29.9)]
cmd=['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{W}/l.txt','-i',A]; fc='';p='0:v'
for i,(n,a,b) in enumerate(T):
    cmd+=['-loop','1','-framerate','30','-t','30','-i',f'{W}/cap/{n}.png']
    fc+=f"[{i+2}:v]format=rgba,fade=in:st={a}:d=0.12:alpha=1,fade=out:st={b-.12}:d=0.12:alpha=1[c{i}];[{p}][c{i}]overlay=enable='between(t,{a},{b})'[v{i}];";p=f'v{i}'
fc+=f'[{p}]noise=alls=5:allf=t,format=yuv420p[v]'
subprocess.run(cmd+['-filter_complex',fc,'-map','[v]','-map','1:a','-af','loudnorm=I=-15:TP=-1.5:LRA=14','-ar','48000','-t','30','-r','30','-c:v','libx264','-crf','18','-preset','veryfast','-maxrate','14M','-bufsize','30M','-c:a','aac','-b:a','192k','-movflags','+faststart',O],check=True)
