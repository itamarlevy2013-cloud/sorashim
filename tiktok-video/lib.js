// כלי ציור. הכל פונקציה של הזמן t, כך שכל פריים ניתן לשחזור מדויק.
const W=1080,H=1920,TAU=Math.PI*2;
const cv=document.getElementById('c');const X=cv.getContext('2d');
const RB='RbH,RbL,"Noto Color Emoji"',CO='CoH,CoL',GV='GvH,GvL';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const P=(t,a,b)=>cl((t-a)/(b-a));
const L=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-k,3), ei=k=>k*k*k, eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const back=k=>1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2);
const R=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const S=Math.sin;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU)}
function heartPath(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.9);
 c.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.95,y-s*1.05,x,y-s*.38);
 c.bezierCurveTo(x+s*.95,y-s*1.05,x+s*1.5,y-s*.1,x,y+s*.9);c.closePath()}
function heart(c,x,y,s,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);heartPath(c,0,0,s);c.fillStyle=col;c.fill();
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=s*.13;c.lineCap='round';c.beginPath();c.arc(-s*.45,-s*.25,s*.28,Math.PI*1.0,Math.PI*1.5);c.stroke();c.restore()}

// טקסט RTL: כל מילה נכנסת בקפיצה, מונחות מימין לשמאל
function words(c,lines,o){
 c.save();c.direction='rtl';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
 let n=0,y=o.y;
 for(const ln of lines){const l=typeof ln==='string'?{s:ln}:ln;let size=l.size||o.size;
  c.font=`900 ${size}px ${RB}`;const max=o.max||830;let tw=c.measureText(l.s).width;
  if(tw>max){size*=max/tw;c.font=`900 ${size}px ${RB}`;tw=c.measureText(l.s).width}
  const sp=c.measureText(' ').width,ws=l.s.split(' ');y+=size*1.0;
  let total=ws.reduce((a,w)=>a+c.measureText(w).width,0)+sp*(ws.length-1),x=(o.x||540)+total/2;
  const t0=l.t0??o.t0??0;if(l.t0!=null)n=0;
  for(const w of ws){const ww=c.measureText(w).width,k=P(o.t,t0+n*.08,t0+n*.08+.3);
   if(k>0){c.save();c.globalAlpha=cl(k*3);c.translate(x-ww/2,y-size*.33);const s=L(.55,1,back(k));c.scale(s,s);
    const dy=size*.33;
    if(o.sw){c.strokeStyle=o.stroke;c.lineWidth=o.sw;c.strokeText(w,0,dy+(o.drop||0));c.strokeText(w,0,dy)}
    if(o.glow){c.shadowColor=o.glow;c.shadowBlur=o.gb||40}
    c.fillStyle=l.fill||o.fill;c.fillText(w,0,dy);c.restore()}
   x-=ww+sp;n++}
  y+=size*(o.lead||.16)}
 c.restore()}

const COL={teal:['#4fd9c7','#2aa79b','#0f4c4d'],coral:['#ff8576','#e2574f','#6b1f33'],yellow:['#ffd057','#eda32c','#6b3f12'],lilac:['#c4a8ff','#9777e6','#3d2a74']};
// רובוט: נקודת האפס בין הרגליים
function robot(c,o){
 const {x,y,s=1,col='teal',look=[0,0],eye='open',tilt=0,hop=0,arms=[[-95,-20],[95,-20]],part='all',on=1,sq=0,ant='ball',t=0,blush=1,glow}=o;
 const [a,b,d]=COL[col];c.save();c.translate(x,y-hop);c.scale(s*(1+sq),s*(1-sq));c.lineJoin='round';c.lineCap='round';
 const lw=7,arm=()=>{for(const i of [0,1]){const sx=i?56:-56,h=arms[i],mx=(sx+h[0])/2+(i?26:-26),my=(-78+h[1])/2+14;
   for(const [w,q] of [[31,d],[18,b]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(sx,-78);c.quadraticCurveTo(mx,my,h[0],h[1]);c.stroke()}
   circ(c,h[0],h[1],18);c.fillStyle=a;c.fill();c.strokeStyle=d;c.lineWidth=lw;c.stroke()}};
 if(part==='arms'){arm();c.restore();return}
 if(o.legs){for(const q of [-30,30]){rr(c,q-19,-26,38,30,13);c.fillStyle=b;c.fill();c.strokeStyle=d;c.lineWidth=lw;c.stroke()}}
 // גוף
 rr(c,-62,-108,124,92,34);let g=c.createLinearGradient(0,-108,0,-16);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.fill();c.strokeStyle=d;c.lineWidth=lw;c.stroke();
 heart(c,0,-54,17,on>.5?'#fff3':'#0002');
 c.save();c.translate(0,-100);c.rotate(tilt);c.translate(0,100);
 // אנטנה
 const sw=S(t*5+x)*.12;c.save();c.translate(0,-250);c.rotate(sw);c.strokeStyle=d;c.lineWidth=9;c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(8,-22,0,-44);c.stroke();
 if(glow){c.shadowColor=glow;c.shadowBlur=40*on}
 if(ant==='heart'){heartPath(c,0,-62,26);c.fillStyle=on>.5?'#ff5b8d':'#6d5f8a';c.fill();c.strokeStyle=d;c.lineWidth=6;c.stroke()}
 else{circ(c,0,-54,15);c.fillStyle=a;c.fill();c.strokeStyle=d;c.lineWidth=6;c.stroke()}c.restore();
 // אוזניים
 for(const q of [-1,1]){rr(c,q*103-13,-196,26,52,12);c.fillStyle=b;c.fill();c.strokeStyle=d;c.lineWidth=lw;c.stroke()}
 // ראש
 rr(c,-100,-254,200,164,64);g=c.createLinearGradient(-60,-254,40,-90);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.strokeStyle=d;c.lineWidth=lw;c.stroke();
 c.strokeStyle='#ffffff88';c.lineWidth=9;c.beginPath();c.arc(-44,-194,44,Math.PI*1.08,Math.PI*1.42);c.stroke();
 rr(c,-78,-230,156,116,44);c.fillStyle='#17122e';c.fill();
 c.save();rr(c,-78,-230,156,116,44);c.clip();
 c.fillStyle='#ffffff10';c.beginPath();c.moveTo(-10,-240);c.lineTo(50,-240);c.lineTo(-20,-100);c.lineTo(-80,-100);c.fill();
 const lx=look[0]*13,ly=look[1]*11;
 if(on<.5){c.strokeStyle='#5d5480';c.lineWidth=7;for(const q of [-1,1]){c.beginPath();c.moveTo(q*36-15,-170);c.lineTo(q*36+15,-170);c.stroke()}}
 else{
  if(blush){c.fillStyle='#ff6f9a77';for(const q of [-1,1]){c.beginPath();c.ellipse(q*55+lx*.6,-142+ly*.6,13,8,0,0,TAU);c.fill()}}
  c.fillStyle='#eafffb';c.strokeStyle='#eafffb';c.lineWidth=9;
  const bl=o.blink??(((t*.9+x*.0037)%2.6)<.11);
  for(const q of [-1,1]){const ex=q*35+lx,ey=-174+ly;
   if(eye==='heart'){heartPath(c,ex,ey,21*(1+.08*S(t*12)));c.fillStyle='#ff6f9a';c.fill()}
   else if(eye==='happy'){c.beginPath();c.arc(ex,ey+9,17,Math.PI*1.08,Math.PI*1.92);c.stroke()}
   else if(bl){c.beginPath();c.moveTo(ex-14,ey);c.lineTo(ex+14,ey);c.stroke()}
   else{const h=eye==='wide'?27:23;c.fillStyle='#eafffb';c.beginPath();c.ellipse(ex,ey,17,h,0,0,TAU);c.fill();
    c.fillStyle='#17122e';circ(c,ex+look[0]*6,ey+look[1]*8+2,9);c.fill();c.fillStyle='#fff';circ(c,ex+look[0]*6+4,ey+look[1]*8-4,4);c.fill()}}
  c.strokeStyle='#eafffb';c.fillStyle='#eafffb';c.lineWidth=6;c.beginPath();
  if(eye==='wide'){c.ellipse(lx,-138+ly,8,10,0,0,TAU);c.fill()}else{c.arc(lx,-148+ly,11,.25,Math.PI-.25);c.stroke()}
 }
 c.restore();c.restore();
 if(part==='all')arm();c.restore()}

const buf=mk(W,H),B=buf.getContext('2d'),buf2=mk(W,H),B2=buf2.getContext('2d');
// גליץ': פיצול ערוצי צבע + הזזת פסים
function glitch(amt,seed){if(amt<=0)return;B.globalCompositeOperation='copy';B.drawImage(cv,0,0);
 const d=amt*26;X.save();X.globalCompositeOperation='source-over';X.fillStyle='#000';X.fillRect(0,0,W,H);X.globalCompositeOperation='lighter';
 [['#f00',-d],['#0f0',0],['#00f',d]].forEach(([c,dx])=>{B2.globalCompositeOperation='copy';B2.drawImage(buf,0,0);B2.globalCompositeOperation='multiply';B2.fillStyle=c;B2.fillRect(0,0,W,H);X.drawImage(buf2,dx,0)});
 X.globalCompositeOperation='source-over';
 B.drawImage(cv,0,0);
 for(let i=0;i<11*amt;i++){const y=R(seed*7+i)*H,h=12+R(seed+i*3)*95,dx=(R(seed*3+i*5)-.5)*330*amt;X.drawImage(buf,0,y,W,h,dx,y,W,h);
  if(R(seed+i*9)>.72){X.fillStyle=['#ff3d7f','#3dffe0','#ffffff'][i%3];X.fillRect(R(seed+i)*W,y,R(seed*2+i)*300,8+R(i+seed)*16)}}
 X.restore()}
function vignette(a){const g=X.createRadialGradient(540,960,500,540,960,1200);g.addColorStop(0,'#0000');g.addColorStop(1,`rgba(0,0,0,${a})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
function scan(a){X.fillStyle=`rgba(0,0,0,${a})`;for(let y=0;y<H;y+=6)X.fillRect(0,y,W,2)}
function cam(z,fx,fy,tx,ty,rot=0){X.translate(tx,ty);X.rotate(rot);X.scale(z,z);X.translate(-fx,-fy)}
