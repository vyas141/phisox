// Small hologram renderer: glowing lines, points, shaded spheres and panes, sorted by depth, one draw call.
const G=(()=>{
const cvs=document.getElementById('gl');let g=null,prog,bg,buf,quad,U={},V={},ok=false;
const cam={yaw:.5,pitch:.35,zoom:1,tx:0,ty:0},D=9,N0=10,MAXP=16000,FL=N0*6;
const src=new Float32Array(MAXP*FL),dep=new Float32Array(MAXP),out=new Float32Array(MAXP*FL);let np=0,w=1,h=1,half=1,cy=1,sy=0,cp=1,sp=0,eye=0,labels=[];
const VS=`attribute vec2 p;attribute vec2 uv;attribute vec4 col;attribute vec2 k;varying vec2 v;varying vec4 q;varying vec2 kk;void main(){v=uv;q=col;kk=k;gl_Position=vec4(p,0.,1.);}`;
const NO=`float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}`;
const FS=`precision highp float;varying vec2 v;varying vec4 q;varying vec2 kk;uniform float t,yw,pt;uniform vec3 L;${NO}
void main(){float k=kk.x;
if(k<.5){float a=1.-abs(v.y);float i=pow(a,3.)*.55+smoothstep(.62,.95,a);vec3 c=mix(q.rgb,vec3(1),smoothstep(.8,1.,a)*.45);gl_FragColor=vec4(c*i*q.a,0.);}
else if(k<1.5){float d=length(v);if(d>1.)discard;float i=pow(1.-d,2.6);gl_FragColor=vec4(mix(q.rgb,vec3(1),smoothstep(.78,1.,1.-d)*.7)*i*q.a,0.);}
else if(k<2.5){gl_FragColor=vec4(q.rgb*q.a,0.);}
else if(k<3.5){gl_FragColor=vec4(q.rgb*q.a,q.a);}
else{float r=length(v);if(r>1.)discard;float aa=smoothstep(1.,.965,r);vec3 n=vec3(v,sqrt(max(0.,1.-r*r)));
 float cp=cos(pt),sp=sin(pt),cy=cos(yw),sy=sin(yw);float z1=n.z*cp-n.y*sp;vec3 m=vec3(n.x*cy+z1*sy,n.y*cp+n.z*sp,-n.x*sy+z1*cy);
 float ca=cos(kk.y),sa=sin(kk.y);vec3 s=vec3(m.x*ca-m.z*sa,m.y,m.x*sa+m.z*ca);
 float df=max(0.,dot(m,L)),fr=pow(1.-n.z,2.6);vec3 c=q.rgb;float sh=.2+.95*df,al=q.a;
 if(k<4.5){float st=.5+.5*sin(v.y*26.+t*3.);c=c*(sh*.8+.12*st)+vec3(1)*pow(max(0.,dot(normalize(L+vec3(sy,.3,cy)),m)),40.)*.7+q.rgb*fr*1.2;}
 else if(k<5.5){float b=s.y*9.+fb(s*3.)*2.2;c=mix(c,c*c*.75,.5+.5*sin(b))+.1*fb(s*vec3(3,14,3));c=c*sh+q.rgb*fr*.6;}
 else if(k<6.5){float u=fb(s*4.+2.),cr=smoothstep(.56,.7,ns(s*6.));c=c*(.62+.6*u)-.2*cr;c=c*(.06+1.*df)+q.rgb*fr*.12;}
 else if(k<7.5){float u=fb(s*5.+vec3(0,t*.12,t*.08));c=c*c*(.3+.85*u)+q.rgb*pow(n.z,2.)*.22;c+=q.rgb*fr*.8;}
 else if(k<8.5){float u=fb(s*2.6+4.);vec3 e=mix(vec3(.04,.2,.62),mix(vec3(.16,.48,.2),vec3(.62,.5,.28),smoothstep(.55,.72,u)),smoothstep(.49,.53,u));e=mix(e,vec3(.95),smoothstep(.86,.95,abs(s.y)+.1*u));e=mix(e,vec3(1),smoothstep(.55,.78,fb(s*4.+vec3(t*.03,0,9.)))*.8);c=e*(.08+1.1*df)+vec3(.25,.6,1.)*fr*(.3+df);}
 else if(k<9.5){c=vec3(0)+q.rgb*smoothstep(.9,1.,r)*1.4;}
 else{float la=abs(fract(asin(clamp(s.y,-1.,1.))*3.82)-.5),lo=abs(fract(atan(s.z,s.x)*1.91)-.5);float gr=smoothstep(.44,.5,max(la,lo));c=q.rgb*(gr*.8+fr*1.3+.05);gl_FragColor=vec4(c*al*aa,0.);return;}
 gl_FragColor=vec4(c*al*aa,al*aa);}
}`;
const BF=`precision highp float;varying vec2 v;uniform float t,yw;uniform vec2 rs;uniform vec3 ca,cb;${NO}
void main(){vec2 p=v*rs/min(rs.x,rs.y);vec3 d=normalize(vec3(p,1.6));float a=yw*.25;d=vec3(d.x*cos(a)+d.z*sin(a),d.y,-d.x*sin(a)+d.z*cos(a));
float n=fb(d*2.2+vec3(0,t*.012,3.)),m=fb(d*4.4+vec3(n*2.,0,t*.01));vec3 c=vec3(.016,.022,.085)+ca*pow(n,3.4)*.75+cb*pow(m,4.2)*.75;
vec3 sp=d*70.;vec3 id=floor(sp);float h=hh(id+7.);float st=step(.988,h)*smoothstep(.42,.0,length(fract(sp)-.5));c+=st*(.6+.4*sin(t*2.+h*900.));
c*=1.-.32*dot(v,v)*.6;c+=.012*sin(gl_FragCoord.y*1.6);gl_FragColor=vec4(c,1.);}`;
const mk=(vs,fs)=>{const p=g.createProgram();[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].forEach(([k,s])=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)});g.linkProgram(p);return p};
function init(){try{g=cvs.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)return;prog=mk(VS,FS);bg=mk('attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}',BF);buf=g.createBuffer();quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);['t','yw','pt','L'].forEach(k=>U[k]=g.getUniformLocation(prog,k));['t','yw','rs','ca','cb'].forEach(k=>V[k]=g.getUniformLocation(bg,k));ok=true}catch(e){console.warn(e.message);ok=false}}
init();cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cvs.addEventListener('webglcontextrestored',init);
const cache=new Map();
const rgb=c=>{if(Array.isArray(c))return c;let r=cache.get(c);if(r)return r;if(c[0]=='#'){const s=c.length<7?[...c.slice(1)].map(x=>x+x).join(''):c.slice(1);r=[0,2,4].map(i=>parseInt(s.substr(i,2),16)/255)}else r=c.match(/[\d.]+/g).slice(0,3).map(x=>x/255);if(cache.size>600)cache.clear();cache.set(c,r);return r};
const pr=(x,y,z)=>{const x1=x*cy-z*sy+eye*.0,z1=x*sy+z*cy,y1=y*cp-z1*sp,z2=y*sp+z1*cp,d=D/cam.zoom-z2,s=2.85/Math.max(.2,d)*half;return[(x1+eye*(d/D-1)+cam.tx)*s,(y1+cam.ty)*s,d,s]};
const prim=(d,ps,uv,c,a,k,e)=>{if(np>=MAXP)return;let o=np*FL;dep[np++]=d;for(const i of[0,1,2,2,1,3]){src[o++]=ps[i*2]/w*2;src[o++]=ps[i*2+1]/h*2;src[o++]=uv[i*2];src[o++]=uv[i*2+1];src[o++]=c[0];src[o++]=c[1];src[o++]=c[2];src[o++]=a;src[o++]=k;src[o++]=e}};
const LU=[0,-1,0,1,1,-1,1,1],SU=[-1,-1,1,-1,-1,1,1,1],lim=d=>d>.35;
const me={cam,get ok(){return ok},
 size(W,H,dpr){w=W;h=H;half=Math.min(W,H*1.2)/2;cvs.width=W*dpr;cvs.height=H*dpr},
 begin(e=0){np=0;labels=[];eye=e;cy=Math.cos(cam.yaw);sy=Math.sin(cam.yaw);cp=Math.cos(cam.pitch);sp=Math.sin(cam.pitch)},
 // line through points
 L(pts,c,wd=2,a=1){c=rgb(c);let p=null;for(const q of pts){const n=pr(q[0],q[1],q[2]);if(p&&lim(p[2])&&lim(n[2])){const dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1,k=wd*1.9,w1=k*Math.min(2.5,D/p[2]),w2=k*Math.min(2.5,D/n[2]),ux=-dy/l,uy=dx/l;prim((p[2]+n[2])/2,[p[0]-ux*w1,p[1]-uy*w1,p[0]+ux*w1,p[1]+uy*w1,n[0]-ux*w2,n[1]-uy*w2,n[0]+ux*w2,n[1]+uy*w2],LU,c,a,0,0)}p=n}},
 // glow point, r in world units
 P(x,y,z,r,c,a=1){const p=pr(x,y,z);if(!lim(p[2]))return;const s=Math.max(1.2,r*p[3]);prim(p[2]-.02,[p[0]-s,p[1]-s,p[0]+s,p[1]-s,p[0]-s,p[1]+s,p[0]+s,p[1]+s],SU,rgb(c),a,1,0)},
 // sphere: ball gas rock star earth hole grid
 S(x,y,z,r,c,kind='ball',spin=0,a=1){const p=pr(x,y,z);if(!lim(p[2]))return;const s=r*p[3];prim(p[2]-r*.5,[p[0]-s,p[1]-s,p[0]+s,p[1]-s,p[0]-s,p[1]+s,p[0]+s,p[1]+s],SU,rgb(c),a,{ball:4,gas:5,rock:6,star:7,earth:8,hole:9,grid:10}[kind],spin)},
 // pane with corners a b c d (z-order), glow or solid
 Q(a,b,d,e,c,al=.2,solid){const v=[a,b,d,e].map(q=>pr(...q));if(v.some(q=>!lim(q[2])))return;prim((v[0][2]+v[1][2]+v[2][2]+v[3][2])/4+.05,v.flatMap(q=>[q[0],q[1]]),SU,rgb(c),al,solid?3:2,0)},
 ring(x,y,z,r,c,wd=2,a=1,ax='y',n=56,from=0,to=6.2832){const q=[];for(let i=0;i<=n;i++){const t=from+(to-from)*i/n,u=r*Math.cos(t),v=r*Math.sin(t);q.push(ax=='y'?[x+u,y,z+v]:ax=='x'?[x,y+u,z+v]:[x+u,y+v,z])}me.L(q,c,wd,a)},
 arrow(a,b,c,wd=3,al=1){me.L([a,b],c,wd,al);const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d)||1,k=Math.min(.22,l*.4)/l,s=Math.abs(d[1])>l*.7?[1,0,0]:[0,1,0];for(const e of[1,-1])me.L([b.map((v,i)=>v-d[i]*k+s[i]*e*k*l*.55),b],c,wd,al)},
 box(x0,y0,z0,x1,y1,z1,c,wd=2,a=1){const e=(p,q)=>me.L([p,q],c,wd,a);for(const y of[y0,y1]){e([x0,y,z0],[x1,y,z0]);e([x1,y,z0],[x1,y,z1]);e([x1,y,z1],[x0,y,z1]);e([x0,y,z1],[x0,y,z0])}for(const x of[x0,x1])for(const z of[z0,z1])e([x,y0,z],[x,y1,z])},
 pr,
 T(s,x,y,z,c='#fff',sz=14){const p=pr(x,y,z);if(lim(p[2]))labels.push([s,w/2+p[0],h/2-p[1],c,sz])},
 // projector base with light cone
 base(y,r,c,t){me.ring(0,y,0,r,c,2,.8);me.ring(0,y,0,r*.82,c,1,.35);me.ring(0,y-.12,0,r*1.06,c,1.4,.35);for(let i=0;i<48;i++){const a=i*Math.PI/24+t*.12,l=i%4?.05:.13;me.L([[Math.cos(a)*r*.9,y,Math.sin(a)*r*.9],[Math.cos(a)*r*(.9-l),y,Math.sin(a)*r*(.9-l)]],c,1.2,.6)}for(let i=0;i<30;i++){const a=i*Math.PI/15-t*.07,k=.05+.05*Math.sin(t*1.7+i*2.4);me.L([[Math.cos(a)*r*.8,y,Math.sin(a)*r*.8],[Math.cos(a)*r*1.15,y+2.1,Math.sin(a)*r*1.15]],c,2.2,k)}const u=(t*.22)%1;me.ring(0,y+u*4.6,0,r*(.8+u*.3),c,1.4,.22*(1-u))},
 end(t,L,A,B,mask,first=true){if(!ok)return labels;const W=cvs.width,H=cvs.height;g.viewport(0,0,W,H);g.colorMask(true,true,true,true);
  if(mask)g.colorMask(mask[0],mask[1],mask[2],true);g.disable(g.BLEND);g.useProgram(bg);g.bindBuffer(g.ARRAY_BUFFER,quad);const b=g.getAttribLocation(bg,'p');g.enableVertexAttribArray(b);g.vertexAttribPointer(b,2,g.FLOAT,false,0,0);g.uniform1f(V.t,t);g.uniform1f(V.yw,cam.yaw+eye);g.uniform2f(V.rs,W,H);g.uniform3fv(V.ca,rgb(A));g.uniform3fv(V.cb,rgb(B));g.drawArrays(g.TRIANGLES,0,3);
  const id=new Uint32Array(np);for(let i=0;i<np;i++)id[i]=i;id.sort((a,b)=>dep[b]-dep[a]);for(let i=0;i<np;i++){const s=id[i]*FL;out.set(src.subarray(s,s+FL),i*FL)}
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(prog);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,out.subarray(0,np*FL),g.DYNAMIC_DRAW);let o=0;[['p',2],['uv',2],['col',4],['k',2]].forEach(([n,s])=>{const l=g.getAttribLocation(prog,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,N0*4,o);o+=s*4});
  const l=Math.hypot(...L)||1;g.uniform1f(U.t,t);g.uniform1f(U.yw,cam.yaw);g.uniform1f(U.pt,cam.pitch);g.uniform3f(U.L,L[0]/l,L[1]/l,L[2]/l);g.drawArrays(g.TRIANGLES,0,np*6);return labels}
};return me})();
