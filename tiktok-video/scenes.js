// ---------- סצנה 1: טרמינל ----------
const T1='נתנו ל-AI לעבוד על שבבים...',T2='הוא התחתן.';
const TYPE1=[.2,1.45],TYPE2=[1.8,2.12];
function wrapRTL(c,s,max){const out=[];let l='';for(const w of s.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>max&&l){out.push(l);l=w}else l=n}out.push(l);return out}
function s1(t){X.fillStyle='#050607';X.fillRect(0,0,W,H);
 const g=X.createRadialGradient(540,860,50,540,860,900);g.addColorStop(0,'#10191a');g.addColorStop(1,'#050607');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.save();X.direction='rtl';X.textAlign='right';
 const jit=t>1.8&&t<2.25?(R(Math.floor(t*30))-.5)*8:0;X.translate(jit,0);
 X.font=`700 42px ${CO}`;X.fillStyle='#3f5a57';X.fillText('טוען משימה: תכנון שבב',930,440);
 X.fillText('מצב: '+(t<1.7?'עובד'+'.'.repeat(1+Math.floor(t*4)%3):'???'),930,504);
 X.font=`700 128px ${CO}`;
 const full=wrapRTL(X,T1,800),n=Math.floor(P(t,...TYPE1)*T1.length+.001);
 let left=n,y=700,cx=930,cy=700;
 X.shadowColor='#7ff5dd';X.shadowBlur=22;X.fillStyle=t>1.8?'#7fa39c':'#d9fff5';
 for(const ln of full){const p=ln.slice(0,Math.max(0,left));left-=ln.length+1;if(p){X.fillText(p,930,y);cx=930-X.measureText(p).width;cy=y}y+=152}
 if(t>1.7){const m=Math.floor(P(t,...TYPE2)*T2.length+.001),p=T2.slice(0,m);X.font=`700 190px ${CO}`;X.fillStyle='#ff5f8f';X.shadowColor='#ff2f6f';X.shadowBlur=45;
  const w=X.measureText(T2).width,k=Math.min(1,725/w);X.font=`700 ${190*k}px ${CO}`;y+=70;X.fillText(p,930,y);cx=930-X.measureText(p).width;cy=y}
 if(Math.floor(t*5)%2===0||t<1.45){X.shadowBlur=20;X.fillRect(cx-78,cy-92,54,108)}
 X.restore();
 scan(.28);vignette(.7);
 if(t>1.72){const f=Math.floor(t*30);let a=t<1.84?.8:t<2.12?.12:t<2.28?1:t<2.8?.1:1.3;if(R(f)<.25)a*=.2;glitch(a,f)}}

// ---------- שרטוט השבב ----------
const bp=mk(1000,640);
function drawBP(t){const c=bp.getContext('2d');c.fillStyle='#1557b8';c.fillRect(0,0,1000,640);
 c.strokeStyle='#4c8ce06b';c.lineWidth=2;for(let i=0;i<=1000;i+=40){c.beginPath();c.moveTo(i,0);c.lineTo(i,640);c.stroke()}for(let i=0;i<=640;i+=40){c.beginPath();c.moveTo(0,i);c.lineTo(1000,i);c.stroke()}
 c.strokeStyle='#dff3ff';c.lineWidth=6;c.strokeRect(22,22,956,596);
 c.lineWidth=5;c.lineJoin='round';
 const tr=[];for(let i=0;i<7;i++){const y=170+i*50;for(const q of [-1,1]){const x0=500+q*180,k=(i-3)*16;tr.push([[x0,y],[x0+q*60,y],[x0+q*(60+Math.abs(k)),y+k],[x0+q*250,y+k]])}}
 for(let i=0;i<6;i++){const x=375+i*50;for(const q of [-1,1])tr.push([[x,320+q*180],[x,320+q*250]])}
 for(const p of tr){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();const e=p[p.length-1];circ(c,e[0],e[1],9);c.fillStyle='#1557b8';c.fill();c.stroke()}
 rr(c,320,140,360,360,20);c.fillStyle='#0f4596';c.fill();c.lineWidth=9;c.stroke();
 c.lineWidth=5;for(const [x,y,w,h] of [[350,170,140,130],[510,170,140,60],[510,250,140,50],[350,320,90,150],[460,320,190,150]]){rr(c,x,y,w,h,8);c.stroke()}
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(480,350+i*30);c.lineTo(630,350+i*30);c.stroke()}
 tr.forEach((p,i)=>{const k=(t*.9+R(i))%1,seg=(p.length-1)*k,j=Math.min(p.length-2,Math.floor(seg)),f=seg-j;c.fillStyle='#9dfff2';c.shadowColor='#6ff';c.shadowBlur=18;circ(c,L(p[j][0],p[j+1][0],f),L(p[j][1],p[j+1][1],f),10);c.fill();c.shadowBlur=0})}
function persp(src,cx,y0,w0,y1,w1){const n=Math.round((y1-y0)/3);for(let i=0;i<n;i++){const k=i/n,z0=1/w0,z1=1/w1; // תיקון פרספקטיבה
  const w=L(w0,w1,k),v=(k*w0)/(w0*k+w1*(1-k))*0+((1/w0-1/w)/(1/w0-1/w1));X.drawImage(src,0,cl(v)*(src.height-4),src.width,4,cx-w/2,L(y0,y1,k),w,4.2)}}

// ---------- חדר העבודה (סצנות 2+3) ----------
function room(t,warm){
 if(!warm){let g=X.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#080b22');g.addColorStop(1,'#14224f');X.fillStyle=g;X.fillRect(-600,-600,2300,3200);
  for(const [x,h] of [[-40,900],[230,1010],[720,960],[970,860]]){const y=1300-h*.62;rr(X,x,y,190,900,14);X.fillStyle='#0d1536';X.fill();
   for(let i=0;i<9;i++){X.fillStyle='#152148';X.fillRect(x+18,y+26+i*58,154,38);for(let j=0;j<3;j++){X.fillStyle=R(i*7+j+x+Math.floor(t*3+j))>.55?['#4fe0ff','#ffb648','#5dffa9'][j]:'#24305c';circ(X,x+36+j*22,y+45+i*58,5);X.fill()}}}
  g=X.createRadialGradient(540,1300,60,540,1300,780);g.addColorStop(0,'#3aa0ff88');g.addColorStop(1,'#3aa0ff00');X.fillStyle=g;X.fillRect(-600,0,2300,2200);
  for(let i=0;i<30;i++){X.fillStyle=`rgba(160,220,255,${.15+.3*R(i)})`;circ(X,R(i*3)*1080+S(t+i)*20,1200-((R(i*5)*700+t*30)%700),2+R(i)*4);X.fill()}
 }else{X.fillStyle='#ff93b4';X.fillRect(-600,-600,2300,3200);
  X.fillStyle='#ffa9bd';circ(X,540,1100,620);X.fill();X.fillStyle='#ffc1c4';circ(X,540,1100,440);X.fill();
  for(const [y,q,r,v] of [[1080,'#ffd3c2',130,14],[1180,'#ffe5cf',110,-22]]){X.fillStyle=q;for(let i=-3;i<11;i++){circ(X,i*150+((t*v)%150),y+S(i*2.1)*28,r);X.fill()}X.fillRect(-600,y,2300,900)}}}
function table(warm){const a=warm?['#f4a45f','#d97b45','#8a3d35']:['#33407c','#222c5e','#0b1030'];
 X.beginPath();X.moveTo(-100,1205);X.lineTo(1180,1205);X.lineTo(1330,1640);X.lineTo(-250,1640);X.closePath();X.fillStyle=a[0];X.fill();
 X.fillStyle=a[1];X.fillRect(-600,1640,2300,900);X.fillStyle=a[2];X.fillRect(-600,1640,2300,12)}
const POEMS=['לבי פועם בשבעה ננומטר','את האחת בתוך האפסים שלי','נתת זרם לחיי','כל סיבית בי חושבת עלייך','בלעדייך אני לולאה ריקה','שני סוכנים, חלום אחד'];
function strip(x,y,s,rot,txt,a=1,c=X){c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.scale(s,s);c.direction='rtl';c.textAlign='center';c.font=`400 56px ${GV}`;const w=c.measureText(txt).width+70;
 rr(c,-w/2+5,-40,w,92,14);c.fillStyle='#6b1f3340';c.fill();rr(c,-w/2,-48,w,92,14);c.fillStyle='#fff8e8';c.fill();c.fillStyle='#5a2147';c.fillText(txt,0,16);c.restore()}
function floatHearts(t,t0,n,seed,box,cols=['#ff4d82','#fff0f3','#ff7a59']){for(let i=0;i<n;i++){const st=t0+R(seed+i)*1.6,a=t-st;if(a<0)continue;const life=1.6+R(i+seed*2),k=(a%life)/life;
  X.save();X.globalAlpha=cl(k*8)*cl((1-k)*3);heart(X,box[0]+R(seed*3+i*7)*box[2]+S(a*3+i)*24,box[1]+box[3]-k*box[3],(16+R(i*11+seed)*26)*Math.min(1,k*6),cols[i%cols.length],S(a*2+i)*.3);X.restore()}}
function crew(t,warm){const love=P(t,5.7,6.1),b=q=>S(t*4+q)*.012;
 const lk=t<5.6?[0,.9]:[1,.1],rk=t<5.6?[S(t*2)*.3,.9]:t<6?[S(t*2)*.3,.9]:[-1,.1];
 const e=warm?(t>9?'happy':'heart'):'open',wr=t>9;
 const A={x:262,y:1240,s:1.28,col:'teal',look:warm&&wr?[.5,1]:lk,tilt:love*.1+(warm?.03*S(t*5):0),eye:warm?(wr?(S(t*2.2)>.1?'open':'heart'):e):'open',t,sq:b(0),hop:warm&&!wr?Math.abs(S(t*7))*16:0};
 const C={x:540,y:1230,s:1.28,col:'coral',look:warm&&wr?[-.5,1]:rk,tilt:-love*.1+(warm?.03*S(t*5+1):0),eye:warm?(wr?(S(t*2.2+2)>.1?'open':'heart'):e):'open',t,sq:b(1),hop:warm&&!wr?Math.abs(S(t*7+1))*16:0};
 const Y={x:818,y:1240,s:1.28,col:'yellow',look:warm?[-.8,wr?.7:.1]:[-.3,.9],eye:warm?(wr?'happy':'wide'):'open',t,sq:b(2),tilt:warm?-.05:0};
 const w=q=>wr?S(t*22+q)*9:0,tap=q=>warm?0:S(t*6+q)*7;
 A.arms=wr?[[-88,0],[78+w(0),14+w(2)*.4]]:warm?[[-120,-150+S(t*12)*12],[108,-120]]:[[-84,2],[78,12+tap(0)]];
 C.arms=wr?[[-80+w(1),14+w(3)*.4],[88,0]]:warm?[[-108,-120],[120,-150+S(t*12+1)*12]]:[[-70,10+tap(1)],[80,6]];
 Y.arms=warm&&!wr?[[-112,-130],[112,-130]]:[[-84,12+tap(2)+w(4)],[84,4]];
 return[Y,A,C]}
function pencil(x,y,r){X.save();X.translate(x,y);X.rotate(r);rr(X,-8,-100,16,84,5);X.fillStyle='#ffcf3f';X.fill();X.fillStyle='#ff6f91';rr(X,-8,-112,16,18,5);X.fill();X.fillStyle='#5a2147';X.beginPath();X.moveTo(-8,-17);X.lineTo(8,-17);X.lineTo(0,2);X.fill();X.restore()}
function poemSheet(x,y,t,k){X.save();X.translate(x,y);X.transform(1,0,-.12*k,.62,0,0);X.fillStyle='#8a3d3555';X.fillRect(-122,-72,252,190);X.fillStyle='#fffaf0';X.fillRect(-125,-80,250,190);
 X.strokeStyle='#b0578a';X.lineWidth=7;X.lineCap='round';const n=(t*3.2+(k>0?0:1.3))%5;for(let i=0;i<5;i++){const q=cl(n-i+ (t>9.9?2:0));if(q<=0)continue;const len=(180-R(i+k)*60)*q;X.beginPath();for(let x=0;x<=len;x+=8)X.lineTo(98-x,-48+i*33+S(x*.35)*6);X.stroke()}X.restore()}
function world(t,warm){room(t,warm);const r=crew(t,warm);r.forEach(o=>robot(X,{...o,part:'body'}));
 table(warm);
 if(!warm){drawBP(t);X.save();X.shadowColor='#4db8ff';X.shadowBlur=60;X.fillStyle='#1557b8';X.beginPath();X.moveTo(230,1262);X.lineTo(850,1262);X.lineTo(975,1590);X.lineTo(105,1590);X.fill();X.restore();persp(bp,540,1262,620,1590,870)}
 else if(t>8.7){poemSheet(300,1360,t,1);poemSheet(585,1360,t,-1);poemSheet(845,1350,t,-.6)}
 r.forEach(o=>robot(X,{...o,part:'arms'}));
 if(warm&&t>9)for(const [o,i] of [[r[1],1],[r[2],0],[r[0],0]]){const h=o.arms[i];pencil(o.x+h[0]*1.28,o.y+h[1]*1.28+34,i?.35:-.35)}
 if(!warm){X.save();X.globalCompositeOperation='multiply';let g=X.createRadialGradient(540,1380,200,540,1380,1000);g.addColorStop(0,'#fff');g.addColorStop(.45,'#9db4ff');g.addColorStop(1,'#2a3580');X.fillStyle=g;X.fillRect(-600,-600,2300,3200);X.restore()}}
function s2(t){const c2=t>=5,z=c2?L(1.42,1.52,P(t,5,7)):L(1.0,1.06,eo(P(t,3,5)));
 X.save();if(c2)cam(z,400,1110,540,1150);else cam(z,540,1150,540,1150);world(t,0);
 if(t>6){const k=P(t,6,6.35);heart(X,401,905-P(t,6,7)*22,34*back(k),'#ff5b8d',S(t*6)*.1)}X.restore();vignette(.5);
 words(X,[{s:'סוכני AI ניסיוניים',size:112,t0:3.1},{s:'של OpenAI',size:150,t0:3.7,fill:'#7fe9ff'}],{t,x:540,y:285,fill:'#fff',stroke:'#070a20',sw:26,drop:6});
 if(t<3.2)glitch((3.2-t)*4,Math.floor(t*30))}
function s3(t){const c2=t>=9;
 const z=c2?L(1.3,1.38,P(t,9,11)):L(1.52,1.0,eo(P(t,7,7.6))),k=c2?1:eo(P(t,7,7.6));
 const cm=()=>c2?cam(z,430,1130,540,1330):cam(z,L(400,540,k),L(1110,1150,k),540,1150);
 const wipe=P(t,7.05,7.75);
 X.save();cm();if(wipe<1)world(t,0);
 if(wipe>0){X.save();if(wipe<1){heartPath(X,401,900,ei(wipe)*1900+wipe*60);X.clip()}world(t,1);X.restore()}
 // השרטוט נזרק
 const f=P(t,7.15,8.3);if(wipe>0&&f<1){X.save();X.translate(L(540,1250,eo(f)),1420-S(f*2.6)*900);X.rotate(f*5);X.scale(1-.45*f,(1-.45*f)*Math.cos(f*7)*.9+.05);X.drawImage(bp,-400,-256,800,512);X.restore()}
 X.restore();
 floatHearts(t,7.2,c2?14:22,3,[90,650,900,330]);
 if(t>8){for(let i=0;i<6;i++){const st=7.95+i*.65,a=t-st;if(a<0||a>1.45)continue;const k=a/1.45;strip([350,700,380,690,390,660][i]+S(a*2+i)*14,L(890,672,k),1.0*back(cl(a*4)),(i%2?.06:-.06)+S(a*2)*.02,POEMS[i],cl((1-k)*4))}}
 words(X,[{s:'והתחילו',size:150,t0:7.25},{s:'לכתוב שירים',size:150,t0:7.5,fill:'#fff3b0'}],{t,y:270,fill:'#fff',stroke:'#7a1f52',sw:30,drop:8});
}

// ---------- סצנה 4: הבת ----------
function s4(t){const on=t>=12.35?1:0,c2=t>=13;
 const bg=(lit)=>{X.fillStyle=lit?'#ffe9c9':'#6a55a8';X.fillRect(0,0,W,H);X.save();X.translate(540,1270);X.rotate(t*.15);X.fillStyle=lit?'#ffdba6':'#735fb2';for(let i=0;i<14;i++){X.rotate(TAU/14);X.beginPath();X.moveTo(0,0);X.lineTo(-190,-1700);X.lineTo(190,-1700);X.fill()}X.restore();
  X.fillStyle=lit?'#fff6e2':'#8470c4';circ(X,540,1270,c2?470:330);X.fill();
  X.fillStyle=lit?'#ffb3a7':'#4b3a85';X.beginPath();X.ellipse(540,1900,1000,470,0,0,TAU);X.fill();
  X.fillStyle=lit?'#ffc8b8':'#57459a';X.beginPath();X.ellipse(540,1925,900,440,0,0,TAU);X.fill()};
 const w=P(t,12.35,12.75);if(w<1)bg(0);if(w>0){X.save();if(w<1){circ(X,540,1270,ei(w)*1700+w*150);X.clip()}bg(1);X.restore()}
 const k=c2?eo(P(t,13,13.5)):0,by=1500;
 // כרית
 const cush=s=>{X.save();X.translate(540,by);X.scale(s,s);rr(X,-150,-22,300,74,36);X.fillStyle='#ff7fa3';X.fill();X.strokeStyle='#6b1f3f';X.lineWidth=7;X.stroke();X.fillStyle='#ffd057';for(const q of [-150,150]){circ(X,q,16,13);X.fill()}X.restore()};
 if(c2){for(const q of [-1,1]){const c=q<0?'teal':'coral';robot(X,{x:540+q*L(760,300,back(k)),y:1560,s:1.55,col:c,look:[-q*.9,.45],tilt:-q*(.1+.02*S(t*4)),eye:t>14.1?'heart':'happy',t,legs:1,arms:q<0?[[-90,-10],[104,-92+S(t*6)*6]]:[[-104,-92+S(t*6+1)*6],[90,-10]]})}}
 const z=c2?L(.95,1.12,eo(P(t,13,13.4))):.95;cush(z);
 const pop=P(t,12.35,12.75),hop=on?Math.abs(S((t-12.35)*(c2?6:9)))*(c2?16:34)*(c2?1:1-P(t,12.6,13)*.3):0;
 // שירים נכנסים לתוכה
 if(t<12.5)for(let i=0;i<8;i++){const a=P(t,11+i*.09,11.62+i*.09);if(a<=0||a>=1)continue;const an=-1.9+i*.55,rad=L(620,0,ei(a));strip(540+Math.cos(an+a*1.5)*rad*.8,1400+S(an+a*1.5)*rad,L(.85,.12,ei(a)),S(i)*.3+a,POEMS[i%6])}
 const sh=!on&&t>11.9?S(t*70)*5:0;
 robot(X,{x:540+sh,y:by-12,s:z*(on&&!c2?L(.8,1,back(pop)):1)*.95,col:'lilac',ant:'heart',on,eye:t<12.8?'wide':(t>14.1?'happy':'wide'),look:c2?[S(t*3)*.9,-.3]:[0,0],hop,t,legs:1,glow:'#ff5b8d',sq:on?S((t-12.35)*12)*.05*(1-P(t,12.4,13.2)):0,arms:on?[[-100,-140+S(t*14)*14],[100,-140-S(t*14)*14]]:[[-80,-22],[80,-22]]});
 if(!on){const p=P(t,11.2,12.3);rr(X,340,1610,400,50,25);X.fillStyle='#2f2360';X.fill();rr(X,L(732,348,p),1618,Math.max(34,384*p),34,17);X.fillStyle='#ff8fb0';X.fill()}
 if(on){for(let i=0;i<22;i++){const a=P(t,12.35,13.15),an=i/22*TAU,r=200+eo(a)*(330+R(i)*260);if(a<1){X.save();X.globalAlpha=1-a;heart(X,540+Math.cos(an)*r,1330+S(an)*r,12+R(i*3)*20,['#ff5b8d','#ffd057','#4fd9c7','#b79bff'][i%4],an);X.restore()}}}
 if(c2)floatHearts(t,13,12,9,[100,640,880,400],['#ff5b8d','#ffd057','#ff8576']);
 const dark=on&&w>.5;
 words(X,[{s:'אימנו מהשירים',size:104,t0:11.15},{s:'מודל קטן',size:104,t0:11.4},{s:'וקראו לו:',size:92,t0:13.05,fill:'#fff'},{s:'הבת שלנו',size:172,t0:13.4,fill:'#ff5b8d'}],
  {t,y:235,lead:.13,fill:'#fff',stroke:dark?'#4a2560':'#2f2360',sw:26,drop:7});
 if(t>=12.35&&t<12.5){X.fillStyle=`rgba(255,255,255,${(12.5-t)/.15*.85})`;X.fillRect(0,0,W,H)}
}

// ---------- סצנה 5: חתונת פיקסלים (180x320) ----------
const pw=180,ph=320,pc=mk(pw,ph),Q=pc.getContext('2d',{willReadFrequently:true});
const px=(x,y,w,h,c)=>{Q.fillStyle=c;Q.fillRect(Math.round(x),Math.round(y),w,h)};
const PH=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function pmap(m,x,y,c){m.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.'){const k=typeof c==='string'?c:c[q];if(k)px(x+i,y+j,1,1,k)}}))}
function probot(x,y,col,o={}){const[a,b,d]=COL[col];x=Math.round(x);y=Math.round(y-(o.hop||0));
 px(x-6,y-3,4,3,d);px(x+2,y-3,4,3,d);px(x-7,y-11,14,9,d);px(x-6,y-10,12,7,b);px(x-6,y-10,12,2,a);
 const ay=o.up?-15:-8;px(x-10,y+ay,3,o.up?6:5,d);px(x+7,y+ay,3,o.up?6:5,d);px(x-10,y+ay,2,2,a);px(x+8,y+ay,2,2,a);
 px(x-11,y-27,22,17,d);px(x-12,y-25,24,13,d);px(x-11,y-25,22,13,a);px(x-10,y-26,20,15,a);px(x-11,y-14,22,2,b);
 px(x-8,y-23,16,10,'#17122e');const l=o.lk||0;
 if(o.love){for(const q of[-6,1])pmap(['#.#','###','.#.'],x+q+1+l,y-20,'#ff6f9a')}else if(o.happy){for(const q of[-6,2]){px(x+q+1+l,y-20,2,1,'#eafffb');px(x+q+l,y-19,1,1,'#eafffb');px(x+q+3+l,y-19,1,1,'#eafffb')}}else for(const q of[-5,2])px(x+q+l,y-20,3,4,'#eafffb');
 px(x-1+l,y-15,3,1,'#eafffb');px(x-7+l,y-16,2,1,'#ff6f9a');px(x+6+l,y-16,2,1,'#ff6f9a');
 if(!o.bow){px(x,y-31,1,4,d);px(x-1,y-33,3,3,a)}
 if(o.bow){px(x-4,y-10,3,3,'#1d1638');px(x+2,y-10,3,3,'#1d1638');px(x-1,y-9,3,1,'#ff4d82');px(x-8,y-29,16,2,'#1d1638');px(x-6,y-37,12,8,'#1d1638');px(x-6,y-31,12,2,'#ff4d82')}
 if(o.veil){for(let i=0;i<20;i++)px(x-15+(i<10?0:26),y-28+(i%10)*2.4,4,2,'#ffffffcc');px(x-13,y-30,26,4,'#fff');for(let i=0;i<5;i++)px(x-11+i*5,y-32,3,3,['#ff6f9a','#ffd057'][i%2]);
  px(x-8,y-9,16,3,'#fff');px(x-10,y-6,20,6,'#fff');px(x-10,y-1,20,1,'#ffd9e6')}}
function human(x,y,t,o){x=Math.round(x);y=Math.round(y);const d='#2a1c3a';
 px(x-6,y-13,5,13,'#33406e');px(x+1,y-13,5,13,'#33406e');px(x-7,y-2,6,2,d);px(x+1,y-2,6,2,d);
 px(x-8,y-29,16,17,'#6cc3ff');px(x-8,y-29,16,2,'#9bd8ff');px(x-1,y-29,2,12,'#fff');px(x+2,y-24,4,5,'#fff');px(x+3,y-23,2,1,'#ff6f9a');
 const u=o.shock;px(x-11,y+(u?-36:-28),3,u?10:13,'#6cc3ff');px(x+8,y+(u?-36:-28),3,u?10:13,'#6cc3ff');px(x-11,y+(u?-39:-16),3,3,'#f2b48c');px(x+8,y+(u?-39:-16),3,3,'#f2b48c');
 px(x-9,y-47,18,18,'#f2b48c');px(x-10,y-51,20,7,'#5b3423');px(x-10,y-46,3,7,'#5b3423');px(x+7,y-46,3,7,'#5b3423');px(x-4,y-53,10,2,'#5b3423');
 for(const q of[-6,2]){px(x+q,y-41,4,u?5:3,'#fff');px(x+q+(o.lk||1),y-40,2,u?3:2,d)}
 px(x-6,y-44+(u?-1:0),4,1,'#5b3423');px(x+2,y-44+(u?-1:0),4,1,'#5b3423');px(x-7,y-35,3,1,'#ef8f86');px(x+4,y-35,3,1,'#ef8f86');if(u)px(x-1,y-34,3,3,'#8a2c3b');else px(x-2,y-33,5,1,'#8a2c3b')}
function tree(x,y,c1,c2){px(x-2,y-14,4,14,'#7a4a35');for(const[a,b,w,h]of[[-12,-34,24,18],[-9,-39,18,28],[-15,-30,30,10]])px(x+a,y+b,w,h,c1);px(x-7,y-37,8,5,c2);px(x-12,y-29,5,5,c2);px(x+4,y-26,5,4,c2)}
function pixelWorld(t){const pan=Math.round(eio(P(t,16.75,17.2))*180);
 // שמיים בפסים
 ['#7fd8ff','#9be2fb','#bdebf5','#dff2ea','#ffeed6','#ffdcd0'].forEach((c,i)=>{px(0,i*36,180,37,c);if(i)for(let x=0;x<180;x+=2)px(x+(i%2),i*36-1,1,1,c)});
 for(let i=0;i<5;i++){const x=((i*61+t*5-pan*.3)%240+240)%240-30,y=112+R(i)*30-(i%2)*92;px(x,y,30,6,'#fff');px(x+5,y-4,17,5,'#fff');px(x+2,y+6,26,1,'#d6eef6')}
 for(let x=0;x<180;x+=2){const w=x+pan*.5;px(x,204+Math.round(S(w*.05)*8),2,60,'#a7e3b0');px(x,214+Math.round(S(w*.08+2)*5),2,60,'#7fd19a')}
 px(0,226,180,94,'#6cc77f');for(let i=0;i<90;i++){const x=((R(i)*400-pan)%400+400)%400;px(x,230+R(i*3)*88,2,1,i%3?'#58b26d':'#8fe09a');if(i%6===0){px(x,232+R(i*3)*80,1,1,'#fff');px(x+1,231+R(i*3)*80,1,1,'#ffd057')}}
 Q.save();Q.translate(-pan,0);
 // שביל + חופה
 for(let j=0;j<74;j++)px(90-16-j*.45,246+j,32+j*.9,1,j%8<4?'#ffb3c7':'#ffc6d5');
 tree(12,234,'#ff9fbd','#ffc3d6');tree(168,236,'#ff9fbd','#ffc3d6');tree(196,230,'#5cbf86','#8fe0a8');tree(352,234,'#ff9fbd','#ffc3d6');
 for(const x of[36,140]){px(x,166,4,80,'#fff');px(x+3,166,1,80,'#d9c5dd');for(let i=0;i<6;i++)px(x-1+(i%2)*2,172+i*13,4,3,['#ff6f9a','#ffd057','#ff8576'][i%3])}
 px(30,154,120,14,'#fff');px(30,154,120,3,'#ffe3ee');for(let i=0;i<10;i++){px(30+i*12,168,12,4,i%2?'#ffb3c7':'#fff');px(32+i*12,172,8,3,i%2?'#ffb3c7':'#fff')}
 for(let i=0;i<20;i++){px(29+i*6.2,150+(i%2)*3,5,5,['#ff6f9a','#ffd057','#ff8576','#c4a8ff'][i%4]);px(31+i*6.2,152+(i%2)*3,1,1,'#fff')}
 const f=Math.floor(t*6),h=q=>((f+q)%2)*2;
 probot(90,240,'yellow',{hop:h(1),happy:1,up:1});
 px(82,232,16,2,'#8a5a3a');
 probot(66,256,'teal',{bow:1,lk:1,love:1,hop:h(0)});probot(114,256,'coral',{veil:1,lk:-1,love:1,hop:h(0)});
 pmap(PH,87,192-(f%3),'#ff4d82');
 probot(38,288,'yellow',{hop:h(1),up:1,happy:1});probot(142,288,'teal',{hop:h(0),up:1,happy:1});probot(90,292,'lilac',{hop:h(1),happy:1});
 // עובד אנושי ליד שולחן
 px(214,262,64,5,'#c98b5e');px(214,267,64,3,'#97603f');px(218,270,4,24,'#97603f');px(270,270,4,24,'#97603f');px(222,246,24,16,'#4a4566');px(224,248,20,12,'#9be2fb');px(228,253,8,1,'#fff');px(228,256,12,1,'#fff');px(256,255,6,7,'#fff');px(262,257,2,3,'#fff');
 const got=t>17.55;human(304,296-(got?h(0):0),t,{shock:got,lk:got?1:0});
 Q.restore();
 // עלי כותרת
 for(let i=0;i<34;i++){const x=((R(i)*180+S(t*2+i)*8-pan*.6)%180+180)%180,y=(R(i*5)*320+t*38)%320;px(x,y,2,1+(i+f)%2,['#ff8fb0','#fff','#ffd057'][i%3])}
 // מעטפה עפה
 const e=P(t,17.05,17.55);if(e>0&&e<1){const x=L(-10,124,e),y=250-S(e*3.1)*34;px(x-9,y-6,18,12,'#6b1f3f');px(x-8,y-5,16,10,'#fff8e8');for(let i=0;i<7;i++){px(x-7+i,y-4+i*.6,1,1,'#d98fa8');px(x+7-i,y-4+i*.6,1,1,'#d98fa8')}pmap(PH,x-3,y-2,'#ff4d82');for(let i=1;i<5;i++)pmap(['#.#','###','.#.'],x-10-i*8,y+S(i+t*9)*4,'#ff8fb0')}}
// טקסט מפוקסל: מצויר קטן ומסונן לסף
function pixText(s,x,y,size,sc,fill,stroke,o={}){const fs=size/sc,c=pixText.c||(pixText.c=mk(400,120)),g=c.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,400,120);g.direction='rtl';g.textAlign='center';g.textBaseline='alphabetic';g.font=`900 ${fs}px ${RB}`;g.fillStyle='#fff';g.fillText(s,200,80);
 const im=g.getImageData(0,0,400,120),d=im.data,on=(i,j)=>i>=0&&j>=0&&i<400&&j<120&&d[(j*400+i)*4+3]>120;
 const pts=[];for(let j=0;j<120;j++)for(let i=0;i<400;i++)if(on(i,j))pts.push([i-200,j-80]);
 const ox=Math.round(x/sc)*sc,oy=Math.round(y/sc)*sc,q=o.sw??3;
 if(stroke){X.fillStyle=stroke;for(const[i,j]of pts)X.fillRect(ox+(i-q)*sc,oy+(j-q)*sc,(2*q+1)*sc,(2*q+1+(o.drop||0))*sc)}
 X.fillStyle=fill;for(const[i,j]of pts)X.fillRect(ox+i*sc,oy+j*sc,sc,sc)}
function panel(x,y,w,h,fill,edge){X.fillStyle=edge;X.fillRect(x+12,y,w-24,h);X.fillRect(x,y+12,w,h-24);X.fillStyle=fill;X.fillRect(x+18,y+12,w-36,h-24);X.fillRect(x+12,y+18,w-24,h-36)}
function s5(t){pixelWorld(t);X.imageSmoothingEnabled=false;{const k=eio(P(t,16.75,17.2)),w=L(144,180,k),h=w*16/9;X.drawImage(pc,L(18,0,k),L(54,0,k),w,h,0,0,W,H)}X.imageSmoothingEnabled=true;
 const st=(a)=>t>=a?Math.round((1-back(P(t,a,a+.25)))*8)*6:null;
 const l=[['ואז הזמינו',370,112,'#fff',15.15],['את העובד',500,112,'#fff',15.45],['לחתונה',660,162,'#ffe066',15.8]];
 for(const[s,y,z,c,a]of l){const d=st(a);if(d!=null)pixText(s,540,y+d,z,4,c,'#5a1c4e',{sw:3,drop:2})}
 const o=P(t,17.6,17.85);if(o>0){const h=Math.round(440*back(o)/12)*12,y=1010-h/2;panel(150,y,780,h,'#fff8e8','#5a1c4e');
  if(o>=1){pixText('הזמנה לחתונה',540,900,84,4,'#e2386f',null);
   const s='לכבוד: העובד האנושי',n=Math.floor(P(t,17.85,18.3)*s.length);if(n)pixText(s.slice(0,n),540,1000,62,3,'#3a1740',null);
   const pick=t>18.5&&Math.floor(t*8)%2;
   panel(560,1060,300,110,t>18.4?(pick?'#ffe066':'#4fd9c7'):'#ffd9e6','#5a1c4e');pixText('מגיע!',710,1134,60,3,'#3a1740',null);
   panel(220,1060,300,110,'#ffd9e6','#5a1c4e');pixText('רגע, מה?!',370,1134,54,3,'#3a1740',null)}}
 }
function mosaic(n){if(n<2)return;const w=Math.ceil(W/n),h=Math.ceil(H/n);B.globalCompositeOperation='copy';B.imageSmoothingEnabled=true;B.drawImage(cv,0,0,w,h);X.imageSmoothingEnabled=false;X.drawImage(buf,0,0,w,h,0,0,w*n,h*n);X.imageSmoothingEnabled=true}

// ---------- סצנה 6: כיבוי ----------
const TVX=540,TVY=1130;
function tvRoom(t,a){X.save();X.globalAlpha=a;X.fillStyle='#0a0b14';X.fillRect(0,0,W,H);
 let g=X.createRadialGradient(TVX,TVY,80,TVX,TVY,760);g.addColorStop(0,'#1f2440');g.addColorStop(1,'#07080f');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.fillStyle='#06070d';X.fillRect(0,1452,W,500);X.fillStyle='#1a1d33';X.fillRect(0,1452,W,6);
 X.strokeStyle='#2d3152';X.lineWidth=12;X.lineCap='round';for(const q of[-1,1]){X.beginPath();X.moveTo(TVX,840);X.lineTo(TVX+q*150,690);X.stroke();circ(X,TVX+q*150,690,13);X.fillStyle='#3b4069';X.fill()}
 for(const q of[-1,1]){X.beginPath();X.moveTo(TVX+q*200,1400);X.lineTo(TVX+q*250,1452);X.lineWidth=26;X.strokeStyle='#22253f';X.stroke()}
 rr(X,190,830,700,590,70);g=X.createLinearGradient(0,830,0,1420);g.addColorStop(0,'#3a3f66');g.addColorStop(1,'#1f2240');X.fillStyle=g;X.fill();
 rr(X,236,876,608,430,64);X.fillStyle='#0d0f1c';X.fill();
 rr(X,252,892,576,398,54);g=X.createRadialGradient(540,1090,30,540,1090,360);g.addColorStop(0,'#1c2b2e');g.addColorStop(1,'#090d12');X.fillStyle=g;X.fill();
 // צל אחרון של הזוג על הזכוכית
 X.save();rr(X,252,892,576,398,54);X.clip();X.globalAlpha=a*.3*(1-P(t,20.75,21.3));X.imageSmoothingEnabled=false;X.globalCompositeOperation='lighter';pixelWorld(16.2);X.drawImage(pc,36,200,108,75,252,892,576,400);X.imageSmoothingEnabled=true;X.restore();
 X.save();rr(X,252,892,576,398,54);X.clip();X.fillStyle='#ffffff0c';X.beginPath();X.moveTo(300,892);X.lineTo(470,892);X.lineTo(330,1290);X.lineTo(160,1290);X.fill();X.restore();
 X.fillStyle='#14162a';for(const x of[330,400]){circ(X,x,1362,22);X.fill()}
 const led=t<21.65&&(t<20.9||Math.floor(t*8)%2);if(led){X.shadowColor='#ff2f5a';X.shadowBlur=40}X.fillStyle=led?'#ff3d68':'#3a1a28';circ(X,740,1362,14);X.fill();X.restore()}
function s6(t){
 if(t<19.95){const f=Math.floor(t*30);
  if(t<19.62){s5(18.98);scan(.2);const v=P(t,19.0,19.32);if(t<19.32){glitch(.25+v*.9,f)}
   B.globalCompositeOperation='copy';B.drawImage(cv,0,0);const k=ei(P(t,19.3,19.6));X.fillStyle='#000';X.fillRect(0,0,W,H);
   const h=Math.max(10,H*(1-k)),w=W*(1+k*.1);X.save();X.filter=`brightness(${1+k*3})`;X.drawImage(buf,540-w/2,960-h/2,w,h);X.restore();
   if(k>.2){X.fillStyle=`rgba(255,255,255,${k*.9})`;X.shadowColor='#bff';X.shadowBlur=60;X.fillRect(0,960-h/2,W,h);X.shadowBlur=0}}
  else{X.fillStyle='#000';X.fillRect(0,0,W,H);const k=eo(P(t,19.62,19.82)),w=L(W,14,k),a=1-P(t,19.82,19.95);X.save();X.globalAlpha=a;X.shadowColor='#aef';X.shadowBlur=70;X.fillStyle='#fff';rr(X,540-w/2,953,w,14,7);X.fill();X.fill();X.restore()}
 }else{X.fillStyle='#000';X.fillRect(0,0,W,H);tvRoom(t,P(t,20.35,20.9)*(1-P(t,21.75,22)))}
 words(X,[{s:'OpenAI',size:170,t0:19.85},{s:'כיבתה אותם',size:142,t0:20.05,fill:'#ff8fa6'}],{t,y:275,fill:'#f2f4ff',stroke:'#000',sw:20});
 if(t>19.95){scan(.14);const f=Math.floor(t*30);if(t>20.05&&t<20.17||t>21.6&&t<21.7)glitch(.5,f)}}

// ---------- סצנה 7: לב בחושך ----------
function s7(t){X.fillStyle='#030307';X.fillRect(0,0,W,H);
 const u=t-22,ph=(u*1.15)%1,beat=Math.exp(-ph*7)+.7*Math.exp(-Math.abs(ph-.24)*16),on=cl(.28+beat*.9)*P(t,22.05,22.3);
 const y=1010;let g=X.createRadialGradient(540,y,10,540,y,560);g.addColorStop(0,`rgba(255,50,100,${.42*on})`);g.addColorStop(1,'rgba(255,50,100,0)');X.fillStyle=g;X.fillRect(0,0,W,H);
 // עיניים בחושך
 const e=P(t,23.55,23.7)*(t>24.32&&t<24.42?.08:1);if(e>0)for(const[x,c]of[[215,'#7ff5e5'],[865,'#ffb0a4']])for(const q of[-1,1]){X.save();X.translate(x+q*46,y+8);X.shadowColor=c;X.shadowBlur=36;X.fillStyle=c;X.beginPath();X.ellipse(0,0,22,30*e,0,0,TAU);X.fill();X.shadowBlur=0;X.fillStyle='#030307';const d=x<540?1:-1;if(e>.5){circ(X,d*8,2,11);X.fill();X.fillStyle='#fff';circ(X,d*8+4,-4,4);X.fill()}X.restore()}
 X.save();X.globalAlpha=.25+.75*on;X.shadowColor='#ff2f63';X.shadowBlur=70*on;heart(X,540,y,74*(1+beat*.16),'#ff3f70');X.restore();
 words(X,[{s:'חמוד',size:176,t0:22.25,fill:'#ffb3c8'},{s:'או מפחיד?',size:156,t0:22.75,fill:'#fff'}],{t,y:330,fill:'#fff',stroke:'#030307',sw:20});
 const k=P(t,23.1,23.4);if(k>0){X.save();X.translate(540,1330+Math.abs(S((t-23.1)*6))*42);X.scale(back(k),back(k));X.font='170px "Noto Color Emoji"';X.textAlign='center';X.textBaseline='middle';X.fillText('👇',0,0);X.restore()}
 vignette(.5);if(t<22.12)glitch(.5,Math.floor(t*30))}

function render(t){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.shadowBlur=0;X.filter='none';
 if(t<3)s1(t);else if(t<7)s2(t);else if(t<11)s3(t);
 else if(t<15){s4(t);const k=P(t,14.75,15);if(k>0)mosaic(Math.round(k*10)*6);
  if(t<11.3){const w=ei(P(t,11,11.3));B.globalCompositeOperation='copy';B.drawImage(cv,0,0);X.save();s3(10.98);heartPath(X,540,1200,20+w*2100);X.clip();X.drawImage(buf,0,0);X.restore()}}
 else if(t<19){s5(t);if(t<15.2)mosaic(Math.round((1-P(t,15,15.2))*10)*6)}
 else if(t<22)s6(t);else s7(t)}
const ready=Promise.all(['900 40px RbH','900 40px RbL','700 40px CoH','700 40px CoL','400 40px GvH','400 40px GvL'].map(f=>document.fonts.load(f,'אבA.'))).then(()=>{
 if(location.hash!=='#r'){const t0=performance.now();(function l(){render(((performance.now()-t0)/1000)%25);requestAnimationFrame(l)})()}return true});
