
'use strict';
if(!document.getElementById('doorBtn'))throw new Error('Interface desatualizada: recarregue a página.');
window.addEventListener('error',e=>{const el=document.getElementById('error');el.style.display='block';el.textContent='Erro ao iniciar o tour: '+e.message;});
let canvas = document.getElementById('scene');
let gl=null,ctx=null;
const forceSoftware=new URLSearchParams(location.search).get('render')==='2d';
if(!forceSoftware){try{gl=canvas.getContext('webgl',{antialias:!matchMedia('(pointer:coarse)').matches,alpha:false});}catch(e){console.warn('WebGL indisponível',e);}}
function useSoftware(replace=false){if(replace){const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;}gl=null;ctx=canvas.getContext('2d');if(!ctx)throw new Error('Renderização 2D indisponível');}
if(!gl)useSoftware();

const vs = `precision mediump float; attribute vec3 a,n; attribute vec2 uv; uniform mat4 vp,model; varying vec3 p,N; varying vec2 U; void main(){ vec4 world=model*vec4(a,1.0); p=world.xyz; N=mat3(model)*n; U=uv; gl_Position = vp*world; }`;
const fs = `precision mediump float; varying vec3 p,N; varying vec2 U; uniform vec3 col,eye; uniform float mat,night,unit; float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);} float shadowRect(vec2 q,vec2 lo,vec2 hi){vec2 d=max(max(lo-q,q-hi),vec2(0.));return 1.-smoothstep(0.,.22,length(d));} void main(){vec3 n=normalize(N),c=col;vec2 q=p.xz;float noise=hash(floor(vec2(p.x+p.y*.73,p.z+p.y*.37)*520.));if(mat>.5&&mat<1.5){float g=sin((p.x+p.z*.17+p.y*.09)*370.+sin((p.z+p.y)*19.)*1.5);c*=.97+.022*g+.028*noise;}if(mat>1.5&&mat<2.5)c*=.97+.05*noise;if(mat>2.5&&mat<3.5)c*=.96+.055*noise+.018*sin((p.x+p.z+p.y)*720.);if(mat>3.5&&mat<4.5){gl_FragColor=vec4(c,1.);return;}vec3 light=vec3(mix(.55,.29,night));vec3 d=vec3(1.62,1.9,mix(-.45,11.65,unit))-p;vec3 L=normalize(d);light+=mix(vec3(.65,.66,.68),vec3(.02,.025,.04),night)*max(dot(n,L),0.)/(1.+dot(d,d)*.11);for(int i=0;i<3;i++){vec3 d2=vec3(2.45,2.5,mix(.85+float(i)*1.4,10.35-float(i)*1.4,unit))-p;light+=vec3(1.,.83,.62)*max(dot(n,normalize(d2)),0.)*(.15+.52*night)/(1.+dot(d2,d2)*.55);}float ao=.87+.13*smoothstep(0.,.55,p.y);if(p.y<.04){float sh=max(shadowRect(q,vec2(.06,1.43),vec2(1.95,2.84)),shadowRect(q,vec2(.05,.03),vec2(2.45,.58)));sh=max(sh,shadowRect(q,vec2(2.89,2.89),vec2(3.56,4.64)));ao*=1.-.28*sh;}vec3 v=normalize(eye-p);float spec=mat>4.5?pow(max(dot(n,normalize(L+v)),0.),32.)*.19:pow(max(dot(n,normalize(L+v)),0.),16.)*.024;vec3 outc=c*light*ao+spec;gl_FragColor=vec4(clamp(outc,0.,1.),1.);}`;

function compileShader(type,src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
let prog=null, loc={};
if(gl){ try{prog=gl.createProgram(); gl.attachShader(prog,compileShader(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,compileShader(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(prog); if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog); for(const k of ['a','n','uv']) loc[k]=gl.getAttribLocation(prog,k); for(const k of ['vp','col','mat','night','eye','model','unit']) loc[k]=gl.getUniformLocation(prog,k); }catch(e){console.warn('Falha no shader; usando renderização alternativa.',e);useSoftware(true);} }

const C={ wall:'#ece7de', oak:'#b4875d', oak2:'#c69d74', floor:'#c8ab88', white:'#f6f2ea', cream:'#ddd0bb', linen:'#d3c1aa', olive:'#74806a', dark:'#2f3530', black:'#1d201d', stone:'#bcb8ad', metal:'#8f948c', glass:'#a8c7c8', warm:'#ffdc9a', rug:'#cab79d', beige:'#c3b49e', taupe:'#a59a89', soft:'#e8e1d5', clay:'#b88d71', green:'#7b8d70', mirror:'#dbe4e7', brown:'#72523a' };
function rgb(s){ if(s[0] !== '#') s = C[s] || '#b5a38c'; return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255); }
let groups = new Map(), current='always';
function put(color,mat,pts,n,uvs){ const key=current+'|'+color+'|'+mat; if(!groups.has(key)) groups.set(key,[]); const arr=groups.get(key); for(let i=0;i<pts.length;i++) arr.push(...pts[i],...n,...uvs[i]); }
function tri(a,b,c,color,mat=0,uv=[[0,0],[1,0],[1,1]]){ const u=b.map((v,i)=>v-a[i]), v=c.map((v,i)=>v-a[i]); let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n)||1; n=n.map(x=>x/l); put(color,mat,[a,b,c],n,uv); }
function quad(a,b,c,d,color,mat=0){ tri(a,b,c,color,mat); tri(a,c,d,color,mat,[[0,0],[1,1],[0,1]]); }
function box(x,y,z,w,h,d,color,mat=0,ang=0){ const pts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(q=>{ const ax=q[0]*w/2, az=q[2]*d/2; return [x+ax*Math.cos(ang)+az*Math.sin(ang), y+q[1]*h/2, z-ax*Math.sin(ang)+az*Math.cos(ang)]; }); for(const f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]) quad(...f.map(i=>pts[i]),color,mat); }
function boxTiltZ(x,y,z,w,h,d,color,mat=0,ang=0,pivotX=x-w/2,pivotY=y-h/2){ const pts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(q=>{ let px=x+q[0]*w/2, py=y+q[1]*h/2, pz=z+q[2]*d/2; let dx=px-pivotX, dy=py-pivotY; return [pivotX+dx*Math.cos(ang)-dy*Math.sin(ang), pivotY+dx*Math.sin(ang)+dy*Math.cos(ang), pz]; }); for(const f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]) quad(...f.map(i=>pts[i]),color,mat); }

function cyl(x,y,z,r,h,color,mat=0,r2=r,steps=20){ for(let i=0;i<steps;i++){ const a=i/steps*Math.PI*2, b=(i+1)/steps*Math.PI*2; const p=[x+r*Math.cos(a),y-h/2,z+r*Math.sin(a)], q=[x+r*Math.cos(b),y-h/2,z+r*Math.sin(b)], s=[x+r2*Math.cos(a),y+h/2,z+r2*Math.sin(a)], t=[x+r2*Math.cos(b),y+h/2,z+r2*Math.sin(b)]; quad(p,s,t,q,color,mat); tri([x,y+h/2,z],t,s,color,mat); tri([x,y-h/2,z],p,q,color,mat); } }
function ell(x,y,z,rx,ry,rz,color,mat=0,ang=0){ function p(a,b){ const X=rx*Math.sin(a)*Math.cos(b), Z=rz*Math.sin(a)*Math.sin(b); return [x+X*Math.cos(ang)+Z*Math.sin(ang), y+ry*Math.cos(a), z-X*Math.sin(ang)+Z*Math.cos(ang)]; } for(let i=0;i<10;i++) for(let j=0;j<20;j++){ const a=i*Math.PI/10, b=(i+1)*Math.PI/10, c=j*Math.PI/10, d=(j+1)*Math.PI/10; quad(p(a,c),p(a,d),p(b,d),p(b,c),color,mat); } }
function beam(a,b,r,color,mat=0){ let v=b.map((x,i)=>x-a[i]), l=Math.hypot(...v)||1, n=v.map(x=>x/l), ref=Math.abs(n[1])>.95?[1,0,0]:[0,1,0]; let u=[n[1]*ref[2]-n[2]*ref[1],n[2]*ref[0]-n[0]*ref[2],n[0]*ref[1]-n[1]*ref[0]], ul=Math.hypot(...u)||1; u=u.map(x=>x/ul); const t=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]; const at=(p,a)=>p.map((x,j)=>x+r*(u[j]*Math.cos(a)+t[j]*Math.sin(a))); for(let i=0;i<10;i++){ const A=i*Math.PI/5, B=(i+1)*Math.PI/5; quad(at(a,A),at(a,B),at(b,B),at(b,A),color,mat); } }
const W=3.56,D=4.67,H=2.60,CORRIDOR=1.60,END=2*D+CORRIDOR+.26, ENTRY_B=END-D;
function wall(x,z,w,d,h=H,y=h/2){ box(x,y,z,w,h,d,'wall',2); }

// Floor with planks
box(W/2,-0.045,D/2,W,0.09,D,'floor',1);
for(let i=0;i<20;i++){
  let x=(i+.5)*W/20;
  for(let j=-1;j<5;j++){
    let z=j*1.2+(i%3)*.40, a=Math.max(0,z), b=Math.min(D,z+1.2);
    if(b>a) box(x,0.002,(a+b)/2,W/20-0.002,0.009,b-a-0.003,['#c6ab89','#cfb594','#c0a583','#d1b898'][((i+j)%4+4)%4],1);
  }
}

// Exterior shell
current='leftwall'; wall(-0.065,D/2,0.13,D); box(0.01,0.045,D/2,0.022,0.09,D,'white');
current='rightwall'; wall(W+0.065,D/2,0.13,D); box(W-0.01,0.045,D/2,0.022,0.09,D,'white');
current='windowwall';
let winL=0.92, winR=2.32;
wall(winL/2,-0.065,winL,0.13); wall((W+winR)/2,-0.065,W-winR,0.13); wall((winL+winR)/2,-0.065,1.4,0.13,0.70,0.35); wall((winL+winR)/2,-0.065,1.4,0.13,0.40,2.40);
box(1.62,0.70,0.035,1.48,0.045,0.18,'white'); box(1.62,1.45,-0.105,1.4,1.5,0.025,'#a7c6cb',4);
for(const x of [winL,1.62,winR]) box(x,1.45,0.01,0.045,1.5,0.045,'dark');
for(const y of [0.72,2.18]) box(1.62,y,0.01,1.44,0.045,0.045,'dark');
for(let i=0;i<9;i++) box(winL+0.05+i*0.16,1.0+(i%3)*0.05,-0.085,0.10,0.55+(i%3)*0.10,0.012,['#8ea5a8','#b2c3c1','#7c9496'][i%3],4);
current='entrywall'; wall(1.00,D+0.065,2.0,0.13); wall(3.18,D+0.065,0.76,0.13); wall(2.40,D+0.065,0.8,0.13,0.50,2.35); for(const x of [2.01,2.79]) box(x,1.05,D-0.065,0.055,2.12,0.08,'white'); box(2.4,2.1,D-0.065,0.82,0.06,0.08,'white');
current='ceiling'; box(W/2,H+0.055,D/2,W,0.11,D,'white');


// Rounded solid: six subdivided faces projected onto a filleted box, smooth vertex normals.
function roundBox(x,y,z,w,h,d,r,color,mat=0,ang=0,steps=10){
 const half=[w/2,h/2,d/2]; r=Math.min(r,...half); const inner=half.map(v=>v-r); const cs=Math.cos(ang),sn=Math.sin(ang);
 const rot=(v)=>[v[0]*cs+v[2]*sn,v[1],-v[0]*sn+v[2]*cs];
 function sample(axis,sign,u,v){let a=(axis+1)%3,b=(axis+2)%3,q=[0,0,0];q[axis]=sign*half[axis];q[a]=u*half[a];q[b]=v*half[b];let base=q.map((t,i)=>Math.max(-inner[i],Math.min(inner[i],t)));let n=normalize(q.map((t,i)=>t-base[i]));let P=rot(base.map((t,i)=>t+r*n[i]));return {p:[P[0]+x,P[1]+y,P[2]+z],n:rot(n),uv:[u*.5+.5,v*.5+.5]};}
 function t(a,b,c){let k=current+'|'+color+'|'+mat;if(!groups.has(k))groups.set(k,[]);let ar=groups.get(k); for(let o of [a,b,c])ar.push(...o.p,...o.n,...o.uv);}
 for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
  let aa=(axis+1)%3,bb=(axis+2)%3;const grid=(h)=>{let k=(h-r)/h;return [...new Set([-1,-1+(1-k)*.5,-k,0,k,1-(1-k)*.5,1].sort((a,b)=>a-b))]};let U=grid(half[aa]),V=grid(half[bb]);for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){let a=sample(axis,sign,U[i],V[j]),b=sample(axis,sign,U[i+1],V[j]),c=sample(axis,sign,U[i+1],V[j+1]),d=sample(axis,sign,U[i],V[j+1]);if(sign>0){t(a,b,c);t(a,c,d)}else{t(a,c,b);t(a,d,c)}}
 }
}
function RB(x,y,z,w,h,d,r,c,m=0,ang=0){roundBox(x,y,z,w,h,d,r,c,m,ang)}
function faceX(x,y,z,h,d,c,m=0){RB(x,y,z,.023,h,d,.008,c,m)}
function handleX(x,y,z,len=.16){beam([x,y,z-len/2],[x,y,z+len/2],.009,'dark',5)}
function plant(x,y,z,scale=1){cyl(x,y+.09*scale,z,.095*scale,.18*scale,'clay',2,.12*scale,32);cyl(x,y+.182*scale,z,.105*scale,.015*scale,'brown',2);for(let i=0;i<8;i++){let a=i*2.399,hh=(.17+.12*(i%3))*scale,dx=Math.cos(a)*.12*scale,dz=Math.sin(a)*.12*scale;beam([x,y+.18*scale,z],[x+dx,y+.18*scale+hh,z+dz],.005*scale,'olive');ell(x+dx,y+.18*scale+hh,z+dz,.10*scale,.035*scale,.046*scale,i%2?'green':'olive',3,-a);}}
function womanFigure(x,z,h=1.61){const skin='#e9c6a8',hair='#5a4338';
  cyl(x-.065,.26,z-.03,.038,.46,'#8b8f98',3,.036,20); cyl(x+.065,.26,z+.03,.038,.46,'#8b8f98',3,.036,20);
  ell(x-.065,.03,z-.03,.05,.03,.07,'dark',5); ell(x+.065,.03,z+.03,.05,.03,.07,'dark',5);
  RB(x,.58,z,.28,.18,.22,.04,'clay',3); RB(x,.94,z,.34,.52,.24,.06,'linen',3);
  beam([x-.17,1.05,z-.02],[x-.30,.84,z-.02],.028,skin,5); beam([x+.17,1.05,z+.02],[x+.29,.85,z+.04],.028,skin,5);
  ell(x,1.36,z,.14,.17,.13,skin,5); ell(x,1.43,z-.01,.16,.10,.15,hair,3); RB(x,1.53,z-.01,.20,.045,.13,.012,hair,3);
}
function dachshund(x,z,s=1,ang=0){const c=Math.cos(ang),si=Math.sin(ang); const pt=(dx,dz)=>[x+dx*c+dz*si,z-dx*si+dz*c];
  let p=pt(0,0); RB(p[0],.24,p[1],.56*s,.18*s,.18*s,.045*s,'brown',3,ang);
  p=pt(.33*s,0); ell(p[0],.28,p[1],.14*s,.11*s,.10*s,'brown',3,ang); p=pt(.41*s,.03*s); ell(p[0],.30,p[1],.04*s,.03*s,.03*s,'dark',5);
  for(const lx of [-.18,.22]){ p=pt(lx*s,.07*s); cyl(p[0],.10,p[1],.022*s,.20*s,'brown',3,.020*s,16); p=pt(lx*s,-.07*s); cyl(p[0],.10,p[1],.022*s,.20*s,'brown',3,.020*s,16); }
  p=pt(.28*s,.06*s); ell(p[0],.23,p[1],.06*s,.09*s,.02*s,'dark',3,ang+.4); p=pt(.28*s,-.06*s); ell(p[0],.23,p[1],.06*s,.09*s,.02*s,'dark',3,ang-.4);
  p=pt(-.31*s,0); beam([p[0],.30,p[1]],[p[0]-.14*s*c,.41,p[1]+.14*s*si],.010*s,'brown',3);
}
// Bathroom: openable passage (door represented open against wall).
current='bath';box(.915,.017,3.805,1.83,.025,1.73,'stone',2);
for(let i=0;i<3;i++)for(let j=0;j<3;j++)box((i+.5)*.61,.031,2.94+(j+.5)*.573,.605,.006,.568,'#d4d1c9',2);
current='bathwalls';wall(.915,2.90,1.83,.07);wall(1.865,3.18,.07,.49);wall(1.865,4.395,.07,.55);wall(1.865,3.787,.07,.725,.50,2.35);
current='bath';
// door parked on the inner rear wall; entrance clear
box(1.80,1.05,4.37,.045,2.10,.60,'oak2',1);beam([1.76,1.02,4.15],[1.76,1.02,4.25],.012,'dark',5);
// shower tray and frame
RB(.45,.05,4.22,.86,.07,.83,.022,'white',2);for(let x of [.035,.86])beam([x,.085,3.80],[x,2.12,3.80],.013,'metal',5);beam([.035,2.12,3.80],[.86,2.12,3.80],.015,'metal',5);beam([.035,1.97,4.30],[.28,1.97,4.30],.014,'metal',5);cyl(.28,1.94,4.30,.11,.026,'metal',5,.11,40);cyl(.47,.092,4.22,.05,.005,'metal',5);box(.04,1.08,4.31,.04,.11,.17,'metal',5);
// sculpted ceramic WC
RB(.34,.55,3.16,.34,.42,.17,.045,'white',5);RB(.34,.19,3.39,.27,.34,.32,.08,'white',5);ell(.34,.38,3.44,.194,.12,.29,'white',5);ell(.34,.48,3.45,.17,.024,.24,'white',5);ell(.34,.503,3.45,.118,.006,.164,'#d1d3cf',5);
// compact floating vanity
RB(1.30,.56,4.38,.72,.48,.43,.025,'oak',1);for(let i=0;i<2;i++){RB(1.12+.36*i,.56,4.15,.35,.46,.023,.008,'oak2',1);beam([.99+.36*i,.69,4.13],[1.25+.36*i,.69,4.13],.008,'dark',5)}RB(1.30,.82,4.38,.76,.045,.47,.012,'white',5);ell(1.30,.85,4.37,.23,.062,.16,'white',5);ell(1.30,.899,4.37,.166,.004,.102,'#d4d8d2',5);beam([1.30,.84,4.57],[1.30,1.06,4.57],.014,'metal',5);beam([1.30,1.06,4.57],[1.30,1.06,4.43],.014,'metal',5);RB(1.30,1.54,4.63,.65,.78,.025,.012,'mirror',5);box(1.30,1.98,4.61,.54,.028,.035,'warm',4);
// Window treatment: short sheer curtains, leaving desk accessible.
current='furniture';beam([.65,2.52,.12],[2.58,2.52,.12],.014,'dark',5);
function curtain(x0,x1,z,top,bottom,color){let N=64;function pt(i,j){let x=x0+(x1-x0)*i/N,y=bottom+(top-bottom)*j/10;return[x,y,z+.028*Math.sin(i/N*Math.PI*16)+.009*Math.sin(y*3+i*.4)]}for(let i=0;i<N;i++)for(let j=0;j<10;j++){let a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);quad(a,b,c,d,color,3);quad(d,c,b,a,color,3)}}
curtain(.67,.94,.12,2.48,.80,'linen');curtain(2.31,2.58,.12,2.48,.80,'linen');
// Sleeping zone: long side against bathroom wall, headboard on left wall.
current='bedBase';
// base, headboard and inner baú cavity
RB(1.00,.21,.79,1.90,.30,1.40,.055,'taupe',3); RB(1.00,.27,.79,1.72,.13,1.18,.028,'#b59d80',1); RB(.10,.84,.79,.16,1.24,1.45,.075,'beige',3);
RB(1.00,.33,.79,1.66,.015,1.12,.012,'#907b62',1);
// lid + mattress + roupa de cama in animated stages
for(let s=0;s<=8;s++){ let a=-1.05*(s/8); current='bedLid'+s; 
  boxTiltZ(1.00,.40,.79,1.88,.09,1.38,'white',3,a,1.92,.31); 
  boxTiltZ(1.00,.51,.79,1.16,.08,1.40,'#ded7c9',3,a,1.92,.31); 
  boxTiltZ(1.35,.57,.79,.44,.05,1.39,'olive',3,a,1.92,.31);
  for(let z of [.45,1.12]){ boxTiltZ(.40,.63,z,.48,.17,.58,'soft',3,a,1.92,.31); boxTiltZ(.63,.62,z,.30,.14,.45,'linen',3,a,1.92,.31);} }
current='bedBase';for(let z of [.42,1.12]){beam([.19,1.39,z],[.33,1.39,z],.012,'dark',5);ell(.35,1.37,z,.065,.039,.065,'warm',4)}
for(const [k,a] of groups)if(k.startsWith('bedBase|')||k.startsWith('bedLid'))for(let i=0;i<a.length;i+=8)a[i+2]+=1.34;
current='furniture';
// Compact L-shaped overhead cabinets over the bed: long run + short return.
RB(.92,2.25,2.69,1.73,.65,.32,.012,'cream',2); RB(.21,2.25,2.02,.32,.65,1.02,.012,'cream',2); box(.92,1.919,2.64,1.64,.014,.035,'warm',4); box(.21,1.919,2.02,.28,.014,.98,'warm',4);
for(let s=0;s<=6;s++){ let lift=.22*(s/6), out=.07*(s/6); current='bedUpper'+s;
  for(let x of [.27,.70,1.13,1.555]){ RB(x,2.25+lift,2.518-out,.415,.60,.025,.008,'oak2',1);} 
  for(let z of [1.77,2.27]){ RB(.384+out,2.25+lift,z,.025,.60,.48,.008,'oak2',1);} }
current='furniture';
// Padded side panel against the bathroom wall and two small suspended niches.
RB(.915,1.09,2.842,1.73,.94,.040,.016,'linen',3);for(let x of [.23,1.46]){beam([x,1.64,2.83],[x,1.64,2.70],.012,'dark',5);ell(x,1.61,2.68,.055,.04,.055,'warm',4);} 
// Compact L desk, facing left wall. Main 1.10 x .52; return with articulated extension toward the window.
current='furniture';RB(.305,.738,.60,.52,.055,1.10,.024,'oak',1);RB(.74,.738,.23,.38,.055,.40,.022,'oak',1);
RB(.285,.35,.18,.49,.68,.29,.018,'cream',2);for(let y of [.17,.36,.55]){faceX(.54,y,.18,.17,.27,'oak2',1);handleX(.56,y+.035,.18,.15);}
beam([.53,.05,1.07],[.53,.70,1.07],.017,'dark',5);
for(let s=0;s<=6;s++){ let ext=.27*(s/6); current='deskLeaf'+s; RB(.95+ext/2,.738,.23+ext/2,.38+ext,.048,.24+ext,.020,'oak',1); RB(1.12+ext,.37,.40+ext,.028,.68,.028,.012,'oak2',1); }
current='furniture';
// Monitor faces the left wall, with keyboard, mouse and PC on the left.
RB(.13,1.035,.77,.045,.33,.55,.016,'black',5);RB(.158,1.035,.77,.008,.299,.52,.009,'#29434c',5);RB(.13,.829,.77,.04,.15,.043,.008,'metal',5);RB(.17,.78,.77,.17,.022,.24,.010,'metal',5);
RB(.43,.776,.77,.135,.018,.42,.007,'dark',5);for(let row=0;row<4;row++)for(let i=0;i<13;i++)box(.377+row*.027,.787,.581+i*.029,.021,.004,.023,'#68716e',5);
RB(.43,.774,1.12,.18,.006,.19,.003,'#6d756c',3);ell(.43,.795,1.12,.066,.022,.041,'white',5);
RB(.14,.31,1.11,.20,.46,.28,.022,'dark',5);RB(.248,.32,1.11,.012,.39,.24,.01,'#3e4847',5);for(let y of [.22,.40]){ell(.256,y,1.11,.007,.06,.06,'#687d77',5);ell(.264,y,1.11,.006,.034,.034,'dark',5);}
plant(.83,.77,.18,.48);
function deskChair(x,z){cyl(x,.23,z,.032,.32,'metal',5);for(let i=0;i<5;i++){let a=i*Math.PI*2/5,xx=x+.23*Math.cos(a),zz=z+.23*Math.sin(a);beam([x,.10,z],[xx,.065,zz],.018,'dark',5);ell(xx,.045,zz,.042,.042,.042,'dark',5);}RB(x,.46,z,.43,.12,.46,.055,'beige',3);beam([x+.15,.46,z],[x+.20,.72,z],.024,'dark',5);RB(x+.20,.83,z,.11,.43,.43,.050,'linen',3);}
current='tableClosed';deskChair(.60,.77);current='tableOpen';deskChair(.91,.77);
current='furniture';
// Wardrobe starts against the upper (window) wall and aligns to the top wall.
current='furniture';
RB(3.25,1.31,.64,.60,2.54,1.24,.013,'cream',2); faceX(2.93,2.43,.64,.15,1.20,'oak2',1); 
for(let s=0;s<=6;s++){ let slide=.32*(s/6); current='wardrobeDoor'+s; faceX(2.94,1.24,.31+slide,2.30,.60,'#e9e2d5',2); beam([2.923,.98,.09+slide],[2.923,1.36,.09+slide],.009,'dark',5); faceX(2.965,1.24,.97-slide*.35,2.30,.60,'#e9e2d5',2); beam([2.948,.98,.75-slide*.35],[2.948,1.36,.75-slide*.35],.009,'dark',5);} 
current='furniture';
// TV + independent floating console, facing the bed, between wardrobe and refrigerator.
box(3.535,1.42,1.92,.035,2.36,1.28,'oak2',1);for(let z=1.28;z<2.56;z+=.085)box(3.511,1.42,z,.014,2.36,.028,'oak',1);
RB(3.44,1.43,1.92,.047,.656,1.13,.012,'black',5);current='tvLiving';RB(3.413,1.43,1.92,.008,.623,1.107,.004,'#20272a',5);current='tvBed';RB(3.413,1.43,1.92,.008,.623,1.107,.004,'#36575d',4);current='furniture';
RB(3.40,.415,1.92,.28,.035,1.20,.009,'oak',1);RB(3.40,.625,1.92,.28,.035,1.20,.009,'oak',1);for(let z of [1.34,1.92,2.50])RB(3.40,.52,z,.28,.19,.025,.006,'oak',1);
RB(3.40,.52,1.60,.27,.17,.52,.009,'cream',2);faceX(3.258,.52,1.60,.17,.52,'oak2',1);handleX(3.24,.55,1.60,.13);
RB(3.43,.472,2.10,.16,.065,.275,.008,'white',5);cyl(3.43,.509,2.10,.059,.004,'black',5);RB(3.41,.459,2.38,.13,.033,.13,.009,'dark',5);
for(let z of [1.47,1.65]){RB(3.47,.742,z,.025,.18,.13,.006,'brown',1);RB(3.454,.742,z,.006,.15,.10,.003,'soft',2);ell(3.449,.75,z,.003,.038,.030,'olive',2);} plant(3.43,.65,2.38,.38);
// Extension of the wardrobe above the TV.
RB(3.38,2.19,1.92,.34,.48,1.24,.010,'cream',2); 
for(let s=0;s<=6;s++){ let lift=.17*(s/6), out=.06*(s/6); current='tvUpper'+s; for(let z of [1.60,2.24]){ RB(3.195,2.19+lift,z-out,.012,.44,.56,.008,'oak2',1);} }
current='furniture';box(3.38,1.92,1.92,.29,.014,1.18,'warm',4);
// Refrigerator with small gap after the media wall.
RB(3.19,1.19,2.60,.70,2.38,.030,.006,'oak',1);
RB(3.165,.94,2.98,.72,1.85,.70,.038,'#aeb3b2',5);faceX(2.795,1.40,2.98,.84,.65,'#bfc4c2',5);faceX(2.795,.51,2.98,.89,.65,'#bfc4c2',5);beam([2.77,1.13,2.75],[2.77,1.58,2.75],.013,'dark',5);beam([2.77,.59,2.75],[2.77,.94,2.75],.013,'dark',5);
current='resident';womanFigure(1.82,.74,1.61);for(const [k,a] of groups)if(k.startsWith('resident|'))for(let i=0;i<a.length;i+=8)a[i+1]*=1.61/1.5525;
current='dog';dachshund(2.00,.28,.92,0);current='furniture';
// 1.75 m counter, separate refrigerator and two-zone hob.

current='furniture';const k0=3.36,k1=4.64;
RB(3.26,.48,(k0+k1)/2,.57,.80,k1-k0,.012,'cream',2);box(3.30,.085,(k0+k1)/2,.45,.14,k1-k0,'dark');
let modules=[[3.36,3.76],[3.76,4.09],[4.09,4.64]];
for(let i=0;i<modules.length;i++){let [a,b]=modules[i],z=(a+b)/2,d=b-a-.012;if(i===1){for(let j=0;j<3;j++){faceX(2.96,.28+j*.245,z,.23,d,'#ebe5d9',2);handleX(2.94,.35+j*.245,z,.14)}}else{faceX(2.96,.49,z,.76,d,'#ebe5d9',2);handleX(2.94,.79,z,.15)}}
RB(3.24,.925,(k0+k1)/2,.64,.055,k1-k0,.014,'#d4c9b6',2);
RB(3.24,.958,3.54,.48,.016,.32,.009,'black',5);function ringY(x,y,z,r,c){for(let i=0;i<40;i++){let a=i*Math.PI/20,b=(i+1)*Math.PI/20;beam([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.0018,c,5)}}for(let x of [3.12,3.36])ringY(x,.969,3.54,.088,'#8c9695');
RB(3.23,.96,4.34,.43,.018,.43,.018,'metal',5);RB(3.23,.971,4.34,.36,.006,.35,.018,'#5e6868',5);cyl(3.23,.977,4.34,.037,.004,'metal',5);beam([3.48,.96,4.34],[3.48,1.19,4.34],.014,'metal',5);beam([3.48,1.19,4.34],[3.30,1.19,4.34],.014,'metal',5);beam([3.30,1.19,4.34],[3.30,1.13,4.34],.014,'metal',5);
box(3.545,1.24,(k0+k1)/2,.025,.57,k1-k0,'#e6e0d6',2);for(let z=k0+.25;z<k1;z+=.25)box(3.529,1.24,z,.006,.55,.004,'#c9c3b9',2);
for(let [a,b] of [[3.36,3.76],[3.76,4.09],[4.09,4.64]]){let z=(a+b)/2;RB(3.385,2.21,z,.32,.52,b-a-.012,.009,'oak',1);faceX(3.214,2.21,z,.50,b-a-.025,'oak2',1);handleX(3.195,2.02,z,.12);}
// microwave niche above prep area, ventilation space indicated
RB(3.36,1.71,3.73,.36,.035,.53,.007,'oak',1);RB(3.36,1.86,3.73,.32,.25,.46,.018,'stone',5);RB(3.19,1.86,3.69,.012,.18,.31,.008,'black',5);RB(3.19,1.86,3.91,.012,.18,.08,.006,'dark',5);
box(3.34,1.60,3.98,.08,.015,1.30,'warm',4);
// Entry storage and ambient details.
RB(1.99,.65,4.38,.19,.87,.47,.014,'oak2',1);for(let j=0;j<2;j++){faceX(2.095,.43+j*.40,4.38,.38,.45,'#e7e1d5',2);handleX(2.114,.53+j*.40,4.38,.14)}RB(1.93,1.65,4.37,.027,.86,.45,.012,'mirror',5);
// Full-size acoustic guitar, centered on visible left wall above headboard.
ell(.085,1.73,2.12,.055,.205,.165,'oak2',1);ell(.085,1.91,2.12,.050,.142,.117,'oak2',1);ell(.143,1.88,2.12,.005,.055,.055,'dark');RB(.15,2.12,2.12,.035,.35,.052,.008,'brown',1);RB(.15,2.34,2.12,.04,.12,.082,.01,'oak',1);for(let i=0;i<6;i++)beam([.174,1.71,2.12+(i-2.5)*.006],[.174,2.36,2.12+(i-2.5)*.006],.0008,'metal',5);RB(.15,1.71,2.12,.013,.028,.11,.003,'brown',1);
for(let z of [.85,2.22,3.65]){cyl(2.45,2.56,z,.08,.055,'white',5,.08,36);cyl(2.45,2.529,z,.055,.012,'warm',4,.055,36)}

// Second studio, opposite the original across a shared hallway. Local coordinates mirror in Z.
const firstGroups=groups;
let secondGroups=new Map();
function mirrorData(data){let a=[];for(let i=0;i<data.length;i+=24){for(const off of [0,16,8]){let q=i+off;a.push(data[q],data[q+1],END-data[q+2],data[q+3],data[q+4],-data[q+5],data[q+6],data[q+7]);}}return a;}
for(const [k,a] of firstGroups){const g=k.split('|')[0];if(['always','leftwall','rightwall','windowwall','entrywall','ceiling','bath','bathwalls'].includes(g))secondGroups.set(k,a.slice());}
// Horizontal bed, shifted 3 cm toward the bathroom. Preserve the original lid animation.
 for(const [k,a] of firstGroups){if(k.startsWith('bedBase|')||k.startsWith('bedLid')){let b=a.slice();for(let i=0;i<b.length;i+=8)b[i+2]+=.03;secondGroups.set(k,b);}}
groups=secondGroups;current='furniture';
// Sofa 1.80 x 1.08 x 1.05, back to window. Wardrobe replaces office.
 RB(2.62,.25,.56,1.80,.36,1.08,.07,'taupe',3);
 RB(2.62,.70,.12,1.80,.70,.20,.10,'taupe',3);
 for(let x of [1.85,3.39])RB(x,.52,.58,.26,.47,.94,.085,'beige',3);
 for(let x of [2.18,2.62,3.06]){RB(x,.48,.65,.42,.18,.67,.055,'linen',3);RB(x,.78,.31,.42,.43,.19,.06,'beige',3);}
 for(let x of [1.83,3.41])for(let z of [.14,.97])cyl(x,.07,z,.038,.12,'brown',1);
 // Full-height wardrobe along left wall, sliding fronts with usable interior.
 box(.045,1.31,.66,.035,2.54,1.24,'cream',2);for(let z of [.06,1.26])box(.33,1.31,z,.60,2.54,.035,'cream',2);
 for(let y of [.08,.72,2.43,2.56])box(.33,y,.66,.60,.035,1.20,'oak2',1);
 beam([.33,2.25,.10],[.33,2.25,1.22],.015,'metal',5);
 for(let z of [.20,.38,.56,.74,.92,1.10])RB(.33,1.70,z,.35,.82,.12,.025,'linen',3);
 for(let k=0;k<=6;k++){let slide=.57*k/6;current='wardrobeDoor'+k;faceX(.65,1.25,.36+slide,2.31,.59,'#e9e2d5',2);faceX(.62,1.25,.96,2.31,.59,'#e9e2d5',2);beam([.67,.95,.13+slide],[.67,1.35,.13+slide],.009,'dark',5);}current='furniture';
 // Low floating console and overhead storage on the right. TV pivots on an extended bracket.
 box(3.54,1.40,1.92,.035,2.35,1.28,'oak2',1);for(let z=1.29;z<2.55;z+=.09)box(3.515,1.40,z,.014,2.35,.027,'oak',1);
 RB(3.40,.415,1.92,.28,.035,1.20,.009,'oak',1);RB(3.40,.625,1.92,.28,.035,1.20,.009,'oak',1);for(let z of [1.34,1.92,2.50])RB(3.40,.52,z,.28,.19,.025,.006,'oak',1);
 RB(3.43,.472,2.10,.16,.065,.275,.008,'white',5);cyl(3.43,.509,2.10,.059,.004,'black',5);RB(3.41,.459,2.38,.13,.033,.13,.009,'dark',5);RB(3.46,.74,1.52,.025,.18,.14,.006,'brown',1);plant(3.42,.65,2.38,.32);
 box(3.49,1.47,1.92,.055,.24,.20,'dark',5);beam([3.48,1.47,1.92],[3.08,1.47,1.92],.033,'dark',5);
 current='tvHead';RB(3.08,1.48,1.92,.047,.656,1.13,.012,'black',5);current='tvLiving';RB(3.053,1.48,1.92,.008,.623,1.107,.004,'#20272a',5);current='tvBed';RB(3.053,1.48,1.92,.008,.623,1.107,.004,'#36575d',4);current='furniture';
 // Overhead cabinet carcass, sliding fronts; no door lifts into the ceiling.
 function bCab(x,z,w,d){box(x,2.54,z,w,.035,d,'oak2',1);box(x,1.96,z,w,.035,d,'oak2',1);}
 bCab(3.38,1.92,.34,1.24);box(3.54,2.25,1.92,.025,.58,1.24,'cream',2);for(let z of [1.31,2.53])box(3.38,2.25,z,.34,.58,.025,'cream',2);box(3.38,2.25,1.92,.34,.025,1.20,'cream',2);
 for(let k=0;k<=6;k++){current='tvUpper'+k;faceX(3.19,2.25,1.62+.58*k/6,.55,.60,'oak2',1);faceX(3.22,2.25,2.22,.55,.60,'oak2',1);}current='furniture';
 // L-shaped storage above the bed, padded side panel and reading lights.
 bCab(.92,2.69,1.73,.32);box(.92,2.25,2.84,1.73,.58,.025,'cream',2);for(let x of [.065,1.775])box(x,2.25,2.69,.025,.58,.32,'cream',2);bCab(.19,2.01,.32,1.04);box(.04,2.25,2.01,.025,.58,1.04,'cream',2);for(let z of [1.50,2.52])box(.19,2.25,z,.32,.58,.025,'cream',2);
 for(let k=0;k<=6;k++){current='bedUpper'+k;let d=.40*k/6;for(let x of [.28+d,.70,1.12+d,1.55])RB(x,2.25,2.515+(x===.70||x===1.55?.025:0),.415,.55,.022,.006,'oak2',1);faceX(.36,2.25,1.76+.48*k/6,.55,.49,'oak2',1);faceX(.33,2.25,2.25,.55,.49,'oak2',1);}current='furniture';
 box(.92,1.939,2.64,1.64,.014,.035,'warm',4);box(.19,1.939,2.01,.028,.014,.96,'warm',4);RB(.915,1.09,2.842,1.73,.94,.040,.016,'linen',3);
 // Compact C-table: slides between parked and usable positions without blocking the main passage.
 current='sideTable';RB(2.96,.64,1.13,.46,.045,.34,.018,'oak',1);RB(3.15,.33,1.13,.035,.62,.035,.006,'dark',5);RB(2.96,.055,1.13,.43,.035,.30,.012,'dark',5);current='furniture';
 // Guitar on exposed left wall between wardrobe and bed (above the narrow gap).
 ell(.085,1.67,1.42,.055,.205,.13,'oak2',1);ell(.085,1.85,1.42,.05,.142,.10,'oak2',1);ell(.143,1.82,1.42,.005,.05,.05,'dark');RB(.15,2.01,1.42,.035,.35,.052,.008,'brown',1);RB(.15,2.21,1.42,.04,.12,.082,.01,'oak',1);

// Fridge, kitchen and bathroom stay in their equivalent positions.
RB(3.165,.94,2.98,.72,1.85,.70,.038,'#aeb3b2',5);faceX(2.795,1.40,2.98,.84,.65,'#bfc4c2',5);faceX(2.795,.51,2.98,.89,.65,'#bfc4c2',5);beam([2.77,1.13,2.75],[2.77,1.58,2.75],.013,'dark',5);beam([2.77,.59,2.75],[2.77,.94,2.75],.013,'dark',5);

{current='furniture';const bk0=3.36,bk1=4.64;
RB(3.26,.48,(bk0+bk1)/2,.57,.80,bk1-bk0,.012,'cream',2);box(3.30,.085,(bk0+bk1)/2,.45,.14,bk1-bk0,'dark');
let bmodules=[[3.36,3.76],[3.76,4.09],[4.09,4.64]];
for(let i=0;i<bmodules.length;i++){let [a,b]=bmodules[i],z=(a+b)/2,d=b-a-.012;if(i===1){for(let j=0;j<3;j++){faceX(2.96,.28+j*.245,z,.23,d,'#ebe5d9',2);handleX(2.94,.35+j*.245,z,.14)}}else{faceX(2.96,.49,z,.76,d,'#ebe5d9',2);handleX(2.94,.79,z,.15)}}
RB(3.24,.925,(bk0+bk1)/2,.64,.055,bk1-bk0,.014,'#d4c9b6',2);
RB(3.24,.958,3.54,.48,.016,.32,.009,'black',5);function bringY(x,y,z,r,c){for(let i=0;i<40;i++){let a=i*Math.PI/20,b=(i+1)*Math.PI/20;beam([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],.0018,c,5)}}for(let x of [3.12,3.36])bringY(x,.969,3.54,.088,'#8c9695');
RB(3.23,.96,4.34,.43,.018,.43,.018,'metal',5);RB(3.23,.971,4.34,.36,.006,.35,.018,'#5e6868',5);cyl(3.23,.977,4.34,.037,.004,'metal',5);beam([3.48,.96,4.34],[3.48,1.19,4.34],.014,'metal',5);beam([3.48,1.19,4.34],[3.30,1.19,4.34],.014,'metal',5);beam([3.30,1.19,4.34],[3.30,1.13,4.34],.014,'metal',5);
box(3.545,1.24,(bk0+bk1)/2,.025,.57,bk1-bk0,'#e6e0d6',2);for(let z=bk0+.25;z<bk1;z+=.25)box(3.529,1.24,z,.006,.55,.004,'#c9c3b9',2);
for(let [a,b] of [[3.36,3.76],[3.76,4.09],[4.09,4.64]]){let z=(a+b)/2;RB(3.385,2.21,z,.32,.52,b-a-.012,.009,'oak',1);faceX(3.214,2.21,z,.50,b-a-.025,'oak2',1);handleX(3.195,2.02,z,.12);}
// microwave niche above prep area, ventilation space indicated
RB(3.36,1.71,3.73,.36,.035,.53,.007,'oak',1);RB(3.36,1.86,3.73,.32,.25,.46,.018,'stone',5);RB(3.19,1.86,3.69,.012,.18,.31,.008,'black',5);RB(3.19,1.86,3.91,.012,.18,.08,.006,'dark',5);
box(3.34,1.60,3.98,.08,.015,1.30,'warm',4);
// Entry storage and ambient details.
RB(1.99,.65,4.38,.19,.87,.47,.014,'oak2',1);for(let j=0;j<2;j++){faceX(2.095,.43+j*.40,4.38,.38,.45,'#e7e1d5',2);handleX(2.114,.53+j*.40,4.38,.14)}RB(1.93,1.65,4.37,.027,.86,.45,.012,'mirror',5);
}

current='furniture';beam([.65,2.52,.12],[2.58,2.52,.12],.014,'dark',5);curtain(.67,.94,.12,2.48,.80,'linen');curtain(2.31,2.58,.12,2.48,.80,'linen');
for(let z of [.85,2.22,3.65]){cyl(2.45,2.56,z,.08,.055,'white',5,.08,24);cyl(2.45,2.529,z,.055,.012,'warm',4,.055,24);}
groups=firstGroups;for(const [k,a] of secondGroups)groups.set('B:'+k,mirrorData(a));secondGroups.clear();
// Shared hall: 1.60 m clear, tile floor, end walls, ceiling, lit door surrounds.
current='hall';box(W/2,-.045,(D+ENTRY_B)/2,W,.09,ENTRY_B-D,'stone',2);
for(let x=.30;x<W;x+=.60)for(let z=D+.25;z<ENTRY_B;z+=.50)box(x,.004,z,.595,.008,.495,'#d2c9bb',2);
wall(-.065,(D+ENTRY_B)/2,.13,ENTRY_B-D);wall(W+.065,(D+ENTRY_B)/2,.13,ENTRY_B-D);
current='hallceiling';for(const x of [.68,2.40]){box(x,2.49,(D+ENTRY_B)/2,.60,.035,.20,'warm',4);}
current='hallceiling';box(W/2,H+.055,(D+ENTRY_B)/2,W,.11,ENTRY_B-D,'white');
// Door leaves are truly rotated about their hinges every frame, independently.
const DOOR_X=2.78,DOOR_Z=D-.025;
current='doorA';box(2.40,1.05,DOOR_Z,.76,2.10,.045,'oak',1);box(2.09,1.03,DOOR_Z-.035,.10,.032,.045,'dark',5);box(2.09,1.03,DOOR_Z+.035,.10,.032,.045,'dark',5);
current='doorB';box(2.40,1.05,END-DOOR_Z,.76,2.10,.045,'oak2',1);box(2.09,1.03,END-DOOR_Z-.035,.10,.032,.045,'dark',5);box(2.09,1.03,END-DOOR_Z+.035,.10,.032,.045,'dark',5);
// Number plates, simple seven-segment characters 1610 / 1611.
current='hall';function numberPlate(z,last){box(1.60,1.62,z,.43,.19,.027,'dark',5);const digits=[1,6,1,last],segs={0:'abcdef',1:'bc',6:'afgecd'};for(let i=0;i<4;i++){let x=1.45+i*.10;for(const s of segs[digits[i]]){let [dx,dy,w,h]={a:[0,.057,.060,.010],g:[0,0,.060,.010],d:[0,-.057,.060,.010],f:[-.030,.030,.010,.051],b:[.030,.030,.010,.051],e:[-.030,-.030,.010,.051],c:[.030,-.030,.010,.051]}[s];box(x+dx,1.62+dy,z+(z<D+1? .018:-.018),w,h,.008,'warm',4);}}}numberPlate(D+.15,0);numberPlate(ENTRY_B-.15,1);
current='furniture';

// Build meshes
let meshes=[];
for(const [key,data] of groups){ const [group,col,mat]=key.split('|'); let b=null; if(gl){ b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW); } meshes.push({group,col:rgb(col),mat:+mat,b,count:data.length/8,data:gl?null:data}); }
if(gl){ gl.enable(gl.DEPTH_TEST); gl.clearColor(0.62,0.63,0.60,1); }

function normalize(v){ let l=Math.hypot(...v)||1; return v.map(x=>x/l); }
function cross(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
function dot(a,b){ return a.reduce((s,x,i)=>s+x*b[i],0); }
function look(eye,target){ const z=normalize(eye.map((x,i)=>x-target[i])), x=normalize(cross([0,1,0],z)), y=cross(z,x); return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]); }
function persp(fov,aspect,n,f){ const q=1/Math.tan(fov/2); return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]); }
function mul(a,b){ const c=new Float32Array(16); for(let i=0;i<4;i++) for(let j=0;j<4;j++) for(let k=0;k<4;k++) c[i*4+j]+=a[k*4+j]*b[i*4+k]; return c; }

const stops=[
{name:'Corredor',p:[2.40,1.62,(D+ENTRY_B)/2],yaw:Math.PI,pitch:0,desc:'Corredor compartilhado: 1610 de um lado e 1611 do outro. Aproxime-se das portas e pressione F ou toque em Porta.'},
{name:'1610 · Entrada',p:[2.46,1.62,4.41],yaw:Math.PI,pitch:-.10,desc:'Entrada e passagem central, com cozinha à direita.'},
{name:'Escritório',p:[1.42,1.62,.87],yaw:-Math.PI/2,pitch:-.20,desc:'Mesa mais estreita com folha articulada no canto da janela. Monitor e cadeira ficam na parede esquerda.'},
{name:'TV da cama',p:[.53,1.12,2.12],yaw:Math.PI/2,pitch:.09,desc:'Vista da cama para a TV de 50 polegadas, com rack flutuante de 1,20 × 0,28 m. Distância visual próxima de 2,9 m.'},
{name:'Quarto',p:[2.43,1.57,2.12],yaw:-Math.PI/2,pitch:-.18,desc:'Cama baú, armários aéreos em L e parede sem divisória entre cama e escritório.'},
{name:'Cozinha',p:[2.37,1.60,3.68],yaw:Math.PI/2,pitch:-.27,desc:'Cozinha linear compacta, liberando espaço para o rack e a TV de frente para a cama.'},
{name:'Armário',p:[2.45,1.58,.73],yaw:Math.PI/2,pitch:-.10,desc:'Roupeiro encostado na parede superior, com portas de correr e extensão suspensa sobre a TV.'},
{name:'Rack',p:[2.48,1.55,1.90],yaw:Math.PI/2,pitch:-.22,desc:'Rack flutuante com Xbox, TV box, fotografias e armário superior complementar.'},
{name:'Banheiro',p:[1.18,1.58,3.75],yaw:-.65,pitch:-.23,desc:'Banheiro mantido na posição original.'},
{name:'1611 · Entrada',p:[2.40,1.62,END-4.36],yaw:0,pitch:-.08,desc:'Studio residencial: sofá, cama horizontal, roupeiro à esquerda e TV articulada. Sem escritório.'},
{name:'1611 · Sofá',p:[2.52,1.05,END-.65],yaw:Math.PI-.42,pitch:.09,desc:'Vista sentada no sofá de 1,80 × 1,08 m. Use V para orientar a TV para o sofá ou cama.'},
{name:'1611 · Quarto',p:[2.42,1.60,END-2.24],yaw:-Math.PI/2,pitch:-.20,desc:'Cama baú horizontal e armários aéreos em L.'},
{name:'1611 · Roupeiro',p:[1.12,1.60,END-.70],yaw:-Math.PI/2,pitch:-.1,desc:'Roupeiro com portas de correr, no antigo escritório. Acesso estreito entre cama e sofá.'}];
let eye=[...stops[0].p], yaw=stops[0].yaw, pitch=stops[0].pitch, overview=false, night=false, opened=false, curtainShut=false, tvMode=0, active=0, auto=false, orbit=-0.15, orbitY=1.47, zoom=11.9, drag=null, last=0, tourStart=0, transition=null, deskOpen=false, wardrobeOpen=false, tvUpperOpen=false, bedUpperOpen=false, bedBoxOpen=false, chairAnim=0, deskAnim=0, wardrobeAnim=0, tvUpperAnim=0, bedUpperAnim=0, bedBoxAnim=0;
const doorState={A:{open:false,v:0},B:{open:false,v:0}}, bState={chair:false,wardrobe:false,bed:false,tv:0,chairAnim:0,wardrobeAnim:0,bedAnim:0,angle:true,angleAnim:1,upper:false,upperAnim:0,bedUpper:false,bedUpperAnim:0};
function zone(){return eye[2]<D?'A':eye[2]>ENTRY_B?'B':'hall';}
function nearestDoor(){const da=Math.hypot(eye[0]-2.4,eye[2]-D),db=Math.hypot(eye[0]-2.4,eye[2]-ENTRY_B);return Math.min(da,db)<1.55?(da<=db?'A':'B'):null;}
function doorPose(id){return {x:DOOR_X,z:id==='A'?DOOR_Z:END-DOOR_Z,a:(id==='A'?-1:1)*Math.PI*.50*doorState[id].v};}
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function doorMatrix(id){let {x,z,a}=doorPose(id),c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x-c*x-s*z,0,z+s*x-c*z,1]);}
function doorDist(x,z,id,v=doorState[id].v){const p=doorPose(id),a=(id==='A'?-1:1)*Math.PI*.50*v;let dx=-.76*Math.cos(a),dz=.76*Math.sin(a),t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(.76*.76)));return Math.hypot(x-p.x-t*dx,z-p.z-t*dz);}
function toggleDoor(id=nearestDoor()){if(!id)return;let d=doorState[id];if([0,.25,.5,.75,1].some(v=>doorDist(eye[0],eye[2],id,v)<.16)){setDesc('Afaste-se da área de giro da porta.');return;}d.open=!d.open;setDesc('Porta '+(id==='A'?'1610':'1611')+(d.open?' abrindo.':' fechando.'));updateToggleButtons();}
function updateDoorUI(){if(lastZone!==zone()){lastZone=zone();updateToggleButtons();}const id=nearestDoor(),btn=$('#doorBtn');btn.style.display=!overview&&id&&overlay.classList.contains('hidden')?'block':'none';if(id)btn.textContent=(doorState[id].open?'Fechar ':'Abrir ')+(id==='A'?'1610':'1611');for(const i of ['A','B'])$('#menuDoor'+i).textContent=(doorState[i].open?'Fechar ':'Abrir ') +(i==='A'?'1610':'1611');$('#zoneLabel').textContent=zone()==='hall'?'Corredor':zone()==='A'?'Studio 1610 · Escritório':'Studio 1611 · Sofá';}
const keys=new Set(), $=s=>document.querySelector(s), desc=$('#desc');
const touchOnly=matchMedia('(pointer:coarse)').matches;
let moveTouch=null,lookTouch=null,analogF=0,analogR=0;
const joy=$('#joystick'),knob=$('#joystickKnob');
if(touchOnly){document.body.classList.add('mobile-play');$('#menu .meta').textContent='Celular: arraste na esquerda para caminhar e na direita para olhar. Abra o Menu para interagir com mesa, armários, TV e cama baú.';$('#menuFoot').textContent='No celular, toque em Entrar. O botão Porta aparece próximo à entrada. O Menu permite controlar os móveis de cada unidade.';$('#heroGrid .card:nth-child(2) ul').innerHTML='<li><b>Esquerda:</b> joystick virtual, movimento em todas as direções.</li><li><b>Direita:</b> arraste para olhar em 360°.</li><li><b>Menu:</b> pause e altere os objetos.</li><li><b>Visão geral:</b> arraste em qualquer lado para orbitar.</li>';}
function resetTouch(){moveTouch=null;lookTouch=null;drag=null;analogF=0;analogR=0;joy.classList.remove('active');joy.style.left='';joy.style.top='';knob.style.transform='translate(-50%,-50%)';}
function updateStick(x,y){const dx=x-moveTouch.x,dy=y-moveTouch.y,dist=Math.hypot(dx,dy),radius=43,dead=5;const strength=Math.max(0,Math.min(1,(dist-dead)/(radius-dead)));analogF=dist?-dy/dist*strength:0;analogR=dist?dx/dist*strength:0;const k=dist?Math.min(1,radius/dist):0;knob.style.transform=`translate(calc(-50% + ${dx*k}px),calc(-50% + ${dy*k}px))`;}


function setDesc(text){ desc.textContent=text; }
function selectStop(i){resetTouch();active=i;overview=false;const s=stops[i];eye=[...s.p];yaw=s.yaw;pitch=s.pitch;transition=null;updateToggleButtons();document.querySelectorAll('#stops button').forEach((b,j)=>b.classList.toggle('active',j===i));setDesc(s.desc);tourStart=performance.now();}
function updateToggleButtons(){document.body.classList.toggle('overview-mode',overview); $('#overviewBtn').classList.toggle('active',overview); $('#nightBtn').classList.toggle('active',night); $('#nightBtn').textContent = night ? '☀ Dia' : '☾ Noite'; $('#tableBtn').classList.toggle('active',opened); $('#tableBtn').textContent = opened ? 'Recolher cadeira' : 'Puxar cadeira'; $('#deskBtn').classList.toggle('active',deskOpen); $('#deskBtn').textContent = deskOpen ? 'Fechar mesa' : 'Expandir mesa'; $('#bedBoxBtn').classList.toggle('active',bedBoxOpen); $('#bedBoxBtn').textContent = bedBoxOpen ? 'Fechar cama baú' : 'Abrir cama baú'; $('#tourBtn').classList.toggle('active',auto); $('#tourBtn').textContent = auto ? '■ Parar' : '▶ Tour'; $('#menuNightBtn').textContent = night ? 'Modo dia' : 'Modo noite'; $('#menuTableBtn').textContent = opened ? 'Recolher cadeira' : 'Puxar cadeira'; $('#menuDeskBtn').textContent = deskOpen ? 'Fechar mesa articulada' : 'Expandir mesa articulada'; $('#menuWardrobeBtn').textContent = wardrobeOpen ? 'Fechar roupeiro' : 'Abrir roupeiro'; $('#menuTvCabBtn').textContent = tvUpperOpen ? 'Fechar armário da TV' : 'Abrir armário da TV'; $('#menuBedCabBtn').textContent = bedUpperOpen ? 'Fechar armário da cama' : 'Abrir armário da cama'; $('#menuBedBoxBtn').textContent = bedBoxOpen ? 'Fechar cama baú' : 'Abrir cama baú'; $('#menuTourBtn').textContent = auto ? 'Parar tour' : 'Iniciar tour guiado'; for(const id of ['#tvBtn','#menuTvBtn'])$(id).textContent='TV: '+['Desligada','Ligada'][zone()==='B'?bState.tv:tvMode]; if(zone()==='B'){for(const id of ['#tableBtn','#menuTableBtn'])$(id).textContent=bState.chair?'Recolher apoio':'Puxar apoio';for(const id of ['#bedBoxBtn','#menuBedBoxBtn'])$(id).textContent=bState.bed?'Fechar cama baú':'Abrir cama baú';$('#menuWardrobeBtn').textContent=bState.wardrobe?'Fechar roupeiro':'Abrir roupeiro';$('#menuTvCabBtn').textContent=bState.upper?'Fechar armário da TV':'Abrir armário da TV';$('#menuBedCabBtn').textContent=bState.bedUpper?'Fechar armário da cama':'Abrir armário da cama';} for(const id of ['#deskBtn','#menuDeskBtn'])$(id).style.display=zone()==='B'?'none':'';for(const id of ['#angleBtn','#menuAngleBtn']){const b=$(id);if(b){b.style.display=zone()==='B'?'':'none';b.textContent=bState.angle?'TV para cama':'TV para sofá';}} }
function toggleOverview(){ resetTouch(); overview=!overview; if(overview && locked()) document.exitPointerLock(); if(overview)closeMenu(); auto=false; transition=null; setDesc(overview ? 'Vista geral sem teto para entender a nova setorização: quarto, escritório, roupeiro, rack, TV e cozinha.' : stops[active].desc); updateToggleButtons(); }
function toggleNight(){ night=!night; updateToggleButtons(); }
function toggleTable(){if(zone()==='B'){bState.chair=!bState.chair;updateToggleButtons();setDesc(bState.chair?'Mesa de apoio aproximada do sofá.':'Mesa de apoio recolhida.');return;}if(!opened&&eye[0]>.65&&eye[0]<1.28&&eye[2]>.43&&eye[2]<1.10&&eye[1]>1.2){setDesc('Afaste-se um pouco para puxar a cadeira.');return;}opened=!opened;updateToggleButtons();}
function toggleDesk(){if(zone()==='B'){setDesc('O 1611 não tem escritório. Use E para mover a mesa de apoio.');return;}deskOpen=!deskOpen; updateToggleButtons(); setDesc(deskOpen?'Mesa articulada expandida.':'Mesa articulada recolhida.');}
function toggleWardrobe(){if(zone()==='B'){bState.wardrobe=!bState.wardrobe;updateToggleButtons();return;}wardrobeOpen=!wardrobeOpen; updateToggleButtons(); setDesc(wardrobeOpen?'Roupeiro aberto.':'Roupeiro fechado.');}
function toggleTvUpper(){if(zone()==='B'){bState.upper=!bState.upper;updateToggleButtons();return;}tvUpperOpen=!tvUpperOpen; updateToggleButtons(); setDesc(tvUpperOpen?'Armário superior da TV aberto.':'Armário superior da TV fechado.');}
function toggleBedUpper(){if(zone()==='B'){bState.bedUpper=!bState.bedUpper;updateToggleButtons();return;}bedUpperOpen=!bedUpperOpen; updateToggleButtons(); setDesc(bedUpperOpen?'Armários aéreos em L abertos.':'Armários aéreos em L fechados.');}
function toggleBedBox(){if(zone()==='B'){bState.bed=!bState.bed;updateToggleButtons();return;}bedBoxOpen=!bedBoxOpen; updateToggleButtons(); setDesc(bedBoxOpen?'Cama baú aberta.':'Cama baú fechada.');}
function toggleCurtain(){return;}
function toggleTV(){if(zone()==='B'){bState.tv=1-bState.tv;updateToggleButtons();return;}tvMode=1-tvMode;updateToggleButtons();setDesc(tvMode?'TV ligada (tela ilustrativa).':'TV desligada.');}
function hiddenGroup(g){if(g.startsWith('B:')){let k=g.slice(2);const stage=(p,v,n)=>k.startsWith(p)&&k!==p+Math.round(v*n);return (k==='tableClosed'&&bState.chair)||(k==='tableOpen'&&!bState.chair)||(k==='tvLiving'&&bState.tv!==0)||(k==='tvBed'&&bState.tv!==1)||stage('wardrobeDoor',bState.wardrobeAnim,6)||stage('bedLid',bState.bedAnim,8)||stage('tvUpper',bState.upperAnim,6)||stage('bedUpper',bState.bedUpperAnim,6);}const stage=(prefix,val,max)=>{if(!g.startsWith(prefix))return false; const idx=Math.round(val*max); return g!==prefix+idx;}; return (g==='tableClosed'&&opened)||(g==='tableOpen'&&!opened)||(g==='curtainClosed')||(g==='curtainOpen')||(g==='tvLiving'&&tvMode!==0)||(g==='tvBed'&&tvMode!==1)||(g==='tvParked'&&tvMode!==2)||stage('deskLeaf',deskAnim,6)||stage('wardrobeDoor',wardrobeAnim,6)||stage('tvUpper',tvUpperAnim,6)||stage('bedUpper',bedUpperAnim,6)||stage('bedLid',bedBoxAnim,8);}

function toggleTour(){ auto=!auto; if(auto){ selectStop(0,true); } updateToggleButtons(); }
for(const [i,s] of stops.entries()){ const b=document.createElement('button'); b.textContent=s.name; b.onclick=()=>{ auto=false; updateToggleButtons(); selectStop(i,true); }; $('#stops').appendChild(b); }

function toggleAngle(){if(zone()!=='B')return;bState.angle=!bState.angle;updateToggleButtons();setDesc(bState.angle?'TV voltada para o sofá.':'TV voltada para a cama.');}
 for(const [id,after] of [['angleBtn','#tvBtn'],['menuAngleBtn','#menuTvBtn']]){const b=document.createElement('button');b.id=id;b.textContent='Girar TV';b.onclick=toggleAngle;$(after).after(b);}
 $('#overviewBtn').onclick=toggleOverview; $('#nightBtn').onclick=toggleNight; $('#tableBtn').onclick=toggleTable; $('#deskBtn').onclick=toggleDesk; $('#tvBtn').onclick=toggleTV; $('#bedBoxBtn').onclick=toggleBedBox; $('#tourBtn').onclick=toggleTour;
$('#menuOverviewBtn').onclick=()=>{if(!overview)toggleOverview();closeMenu();}; $('#menuNightBtn').onclick=toggleNight; $('#menuTableBtn').onclick=toggleTable; $('#menuDeskBtn').onclick=toggleDesk; $('#menuWardrobeBtn').onclick=toggleWardrobe; $('#menuTvCabBtn').onclick=toggleTvUpper; $('#menuBedCabBtn').onclick=toggleBedUpper; $('#menuBedBoxBtn').onclick=toggleBedBox; $('#menuTvBtn').onclick=toggleTV; $('#menuTourBtn').onclick=()=>{toggleTour();closeMenu();};
$('#menuBtn').onclick=()=>openMenu(true);$('#doorBtn').onclick=()=>toggleDoor();$('#menuDoorA').onclick=()=>{toggleDoor('A');};$('#menuDoorB').onclick=()=>{toggleDoor('B');};

const overlay=$('#overlay'), enterBtn=$('#enterBtn'), resumeBtn=$('#resumeBtn');
let firstMenu=true,lastZone='';
function locked(){ return document.pointerLockElement===canvas; }
function openMenu(isPause){ resetTouch(); auto=false; transition=null; updateToggleButtons(); keys.clear(); if(locked()) document.exitPointerLock(); overlay.classList.remove('hidden'); firstMenu=!isPause; resumeBtn.style.display=isPause?'inline-flex':'none'; enterBtn.style.display=isPause?'none':'inline-flex'; }
function closeMenu(){ overlay.classList.add('hidden'); }
function requestGameMode(){ resetTouch(); if(overview) overview=false; updateToggleButtons(); closeMenu(); if(!touchOnly && canvas.requestPointerLock){ try{ const res=canvas.requestPointerLock(); if(res && res.catch) res.catch(()=>{ closeMenu(); $('#status').textContent='Clique em Entrar ou clique na cena para capturar o mouse. ESC abre o menu.'; }); }catch(e){ closeMenu(); } } }
enterBtn.onclick=requestGameMode; resumeBtn.onclick=requestGameMode;
canvas.addEventListener('click',()=>{ if(!touchOnly && !overview && !locked() && overlay.classList.contains('hidden')) requestGameMode(); });

document.addEventListener('pointerlockchange',()=>{ const now=locked(); document.body.classList.toggle('locked',now); if(now){ closeMenu(); } else if(!touchOnly && !overview){ openMenu(true); keys.clear(); } });
document.addEventListener('pointerlockerror',()=>{ closeMenu(); $('#status').textContent='Clique em Entrar ou clique na cena para capturar o mouse. ESC abre o menu.'; });
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(locked())document.exitPointerLock();else openMenu(true);}if(overlay.classList.contains('hidden')&&!e.repeat){const k=e.key.toLowerCase(); if(k==='f')toggleDoor(); if(k==='e')toggleTable(); if(k==='r')toggleDesk(); if(k==='o')toggleWardrobe(); if(k==='p')toggleTvUpper(); if(k==='l')toggleBedUpper(); if(k==='b')toggleBedBox(); if(k==='n')toggleNight(); if(k==='t')toggleTV(); if(k==='v')toggleAngle();}});

function rotateCamera(dx,dy){ if(!dx && !dy) return; if(transition || auto){ transition=null; auto=false; updateToggleButtons(); } if(overview){ orbit -= dx*0.007; orbitY = Math.max(0.22,Math.min(1.48, orbitY + dy*0.006)); } else { yaw -= dx*0.005; pitch = Math.max(-1.4,Math.min(1.4,pitch - dy*0.005)); } }
document.addEventListener('mousemove',e=>{ if(locked() && !overview){ rotateCamera(e.movementX||0,e.movementY||0); } });
canvas.addEventListener('pointerdown',e=>{
 if(locked()||!overlay.classList.contains('hidden'))return;
 if(e.pointerType==='touch'){
   e.preventDefault();
   if(!overview && e.clientX<canvas.getBoundingClientRect().left+canvas.clientWidth/2){
     if(moveTouch!==null)return;
     moveTouch={id:e.pointerId,x:e.clientX,y:e.clientY};analogF=analogR=0;
     joy.style.left=e.clientX+'px';joy.style.top=e.clientY+'px';joy.classList.add('active');
   }else{
     if(lookTouch!==null)return;
     lookTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
   }
   canvas.setPointerCapture(e.pointerId);return;
 }
 if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(locked()||!overlay.classList.contains('hidden'))return;
 if(moveTouch?.id===e.pointerId){updateStick(e.clientX,e.clientY);return;}
 if(lookTouch?.id===e.pointerId){const dx=e.clientX-lookTouch.x,dy=e.clientY-lookTouch.y;lookTouch.x=e.clientX;lookTouch.y=e.clientY;rotateCamera(dx*.85,dy*.85);return;}
 if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;rotateCamera(dx,dy);
});
function endPointer(e){if(moveTouch?.id===e.pointerId){moveTouch=null;analogF=analogR=0;joy.classList.remove('active');joy.style.left='';joy.style.top='';knob.style.transform='translate(-50%,-50%)';}if(lookTouch?.id===e.pointerId)lookTouch=null;if(drag?.id===e.pointerId)drag=null;}
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,endPointer);
window.addEventListener('blur',()=>{resetTouch();if(locked())document.exitPointerLock();keys.clear();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetTouch();keys.clear();}});
window.addEventListener('orientationchange',resetTouch);
canvas.addEventListener('wheel',e=>{ if(overview){ zoom=Math.max(4.1,Math.min(20.0, zoom+e.deltaY*0.008)); e.preventDefault(); } }, {passive:false});

const moveMap={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r'};
window.addEventListener('keydown',e=>{ const k=moveMap[e.key.toLowerCase()]; if(k){ keys.add(k); e.preventDefault(); } });
window.addEventListener('keyup',e=> keys.delete(moveMap[e.key.toLowerCase()]));
document.querySelectorAll('[data-move]').forEach(btn=>{ btn.onpointerdown=e=>{ e.preventDefault(); btn.setPointerCapture(e.pointerId); keys.add(btn.dataset.move); }; for(const evt of ['pointerup','pointercancel','lostpointercapture']) btn.addEventListener(evt,()=>keys.delete(btn.dataset.move)); });

function clearA(x,z){const r=.10;const rects=[[.02,1.97,1.42,2.86],[.03,.58,.03,1.15],[.55,1.14,.03,.43],[2.92,3.56,.02,1.26],[3.24,3.56,1.28,2.56],[2.75,3.56,2.56,3.28],[2.89,3.56,3.32,4.67],[0,1.83,2.865,2.935],[1.83,1.90,2.935,3.425],[1.83,1.90,4.15,4.67],[0,.88,3.80,4.67],[.14,.54,3.03,3.72],[.93,1.68,4.14,4.67],[1.90,2.10,4.14,4.62]];if(chairAnim>.5)rects.push([.68,1.18,.53,1.01]);else rects.push([.36,.86,.53,1.01]); rects.push([.76,1.14+.27*deskAnim,.11,.35+.27*deskAnim]); return !rects.some(a=>x>a[0]-r&&x<a[1]+r&&z>a[2]-r&&z<a[3]+r)}

function clearB(x,z){const r=.10,rects=[[.02,1.97,1.45,2.89],[1.72,3.52,.02,1.10],[.02,.67,.04,1.28],[3.24,3.56,1.28,2.56],[2.75,3.56,2.62,3.33],[2.89,3.56,3.36,4.67],[0,1.83,2.865,2.935],[1.83,1.90,2.935,3.425],[1.83,1.90,4.15,4.67],[0,.88,3.80,4.67],[.14,.54,3.03,3.72],[.93,1.68,4.14,4.67],[1.90,2.10,4.14,4.62]];const a=bState.chairAnim;rects.push([2.73-.23*a,3.19-.23*a,.96+.26*a,1.30+.26*a]);return !rects.some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r);}
function clearPoint(x,z){if(x<.13||x>W-.13||z<.13||z>END-.13)return false;for(const id of ['A','B'])if(doorDist(x,z,id)<.145)return false;const inDoor=x>2.15&&x<2.65;if(z>D-.13&&z<D+.26&&!inDoor)return false;if(z>ENTRY_B-.26&&z<ENTRY_B+.13&&!inDoor)return false;if(z<D)return clearA(x,z);if(z>ENTRY_B)return clearB(x,END-z);return true;}
function hideOverview(g){return overview&&['ceiling','leftwall','rightwall','windowwall','entrywall','bathwalls','hallceiling'].includes(g.replace(/^B:/,''));}
function visibleGroup(g){if(hiddenGroup(g)||hideOverview(g))return false;if(overview)return true;const z=zone();if(z==='A'&&doorState.A.v<.04&&g.startsWith('B:'))return false;if(z==='B'&&doorState.B.v<.04&&!g.startsWith('B:')&&!['hall','hallceiling','doorA','doorB'].includes(g))return false;return true;}
const map=document.getElementById('map'), mc=map.getContext('2d');
function drawMap(){const s=24,ox=12,oz=12;mc.clearRect(0,0,map.width,map.height);function r(x,z,w,d,c,b=false){mc.fillStyle=c;mc.fillRect(ox+x*s,oz+(b?END-z-d:z)*s,w*s,d*s);}r(0,0,W,END,'#e8dfd0');r(0,D,W,ENTRY_B-D,'#c9c0b3');for(let b of [false,true]){r(0,2.94,1.83,1.73,'#aebdb6',b);r(2.80,2.63,.72,.70,'#a3afb0',b);r(2.94,3.36,.62,1.28,'#c3a079',b);r(1.90,4.14,.19,.47,'#b88d71',b);r(.92,0,1.4,.05,'#8bbdc7',b);r(2,D-.06,.8,.10,'#e7d1a9',b);}r(.05,1.43,1.90,1.40,'#baa486');r(.03,.03,.52,1.10,'#b88d71');r(.55,.03,.59,.40,'#b88d71');r(2.94,.02,.62,1.24,'#d7cbb9');r(3.26,1.30,.28,1.20,'#b88d71');r(.05,1.46,1.90,1.40,'#baa486',true);r(1.72,.02,1.80,1.08,'#8d9b87',true);r(.03,.04,.64,1.24,'#d7cbb9',true);r(3.26,1.30,.28,1.20,'#b88d71',true);r(2.73-.23*bState.chairAnim,.96+.26*bState.chairAnim,.46,.34,'#b88d71',true);mc.strokeStyle='#51584d';mc.strokeRect(ox,oz,W*s,END*s);mc.font='bold 9px system-ui';mc.fillStyle='#3d473b';mc.fillText('1610',ox+30,oz+30);mc.fillText('HALL',ox+28,oz+(D+.8)*s);mc.fillText('1611',ox+29,oz+(END-.2)*s);for(let id of ['A','B']){let p=doorPose(id);mc.beginPath();mc.moveTo(ox+p.x*s,oz+p.z*s);mc.lineTo(ox+(p.x-.76*Math.cos(p.a))*s,oz+(p.z+.76*Math.sin(p.a))*s);mc.strokeStyle='#805b36';mc.stroke();}let x=ox+eye[0]*s,z=oz+eye[2]*s;mc.fillStyle='#974a2c';mc.beginPath();mc.arc(x,z,3.5,0,Math.PI*2);mc.fill();mc.beginPath();mc.moveTo(x,z);mc.lineTo(x+Math.sin(yaw)*11,z+Math.cos(yaw)*11);mc.strokeStyle='#974a2c';mc.stroke();}

// CPU depth-buffer renderer: correct occlusion even without WebGL.
let soft=[],lastSig='',depth=null,pixels=null;
if(!gl){for(const m of meshes){const d=m.data;for(let i=0;i<d.length;i+=24){let a=d.slice(i,i+3),b=d.slice(i+8,i+11),c=d.slice(i+16,i+19);let u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]),n=cross(u,v),len=Math.hypot(...n);if(len<1e-10)continue;let normals=[d.slice(i+3,i+6),d.slice(i+11,i+14),d.slice(i+19,i+22)];soft.push({a,b,c,n:normalize(n),normals,center:a.map((x,j)=>(x+b[j]+c[j])/3),m});}}}
function poseGroup(g){if(g==='doorA'||g==='doorB')return doorPose(g.slice(-1));if(['B:tvHead','B:tvLiving','B:tvBed'].includes(g))return {x:3.08,z:END-1.92,a:.72*bState.angleAnim};if(g==='B:sideTable')return {x:0,z:0,a:0,dx:-.23*bState.chairAnim,dz:-.26*bState.chairAnim};return null;}
 function modelGroup(g){const p=poseGroup(g);if(!p)return identity;const {x,z,a}=p,c=Math.cos(a),sn=Math.sin(a);return new Float32Array([c,0,-sn,0,0,1,0,0,sn,0,c,0,x-c*x-sn*z+(p.dx||0),0,z+sn*x-c*z+(p.dz||0),1]);}
 function renderSoftware(e,target,fov,w,h){const sig=[...e,...target,fov,w,h,night,opened,overview,tvMode,deskAnim.toFixed(2),wardrobeAnim.toFixed(2),tvUpperAnim.toFixed(2),bedUpperAnim.toFixed(2),bedBoxAnim.toFixed(2),chairAnim.toFixed(2),doorState.A.v,doorState.B.v,bState.chair,bState.wardrobeAnim,bState.bedAnim,bState.tv,bState.angleAnim.toFixed(3),bState.chairAnim.toFixed(3),bState.upperAnim.toFixed(3),bState.bedUpperAnim.toFixed(3)].join(',');if(sig===lastSig)return;lastSig=sig;
 if(!depth||depth.length!==w*h){depth=new Float32Array(w*h);pixels=ctx.createImageData(w,h)}depth.fill(0);let arr=pixels.data;let bg=night?[37,40,39]:[164,166,159];for(let i=0;i<arr.length;i+=4){arr[i]=bg[0];arr[i+1]=bg[1];arr[i+2]=bg[2];arr[i+3]=255;}
 const forward=normalize(target.map((v,i)=>v-e[i])),right=normalize(cross(forward,[0,1,0])),up=cross(right,forward),f=h/(2*Math.tan(fov/2));
 function view(p){let d=p.map((v,i)=>v-e[i]);return[dot(d,right),dot(d,up),dot(d,forward)]}
 function clip(poly){let o=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ina=a[2]>=.035,inb=b[2]>=.035;if(ina)o.push(a);if(ina!==inb){let t=(.035-a[2])/(b[2]-a[2]);o.push(a.map((v,j)=>v+t*(b[j]-v)));}}return o}
 function project(p){return[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2],1/p[2]]}
 function raster(a,b,c,R,G,B){let minx=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxx=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),miny=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxy=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));if(maxx<minx||maxy<miny)return;let ax=a[0],ay=a[1],ux=b[0]-ax,uy=b[1]-ay,vx=c[0]-ax,vy=c[1]-ay,den=ux*vy-uy*vx;if(Math.abs(den)<1e-9)return;let inv=1/den,du=vy*inv,dv=-uy*inv;for(let y=miny;y<=maxy;y++){let X=minx+.5-ax,Y=y+.5-ay,U=(X*vy-Y*vx)*inv,V=(ux*Y-uy*X)*inv;for(let x=minx;x<=maxx;x++,U+=du,V+=dv){if(U<-.00001||V<-.00001||U+V>1.00001)continue;let z=a[2]+U*(b[2]-a[2])+V*(c[2]-a[2]),i=y*w+x;if(z>depth[i]){depth[i]=z;let j=i*4;arr[j]=R;arr[j+1]=G;arr[j+2]=B;}}}}
 for(const raw of soft){let m=raw.m;if(!visibleGroup(m.group))continue;let t=raw;if(poseGroup(m.group)){let {x,z,a,dx=0,dz=0}=poseGroup(m.group),c=Math.cos(a),s=Math.sin(a);const rot=v=>[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]],pos=v=>{let q=rot([v[0]-x,v[1],v[2]-z]);return[q[0]+x+dx,q[1],q[2]+z+dz]};t={...raw,a:pos(raw.a),b:pos(raw.b),c:pos(raw.c),center:pos(raw.center),n:rot(raw.n),normals:raw.normals.map(rot)};}if(dot(t.n,e.map((v,i)=>v-t.center[i]))<=0)continue;let poly=clip([view(t.a),view(t.b),view(t.c)]);if(poly.length<3)continue;let points=poly.map(project);if(points.every(v=>v[0]<0)||points.every(v=>v[0]>w)||points.every(v=>v[1]<0)||points.every(v=>v[1]>h))continue;let n=normalize(t.normals[0].map((x,i)=>x+t.normals[1][i]+t.normals[2][i])),d=[1.62-t.center[0],1.9-t.center[1],(m.group.startsWith('B:')?END+.45:-.45)-t.center[2]],day=Math.max(0,dot(n,normalize(d)))/(1+dot(d,d)*.11),br=(night?.29:.55)+(night?.025:.65)*day;for(let k=0;k<3;k++){d=[2.45-t.center[0],2.5-t.center[1],(m.group.startsWith('B:')?END-.85-k*1.4:.85+k*1.4)-t.center[2]];br+=Math.max(0,dot(n,normalize(d)))*(.15+.52*night)/(1+dot(d,d)*.55)}br*=.87+.13*Math.min(1,t.center[1]/.55);let color=m.col.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*255*(m.mat===4?1:br)*(night&&i===2?.90:1)))));for(let i=1;i<points.length-1;i++)raster(points[0],points[i],points[i+1],...color);}
 ctx.putImageData(pixels,0,0);
}
function frame(t){ const dt=Math.min(0.05, (t-last)/1000 || 0); last=t; for(const id of ['A','B']){const d=doorState[id],v=d.open?1:0;d.v=Math.abs(v-d.v)<.002?v:d.v+(v-d.v)*Math.min(1,dt*6);}for(const [prop,key] of [['chair','chairAnim'],['wardrobe','wardrobeAnim'],['bed','bedAnim'],['angle','angleAnim'],['upper','upperAnim'],['bedUpper','bedUpperAnim']])bState[key]+=((bState[prop]?1:0)-bState[key])*Math.min(1,dt*7); chairAnim += ((opened?1:0)-chairAnim)*Math.min(1,dt*8); deskAnim += ((deskOpen?1:0)-deskAnim)*Math.min(1,dt*8); wardrobeAnim += ((wardrobeOpen?1:0)-wardrobeAnim)*Math.min(1,dt*8); tvUpperAnim += ((tvUpperOpen?1:0)-tvUpperAnim)*Math.min(1,dt*8); bedUpperAnim += ((bedUpperOpen?1:0)-bedUpperAnim)*Math.min(1,dt*8); bedBoxAnim += ((bedBoxOpen?1:0)-bedBoxAnim)*Math.min(1,dt*7); if(transition){ const k=Math.min(1,(t-transition.t)/700), s=k*k*(3-2*k); eye=transition.from.map((x,i)=>x+(transition.to[i]-x)*s); yaw=transition.y0+(transition.y1-transition.y0)*s; pitch=transition.p0+(transition.p1-transition.p0)*s; if(k===1) transition=null; }
  if((keys.size||Math.abs(analogF)>0||Math.abs(analogR)>0) && !overview && overlay.classList.contains('hidden')){ if(eye[1]<1.2){eye=zone()==='B'?[2.42,1.62,END-2.24]:[2.43,1.62,2.12];} transition=null; auto=false; updateToggleButtons(); const f=(keys.has('f')?1:0)-(keys.has('b')?1:0)+analogF, r=(keys.has('r')?1:0)-(keys.has('l')?1:0)+analogR, len=Math.max(1,Math.hypot(f,r)); const dx=(Math.sin(yaw)*f-Math.cos(yaw)*r)*dt*0.88/len, dz=(Math.cos(yaw)*f+Math.sin(yaw)*r)*dt*0.88/len; if(clearPoint(eye[0]+dx,eye[2])) eye[0]+=dx; if(clearPoint(eye[0],eye[2]+dz)) eye[2]+=dz; }
  const ratio=gl?Math.min(devicePixelRatio||1,touchOnly?1.25:1.5):Math.min(1,(touchOnly?420:600)/Math.max(canvas.clientWidth,canvas.clientHeight)), w=Math.round(canvas.clientWidth*ratio), h=Math.round(canvas.clientHeight*ratio); if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; }
  if(gl){ gl.viewport(0,0,w,h); gl.clearColor(night?0.13:0.62, night?0.14:0.63, night?0.15:0.60, 1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); }
  let e=eye, target=[eye[0]+Math.sin(yaw)*Math.cos(pitch), eye[1]+Math.sin(pitch), eye[2]+Math.cos(yaw)*Math.cos(pitch)];
  if(overview){ target=[W/2,0.70,END/2]; e=[target[0]+zoom*Math.cos(orbitY)*Math.sin(orbit), target[1]+zoom*Math.sin(orbitY), target[2]+zoom*Math.cos(orbitY)*Math.cos(orbit)]; }
  const fov=overview ? Math.PI/3 : (w<h ? Math.PI*0.46 : Math.PI*0.39);
  if(gl){ gl.uniformMatrix4fv(loc.vp,false,mul(persp(fov,w/h,0.035,50),look(e,target))); gl.uniform1f(loc.night, night?1:0); gl.uniform3fv(loc.eye,e); for(const m of meshes){ if(!visibleGroup(m.group))continue;gl.uniformMatrix4fv(loc.model,false,modelGroup(m.group));gl.uniform1f(loc.unit,m.group.startsWith('B:')||m.group==='doorB'?1:0); gl.bindBuffer(gl.ARRAY_BUFFER,m.b); gl.vertexAttribPointer(loc.a,3,gl.FLOAT,false,32,0); gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,32,12); if(loc.uv>=0)gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,32,24); gl.enableVertexAttribArray(loc.a); gl.enableVertexAttribArray(loc.n); if(loc.uv>=0)gl.enableVertexAttribArray(loc.uv); gl.uniform3fv(loc.col,m.col); gl.uniform1f(loc.mat,m.mat); gl.drawArrays(gl.TRIANGLES,0,m.count); } } else { renderSoftware(e,target,fov,w,h); }
  updateDoorUI(); drawMap(); requestAnimationFrame(frame);
}
if(gl)canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const u=new URL(location.href);u.searchParams.set('render','2d');location.replace(u.href);},{once:true});
selectStop(0,false); updateToggleButtons(); openMenu(false); requestAnimationFrame(frame);
