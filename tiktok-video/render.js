// node render.js frames <outdir> t1 t2 ...   |   node render.js video <out.mp4> <audio.wav>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const FPS=30,N=750;
(async()=>{const[mode,out,...a]=process.argv.slice(2);const br=await chromium.launch({args:['--allow-file-access-from-files']});
 const page=async()=>{const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exitCode=1});await p.goto('file://'+path.join(__dirname,'index.html')+'#r');await p.evaluate(()=>ready);return p};
 const shot=(p,t,m)=>p.evaluate(([t,m])=>{render(t);return cv.toDataURL(m,.97).split(',')[1]},[t,m]).then(s=>Buffer.from(s,'base64'));
 if(mode==='frames'){fs.mkdirSync(out,{recursive:true});const p=await page();for(const t of a)fs.writeFileSync(path.join(out,`t${(+t).toFixed(2).padStart(5,'0')}.png`),await shot(p,+t,'image/png'))}
 else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-i',a[0],'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-t','25','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  const ps=await Promise.all([0,1,2,3].map(page));
  for(let i=0;i<N;i+=4){const fs4=await Promise.all(ps.map((p,k)=>i+k<N?shot(p,(i+k)/FPS,'image/jpeg'):null));for(const b of fs4)if(b&&!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}
 await br.close()})();
