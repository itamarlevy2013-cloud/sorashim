// כתוביות RTL שקופות. node captions.js <outdir>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out=process.argv[2],F=path.join(__dirname,'../tiktok-video/fonts');
const b=f=>fs.readFileSync(path.join(F,f)).toString('base64');
// שם, מרכז אנכי, שורות (*מודגש*)
const C=[['c1',900,['מבחינתי,']],['c2',900,['טיפת גשם','היא *פצצה.*']],['c3',860,['ועכשיו מתחיל','לרדת גשם.']],['c4',860,['יש לי *דקה*','להגיע הביתה.']],
['c5',720,['אני הולכת','לפי *ריח.*']],['c6',960,['והמים','*מוחקים* אותו.']],['c7',860,['ואז השמיים']],['c8',860,['נהיים *שחורים.*']],['c9',860,['אבל אני לא חוזרת']],['c10',860,['*בידיים ריקות.*']],
['c11',960,['בפעם הבאה']],['c12',1500,['שתראה אותי...']],['c13',1430,['תסתכל איפה','*אתה דורך.*']]];
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});fs.mkdirSync(out,{recursive:true});
for(const[n,y,l]of C){await p.setContent(`<style>@font-face{font-family:R;src:url(data:font/woff2;base64,${b('rubik-hebrew-900-normal.woff2')});unicode-range:U+0590-05FF}@font-face{font-family:R;src:url(data:font/woff2;base64,${b('rubik-latin-900-normal.woff2')});unicode-range:U+0000-00FF}
body{margin:0;background:transparent}div{position:absolute;left:70px;right:70px;top:${y}px;transform:translateY(-50%);direction:rtl;text-align:center;font:900 118px/1.14 R;color:#fff;-webkit-text-stroke:14px rgba(0,0,0,.85);paint-order:stroke fill;text-shadow:0 8px 30px rgba(0,0,0,.8)}b{color:#ffd23f}</style><div>${l.join('<br>').replace(/\*(.+?)\*/g,'<b>$1</b>')}</div>`);
await p.evaluate(()=>document.fonts.ready);const w=await p.evaluate(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('div'));return r.getBoundingClientRect().width});
if(w>941)throw Error(n+' too wide '+w);await p.screenshot({path:`${out}/${n}.png`,omitBackground:true})}await br.close()})();
