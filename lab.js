let FONT='Montserrat,sans-serif',T=s=>s;
const $=i=>document.getElementById(i),{PI,sin,cos,sqrt,abs,min,max,hypot,atan2,random,floor}=Math,TAU=PI*2;
const clamp=(v,a,b)=>min(b,max(a,v)),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const f=(v,d=2)=>isFinite(v)?v.toFixed(d):'∞';
const cv=$('cv');let c=cv.getContext('2d');let W=1,H=1,A,B,INK,DIM,BG,LINE;
// drawing helpers
const circ=(x,y,r,col,stroke)=>{c.beginPath();c.arc(x,y,max(0,r),0,TAU);if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}};
const line=(pts,col,w=2,dash=[])=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])};
const txt=(s,x,y,col=INK,size=14,al='center',wt=600)=>{c.font=`${wt} ${size}px ${FONT}`;c.textAlign=al;c.fillStyle=col;c.fillText(T(s),x,y)};
const ball=(x,y,r,col)=>{circ(x,y,r,col);c.save();c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.clip();circ(x+r*.45,y+r*.45,r*1.15,'rgba(0,0,0,.28)');circ(x-r*.1,y-r*.1,r*.95,col);circ(x-r*.35,y-r*.4,r*.22,'rgba(255,255,255,.55)');c.restore()};
const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const stars=Array.from({length:110},()=>[random(),random(),random()*1.3+.3]);
const sky=()=>stars.forEach(([x,y,r])=>circ(x*W,y*H,r,'rgba(255,255,255,.55)'));
const R=(k,label,mn,mx,st,v,u='')=>({k,label,min:mn,max:mx,step:st,v,u});
const S=(k,label,opts,v=0)=>({k,label,opts,v});
const GR=[9.81,1.62,3.71,24.79],GN=['భూమి','చంద్రుడు','అంగారకుడు','గురుడు'];

const tempCol=T=>{const t=T/100;let r=t<=66?255:329.7*(t-60)**-.1332,g=t<=66?99.47*Math.log(t)-161.1:288.1*(t-60)**-.0755,b=t>=66?255:t<=19?0:138.5*Math.log(t-10)-305;return`rgb(${[r,g,b].map(v=>clamp(v,0,255)|0)})`};
const nmCol=n=>{let r=0,g=0,b=0;if(n<440){r=(440-n)/60;b=1}else if(n<490){g=(n-440)/50;b=1}else if(n<510){g=1;b=(510-n)/20}else if(n<580){r=(n-510)/70;g=1}else if(n<645){r=1;g=(645-n)/65}else r=1;return`rgb(${[r,g,b].map(v=>clamp(v,0,1)*255|0)})`};
const EL='హైడ్రోజన్,హీలియం,లిథియం,బెరీలియం,బోరాన్,కార్బన్,నైట్రోజన్,ఆక్సిజన్,ఫ్లోరిన్,నియాన్,సోడియం,మెగ్నీషియం,అల్యూమినియం,సిలికాన్,ఫాస్ఫరస్,సల్ఫర్,క్లోరిన్,ఆర్గాన్,పొటాషియం,కాల్షియం'.split(',');
const SY='H,He,Li,Be,B,C,N,O,F,Ne,Na,Mg,Al,Si,P,S,Cl,Ar,K,Ca'.split(',');
const ST=[[1,2],[3,4],[6,7],[9],[10,11],[12,13],[14,15],[16,17,18],[19],[20,21,22],[23],[24,25,26],[27],[28,29,30],[31],[32,33,34,36],[35,37],[36,38,40],[39,41],[40,42,43,44,46,48]];
const SALT=[['లిథియం Li','#ff2f4d',[610,671]],['సోడియం Na','#ffc21f',[589]],['పొటాషియం K','#c79bf2',[404,767]],['కాల్షియం Ca','#ff6a2a',[554,616,622,646]],['స్ట్రాన్షియం Sr','#f01818',[461,606,641,675]],['బేరియం Ba','#b9ec6a',[493,554,614]],['రాగి Cu','#2fd9a8',[511,515,522,578]]];
const RX=[{n:'నీరు',l:['H₂','O₂'],r:['H₂O'],a:{H:[2,0,2],O:[0,2,1]}},{n:'అమ్మోనియా',l:['N₂','H₂'],r:['NH₃'],a:{N:[2,0,1],H:[0,2,3]}},{n:'ఇనుము తుప్పు',l:['Fe','O₂'],r:['Fe₂O₃'],a:{Fe:[1,0,2],O:[0,2,3]}},{n:'మీథేన్ దహనం',l:['CH₄','O₂'],r:['CO₂','H₂O'],a:{C:[1,0,1,0],H:[4,0,0,2],O:[0,2,2,1]}},{n:'ప్రొపేన్ దహనం',l:['C₃H₈','O₂'],r:['CO₂','H₂O'],a:{C:[3,0,1,0],H:[8,0,0,2],O:[0,2,2,1]}}];
const PL=[['బుధుడు',.387,.2408,252.25,'#b9a79a',3],['శుక్రుడు',.723,.6152,181.98,'#efd9a7',5],['భూమి',1,1,100.46,'#6fb1ff',5],['అంగారకుడు',1.524,1.881,355.45,'#ee7a4f',4],['గురుడు',5.203,11.862,34.4,'#e0b48c',11],['శని',9.537,29.457,49.94,'#ecd8a0',9],['యురేనస్',19.19,84.01,313.23,'#a6e6e8',7],['నెప్ట్యూన్',30.07,164.8,304.88,'#6d8cff',7]];
const ph=p=>{const h=p.h=p.V+25,x=(.1*p.V-p.ca*25)/h;if(x>0){const oh=(x+sqrt(x*x+4e-14))/2;return 14+Math.log10(oh)}return -Math.log10((-x+sqrt(x*x+4e-14))/2)};
const bal=p=>{const r=RX[p.rx],k=[p.a,p.b,p.c,p.d],nl=r.l.length;return Object.entries(r.a).map(([e,m])=>{let L=0,Rr=0;m.forEach((v,i)=>i<nl?L+=v*k[i]:Rr+=v*k[i]);return[e,L,Rr]})};
const orb=p=>{const q=p.v*p.v/(29.78*29.78*p.M),e=abs(q-1),rp=q<1?q/(2-q):1,ra=q<2?(q<1?1:q/(2-q)):1/0;return{q,e,rp,ra,k:rp<.05?'నక్షత్రంలో పడుతుంది':q>=2?'తప్పించుకుంటుంది':e<.03?'వృత్తాకార కక్ష్య':'దీర్ఘవృత్త కక్ష్య'}};
const star=p=>{const m=p.m,L=m**3.5,T=clamp(5778*m**.505,2600,45000),life=min(1e4,10*m**-2.5),end=m<8?'శ్వేత మరుగుజ్జు':m<20?'న్యూట్రాన్ నక్షత్రం':'కృష్ణబిలం';return{L,T,life,end}};
const lens=p=>{const F=p.t?-p.f:p.f,v=1/(1/F-1/p.u);return{F,v:p.u===F?1/0:v,m:p.u===F?1/0:-v/p.u}};
const cover=(R1,r,d)=>{if(d>=R1+r)return 0;if(d<=abs(R1-r))return min(1,(r/R1)**2);const a=Math.acos(clamp((d*d+r*r-R1*R1)/(2*d*r),-1,1)),b=Math.acos(clamp((d*d+R1*R1-r*r)/(2*d*R1),-1,1));return(r*r*a+R1*R1*b-.5*sqrt(max(0,(-d+r+R1)*(d+r-R1)*(d-r+R1)*(d+r+R1))))/(PI*R1*R1)};
let off=document.createElement('canvas');

const X=[
{id:'pendulum',s:'phys',n:'లోలకం',line:'బంతిని లాగి వదులు. ఊగే సమయం దేని మీద ఆధారపడుతుందో చూడు.',
 c:[R('L','దారం పొడవు',.1,3,.01,1,' m'),R('ang','మొదటి కోణం',5,80,1,25,'°'),S('g','ఎక్కడ?',GN)],
 init(s,p){s.th=p.ang*PI/180;s.w=0;s.t=0;s.last=null;s.T=null},
 step(s,p,dt){if(s.drag)return;for(let i=0;i<8;i++){const o=s.th,h=dt/8;s.w-=GR[p.g]/p.L*sin(s.th)*h;s.th+=s.w*h;s.t+=h;if(o<0&&s.th>=0){if(s.last!=null)s.T=s.t-s.last;s.last=s.t}}},
 geo(p){return[W/2,36,(H-90)*(.3+.7*p.L/3)]},
 draw(s,p){const[x,y,l]=this.geo(p),bx=x+l*sin(s.th),by=y+l*cos(s.th);c.beginPath();c.arc(x,y,l,PI/2-p.ang*PI/180,PI/2+p.ang*PI/180);c.strokeStyle=LINE;c.lineWidth=2;c.stroke();line([[x,y],[x,y+l+20]],LINE,1,[5,6]);c.fillStyle=LINE;c.fillRect(x-34,y-10,68,10);line([[x,y],[bx,by]],B,3);glow(bx,by,70,'rgba(255,122,89,.35)');ball(bx,by,24,A)},
 drag(s,p,x,y){const[a,b]=this.geo(p);s.drag=1;set('ang',clamp(Math.round(abs(atan2(x-a,max(1,y-b)))*180/PI),5,80));s.th=atan2(x-a,max(1,y-b));s.w=0},drop(s){s.drag=0;s.last=s.T=null},
 read(s,p){return[['సూత్రం ప్రకారం',f(TAU*sqrt(p.L/GR[p.g]))+' s'],['కొలిచిన కాలం',s.T?f(s.T)+' s':'…'],['గురుత్వం',GR[p.g]+' m/s²']]},
 m:'చంద్రుడి మీద సరిగ్గా 4 సెకన్ల లోలకం తయారు చెయ్యి.',ok:(s,p)=>p.g==1&&abs(TAU*sqrt(p.L/1.62)-4)<.05,
 F:'T = 2π √(L / g)',why:'పొడవు పెరిగితే కాలం పెరుగుతుంది, గురుత్వం పెరిగితే తగ్గుతుంది. బంతి బరువు కాలాన్ని మార్చదు. సూత్రం చిన్న కోణాలకు సరిపోతుంది; కోణం పెద్దదైతే కొలిచిన కాలం కొంచెం ఎక్కువ వస్తుంది.'},

{id:'projectile',s:'phys',n:'ప్రక్షేపకం',line:'కోణం, వేగం మార్చి బంతిని 100 మీటర్ల లక్ష్యానికి కొట్టు.',
 c:[R('v','వేగం',5,50,.5,25,' m/s'),R('a','కోణం',10,85,1,60,'°'),S('g','ఎక్కడ?',GN)],acts:[['ప్రయోగించు',(s,p)=>{s.b={x:0,y:0,vx:p.v*cos(p.a*PI/180),vy:p.v*sin(p.a*PI/180),g:GR[p.g],pts:[[0,0]]};s.tr.push(s.b);if(s.tr.length>5)s.tr.shift()}]],
 init(s){s.tr=[];s.b=null;s.hit=null;X.find(x=>x.id=='projectile').acts[0][1](s,P)},
 step(s,p,dt){const b=s.b;if(!b)return;const sp=max(1,2*b.vy0/b.g/4||1);b.vy0??=b.vy;const h=dt*sp,y=b.y+b.vy*h-b.g*h*h/2;if(y<0){const t=(b.vy+sqrt(b.vy*b.vy+2*b.g*b.y))/b.g;b.x+=b.vx*t;b.y=0;s.hit=b.x;b.pts.push([b.x,0]);s.b=null}else{b.x+=b.vx*h;b.y=y;b.vy-=b.g*h;b.pts.push([b.x,y])}},
 draw(s,p){const a=p.a*PI/180,g=GR[p.g],rg=p.v**2*sin(2*a)/g,hh=(p.v*sin(a))**2/2/g,gy=H-44,k=min((W-70)/max(120,rg*1.08),(gy-60)/max(20,hh*1.05)),x0=30;
  c.fillStyle='#14205e';c.fillRect(0,gy,W,H);const st=[10,20,50,100,200,500,1000].find(v=>v*k>50)||2000;for(let m=0;m*k<W;m+=st){line([[x0+m*k,gy],[x0+m*k,gy+8]],DIM,2);txt(m+' m',x0+m*k,gy+26,DIM,13)}
  const tx=x0+100*k;circ(tx,gy,16,A);circ(tx,gy,10,INK);circ(tx,gy,5,A);
  s.tr.forEach((b,i)=>line(b.pts.map(q=>[x0+q[0]*k,gy-q[1]*k]),i==s.tr.length-1?B:LINE,i==s.tr.length-1?3:2,[2,6]));
  c.save();c.translate(x0,gy);c.rotate(-a);c.fillStyle=B;c.fillRect(0,-9,44,18);c.restore();circ(x0,gy,15,DIM);
  const b=s.tr.at(-1),q=b?.pts.at(-1);if(q){glow(x0+q[0]*k,gy-q[1]*k,40,'rgba(255,122,89,.5)');ball(x0+q[0]*k,gy-q[1]*k-8,10,A)}},
 read(s,p){const a=p.a*PI/180,g=GR[p.g];return[['పడిన దూరం',s.hit==null?'…':f(s.hit,1)+' m'],['గరిష్ఠ ఎత్తు',f((p.v*sin(a))**2/2/g,1)+' m'],['గాలిలో సమయం',f(2*p.v*sin(a)/g,1)+' s']]},
 m:'బంతి 100 m లక్ష్యానికి 2 m లోపల పడాలి.',ok:s=>s.hit!=null&&abs(s.hit-100)<=2,
 F:'R = v² sin(2θ) / g',why:'అడ్డంగా వేగం మారదు, నిలువుగా గురుత్వం లాగుతుంది. అందుకే దారి పారాబోలా. గాలి నిరోధం లేనప్పుడు 45° దగ్గర అత్యధిక దూరం వస్తుంది. 30°, 60° ఒకే దూరం ఇస్తాయి.'},

{id:'waves',s:'phys',n:'తరంగాలు',line:'రెండు అలల మూలాలు కలిసినప్పుడు వెలుగు, చీకటి పట్టీలు ఎలా వస్తాయో చూడు.',
 c:[R('l','తరంగదైర్ఘ్యం λ',1,4,.1,1.6,' cm'),R('d','మూలాల మధ్య దూరం',2,12,.5,8,' cm'),S('n','మూలాలు',['రెండు','ఒకటి'])],
 init(s){s.t=0;s.key=''},step(s,p,dt){s.t+=dt},
 draw(s,p){const w=150,h=max(40,Math.round(w*H/W)),key=[w,h,p.d].join(),D=40,sw=W>0?w*.8:0,cm=sw/30;if(s.key!=key){s.key=key;off.width=w;off.height=h;s.im=off.getContext('2d').createImageData(w,h);s.r1=new Float32Array(w*h);s.r2=new Float32Array(w*h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){s.r1[i]=hypot(x-4,y-h/2-p.d*cm/2)/cm;s.r2[i]=hypot(x-4,y-h/2+p.d*cm/2)/cm}}
  const k=TAU/p.l,o=s.im.data,wt=s.t*5;for(let i=0;i<w*h;i++){let v=sin(k*s.r1[i]-wt);v=p.n?v*.8:(v+sin(k*s.r2[i]-wt))/2;const q=i*4,u=v*.5+.5;o[q]=8+u*u*u*150;o[q+1]=10+u*u*205;o[q+2]=60+u*195;o[q+3]=255}
  const ox=off.getContext('2d');ox.putImageData(s.im,0,0);c.imageSmoothingEnabled=true;c.drawImage(off,0,0,W,H);const X0=W*(4+sw)/w,pc=cm*W/w;c.fillStyle=BG;c.fillRect(X0,0,W,H);const pts=[];for(let y=0;y<=H;y+=2){const yy=(y-H/2)/pc,a=hypot(30,yy-p.d/2),b=hypot(30,yy+p.d/2),I=p.n?.6:cos(k*(a-b)/2)**2;c.fillStyle=`rgba(120,225,255,${I})`;c.fillRect(X0,y,10,2);pts.push([X0+14+I*(W-X0-24),y])}line(pts,B,2);
  const sy=p.n?[p.d/2]:[-p.d/2,p.d/2];sy.forEach(y=>ball(4*W/w,H/2+y*pc,9,INK));txt('తెర',X0+8,H-12,INK,14,'left')},
 read(s,p){return[['పట్టీల మధ్య దూరం',p.n?'లేదు':f(p.l*30/p.d,1)+' cm'],['తెర దూరం','30 cm']]},
 m:'వెలుగు పట్టీల మధ్య దూరం 10 cm చెయ్యి.',ok:(s,p)=>!p.n&&abs(p.l*30/p.d-10)<.3,
 F:'y = λD / d',why:'రెండు అలల శిఖరాలు కలిస్తే వెలుగు, శిఖరం లోయ కలిస్తే చీకటి. మూలాలు దగ్గరైతే పట్టీలు వెడల్పు అవుతాయి. ఈ సూత్రం తెర దూరంగా ఉన్నప్పటి ఉజ్జాయింపు.'},

{id:'lens',s:'phys',n:'కటకం',line:'వస్తువును కటకం ముందు జరిపి ప్రతిబింబం ఎక్కడ పడుతుందో చూడు.',
 c:[R('u','వస్తువు దూరం',5,60,1,45,' cm'),R('f','నాభ్యంతరం',5,20,1,12,' cm'),S('t','కటకం',['కుంభాకార','పుటాకార'])],
 init(){},step(){},
 draw(s,p){const cx=W/2,cy=H*.52,k=(W/2-10)/65,h=min(60,H*.17),{F,v}=lens(p),ox=cx-p.u*k;line([[0,cy],[W,cy]],LINE,1);c.beginPath();const lh=H*.36,b=p.t?-12:16;c.moveTo(cx-(p.t?16:0),cy-lh);c.quadraticCurveTo(cx-b-(p.t?-4:6),cy,cx-(p.t?16:0),cy+lh);c.lineTo(cx+(p.t?16:0),cy+lh);c.quadraticCurveTo(cx+b+(p.t?-4:6),cy,cx+(p.t?16:0),cy-lh);c.fillStyle='rgba(255,208,168,.35)';c.fill();c.strokeStyle=B;c.lineWidth=2;c.stroke();
  [-2,-1,1,2].forEach(n=>{const x=cx+n*p.f*k;circ(x,cy,4,DIM);txt(abs(n)==2?'2F':'F',x,cy+22,DIM,13)});
  const ar=(x,hh,col,d)=>{line([[x,cy],[x,cy-hh]],col,4,d);const g=hh>0?1:-1,t=min(10,abs(hh));line([[x-t*.7,cy-hh+g*t],[x,cy-hh],[x+t*.7,cy-hh+g*t]],col,4)};
  const y0=cy-h,far=W,s1=h/(F*k),s2=h/(p.u*k);line([[ox,y0],[cx,y0],[cx+far,y0+s1*far]],A,2);line([[ox,y0],[cx+far,cy+s2*far]],INK,2);
  if(v<0){line([[cx,y0],[cx+v*k,y0+s1*v*k]],A,2,[5,6]);line([[ox,y0],[cx+v*k,cy+s2*v*k]],INK,2,[5,6])}
  ar(ox,h,A);if(isFinite(v))ar(cx+v*k,-h*v/p.u,B,v<0?[6,5]:[]);txt('వస్తువు',clamp(ox,30,W-30),y0-10,A,14)},
 drag(s,p,x){set('u',clamp(Math.round((W/2-x)/((W/2-10)/65)),5,60))},
 read(s,p){const{v,m}=lens(p);return[['ప్రతిబింబం దూరం',isFinite(v)?f(v,1)+' cm':'అనంతం'],['ఆవర్ధనం',isFinite(m)?f(m)+'×':'∞'],['రకం',!isFinite(v)?'ఏర్పడదు':v>0?'నిజ, తలకిందులు':'మిథ్యా, నిటారు']]},
 m:'వస్తువుకు సమాన పరిమాణంలో తలకిందుల ప్రతిబింబం తీసుకురా.',ok:(s,p)=>abs(lens(p).m+1)<.02,
 F:'1/f = 1/v + 1/u',why:'ఇక్కడ u, v కటకం నుండి దూరాలు. కుంభాకార కటకం కిరణాలను ఒకచోటికి చేరుస్తుంది. వస్తువు 2F దగ్గర ఉంటే సమాన ప్రతిబింబం. F లోపలికి తెస్తే అది భూతద్దంలా పనిచేస్తుంది.'},

{id:'circuit',s:'phys',n:'విద్యుత్ వలయం',line:'రెండు బల్బులను శ్రేణిలో, సమాంతరంగా కలిపి కాంతి తేడా చూడు.',
 c:[R('V','బ్యాటరీ',1,24,1,12,' V'),R('r1','బల్బు 1 నిరోధం',2,50,1,10,' Ω'),R('r2','బల్బు 2 నిరోధం',2,50,1,20,' Ω'),S('t','కలిపే పద్ధతి',['శ్రేణి','సమాంతరం'])],
 cur:p=>p.t?[p.V/p.r1,p.V/p.r2]:[p.V/(p.r1+p.r2),p.V/(p.r1+p.r2)],init(s){s.q=[0,0]},step(s,p,dt){this.cur(p).forEach((i,n)=>s.q[n]+=dt*min(300,i*70))},
 draw(s,p){const I=this.cur(p),l=W*.12,r=W*.88,t=H*.24,b=H*.84,m=H*.54,bulbs=p.t?[[W/2,t],[W/2,m]]:[[W*.34,t],[W*.68,t]],loops=p.t?[[[l,b],[l,t],[r,t],[r,b],[l,b]],[[l,b],[l,m],[r,m],[r,b],[l,b]]]:[[[l,b],[l,t],[r,t],[r,b],[l,b]]];
  loops.forEach(q=>line(q,LINE,5));loops.forEach((q,n)=>{const L=q.slice(1).map((a,i)=>hypot(a[0]-q[i][0],a[1]-q[i][1])),T=L.reduce((a,b)=>a+b);for(let d=s.q[n]%34;d<T;d+=34){let e=T-d,i=0;while(i<3&&e>L[i])e-=L[i++];const u=e/L[i];circ(q[i][0]+(q[i+1][0]-q[i][0])*u,q[i][1]+(q[i+1][1]-q[i][1])*u,4,B)}});
  bulbs.forEach(([x,y],n)=>{const pw=I[n]**2*[p.r1,p.r2][n],a=clamp(sqrt(pw/30),.03,1);glow(x,y,50+a*90,`rgba(255,200,120,${a})`);circ(x,y,24,BG);circ(x,y,24,`rgba(255,214,140,${a})`);circ(x,y,24,B,2);txt('బల్బు '+(n+1),x,y+46,INK,14);txt(f(pw,1)+' W',x,y-32,A,15)});
  c.fillStyle=BG;c.fillRect(W/2-14,b-24,28,48);line([[W/2-12,b-22],[W/2-12,b+22]],A,4);line([[W/2+12,b-12],[W/2+12,b+12]],A,8);txt(p.V+' V',W/2,b-30,INK,15)},
 read(s,p){const I=this.cur(p),T=p.t?I[0]+I[1]:I[0];return[['మొత్తం కరెంట్',f(T)+' A'],['మొత్తం నిరోధం',f(p.V/T,1)+' Ω'],['మొత్తం సామర్థ్యం',f(p.V*T,1)+' W']]},
 m:'సమాంతర వలయంలో మొత్తం కరెంట్ 1 A తీసుకురా.',ok:(s,p)=>p.t==1&&abs(p.V/p.r1+p.V/p.r2-1)<.02,
 F:'V = I R,  P = I² R',why:'శ్రేణిలో ఒకే కరెంట్ రెండు బల్బుల గుండా వెళ్తుంది, వోల్టేజ్ పంచుకుంటాయి. సమాంతరంలో రెండింటికీ పూర్తి వోల్టేజ్ వస్తుంది. ఇంట్లో వైరింగ్ సమాంతరంగా ఉండేది అందుకే. చుక్కలు ఎలక్ట్రాన్లు; నిజంగా ఇవి చాలా నెమ్మదిగా కదులుతాయి.'},

{id:'atom',s:'chem',n:'పరమాణువు',line:'ప్రోటాన్లు, న్యూట్రాన్లు, ఎలక్ట్రాన్లు కలిపి మూలకం తయారు చెయ్యి.',
 c:[R('p','ప్రోటాన్లు',1,20,1,6),R('n','న్యూట్రాన్లు',0,28,1,6),R('e','ఎలక్ట్రాన్లు',0,20,1,6)],init(s){s.t=0},step(s,p,dt){s.t+=dt},
 draw(s,p){const x=W/2,y=H/2,M=min(W,H)/2-16,N=p.p+p.n,r=min(8,M*.05+2);glow(x,y,M,'rgba(127,227,207,.16)');for(let i=N-1;i>=0;i--){const a=i*2.39996,d=r*1.05*sqrt(i),pr=floor((i+1)*p.p/N)>floor(i*p.p/N);ball(x+d*cos(a),y+d*sin(a),r,pr?'#ff7d6b':'#b7c9c4')}
  let e=p.e;[2,8,8,2].forEach((cap,i)=>{const k=min(e,cap);e-=k;if(!k)return;const R1=M*(.46+i*.18);circ(x,y,R1,LINE,1.5);for(let j=0;j<k;j++){const a=j/k*TAU+s.t*(1-.2*i)*(i%2?-1:1);glow(x+R1*cos(a),y+R1*sin(a),16,'rgba(216,243,90,.5)');circ(x+R1*cos(a),y+R1*sin(a),5.5,A)}});txt(SY[p.p-1],16,52,A,44,'left',800);txt('ప్రోటాన్',16,H-34,'#ff9c8d',14,'left');txt('న్యూట్రాన్',16,H-14,'#b7c9c4',14,'left')},
 read(s,p){const q=p.p-p.e;return[['మూలకం',EL[p.p-1]],['ద్రవ్యరాశి సంఖ్య',p.p+p.n],['ఆవేశం',q?abs(q)+(q>0?'+':'−'):'0'],['కేంద్రకం',ST[p.p-1].includes(p.p+p.n)?'స్థిరం':'అస్థిరం']]},
 m:'ఉప్పులో ఉండే Na⁺ అయాన్ తయారు చెయ్యి. కేంద్రకం స్థిరంగా ఉండాలి.',ok:(s,p)=>p.p==11&&p.n==12&&p.e==10,
 F:'ద్రవ్యరాశి సంఖ్య = p + n',why:'ప్రోటాన్ల సంఖ్యే మూలకాన్ని నిర్ణయిస్తుంది. న్యూట్రాన్లు మారితే ఐసోటోపు, ఎలక్ట్రాన్లు మారితే అయాన్. బొమ్మ బోర్ నమూనా; నిజంగా ఎలక్ట్రాన్లు మేఘాల్లా ఉంటాయి, కేంద్రకం ఇంకా చాలా చిన్నది.'},

{id:'titration',s:'chem',n:'pH టైట్రేషన్',line:'ఆమ్లంలో క్షారం చుక్కలు వేసి రంగు మారే క్షణాన్ని పట్టుకో.',
 c:[R('V','కలిపిన NaOH',0,50,.1,5,' mL'),R('ca','HCl గాఢత',.05,.18,.01,.1,' M'),S('i','సూచిక',['ఫినాల్ఫ్తలీన్','మిథైల్ ఆరెంజ్','బ్రోమోథైమాల్ బ్లూ'])],acts:[['చుక్కలు వదులు / ఆపు',s=>s.on=!s.on]],
 init(s){s.on=false;s.y=0},step(s,p,dt){if(s.on){s.y=(s.y+dt*2)%1;s.acc=(s.acc||0)+dt*1.5;if(s.acc>=.1){const k=floor(s.acc*10)/10;s.acc-=k;set('V',min(50,Math.round((p.V+k)*10)/10));if(p.V>=50)s.on=false}}},
 col(p){const x=ph(p),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1));const q=p.i==0?mix([225,245,240,.25],[255,60,150,.85],(x-8.2)/1.8):p.i==1?mix([240,50,40,.85],[255,205,40,.85],(x-3.1)/1.3):mix([250,215,40,.85],[40,110,235,.9],(x-6)/1.6);return`rgba(${q[0]|0},${q[1]|0},${q[2]|0},${q[3]})`},
 draw(s,p){const x=W*.24,b=H-22,w=min(W*.19,90),top=H*.48;c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(x-9,14,18,H*.3);c.fillStyle='rgba(127,227,207,.6)';c.fillRect(x-7,14+H*.28*p.V/50,14,H*.3-H*.28*p.V/50);line([[x,14+H*.3],[x,14+H*.36]],INK,4);if(s.on)circ(x,H*.4+s.y*(b-H*.6),4,B);
  const fl=()=>{c.beginPath();c.moveTo(x-16,top);c.lineTo(x-16,top+(b-top)*.3);c.lineTo(x-w,b-8);c.quadraticCurveTo(x-w,b,x-w+10,b);c.lineTo(x+w-10,b);c.quadraticCurveTo(x+w,b,x+w,b-8);c.lineTo(x+16,top+(b-top)*.3);c.lineTo(x+16,top)};c.save();fl();c.clip();c.fillStyle=this.col(p);c.fillRect(x-w,b-(b-top)*(.3+.35*p.V/50),2*w,H);c.restore();fl();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
  const gx=W*.54,gw=W*.4,gy=66,gh=H-112,px=v=>gx+v/50*gw,py=v=>gy+gh-v/14*gh;[0,7,14].forEach(v=>{line([[gx,py(v)],[gx+gw,py(v)]],LINE,1);txt(v,gx-8,py(v)+5,DIM,13,'right')});txt('pH',gx-8,gy-14,DIM,13,'right');txt('NaOH mL',gx+gw/2,H-14,DIM,13);const q=[];for(let v=0;v<=50;v+=.25)q.push([px(v),py(ph({...p,V:v}))]);line(q,B,3);circ(px(p.V),py(ph(p)),8,A)},
 read(s,p){const x=ph(p);return[['pH',f(x)],['ద్రావణం',x<6.9?'ఆమ్లం':x>7.1?'క్షారం':'తటస్థం'],['తటస్థ బిందువు',f(p.ca*250,1)+' mL']]},
 m:'ద్రావణాన్ని సరిగ్గా తటస్థం చెయ్యి: pH 7.',ok:(s,p)=>abs(ph(p)-7)<.3,
 F:'HCl + NaOH → NaCl + H₂O',why:'ఫ్లాస్క్‌లో 25 mL ఆమ్లం, బ్యూరెట్‌లో 0.1 M క్షారం ఉంది. తటస్థ బిందువు దగ్గర ఒక్క చుక్క కూడా pH ని ఒక్కసారిగా పెంచుతుంది. అందుకే వక్రరేఖ అక్కడ నిలువుగా లేస్తుంది.'},

{id:'gas',s:'chem',n:'వాయు అణువులు',line:'వేడి, ఘనపరిమాణం మార్చి అణువులు గోడలను ఎంత గట్టిగా కొడతాయో చూడు.',
 c:[R('T','ఉష్ణోగ్రత',100,600,10,300,' K'),R('V','ఘనపరిమాణం',8,25,.5,20,' L'),R('N','వాయువు',.2,1.5,.1,.8,' mol')],
 init(s,p){s.a=[];s.T=p.T;s.P=null;s.im=0;s.tt=0},
 step(s,p,dt){const G=()=>sqrt(-2*Math.log(1-random()))*cos(TAU*random()),n=Math.round(p.N*100);while(s.a.length<n)s.a.push([random()*p.V,random()*14,G()*.7*sqrt(p.T),G()*.7*sqrt(p.T)]);s.a.length=n;if(s.T!=p.T||s.n!=n){for(const j of[2,3]){const k=sqrt(.49*p.T/(s.a.reduce((m,q)=>m+q[j]*q[j],0)/n));s.a.forEach(q=>q[j]*=k)}s.T=p.T;s.n=n}let im=0;s.a.forEach(q=>{q[0]+=q[2]*dt;q[1]+=q[3]*dt;if(q[0]<0){q[0]=-q[0];q[2]=abs(q[2])}if(q[0]>p.V){im+=2*abs(q[2]);q[0]=max(0,2*p.V-q[0]);q[2]=-abs(q[2])}if(q[1]<0){q[1]=-q[1];q[3]=abs(q[3])}if(q[1]>14){q[1]=28-q[1];q[3]=-abs(q[3])}q[0]=clamp(q[0],0,p.V);q[1]=clamp(q[1],0,14)});const inst=im/dt*.08206/(100*.49);s.P=s.P==null?p.N*.08206*p.T/p.V:s.P+(inst-s.P)*min(1,dt/3)},
 draw(s,p){const x=20,y=62,w=W-60,h=H-84,k=w/25,pw=p.V*k;c.fillStyle='#101a55';c.fillRect(x,y,pw,h);line([[W,y],[x,y],[x,y+h],[W,y+h]],DIM,4);const hot=(p.T-100)/500;glow(x+pw/2,y+h,h,`rgba(255,110,60,${hot*.4})`);const col=`rgb(${127+hot*128|0},${227-hot*90|0},${207-hot*130|0})`;s.a.forEach(q=>circ(x+5+q[0]/p.V*(pw-10),y+6+q[1]/14*(h-12),4.5,col));c.fillStyle=A;c.fillRect(x+pw,y+3,14,h-6);c.fillStyle=DIM;c.fillRect(x+pw+14,y+h/2-6,W,12)},
 read(s,p){return[['పీడనం PV=nRT',f(p.N*.08206*p.T/p.V)+' atm'],['కొలిచిన పీడనం',s.P==null?'…':f(s.P)+' atm'],['సెల్సియస్',f(p.T-273.15,0)+' °C']]},
 m:'పీడనాన్ని 2 atm కి తీసుకురా.',ok:(s,p)=>abs(p.N*.08206*p.T/p.V-2)<.04,
 F:'P V = n R T',why:'పీడనం అంటే అణువులు గోడను కొట్టే దెబ్బల మొత్తం. వేడి పెరిగితే వేగం, పెట్టె చిన్నదైతే దెబ్బల సంఖ్య పెరుగుతాయి. కొలిచిన విలువ కుడి గోడకు తగిలే దెబ్బల నుండి వస్తుంది, అందుకే కొంచెం ఊగుతుంది.'},

{id:'flame',s:'chem',n:'మంట పరీక్ష',line:'ఎడమ మంటలో రహస్య లోహం ఉంది. కుడి మంటతో పోల్చి కనిపెట్టు.',
 c:[S('m','నీ పరీక్ష లోహం',SALT.map(q=>q[0]),1)],acts:[['కొత్త రహస్య నమూనా',s=>{let n;do n=floor(random()*7);while(n==s.h||n==P.m);s.h=n;s.ans=0;s.res=''}],['ఇదే జవాబు',(s,p)=>{s.ans=s.h==p.m;s.res=s.ans?'సరైంది':'కాదు'}]],
 init(s,p){s.t=0;s.h=[0,3,4,5,6][floor(random()*5)];s.ans=0;s.res=''},step(s,p,dt){s.t+=dt},
 flame(s,x,i,lab){const q=SALT[i],b=H*.62,h=H*.4;c.fillStyle=DIM;c.fillRect(x-10,b,20,H*.1);c.fillRect(x-30,b+H*.1,60,7);glow(x,b-h*.4,h*.8,q[1]+'66');[[1,q[1]],[.62,'#ffffffaa'],[.35,'#5fa8ff']].forEach(([k,col],j)=>{const w=24*k+4,t=h*k*(1+.06*sin(s.t*11+j+x)),sw=6*sin(s.t*7+x+j);c.beginPath();c.moveTo(x-9*k,b);c.bezierCurveTo(x-w*1.6,b-t*.4,x-w*.3+sw,b-t*.7,x+sw,b-t);c.bezierCurveTo(x+w*.3+sw,b-t*.7,x+w*1.6,b-t*.4,x+9*k,b);c.fillStyle=col;c.fill()});txt(lab,x,H*.79,INK,15);const sx=x-W*.2,sw=W*.4,sy=H*.82;c.fillStyle='#000';c.fillRect(sx,sy,sw,H*.11);q[2].forEach(n=>{c.fillStyle=nmCol(n);c.fillRect(sx+(n-390)/(780-390)*sw-1.5,sy,3,H*.11)})},
 draw(s,p){this.flame(s,W*.25,s.h,'రహస్యం');this.flame(s,W*.75,p.m,SALT[p.m][0]);txt('వర్ణపట రేఖలు',W/2,H-6,DIM,13)},
 read(s,p){return[['నీ లోహం',SALT[p.m][0]],['ప్రధాన రేఖలు',SALT[p.m][2].slice(0,2).join(', ')+' nm'],['ఫలితం',s.res||'…']]},
 m:'రహస్య లోహాన్ని కనిపెట్టి "ఇదే జవాబు" నొక్కు.',ok:s=>!!s.ans,
 F:'E = h c / λ',why:'వేడికి ఎలక్ట్రాన్లు పై స్థాయికి ఎగిరి, కిందికి దిగేటప్పుడు ప్రత్యేక రంగు కాంతి ఇస్తాయి. ప్రతి లోహానికి సొంత రేఖలు ఉంటాయి. బాణసంచా రంగులు ఇలాగే వస్తాయి. రేఖలు ముఖ్యమైనవి మాత్రమే, ఉజ్జాయింపు స్థానాల్లో ఉన్నాయి.'},

{id:'balance',s:'chem',n:'సమీకరణ తుల్యత',line:'రెండు వైపులా పరమాణువులు సమానం అయ్యేలా సంఖ్యలు మార్చు.',
 c:[S('rx','చర్య',RX.map(r=>r.n)),R('a','1వ పదార్థం',1,8,1,1),R('b','2వ పదార్థం',1,8,1,1),R('c','3వ పదార్థం',1,8,1,1),R('d','4వ పదార్థం (ఉంటే)',1,8,1,1)],init(s){s.tl=0},
 step(s,p,dt){const d=bal(p).reduce((a,[,l,r])=>a+r-l,0);s.tl+=(clamp(d*.03,-.22,.22)-s.tl)*min(1,dt*5)},
 draw(s,p){const r=RX[p.rx],k=[p.a,p.b,p.c,p.d],n=r.l.length,fm=(q,o)=>q.map((m,i)=>(k[o+i]>1?k[o+i]+' ':'')+m).join(' + '),cx=W/2,cy=H*.36,L=W*.27,B1=bal(p);txt(fm(r.l,0)+' → '+fm(r.r,n),cx,H-18,INK,min(24,W/17),'center',800);
  line([[cx,cy],[cx,H*.8]],DIM,6);line([[cx-50,H*.8],[cx+50,H*.8]],DIM,8);const dx=L*cos(s.tl),dy=L*sin(s.tl);line([[cx-dx,cy-dy],[cx+dx,cy+dy]],B,6);circ(cx,cy,9,A);const cols=['#ff7d6b','#7fe3cf','#d8f35a'];[-1,1].forEach((g,z)=>{const x=cx+g*dx,y=cy+g*dy,py=y+H*.27;line([[x-L*.6,py],[x,y],[x+L*.6,py]],DIM,2);line([[x-L*.7,py],[x+L*.7,py]],B,5);let i=0;const per=max(4,floor(L*1.2/13));B1.forEach((q,e)=>{for(let j=0;j<q[1+z];j++,i++)ball(x-L*.58+(i%per)*13+6,py-9-floor(i/per)*13,6,cols[e])})});B1.forEach(([e],i)=>{circ(22+i*52,30,7,cols[i]);txt(e,34+i*52,35,INK,15,'left')})},
 read(s,p){return bal(p).map(([e,l,r])=>[e+' పరమాణువులు',l+(l==r?' = ':' ≠ ')+r])},
 m:'ప్రొపేన్ దహనం సమీకరణాన్ని తుల్యం చెయ్యి.',ok:(s,p)=>p.rx==4&&bal(p).every(q=>q[1]==q[2]),
 F:'ముందు పరమాణువులు = తర్వాత పరమాణువులు',why:'రసాయన చర్యలో పరమాణువులు పుట్టవు, మాయం కావు; కేవలం కొత్తగా కలుస్తాయి. ముందు కార్బన్, తర్వాత హైడ్రోజన్, చివరికి ఆక్సిజన్ సరిచేస్తే సులువు.'},

{id:'solar',s:'space',n:'సౌర కుటుంబం',line:'గ్రహాలు ఈరోజు ఉన్న చోటు నుండి మొదలై కదులుతాయి. వేగం పెంచి చూడు.',
 c:[R('v','కాల వేగం',0,5,.05,.2,' సం/సె'),S('i','గ్రహం',PL.map(q=>q[0]),2)],init(s){s.y=0;s.y0=(Date.now()-Date.UTC(2000,0,1,12))/31557600000},step(s,p,dt){s.y+=p.v*dt},
 draw(s,p){sky();const x=W/2,y=H/2,M=min(W,H*1.5)/2-14,sq=min(1,(H/2-14)/M);glow(x,y,70,'rgba(255,200,110,.8)');ball(x,y,12,'#ffd27a');PL.forEach((q,i)=>{const r=M*(.13+.87*((q[1]**.42-.387**.42)/(30.07**.42-.387**.42))),a=-(q[3]*PI/180+TAU*(s.y0+s.y)/q[2]);c.beginPath();c.ellipse(x,y,r,r*sq,0,0,TAU);c.strokeStyle=i==p.i?A:LINE;c.lineWidth=i==p.i?2:1;c.stroke();const a1=x+r*cos(a),b=y+r*sq*sin(a);ball(a1,b,q[5],q[4]);if(i==5){c.beginPath();c.ellipse(a1,b,16,5,-.3,0,TAU);c.strokeStyle=q[4];c.lineWidth=2;c.stroke()}if(i==p.i)txt(q[0],clamp(a1,40,W-40),b-18,A,15)})},
 read(s,p){const q=PL[p.i];return[['సూర్యుడి నుండి',f(q[1]*149.6,0)+' M km'],['ఒక చుట్టు',q[2]<1.5?f(q[2]*365.25,0)+' రోజులు':f(q[2],1)+' సం'],['గడిచిన కాలం',f(s.y,1)+' సం']]},
 m:'నెప్ట్యూన్ ఒక పూర్తి చుట్టు పూర్తి చేసే వరకు కాలాన్ని నడిపించు (164.8 సం).',ok:s=>s.y>=164.8,
 F:'T² = a³  (సంవత్సరాలు, AU)',why:'ఇది కెప్లర్ మూడో నియమం: దూరం పెరిగితే గ్రహం నెమ్మదిగా తిరుగుతుంది. తెరపై పట్టేలా దూరాలను కుదించాం, గ్రహాల పరిమాణాలను పెంచాం. కక్ష్యలను వృత్తాలుగా తీసుకున్నాం కాబట్టి స్థానాలు ఉజ్జాయింపు.'},

{id:'orbit',s:'space',n:'గురుత్వ కక్ష్య',line:'గ్రహాన్ని నక్షత్రం పక్కన విసురు. పడుతుందా, తిరుగుతుందా, పారిపోతుందా?',
 c:[R('v','విసిరే వేగం',4,70,.5,24,' km/s'),R('M','నక్షత్ర ద్రవ్యరాశి',.5,3,.1,1,' సూర్యులు')],acts:[['ప్రయోగించు',s=>s.go(P)]],
 init(s,p){s.go=q=>Object.assign(s,{x:1,y:0,vx:0,vy:q.v/4.7405,m:q.M,o:orb(q),tr:[[1,0]],dead:0});s.go(p)},
 step(s,p,dt){if(s.dead)return;const G=4*PI*PI*s.m,n=60,h=dt/4/n;for(let i=0;i<n;i++){let r=hypot(s.x,s.y);if(r<.05){s.dead=1;break}let a=-G/r**3;s.vx+=a*s.x*h/2;s.vy+=a*s.y*h/2;s.x+=s.vx*h;s.y+=s.vy*h;r=hypot(s.x,s.y);a=-G/r**3;s.vx+=a*s.x*h/2;s.vy+=a*s.y*h/2}s.tr.push([s.x,s.y]);if(s.tr.length>900)s.tr.shift();if(hypot(s.x,s.y)>12)s.dead=1},
 draw(s,p){sky();const ra=min(4,s.o.ra),k=min(W/2-20,H/2-16)/max(1.15,ra),x=W/2,y=H/2,q=tempCol(clamp(5778*s.m**.505,3000,12000));circ(x,y,k,LINE,1);line(s.tr.map(t=>[x+t[0]*k,y-t[1]*k]),A,2.5);glow(x,y,60,'rgba(255,220,160,.7)');ball(x,y,max(8,.05*k),q);if(!s.dead)ball(x+s.x*k,y-s.y*k,8,B);txt(s.o.k,16,30,A,17,'left',800)},
 read(s,p){const o=orb(p);return[['అంచనా',o.k],['ఉత్కేంద్రత',f(o.e)],['పారిపోయే వేగం',f(29.78*sqrt(2*p.M),1)+' km/s']]},
 m:'2 సూర్యుల బరువున్న నక్షత్రం చుట్టూ వృత్తాకార కక్ష్య ప్రయోగించు.',ok:s=>s.m==2&&s.o.e<.03&&s.tr.length>30,
 F:'v = √(G M / r)',why:'కక్ష్య అంటే నిరంతరం పడుతూ నేలను తప్పిపోవడం. సరైన వేగం వృత్తం ఇస్తుంది. దానికి √2 రెట్లు వేగం ఉంటే గ్రహం ఎప్పటికీ తిరిగి రాదు. ప్రారంభ దూరం 1 AU.'},

{id:'moon',s:'space',n:'చంద్ర కళలు',line:'అంతరిక్షం నుండి చంద్రుడిని, భూమి నుండి కనిపించే ఆకారాన్ని కలిపి చూడు.',
 c:[R('d','అమావాస్య నుండి రోజులు',0,29.5,.1,4,' రోజులు')],acts:[['నడిపించు / ఆపు',s=>s.on=!s.on]],init(s){s.on=false},step(s,p,dt){if(s.on)set('d',Math.round(((p.d+dt*2.5)%29.5)*100)/100)},
 draw(s,p){sky();const a=p.d/29.53*TAU,x=W*.27,y=H*.5,r=min(W*.2,H*.32);for(let i=-2;i<3;i++)line([[W*.53,y+i*26],[W*.49,y+i*26]],'#ffd27a',3);const half=(x,y,r,c1)=>{circ(x,y,r,'#2c2c36');c.beginPath();c.arc(x,y,r,-PI/2,PI/2);c.fillStyle=c1;c.fill()};circ(x,y,r,LINE,1);half(x,y,18,'#6fb1ff');half(x+r*cos(a),y-r*sin(a),10,'#efece2');txt('సూర్యకాంతి',W*.5,y+84,'#ffd27a',13);
  const X0=W*.78,Q=min(W*.18,H*.34),k=cos(a);circ(X0,y,Q,'#23232c');c.beginPath();const right=a<PI;c.arc(X0,y,Q,-PI/2,PI/2,!right);c.ellipse(X0,y,Q*abs(k),Q,0,PI/2,-PI/2,right?k>0:k<0);c.fillStyle='#efece2';c.fill();c.save();c.beginPath();c.arc(X0,y,Q,0,TAU);c.clip();[[-.3,-.35,.24],[.25,-.2,.18],[-.1,.3,.2],[.4,.35,.12]].forEach(m=>circ(X0+m[0]*Q,y+m[1]*Q,m[2]*Q,'rgba(70,70,85,.28)'));c.restore()},
 nm:d=>d<1||d>28.5?'అమావాస్య':d<6.4?'నెలవంక (శుక్ల)':d<8.4?'అర్ధచంద్రుడు (శుక్ల)':d<13.8?'పెరుగుతున్న చంద్రుడు':d<15.8?'పౌర్ణమి':d<21.1?'తగ్గుతున్న చంద్రుడు':d<23.1?'అర్ధచంద్రుడు (కృష్ణ)':'నెలవంక (కృష్ణ)',
 read(s,p){return[['కళ',this.nm(p.d)],['వెలిగే భాగం',f((1-cos(p.d/29.53*TAU))*50,0)+'%']]},
 m:'పౌర్ణమి తీసుకురా: 99% కంటే ఎక్కువ వెలగాలి.',ok:(s,p)=>(1-cos(p.d/29.53*TAU))/2>.99,
 F:'అమావాస్య నుండి అమావాస్యకు 29.5 రోజులు',why:'చంద్రుడిలో సగం ఎప్పుడూ వెలుగులోనే ఉంటుంది. భూమి నుండి ఆ వెలుగు భాగం ఎంత కనిపిస్తుందో అదే కళ. ఇది భూమి నీడ వల్ల కాదు; నీడ పడితే అది గ్రహణం. భారతదేశంలో నెలవంక కొంచెం పడుకున్నట్టు వంగి కనిపిస్తుంది.'},

{id:'star',s:'space',n:'నక్షత్ర జీవితం',line:'నక్షత్రం బరువు మార్చి దాని రంగు, ఆయుష్షు, ముగింపు చూడు.',
 c:[R('m','ద్రవ్యరాశి',.1,40,.1,1,' సూర్యులు'),S('g','దశ',['ప్రధాన దశ','ముసలి దశ','ముగింపు'])],init(s){s.t=0},step(s,p,dt){s.t+=dt},
 draw(s,p){sky();const x=W/2,y=H/2+8,M=min(W,H)*.36,q=star(p);if(p.g<2){const big=p.g==1&&p.m>=.5,T=p.g==1&&big?3500:q.T,r=(big?M:M*clamp(.2+.16*Math.log2(1+p.m),.2,.85))*(1+.015*sin(s.t*2)),col=tempCol(T);glow(x,y,r*1.9,col.replace('rgb','rgba').replace(')',',.6)'));ball(x,y,r,col);txt(big?(p.m<8?'ఎర్ర దిగ్గజం':'ఎర్ర మహాదిగ్గజం'):'హైడ్రోజన్ సంలీనం',16,30,A,17,'left')}
  else if(p.m<8){if(p.m>=.8){circ(x,y,M*(.8+.05*sin(s.t)),'rgba(127,227,207,.25)',26);circ(x,y,M*.6,'rgba(244,201,214,.25)',16)}glow(x,y,60,'rgba(220,235,255,.9)');circ(x,y,9,'#fff')}
  else if(p.m<20){const a=s.t*4;[0,PI].forEach(z=>{c.beginPath();c.moveTo(x,y);c.arc(x,y,M*1.2,a*.6+z-.14,a*.6+z+.14);c.fillStyle='rgba(207,227,255,.4)';c.fill()});glow(x,y,40,'#cfe3ff');circ(x,y,7,'#fff')}
  else{const el=(u,v)=>{c.beginPath();c.ellipse(x,y,M*1.25,M*.3,0,u,v);c.strokeStyle='#ffb46b';c.lineWidth=16;c.stroke();c.strokeStyle='#ffe7c2';c.lineWidth=5;c.stroke()};glow(x,y,M*1.4,'rgba(255,150,80,.4)');el(PI,TAU);circ(x,y,M*.56,'#ffd9a6',5);circ(x,y,M*.52,'#000');el(0,PI)}
  if(p.g==2)txt(q.end,16,30,A,17,'left')},
 read(s,p){const q=star(p),y=q.life*1e9;return[['ఉపరితల వేడి',Math.round(q.T/100)*100+' K'],['కాంతి',(q.L<10?f(q.L):f(q.L,0))+' సూర్యులు'],['ఆయుష్షు',y>=1e12?'లక్ష కోట్ల ఏళ్లు+':y>=1e9?f(y/1e9,1)+' బిలియన్ ఏళ్లు':f(y/1e6,0)+' మిలియన్ ఏళ్లు'],['ముగింపు',q.end]]},
 m:'కృష్ణబిలంగా ముగిసే నక్షత్రాన్ని తయారు చేసి ముగింపు చూడు.',ok:(s,p)=>p.m>=20&&p.g==2,
 F:'L ∝ M³·⁵,  ఆయుష్షు ∝ M⁻²·⁵',why:'పెద్ద నక్షత్రాలకు ఇంధనం ఎక్కువే, కానీ చాలా వేగంగా కాల్చేస్తాయి. అందుకే త్వరగా చనిపోతాయి. 8, 20 సూర్యుల హద్దులు ఉజ్జాయింపు; చాలా పెద్ద నక్షత్రాల విలువలు కూడా అంచనాలే.'},

{id:'transit',s:'space',n:'కొత్త గ్రహాల వేట',line:'గ్రహం నక్షత్రం ముందు నుండి వెళ్తే కాంతి తగ్గుతుంది. అలాగే గ్రహాలు కనిపెడతారు.',
 c:[R('r','గ్రహ వ్యాసార్థం',.5,15,.1,6,' భూములు'),R('R','నక్షత్ర వ్యాసార్థం',.2,2,.05,1,' సూర్యులు')],init(s){s.t=-1.6;s.q=[]},step(s,p,dt){s.t+=dt*.5;if(s.t>1.6){s.t=-1.6;s.q=[]}},
 draw(s,p){sky();const x=W/2,y=H*.33,Rs=min(H*.2,W*.2)*(.55+.45*p.R/2),k=p.r/109.1/p.R,col=tempCol(clamp(5778*p.R**.55,2900,9000)),px=s.t*1.5,fl=1-cover(1,k,abs(px));glow(x,y,Rs*1.8,col.replace('rgb','rgba').replace(')',',.5)'));circ(x,y,Rs,col);circ(x+px*Rs,y,max(1.5,k*Rs),'#0c0c10');circ(x+px*Rs,y,max(1.5,k*Rs),A,1);
  const gx=52,gw=W-72,gy=H*.66,gh=H*.24,D=max(.0002,k*k),yy=v=>gy+(1-v)/(D*1.25)*gh;line([[gx,gy],[gx+gw,gy]],LINE,1);line([[gx,yy(1-D)],[gx+gw,yy(1-D)]],LINE,1,[4,5]);txt('100%',gx-6,gy+5,DIM,13,'right');const q=[];for(let t=-1.6;t<=s.t;t+=.02)q.push([gx+(t+1.6)/3.2*gw,yy(1-cover(1,k,abs(t*1.5)))]);if(q.length>1)line(q,B,3);circ(gx+(s.t+1.6)/3.2*gw,yy(fl),6,A);txt('నక్షత్ర కాంతి',gx+gw/2,H-8,DIM,13)},
 read(s,p){const k=(p.r/109.1/p.R)**2*100;return[['కాంతి తగ్గుదల',f(k,3)+'%'],['గ్రహ రకం',p.r<1.6?'రాతి గ్రహం':p.r<4?'మినీ నెప్ట్యూన్':p.r<8?'నెప్ట్యూన్ లాంటిది':'వాయు దిగ్గజం']]},
 m:'సూర్యుడంత నక్షత్రంలో కాంతి సరిగ్గా 1% తగ్గించే గ్రహాన్ని కనిపెట్టు.',ok:(s,p)=>p.R==1&&abs((p.r/109.1)**2*100-1)<.03,
 F:'తగ్గుదల = (గ్రహ R / నక్షత్ర R)²',why:'కెప్లర్, TESS టెలిస్కోపులు వేల గ్రహాలను ఇలా కనిపెట్టాయి. భూమి సూర్యుడి ముందు నుండి వెళ్తే కాంతి 0.008% మాత్రమే తగ్గుతుంది. గ్రాఫ్ నిలువు కొలత ప్రతిసారి తగ్గుదలకు సరిపోయేలా మారుతుంది.'}
];
// three experiments added for Phisox (3D only)
const no2=()=>txt('3D',W/2,H/2,DIM,18);
const MOL=[
{n:'నీరు',f:'H₂O',M:18.02,g:'104.5°',sh:'వంగిన ఆకారం',a:[['O',0,0,0],['H',.76,.59,0],['H',-.76,.59,0]],b:[[0,1,1],[0,2,1]]},
{n:'కార్బన్ డయాక్సైడ్',f:'CO₂',M:44.01,g:'180°',sh:'సరళ రేఖ',a:[['C',0,0,0],['O',1.16,0,0],['O',-1.16,0,0]],b:[[0,1,2],[0,2,2]]},
{n:'అమ్మోనియా',f:'NH₃',M:17.03,g:'107°',sh:'పిరమిడ్',a:[['N',0,.2,0],...[0,1,2].map(i=>['H',.94*cos(i*TAU/3),-.18,.94*sin(i*TAU/3)])],b:[[0,1,1],[0,2,1],[0,3,1]]},
{n:'మీథేన్',f:'CH₄',M:16.04,g:'109.5°',sh:'చతుర్ముఖి',a:[['C',0,0,0],['H',.63,.63,.63],['H',-.63,-.63,.63],['H',-.63,.63,-.63],['H',.63,-.63,-.63]],b:[1,2,3,4].map(i=>[0,i,1])},
{n:'బెంజీన్',f:'C₆H₆',M:78.11,g:'120°',sh:'షడ్భుజి వలయం',a:[0,1,2,3,4,5].flatMap(i=>{const a=i*PI/3+PI/6;return[['C',1.39*cos(a),1.39*sin(a),0],['H',2.48*cos(a),2.48*sin(a),0]]}),b:[0,1,2,3,4,5].flatMap(i=>[[2*i,(2*i+2)%12,1+(i+1)%2],[2*i,2*i+1,1]])},
{n:'ఉప్పు స్ఫటికం',f:'NaCl',M:58.44,g:'90°',sh:'ఘన జాలకం',a:[0,1,2].flatMap(x=>[0,1,2].flatMap(y=>[0,1,2].map(z=>[(x+y+z)%2?'Cl':'Na',(x-1)*1.5,(y-1)*1.5,(z-1)*1.5]))),b:[]},
];
{const q=MOL[5];q.a.forEach((a,i)=>q.a.forEach((b,j)=>{if(j>i&&abs(hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3])-1.5)<.01)q.b.push([i,j,1])}))}
X.splice(5,0,{id:'magnet',s:'phys',only3:1,n:'అయస్కాంత వలయం',line:'ప్రోటాన్‌ను అయస్కాంత క్షేత్రంలోకి పంపు. దారి ఎలా వంగుతుందో చూడు.',
 c:[R('v','వేగం',1,10,.1,5,' ×10⁶ m/s'),R('B','అయస్కాంత క్షేత్రం',.2,2,.05,.6,' T'),R('a','క్షేత్రంతో కోణం',10,90,1,75,'°'),S('q','కణం',['ప్రోటాన్ (+)','యాంటీప్రోటాన్ (−)'])],
 rad:p=>1.04397*p.v*sin(p.a*PI/180)/p.B,init(s){s.t=0},step(s,p,dt){s.t+=dt},draw:no2,
 read(s,p){return[['వలయ వ్యాసార్థం',f(this.rad(p),1)+' cm'],['ఒక చుట్టు',f(65.6/p.B,0)+' ns'],['ముందుకు వేగం',f(p.v*cos(p.a*PI/180),1)+' ×10⁶ m/s']]},
 m:'వలయ వ్యాసార్థాన్ని 5 cm చెయ్యి.',ok(s,p){return abs(this.rad(p)-5)<.15},
 F:'r = m v⊥ / (q B)',why:'అయస్కాంత బలం ఎప్పుడూ వేగానికి లంబంగా ఉంటుంది. అందుకే అది వేగాన్ని పెంచదు, దారిని మాత్రమే వంచుతుంది. క్షేత్రం వెంట ఉన్న వేగం మారదు, కాబట్టి దారి స్ప్రింగ్‌లా మారుతుంది. ధ్రువ జ్యోతి, సైక్లోట్రాన్ ఇలాగే పనిచేస్తాయి.'});
X.splice(X.findIndex(x=>x.id=='titration'),0,{id:'molecule',s:'chem',only3:1,n:'అణువుల ఆకారం',line:'నిజమైన అణువులను 3D లో తిప్పి, వాటి ఆకారం, కోణాలు చూడు.',
 c:[S('m','అణువు',MOL.map(q=>q.n)),S('k','చూపించే తీరు',['బంతులు, కడ్డీలు','నిండైన ఆకారం']),R('T','కంపనం',0,10,1,3)],init(s){s.t=0},step(s,p,dt){s.t+=dt},draw:no2,
 read(s,p){const q=MOL[p.m];return[['ఫార్ములా',q.f],['బంధ కోణం',q.g],['ఆకారం',q.sh],['మోలార్ ద్రవ్యరాశి',q.M+' g/mol']]},
 m:'120° కోణాలతో షడ్భుజి వలయంగా ఉండే అణువును కనిపెట్టు.',ok:(s,p)=>p.m==4&&s.t>.5,
 F:'ఎలక్ట్రాన్ జతలు వీలైనంత దూరంగా ఉంటాయి (VSEPR)',why:'ఎలక్ట్రాన్ జతలు ఒకదాన్నొకటి నెట్టుకుంటాయి, అందుకే అణువుకు ప్రత్యేక ఆకారం వస్తుంది. నీటిలో రెండు ఒంటరి జతలు కోణాన్ని 104.5° కు నొక్కుతాయి. బెంజీన్‌లో ఆరు బంధాలూ నిజంగా సమానమే; బొమ్మలో ఒకటి విడిచి ఒకటి జంటగా చూపించాం.'});
X.push({id:'galaxy',s:'space',only3:1,n:'గెలాక్సీ',line:'నీ గెలాక్సీ తయారు చెయ్యి. డార్క్ మ్యాటర్ తీసేస్తే బయటి నక్షత్రాలకు ఏమవుతుందో చూడు.',
 c:[R('n','చేతులు',2,6,1,2),R('w','చుట్టు బిగుతు',.5,4,.1,2.2),S('d','డార్క్ మ్యాటర్',['ఉంది','లేదు'])],
 vel:(r,d)=>{const b=230*sqrt(min(1,r/2))*(r>8?sqrt(8/r):1);return d?b:max(b,r>2?225:b)},init(s){s.t=0},step(s,p,dt){s.t+=dt},draw:no2,
 read(s,p){return[['సూర్యుడి దగ్గర (26 వేల కాంతి ఏళ్లు)','230 km/s'],['అంచు దగ్గర (80 వేల కాంతి ఏళ్లు)',f(this.vel(24.5,p.d),0)+' km/s']]},
 m:'డార్క్ మ్యాటర్ తీసేసి అంచు వేగం ఎంత పడిపోతుందో చూడు.',ok:(s,p)=>p.d==1&&s.t>1,
 F:'v = √(G M(r) / r)',why:'కనిపించే పదార్థం మాత్రమే ఉంటే బయటి నక్షత్రాలు నెమ్మదిగా తిరగాలి. కానీ కొలిస్తే అవి దాదాపు అంతే వేగంగా తిరుగుతున్నాయి. కనిపించని డార్క్ మ్యాటర్ వల్లే ఇలా అని ఎక్కువ మంది శాస్త్రవేత్తలు భావిస్తారు. ఇది సరళమైన నమూనా; వేగాలు ఉజ్జాయింపు.'});
