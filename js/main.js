
'use strict';
const BATH_WC_LID_STEPS=32;
const BATH_DOOR_TRAVEL=.565; // Leave the leading edge and recessed pull accessible from either side.
const BATH_GLASS_FIXED={x:.742,z0:3.165,z1:3.638};
const BATH_GLASS_SLIDE={x:.787,z0:3.621,z1:4.105,travel:.435}; // Expose the inner pull when the moving pane is parked.
const KITCHEN_SINK_Z0=3.335,KITCHEN_SINK_Z1=3.725,KITCHEN_DRAIN_Z1=3.885,KITCHEN_FRYER_Z=3.13;
// Cookware fits both illustrated induction zones, with separate drawer and burner states.
const COOKWARE=[
 {name:'frigideira pequena',drawer:0,x:3.17,z:2.78,y:.528,r:.105,h:.043,pot:false,color:'#454b4d'},
 {name:'frigideira grande',drawer:0,x:3.17,z:3.13,y:.528,r:.115,h:.048,pot:false,color:'#353b3d'},
 {name:'panela pequena',drawer:1,x:3.22,z:2.795,y:.201,r:.100,h:.125,pot:true,color:'#949fa0'},
 {name:'panela grande',drawer:1,x:3.22,z:3.155,y:.201,r:.110,h:.155,pot:true,color:'#b7bfbd'}
];
const HOB_X=[3.125,3.370],HOB_Z=2.78;
const KITCHEN_DRY_Z0=2.57,KITCHEN_DRY_Z1=3.31,KITCHEN_DRY_Z=(KITCHEN_DRY_Z0+KITCHEN_DRY_Z1)/2,KITCHEN_WET_Z=3.617;
// Validate the current contextual UI, not the removed legacy action buttons.
const requiredUI=['scene','overlay','menu','crosshair','interactionHint','objectHighlight','enterBtn','resumeBtn','freeMouseBtn','error'];
const missingUI=requiredUI.filter(id=>!document.getElementById(id));
if(missingUI.length){const msg='Interface incompleta: '+missingUI.join(', ');const error=document.getElementById('error');if(error){error.style.display='block';error.textContent=msg;}throw new Error(msg);}
window.addEventListener('error',e=>{const el=document.getElementById('error');el.style.display='block';el.textContent='Erro ao iniciar o tour: '+e.message;});
let canvas = document.getElementById('scene');
let gl=null,ctx=null;
const forceSoftware=new URLSearchParams(location.search).get('render')==='2d';
if(!forceSoftware){try{gl=canvas.getContext('webgl',{antialias:!matchMedia('(pointer:coarse)').matches,alpha:false});}catch(e){console.warn('WebGL indisponível',e);}}
function useSoftware(replace=false){if(replace){const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;}gl=null;ctx=canvas.getContext('2d');if(!ctx)throw new Error('Renderização 2D indisponível');}
if(!gl)useSoftware();

const shaderPrecision=gl&&gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0?'highp':'mediump';
const vs = `precision highp float; attribute vec3 a,n; attribute vec2 uv; uniform mat4 vp,model; varying ${shaderPrecision} vec3 p,N; varying ${shaderPrecision} vec2 U; void main(){ vec4 world=model*vec4(a,1.0); p=world.xyz; N=mat3(model)*n; U=uv; gl_Position = vp*world; }`;
const fs = `precision ${shaderPrecision} float; varying ${shaderPrecision} vec3 p,N; varying ${shaderPrecision} vec2 U; uniform vec3 col,eye; uniform float mat,night,unit,offsetX,warmUnit,bedroomLED,curtainDaylight,officeLED,kitchenLED,hoodLED,bathMainLED,bathMirrorLED,bathVanityLED,bathShowerLED,bathSurface; uniform float mirrorPass,mirrorReady; uniform vec2 screenSize; uniform sampler2D mirrorImage; float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);} float shadowRect(vec2 q,vec2 lo,vec2 hi){vec2 d=max(max(lo-q,q-hi),vec2(0.));return 1.-smoothstep(0.,.22,length(d));} void main(){if(mirrorPass>.5&&p.x<.504)discard;
if(mat>9.5&&mat<10.5){if(mirrorReady>.5){vec2 uv=vec2(1.-gl_FragCoord.x/screenSize.x,gl_FragCoord.y/screenSize.y);vec3 reflected=texture2D(mirrorImage,uv).rgb;gl_FragColor=vec4(mix(reflected,vec3(.72,.79,.81),.06),1.);}else{gl_FragColor=vec4(.57,.65,.67,1.);}return;}vec3 n=normalize(N),c=col;if(mat>6.5&&mat<7.5){gl_FragColor=vec4(mix(c,vec3(.38,.52,.62),night),.105);return;}if(mat>7.5&&mat<9.5){vec3 dark=mat>8.5?mix(vec3(.035,.055,.08),vec3(.93,.71,.40),step(.59,col.r)):c*vec3(.20,.25,.38);gl_FragColor=vec4(mix(c,dark,night),1.);return;}if(mat>5.5&&mat<6.5){vec2 cell=mod(floor(gl_FragCoord.xy),2.);if(cell.x+cell.y<.5)discard;}vec2 q=p.xz;// Avoid unfiltered procedural noise on all bathroom surfaces, including cabinet edges.
bool bath=bathSurface>.5||(unit>.5&&p.x<1.91&&p.z>6.53&&p.z<8.27);
if(!bath){float noise=hash(floor(vec2(p.x+p.y*.73,p.z+p.y*.37)*520.));if(mat>.5&&mat<1.5){float g=sin((p.x+p.z*.17+p.y*.09)*370.+sin((p.z+p.y)*19.)*1.5);c*=.97+.022*g+.028*noise;}if(mat>1.5&&mat<2.5)c*=.97+.05*noise;if((mat>2.5&&mat<3.5)||(mat>5.5&&mat<6.5))c*=.96+.055*noise+.018*sin((p.x+p.z+p.y)*720.);}
else if(mat>.5&&mat<1.5){c*=.99+.008*sin((p.x+p.z*.17+p.y*.09)*12.);}if(mat>3.5&&mat<4.5){gl_FragColor=vec4(c,1.);return;}float daylight=unit>.5?curtainDaylight:1.;vec3 light=vec3(mix(.19+.36*daylight,.29,night));vec3 d=vec3(1.62+offsetX,1.9,mix(-.45,11.65,unit))-p;vec3 L=normalize(d);light+=mix(vec3(.65,.66,.68)*daylight,vec3(.02,.025,.04),night)*max(dot(n,L),0.)/(1.+dot(d,d)*.11);for(int i=0;i<3;i++){vec3 d2=vec3(2.45+offsetX,2.5,mix(.85+float(i)*1.4,10.35-float(i)*1.4,unit))-p;light+=vec3(1.,.83,.62)*max(dot(n,normalize(d2)),0.)*(.15+.52*night)/(1.+dot(d2,d2)*.55);}if(bedroomLED>.5){float z=11.2-p.z; if(p.x>=-.02&&p.x<=1.83&&z>=.95&&z<=2.88&&p.y<1.78){vec3 a=vec3(.05,1.78,11.2-clamp(z,.975,2.815))-p;vec3 b=vec3(clamp(p.x,.05,1.42),1.78,11.2-2.815)-p;float f=max(max(dot(n,normalize(a)),0.)/(1.+5.*dot(a,a)),max(dot(n,normalize(b)),0.)/(1.+5.*dot(b,b)));light+=vec3(1.,.77,.49)*f*(.22+.55*night);}}if(officeLED>.5&&unit>.5&&p.x>2.93&&p.x<3.57&&p.z>10.48&&p.z<11.20&&p.y<1.632){vec3 a=vec3(3.25,1.632,clamp(p.z,10.55,11.13))-p;light+=vec3(1.,.77,.49)*max(dot(n,normalize(a)),0.)/(1.+5.*dot(a,a))*(.22+.55*night);}if(kitchenLED>.5&&unit>.5&&p.x>2.90&&p.x<3.57&&p.z>7.29&&p.z<8.65&&p.y<1.769){vec3 a=vec3(3.28,1.769,clamp(p.z,7.32,8.62))-p;light+=vec3(1.,.77,.49)*max(dot(n,normalize(a)),0.)/(1.+3.*dot(a,a))*(.35+.65*night);}if(hoodLED>.5&&unit>.5&&p.x>2.95&&p.x<3.57&&p.z>8.05&&p.z<8.65&&p.y<1.657){vec3 a=vec3(3.13,1.657,clamp(p.z,8.1,8.6))-p;light+=vec3(1.,.84,.68)*max(dot(n,normalize(a)),0.)/(1.+4.*dot(a,a))*(.25+.45*night);}if(unit>.5&&p.x>=0.&&p.x<1.83&&p.z>6.53&&p.z<8.265&&p.y<2.30){vec3 a=vec3(1.32,2.26,7.55)-p;vec3 b=vec3(1.11,1.9035,8.064)-p;vec3 c2=vec3(1.285,.177,7.935)-p;vec3 d3=vec3(.35,2.275,7.99)-p;float f=bathMainLED*.48*max(dot(n,normalize(a)),0.)/(1.+dot(a,a)) + bathMirrorLED*.40*max(dot(n,normalize(b)),0.)/(1.+3.*dot(b,b)) + bathVanityLED*.40*max(dot(n,normalize(c2)),0.)/(1.+4.*dot(c2,c2)) + bathShowerLED*.40*max(dot(n,normalize(d3)),0.)/(1.+3.*dot(d3,d3));light+=vec3(1.,.80,.56)*f*(1.+night*.7);}float ao=.87+.13*smoothstep(0.,.55,p.y);if(p.y<.04){float sh=max(shadowRect(q,vec2(.06,1.43),vec2(1.95,2.84)),shadowRect(q,vec2(.05,.03),vec2(2.45,.58)));sh=max(sh,shadowRect(q,vec2(2.89,2.89),vec2(3.56,4.64)));ao*=1.-.28*sh;}vec3 v=normalize(eye-p);float spec=(mat>4.5&&mat<5.5)?pow(max(dot(n,normalize(L+v)),0.),32.)*.19:pow(max(dot(n,normalize(L+v)),0.),16.)*.024;vec3 outc=c*light*ao*mix(vec3(1.),vec3(1.09,1.025,.90),warmUnit)+spec;gl_FragColor=vec4(clamp(outc,0.,1.),1.);}`;

function compileShader(type,src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
let prog=null, loc={};
if(gl){ try{prog=gl.createProgram(); gl.attachShader(prog,compileShader(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,compileShader(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(prog); if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog); for(const k of ['a','n','uv']) loc[k]=gl.getAttribLocation(prog,k); for(const k of ['vp','col','mat','night','eye','model','unit','offsetX','warmUnit','bedroomLED','curtainDaylight','officeLED','kitchenLED','hoodLED','bathMainLED','bathMirrorLED','bathVanityLED','bathShowerLED','bathSurface','mirrorPass','mirrorReady','screenSize','mirrorImage']) loc[k]=gl.getUniformLocation(prog,k); }catch(e){console.warn('Falha no shader; usando renderização alternativa.',e);useSoftware(true);} }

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
const W=3.56,D=4.67,H=2.60,CORRIDOR=1.60,END=2*D+CORRIDOR+.26, ENTRY_B=END-D, CX=W+.26, WORLD_W=CX+W;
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
wall(winL/2,-0.065,winL,0.13); wall((W+winR)/2,-0.065,W-winR,0.13); wall((winL+winR)/2,-0.065,1.4,0.13,0.70,0.35); wall((winL+winR)/2,-0.065,1.4,0.13,H-2.20,(H+2.20)/2);
box(1.62,0.70,0.035,1.48,0.045,0.18,'white'); // Original sill; glazing supplied by the interactive window assembly.
current='entrywall'; wall(1.00,D+0.065,2.0,0.13); wall(3.18,D+0.065,0.76,0.13); wall(2.40,D+0.065,0.8,0.13,H-2.10,(H+2.10)/2); for(const x of [2.01,2.79]) box(x,1.05,D-0.065,0.055,2.12,0.08,'white'); box(2.4,2.1,D-0.065,0.82,0.06,0.08,'white');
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
current='bathwalls';wall(.915,2.90,1.83,.07);wall(1.865,3.18,.07,.49);wall(1.865,4.395,.07,.55);wall(1.865,3.787,.07,.725,H-2.10,(H+2.10)/2);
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
// Unit 1611 — Planner5D reference, same structural shell.
const bHinges={};
{
for(const [k,a] of [...secondGroups])if(k.startsWith('always|')){const nk='always|#f3f1eb|2';secondGroups.delete(k);if(!secondGroups.has(nk))secondGroups.set(nk,[]);const dst=secondGroups.get(nk);for(const v of a)dst.push(v);}
for(const [k,a] of firstGroups){
 if(k.startsWith('bedBase|'))secondGroups.set(k.replace('|taupe|','|#171919|').replace('|beige|','|#202122|'),a.slice());
 if(k.startsWith('bedLid0|'))for(let s=0;s<=8;s++){let b=a.slice(),ang=-.65*s/8,c=Math.cos(ang),sn=Math.sin(ang);for(let i=0;i<b.length;i+=8){let x=b[i]-1.92,y=b[i+1]-.31,nx=b[i+3],ny=b[i+4];b[i]=1.92+c*x-sn*y;b[i+1]=.31+sn*x+c*y;b[i+3]=c*nx-sn*ny;b[i+4]=sn*nx+c*ny;}secondGroups.set(k.replace('bedLid0','bedLid'+s).replace('|olive|','|#263c58|').replace('|linen|','|#263c58|'),b);}
}
groups=secondGroups;current='furniture';
const bo='#cdb38f',bf='#c5a681';
// Black sofa, exact footprint 1.80 x 1.08 m, against window, aligned to bed.
RB(.94,.25,.60,1.80,.36,1.08,.07,'#161819',3);RB(.94,.70,.18,1.80,.70,.24,.10,'#18191a',3);
for(const x of [.17,1.71])RB(x,.55,.63,.26,.52,.94,.085,'#17191a',3);
for(const x of [.54,1.34]){RB(x,.48,.70,.65,.18,.68,.055,'#232526',3);RB(x,.78,.36,.65,.43,.19,.06,'#202223',3);}
for(const x of [.15,1.73])for(const z of [.18,1.01])cyl(x,.065,z,.038,.12,'black',5);
function bCase(x,z,w,d,y0,y1){let h=y1-y0,y=(y0+y1)/2;box(x,y0+.0175,z,w,.035,d,bo,1);box(x,y1-.0175,z,w,.035,d,bo,1);for(let zz of [z-d/2+.014,z+d/2-.014])box(x,y,zz,w,h,.028,bo,1);}
function bUpper(x,z,w,d,side,id,control){let y0=1.94,y1=2.57,y=(y0+y1)/2,f=x+side*(w/2+.013);bCase(x,z,w,d,y0,y1);box(x-side*(w/2-.014),y,z,.028,y1-y0,d,bo,1);box(x,2.25,z,w-.05,.026,d-.055,bo,1);current=id;faceX(f,y,z,.59,d-.018,bf,1);beam([f+side*.018,2.035,z+d/2-.075],[f+side*.018,2.16,z+d/2-.075],.008,'metal',5);bHinges[id]={x:f,z:z-d/2+.009,sign:side===-1?1:-1,control};current='furniture';}
// Wardrobe at window end, open shelves and sliding panels.
bCase(3.255,.64,.59,1.24,.035,2.57);box(3.535,1.30,.64,.028,2.54,1.24,bo,1);box(3.255,1.30,.64,.56,2.51,.028,bo,1);
for(let z of [.33,.95])for(let y of [.12,.59,1.13,1.67,2.21])box(3.25,y,z,.55,.027,.57,bo,1);
for(let z of [.055,1.225])box(2.947,1.29,z,.035,2.49,.035,'#4c504f',5);
for(let y of [.075,2.53])box(2.947,y,.64,.045,.035,1.20,'#4c504f',5);
current='wardSlide';faceX(2.920,1.30,.345,2.42,.59,'#e4e4dd',2);for(let y of [.58,1.06,1.54,2.02])box(2.904,y,.345,.008,.007,.58,'#777d7a',5);beam([2.90,1.05,.105],[2.90,1.44,.105],.009,'metal',5);
current='wardFixed';faceX(2.965,1.30,.935,2.42,.59,'#e4e4dd',2);for(let y of [.58,1.06,1.54,2.02])box(2.950,y,.935,.008,.007,.58,'#777d7a',5);
current='furniture';
// TV niche with oak cabinet, floating drawers, electronics and slatted panel.
const tz=1.89;box(3.535,1.40,tz,.028,2.32,1.26,'#825b43',1);for(let z=1.29;z<2.51;z+=.055)box(3.51,1.40,z,.018,2.32,.018,'#a57552',1);
for(let z of [1.275,2.505])box(3.255,1.30,z,.59,2.54,.028,bo,1);
RB(3.265,.58,tz,.55,.32,1.20,.012,bo,1);for(let z of [1.59,2.19]){faceX(2.981,.58,z,.29,.58,bf,1);handleX(2.963,.66,z,.18);}RB(3.30,.761,tz,.54,.032,1.20,.006,bo,1);
RB(3.30,.815,2.18,.16,.065,.275,.008,'white',5);cyl(3.30,.85,2.18,.059,.004,'black',5);RB(3.31,.797,2.39,.13,.033,.13,.009,'black',5);
box(3.49,1.46,tz,.05,.22,.18,'dark',5);beam([3.48,1.46,tz],[3.08,1.46,tz],.027,'dark',5);
current='tvHead';RB(3.08,1.46,tz,.047,.656,1.13,.012,'black',5);current='tvLiving';RB(3.053,1.46,tz,.008,.623,1.107,.004,'#20272a',5);current='tvBed';RB(3.053,1.46,tz,.008,.623,1.107,.004,'#36575d',4);current='furniture';
for(let i=0;i<2;i++)bUpper(3.255,1.58+i*.62,.59,.62,-1,'cabTV'+i,'upper');box(3.28,1.915,tz,.19,.012,1.19,'warm',4);
// Kitchen: four-burner cooktop and oven, sink, fridge at the entry.
const k0=2.53,k1=3.91,cz=2.82,sz=3.51;
RB(3.26,.46,(k0+k1)/2,.57,.80,k1-k0,.012,bo,1);box(3.30,.075,(k0+k1)/2,.45,.12,k1-k0,'#3e3c38',5);RB(3.245,.925,(k0+k1)/2,.61,.055,k1-k0,.012,'#e6dfd1',2);
RB(3.24,.957,cz,.51,.018,.56,.008,'#15181a',5);
for(let [x,z,r] of [[3.12,2.68,.095],[3.37,2.68,.075],[3.12,2.96,.075],[3.37,2.96,.10]]){for(let j=0;j<32;j++){let a=j*Math.PI/16,b=(j+1)*Math.PI/16;beam([x+r*Math.cos(a),.970,z+r*Math.sin(a)],[x+r*Math.cos(b),.970,z+r*Math.sin(b)],.0018,'#b5bfc0',5);}for(let j=0;j<6;j++){let a=j*Math.PI/3;beam([x+.013*Math.cos(a),.972,z+.013*Math.sin(a)],[x+r*.76*Math.cos(a),.972,z+r*.76*Math.sin(a)],.0014,'#919b9c',5);}}
faceX(2.956,.49,cz,.69,.56,'#252b2c',5);faceX(2.941,.47,cz,.44,.47,'#374144',5);faceX(2.938,.80,cz,.105,.54,'#aeb3b3',5);handleX(2.918,.73,cz,.41);for(let z of [2.65,2.82,2.99])ell(2.921,.80,z,.010,.023,.023,'#3b4140',5);
for(let y of [.22,.45,.68]){faceX(2.957,y,sz,.21,.76,bf,1);handleX(2.939,y+.053,sz,.30);}
RB(3.24,.959,sz,.50,.018,.65,.017,'#d5b48c',2);RB(3.24,.971,sz,.42,.006,.57,.016,'#b79a78',2);cyl(3.24,.978,sz,.041,.004,'metal',5);beam([3.48,.96,sz],[3.48,1.20,sz],.014,'metal',5);beam([3.48,1.20,sz],[3.29,1.20,sz],.014,'metal',5);beam([3.29,1.20,sz],[3.29,1.13,sz],.014,'metal',5);
box(3.544,1.43,(k0+k1)/2,.023,.94,k1-k0,'#e7e2d8',2);for(let [a,b] of [[2.53,3.12],[3.12,3.91]])bUpper(3.255,(a+b)/2,.59,b-a,-1,'cabKitchen'+a,'upper');box(3.26,1.915,(k0+k1)/2,.22,.014,k1-k0-.04,'warm',4);
RB(3.165,.94,4.285,.72,1.85,.70,.038,'#e2e3df',5);faceX(2.795,1.40,4.285,.84,.65,'#e5e6e2',5);faceX(2.795,.51,4.285,.89,.65,'#e5e6e2',5);beam([2.77,1.13,4.05],[2.77,1.58,4.05],.013,'#212827',5);beam([2.77,.59,4.05],[2.77,.94,4.05],.013,'#212827',5);bUpper(3.165,4.285,.72,.72,-1,'cabFridge','upper');
// Full L of suspended cupboards: above sofa and bed, then across the bathroom wall.
for(let i=0;i<4;i++)bUpper(.255,.34+i*.60,.47,.60,1,'cabLeft'+i,'bedUpper');
for(let i=0;i<3;i++){let x=.67+i*.45,w=.45,y=2.255,z=2.355;box(x,1.957,2.61,w,.035,.48,bo,1);box(x,2.552,2.61,w,.035,.48,bo,1);box(x,y,2.843,w,.63,.028,bo,1);box(x-w/2+.013,y,2.61,.026,.63,.48,bo,1);box(x,y,2.61,w-.035,.026,.45,bo,1);let id='cabCross'+i;current=id;RB(x,y,z,w-.013,.59,.025,.007,bf,1);beam([x+w/2-.067,2.035,z-.019],[x+w/2-.067,2.16,z-.019],.008,'metal',5);bHinges[id]={x:x-w/2+.007,z,sign:-1,control:'bedUpper'};current='furniture';}
box(1.782,2.255,2.61,.026,.63,.48,bo,1);box(.255,1.925,1.24,.22,.014,2.39,'warm',4);box(1.12,1.925,2.61,1.30,.014,.20,'warm',4);
for(let z of [.85,2.22,3.65]){cyl(2.45,2.56,z,.08,.055,'white',5,.08,24);cyl(2.45,2.529,z,.055,.012,'warm',4,.055,24);}
}
groups=firstGroups;for(const [k,a] of secondGroups)groups.set('B:'+k,mirrorData(a));secondGroups.clear();
let thirdGroups=new Map();for(const [k,a] of firstGroups){const g=k.split('|')[0];if(['always','leftwall','rightwall','windowwall','entrywall','ceiling','bath','bathwalls'].includes(g)){let nk=k;if(k.includes('|wall|'))nk=k.replace('|wall|','|#f2efe7|');thirdGroups.set(nk,a.slice());}}
// Unit 1612 — warm Japandi, original residential footprint.
const cHinges={};
{
for(const [k,a] of [...thirdGroups])if(k.startsWith('always|')){const nk='always|#d4bea0|1';thirdGroups.delete(k);if(!thirdGroups.has(nk))thirdGroups.set(nk,[]);const dst=thirdGroups.get(nk);for(const v of a)dst.push(v);}
for(const [k,a] of firstGroups){
 if(k.startsWith('bedBase|'))thirdGroups.set(k.replace('|taupe|','|#171919|').replace('|beige|','|#202122|'),a.slice());
 if(k.startsWith('bedLid0|'))for(let s=0;s<=8;s++){let b=a.slice(),ang=-.65*s/8,c=Math.cos(ang),sn=Math.sin(ang);for(let i=0;i<b.length;i+=8){let x=b[i]-1.92,y=b[i+1]-.31,nx=b[i+3],ny=b[i+4];b[i]=1.92+c*x-sn*y;b[i+1]=.31+sn*x+c*y;b[i+3]=c*nx-sn*ny;b[i+4]=sn*nx+c*ny;}thirdGroups.set(k.replace('bedLid0','bedLid'+s).replace('|olive|','|#263c58|').replace('|linen|','|#263c58|'),b);}
}
groups=thirdGroups;current='furniture';
const bo='#cdb38f',bf='#d0ccc3';
// Black sofa, exact footprint 1.80 x 1.08 m, against window, aligned to bed.
RB(.94,.25,.60,1.80,.36,1.08,.07,'#161819',3);RB(.94,.70,.18,1.80,.70,.24,.10,'#18191a',3);
for(const x of [.17,1.71])RB(x,.55,.63,.26,.52,.94,.085,'#17191a',3);
for(const x of [.54,1.34]){RB(x,.48,.70,.65,.18,.68,.055,'#232526',3);RB(x,.78,.36,.65,.43,.19,.06,'#202223',3);}
for(const x of [.15,1.73])for(const z of [.18,1.01])cyl(x,.065,z,.038,.12,'black',5);
function bCase(x,z,w,d,y0,y1){let h=y1-y0,y=(y0+y1)/2;box(x,y0+.0175,z,w,.035,d,bo,1);box(x,y1-.0175,z,w,.035,d,bo,1);for(let zz of [z-d/2+.014,z+d/2-.014])box(x,y,zz,w,h,.028,bo,1);}
function bUpper(x,z,w,d,side,id,control){let y0=1.94,y1=2.57,y=(y0+y1)/2,f=x+side*(w/2+.013);bCase(x,z,w,d,y0,y1);box(x-side*(w/2-.014),y,z,.028,y1-y0,d,bo,1);box(x,2.25,z,w-.05,.026,d-.055,bo,1);current=id;faceX(f,y,z,.59,d-.018,bf,1);beam([f+side*.018,2.035,z+d/2-.075],[f+side*.018,2.16,z+d/2-.075],.008,'metal',5);cHinges[id]={x:f,z:z-d/2+.009,sign:side===-1?1:-1,control};current='furniture';}
// Wardrobe at window end, open shelves and sliding panels.
bCase(3.255,.64,.59,1.24,.035,2.57);box(3.535,1.30,.64,.028,2.54,1.24,bo,1);box(3.255,1.30,.64,.56,2.51,.028,bo,1);
for(let z of [.33,.95])for(let y of [.12,.36,.59,1.13,1.67,2.21])box(3.25,y,z,.55,.027,.57,bo,1);for(let z of [.23,.43,.85,1.05])for(let y of [.18,.42]){RB(3.20,y,z,.24,.085,.09,.022,'#363936',3);RB(3.20,y,z+.10,.24,.085,.09,.022,'#8b7967',3);}
for(let z of [.055,1.225])box(2.947,1.29,z,.035,2.49,.035,'#4c504f',5);
for(let y of [.075,2.53])box(2.947,y,.64,.045,.035,1.20,'#4c504f',5);
current='wardSlide';faceX(2.920,1.30,.345,2.42,.59,'#d0ccc3',2);for(let y of [.58,1.06,1.54,2.02])box(2.904,y,.345,.008,.007,.58,'#777d7a',5);beam([2.90,1.05,.105],[2.90,1.44,.105],.009,'metal',5);
current='wardFixed';faceX(2.965,1.30,.935,2.42,.59,'#c1d0d0',5);box(2.951,1.30,.935,.005,2.34,.51,'#dbe5e2',5);for(let z of [.668,1.202])box(2.939,1.30,z,.024,2.42,.022,'#444947',5);
// TV niche with oak cabinet, floating drawers, electronics and slatted panel.
current='furniture';const tz=1.89;box(3.535,1.40,tz,.028,2.32,1.26,'#79513c',1);for(let z=1.29;z<2.51;z+=.055)box(3.51,1.40,z,.018,2.32,.018,'#513829',1);
for(let z of [1.275,2.505])box(3.255,1.30,z,.59,2.54,.028,bo,1);
box(3.265,.43,tz,.55,.035,1.20,bo,1);box(3.52,.58,tz,.035,.28,1.20,bo,1);for(let z of [1.30,2.48])box(3.265,.58,z,.55,.30,.035,bo,1);for(let z of [1.59,2.19]){faceX(2.981,.55,z,.23,.58,bf,1);box(2.967,.681,z,.012,.014,.28,'#8b857a',5);}RB(3.30,.761,tz,.54,.032,1.20,.006,bo,1);
RB(3.30,.815,2.18,.16,.065,.275,.008,'white',5);cyl(3.30,.85,2.18,.059,.004,'black',5);RB(3.31,.797,2.39,.13,.033,.13,.009,'black',5);
box(3.49,1.46,tz,.05,.22,.18,'dark',5);beam([3.48,1.46,tz],[3.08,1.46,tz],.027,'dark',5);
current='tvHead';RB(3.08,1.46,tz,.047,.656,1.13,.012,'black',5);current='tvLiving';RB(3.053,1.46,tz,.008,.623,1.107,.004,'#20272a',5);current='tvBed';RB(3.053,1.46,tz,.008,.623,1.107,.004,'#36575d',4);current='furniture';
for(let i=0;i<2;i++)bUpper(3.365,1.58+i*.62,.37,.62,-1,'cabTV'+i,'upper');box(3.28,1.915,tz,.19,.012,1.19,'#ffe0a5',4);box(3.25,.401,tz,.16,.012,1.13,'#ffe0a5',4);
// Kitchen: four-burner cooktop and oven, sink, fridge at the entry.
const k0=2.53,k1=3.91,cz=2.82,sz=3.59;
RB(3.26,.46,2.82,.57,.80,.56,.012,bo,1);RB(3.26,.46,3.59,.57,.80,.60,.012,bo,1);box(3.53,.46,3.19,.026,.80,.17,bo,1);box(3.30,.075,(k0+k1)/2,.45,.12,k1-k0,'#3e3c38',5);RB(3.245,.925,(k0+k1)/2,.61,.055,k1-k0,.012,'#e6dfd1',2);
RB(3.24,.957,cz,.51,.018,.56,.008,'#15181a',5);
for(let [x,z,r] of [[3.12,2.68,.095],[3.37,2.68,.075],[3.12,2.96,.075],[3.37,2.96,.10]]){for(let j=0;j<32;j++){let a=j*Math.PI/16,b=(j+1)*Math.PI/16;beam([x+r*Math.cos(a),.970,z+r*Math.sin(a)],[x+r*Math.cos(b),.970,z+r*Math.sin(b)],.0018,'#b5bfc0',5);}for(let j=0;j<6;j++){let a=j*Math.PI/3;beam([x+.013*Math.cos(a),.972,z+.013*Math.sin(a)],[x+r*.76*Math.cos(a),.972,z+r*.76*Math.sin(a)],.0014,'#919b9c',5);}}
faceX(2.956,.49,cz,.69,.56,'#252b2c',5);faceX(2.941,.47,cz,.44,.47,'#374144',5);faceX(2.938,.80,cz,.105,.54,'#aeb3b3',5);handleX(2.918,.73,cz,.41);for(let z of [2.65,2.82,2.99])ell(2.921,.80,z,.010,.023,.023,'#3b4140',5);
for(let y of [.22,.45,.68]){faceX(2.957,y,sz,.21,.60,bo,1);box(2.939,y+.073,sz,.012,.014,.28,'#8b857a',5);}
RB(3.24,.959,sz,.50,.018,.56,.017,'#d5b48c',2);RB(3.24,.971,sz,.42,.006,.48,.016,'#b79a78',2);cyl(3.24,.978,sz,.041,.004,'metal',5);beam([3.48,.96,sz],[3.48,1.20,sz],.014,'metal',5);beam([3.48,1.20,sz],[3.29,1.20,sz],.014,'metal',5);beam([3.29,1.20,sz],[3.29,1.13,sz],.014,'metal',5);
box(3.544,1.43,(k0+k1)/2,.023,.94,k1-k0,'#e7e2d8',2);for(let [a,b] of [[2.53,3.12],[3.12,3.91]])bUpper(3.365,(a+b)/2,.37,b-a,-1,'cabKitchen'+a,'upper');box(3.26,1.915,(k0+k1)/2,.22,.014,k1-k0-.04,'warm',4);
RB(3.165,.94,4.285,.72,1.85,.70,.038,'#e2e3df',5);faceX(2.795,1.40,4.285,.84,.65,'#e5e6e2',5);faceX(2.795,.51,4.285,.89,.65,'#e5e6e2',5);beam([2.77,1.13,4.05],[2.77,1.58,4.05],.013,'#212827',5);beam([2.77,.59,4.05],[2.77,.94,4.05],.013,'#212827',5);bUpper(3.165,4.285,.72,.72,-1,'cabFridge','upper');
// Full L of suspended cupboards: above sofa and bed, then across the bathroom wall.
for(let i=0;i<5;i++){let z=.31+i*.50;if(i===1){bCase(.185,z,.32,.50,1.94,2.57);box(.03,2.255,z,.03,.63,.50,bo,1);box(.185,2.24,z,.32,.024,.47,bo,1);box(.185,2.537,z,.15,.013,.46,'#ffe0a5',4);for(let j=0;j<4;j++)box(.15,2.08,z-.16+j*.055,.16,.23-j*.013,.038,['#7c8971','#f2efe7','#79513c','#d0ccc3'][j],2);RB(.16,2.36,z+.11,.04,.17,.14,.006,'brown',1);RB(.185,2.36,z+.11,.005,.13,.10,.003,'#e1d9c8',2);}else bUpper(.185,z,.32,.50,1,'cabLeft'+i,'bedUpper');}
for(let i=0;i<3;i++){let x=.67+i*.45,w=.45,y=2.255,z=2.505;box(x,1.957,2.68,w,.035,.34,bo,1);box(x,2.552,2.68,w,.035,.34,bo,1);box(x,y,2.843,w,.63,.028,bo,1);box(x-w/2+.013,y,2.68,.026,.63,.34,bo,1);box(x,y,2.68,w-.035,.026,.31,bo,1);let id='cabCross'+i;current=id;RB(x,y,z,w-.013,.59,.025,.007,bf,1);beam([x+w/2-.067,2.035,z-.019],[x+w/2-.067,2.16,z-.019],.008,'metal',5);cHinges[id]={x:x-w/2+.007,z,sign:-1,control:'bedUpper'};current='furniture';}
box(1.782,2.255,2.68,.026,.63,.34,bo,1);box(.185,1.925,1.24,.18,.014,2.39,'#ffe0a5',4);box(1.12,1.925,2.68,1.30,.014,.16,'#ffe0a5',4);
for(let z of [.85,2.22,3.65]){cyl(2.45,2.56,z,.08,.055,'white',5,.08,24);cyl(2.45,2.529,z,.055,.012,'warm',4,.055,24);}

// Upholstered headboard, reading lights and compact wall-mounted ledges.
RB(.095,1.20,2.14,.12,.94,1.40,.025,'#c4b7a5',3);
for(let z of [1.56,1.84,2.12,2.40,2.68])RB(.163,1.20,z,.015,.90,.264,.006,'#c5b9a8',3);
for(let z of [1.62,2.65]){beam([.19,1.76,z],[.32,1.76,z],.013,'dark',5);ell(.34,1.74,z,.055,.035,.055,'#ffe0a5',4);box(.181,1.28,z,.023,.07,.09,'#eeeae1',2);for(let dz of [-.018,.018])box(.195,1.28,z+dz,.005,.021,.009,'#686b66',5);RB(.29,1.06,z,.25,.045,.18,.009,bo,1);}
box(.183,1.685,2.14,.019,.015,1.30,'#ffe0a5',4);
// Sofa accents and lightweight curtains.
RB(.42,.79,.47,.35,.31,.17,.06,'#7c8971',3);RB(1.45,.76,.47,.33,.31,.17,.06,'#e5dac8',3);RB(1.57,.51,.82,.24,.035,.45,.015,'#a4ad99',3);
beam([.69,2.51,.105],[2.57,2.51,.105],.012,'dark',5);curtain(.69,.94,.12,2.48,.72,'#f2efe7');curtain(2.31,2.57,.12,2.48,.72,'#f2efe7');
// Pull-out dining top nested within floating media console. Slides 0.66 m.
current='dineSlide';RB(3.235,.714,1.88,.52,.032,.64,.008,bo,1);box(3.23,.681,1.60,.48,.018,.033,'metal',5);box(3.23,.681,2.16,.48,.018,.033,'metal',5);faceX(2.962,.714,1.88,.042,.62,'#d0ccc3',1);current='furniture';
// 16 cm pull-out dry pantry between cooktop and sink, not beside the refrigerator.
current='pantrySlide';faceX(2.943,.47,3.19,.74,.16,bo,1);box(3.23,.17,3.19,.51,.035,.14,bo,1);box(3.23,.45,3.19,.51,.035,.14,bo,1);box(3.23,.73,3.19,.51,.035,.14,bo,1);for(let x of [3.05,3.23,3.40]){cyl(x,.25,3.19,.042,.12,'#b4a28a',2,.042,12);cyl(x,.55,3.19,.04,.14,'#7c8971',2,.04,12);}current='furniture';
}
groups=firstGroups;for(const [k,a] of thirdGroups){let b=mirrorData(a);for(let i=0;i<b.length;i+=8)b[i]+=CX;let nk='C:'+k;if(k.endsWith('|#ffe0a5|4')||k.endsWith('|warm|4'))nk='C:led|'+k.split('|').slice(1).join('|');if(groups.has(nk)){const dest=groups.get(nk);for(const v of b)dest.push(v);}else groups.set(nk,b);}thirdGroups.clear();
// 1613, opposite 1612; local plan mirrored horizontally from reference.
const dHinges={};
{
const fourth=new Map();
for(const [k,a] of firstGroups){if(['always','leftwall','rightwall','windowwall','entrywall','ceiling','bath','bathwalls'].includes(k.split('|')[0]))fourth.set(k.replace('|wall|','|#f2efe7|'),a.slice());}
groups=fourth;current='furniture';
const oak='#cdb38f',greige='#c3b6a5',black='#202222',walnut='#79513c',sage='#9d8f80';
function upper(x,z,w,d,side,id,control,y0=1.97,y1=2.57){let y=(y0+y1)/2,h=y1-y0,f=x+side*(w/2+.012);for(let yy of [y0+.014,y1-.014])box(x,yy,z,w,.028,d,oak,1);for(let zz of [z-d/2+.013,z+d/2-.013])box(x,y,zz,w,h,.026,oak,1);box(x-side*(w/2-.014),y,z,.028,h,d,oak,1);box(x,y,z,w-.04,.024,d-.045,oak,1);current=id;faceX(f,y,z,h-.03,d-.018,greige,1);box(f+side*.017,y0+.06,z,.012,.016,d*.65,'#8b857a',5);dHinges[id]={x:f,z:z-d/2+.009,sign:side===-1?-1:1,control};current='furniture';}
// Full-height 1.83 m partition: solid wall, backing and slats reach the 2.70 m ceiling.
current='partition';box(1.865,H/2,1.95,.07,H,1.83,'#c9b79f',2);box(1.905,H/2,1.95,.018,H,1.83,'#76543b',1);for(let z=1.055;z<2.865;z+=.055)box(1.925,H/2,z,.018,H,.035,'#956f4e',1);
{const before=new Map([...fourth].map(([k,a])=>[k,a.length]));
current='tvFrame';RB(1.952,1.38,1.78,.048,.656,1.13,.012,black,5);
current='tvLiving';box(1.979,1.38,1.78,.009,.623,1.107,'#1c2528',5);current='tvBed';box(1.979,1.38,1.78,.009,.623,1.107,'#456c70',4);
// Original arcade game Cometa, rendered as actual emissive geometry on the TV.
current='tvGameBg';box(1.987,1.38,1.78,.004,.610,1.091,'#121e31',4);
for(let j=0;j<9;j++){
 const z=1.78+(j-4)*.116;current='tvGameBg';box(1.990,1.38,z-.058,.001,.57,.0018,'#233955',4);
 current='tvGameShip'+j;
 box(1.994,1.127,z,.003,.030,.066,'#81e4cf',4);box(1.995,1.153,z,.003,.025,.026,'#d7fff4',4);
 for(const z2 of [z-.036,z+.036])box(1.995,1.113,z2,.003,.014,.018,'#f6a252',4);
 for(let row=0;row<6;row++){
  const y=1.635-row*.100;
  current='tvGameGem'+row+'_'+j;box(1.993,y,z,.003,.040,.040,'#fadc86',4);box(1.995,y,z,.001,.017,.017,'#fff2cb',4);
  current='tvGameRock'+row+'_'+j;box(1.993,y,z,.004,.052,.055,'#e87d70',4);box(1.996,y+.006,z-.009,.001,.022,.025,'#a7444b',4);
 }
}

// Upper media shelf, 115 x 32 cm, centered on the TV. After the existing -16 cm
// translation, its nearest edge is 1 cm inside the partition, not in the bedroom passage.
const mediaTop=2.13,mediaWidth=1.15,mediaWood='#302a27';
current='mediaShelf';RB(2.094,2.11,1.78,.32,.04,mediaWidth,.004,mediaWood,1);
// Horizontal Series S Robot White: 275 x 151 x 65 mm, front points +X.
// Move the console forward 5.5 cm while keeping the shell, feet and ports inside the shelf edge.
const xbX=2.167,xbZ=1.78,xbY=mediaTop+.0325,xbFront=xbX+.0755,xbTop=mediaTop+.065;
current='xboxBody';RB(xbX,xbY,xbZ,.151,.065,.275,.003,'#eeeef0',5);
for(const x of [xbX-.052,xbX+.052])for(const z of [xbZ-.108,xbZ+.108])box(x,mediaTop+.001,z,.015,.002,.021,'#c4c5c6',5);
current='xboxVent';cyl(xbX,xbTop+.0009,xbZ+.060,.067,.0018,'#17191b',5,.067,48);
for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const dx=i*.0058,dz=j*.0058;if(dx*dx+dz*dz<.061*.061)cyl(xbX+dx,xbTop+.002,xbZ+.060+dz,.00155,.0008,'#343739',5,.00155,6);}
current='xboxBody';
// Vent holes on both end faces, represented by recessed dark perforations.
for(const side of [-1,1])for(let row=0;row<7;row++)for(let k=0;k<23;k++)box(xbX-.064+k*.0058,mediaTop+.010+row*.0072,xbZ+side*.1378,.0023,.0024,.0007,'#93989b',5);
current='xboxPower';ell(xbFront+.0008,xbY,xbZ+.114,.0013,.009,.009,'#d0d2d3',5);
for(const sign of [-1,1])beam([xbFront+.002,xbY-.005,xbZ+.114-sign*.004],[xbFront+.002,xbY+.005,xbZ+.114+sign*.004],.00085,'#62676a',5);
current='xboxPowerOn';ell(xbFront+.0035,xbY,xbZ+.114,.0011,.007,.007,'#d8ffd8',4);
current='xboxBody';RB(xbFront+.001,mediaTop+.014,xbZ-.112,.002,.006,.013,.0006,'#454a4c',5);box(xbFront+.0022,mediaTop+.014,xbZ-.112,.001,.0018,.008,'#99a0a3',5);ell(xbFront+.001,mediaTop+.014,xbZ-.092,.001,.003,.003,'#b8bcbf',5);
// Rear connectors face wall, no optical disc slot.
for(const [z,w,h] of [[-.109,.018,.008],[-.077,.015,.008],[-.046,.015,.008],[-.012,.018,.01],[.025,.026,.007],[.073,.018,.008]])box(xbX-.076,xbY,xbZ+z,.001,w*.0+h,w,'#464b50',5);
// Three portrait frames in a vertical gallery, aligned with the TV center.
function mediaGalleryFrame(id,photoY,palette,sunZ,peak1,peak2){
const photoZ=2.70,photoX=1.950;
current=id;RB(photoX,photoY,photoZ,.024,.22,.18,.002,'#242426',1);
box(photoX+.013,photoY,photoZ,.003,.196,.156,'#e5ded2',2);
box(photoX+.015,photoY,photoZ,.001,.164,.124,'#a8a5a1',2);
const fx=photoX+.016,py=photoY-.082,pz=photoZ-.062;
function photoQuad(y0,y1,z0,z1,c){quad([fx,y0,z1],[fx,y0,z0],[fx,y1,z0],[fx,y1,z1],c,2);}
photoQuad(py+.075,py+.164,pz,pz+.124,palette[0]);photoQuad(py,py+.075,pz,pz+.124,palette[1]);
ell(fx+.001,py+.122,pz+sunZ,.0004,.014,.014,palette[2],2);
tri([fx+.002,py+.048,pz+.124],[fx+.002,py+.048,pz],[fx+.002,py+peak1,pz+.035],palette[3],2);
tri([fx+.003,py+.030,pz+.124],[fx+.003,py+.030,pz+.017],[fx+.003,py+peak2,pz+.099],palette[4],2);
photoQuad(py,py+.027,pz,pz+.124,palette[5]);
for(const z of [photoZ-.077,photoZ+.077])box(photoX+.016,photoY,z,.004,.208,.008,'#35302d',1);
for(const y of [photoY-.104,photoY+.104])box(photoX+.016,y,photoZ,.004,.008,.162,'#35302d',1);
box(photoX-.014,photoY,photoZ,.004,.060,.080,'#383431',1);

}
// Keep the original image in the center; coordinated placeholder landscapes above/below.
mediaGalleryFrame('mediaPhotoTop',1.65,['#aab8b3','#777f70','#e4d9b7','#8d9790','#5b6a64','#697d75'],.035,.105,.126);
mediaGalleryFrame('mediaPhoto',1.38,['#d0a783','#66736b','#f0d7a2','#7e8177','#565f59','#4d625f'],.082,.120,.104);
mediaGalleryFrame('mediaPhotoBottom',1.11,['#c5b69f','#8a7966','#e7d5ad','#9a8d7b','#6d6557','#777d6c'],.068,.133,.088);
// Warm LED directly at the rear underside corner: rear face touches the slat plane at x=1.934.
current='ledTV';box(1.938,2.089,1.78,.008,.002,mediaWidth-.06,'#ffe0a5',4);

for(const [k,a] of fourth){for(let i=before.get(k)||0;i<a.length;i+=8)a[i+2]+=-0.16;}}
{const before=new Map([...fourth].map(([k,a])=>[k,a.length]));
// Detailed two-seat sofa, closed envelope 180 x 108 x 105 cm.
const sofaCloth='#202222',sofaSeatCloth='#292b2c',sofaBackCloth='#262829',sofaSeam='#37393a',throwCloth='#414345';
current='sofaBody';
RB(3.02,.215,.94,1.08,.27,1.80,.045,sofaCloth,3);
RB(3.02,.080,.94,.98,.06,1.68,.022,'#191b1c',3);
RB(3.48,.68,.94,.16,.74,1.80,.050,sofaCloth,3);
for(const z of [.155,1.725]){
 RB(3.02,.415,z,1.00,.45,.23,.065,sofaCloth,3);
 RB(3.01,.607,z,.91,.066,.215,.029,sofaBackCloth,3);
 for(const zz of [-.085,.085])beam([2.60,.570,z+zz],[3.41,.570,z+zz],.0018,sofaSeam,3);
}
for(const x of [2.62,3.43])for(const z of [.17,1.71])RB(x,.038,z,.075,.076,.075,.009,'#17191a',5);
for(const [idx,z] of [.605,1.275].entries()){
 current='sofaSeat'+idx;
 RB(2.90,.405,z,.80,.15,.65,.064,sofaSeatCloth,3);
 for(const zz of [-.27,.27])beam([2.545,.455,z+zz],[3.19,.455,z+zz],.002,sofaSeam,3);
 beam([2.512,.405,z-.267],[2.512,.405,z+.267],.0025,sofaSeam,3);
 for(let j=0;j<13;j++){const zz=z-.25+j*.040;beam([2.516,.389,zz],[2.516,.389,zz+.014],.0009,'#3f4141',3);}
 RB(3.325,.720,z,.30,.51,.65,.072,sofaBackCloth,3);
 RB(3.36,.947,z,.29,.206,.65,.067,sofaBackCloth,3);
 beam([3.202,.854,z-.265],[3.202,.854,z+.265],.0021,sofaSeam,3);
 for(const zz of [-.275,.275])beam([3.194,.56,z+zz],[3.194,.83,z+zz],.0018,sofaSeam,3);
 RB(2.498,.239,z,.030,.183,.642,.013,'#242626',3);
 beam([2.481,.163,z-.28],[2.481,.163,z+.28],.0013,sofaSeam,3);
}
for(const [idx,z] of [.405,1.475].entries()){
 current='sofaPillow'+idx;
 RB(3.145,.665,z,.195,.34,.31,.074,throwCloth,3,idx===0?.12:-.12);
 ell(3.078,.665,z,.041,.128,.125,'#444648',3);
 for(const zz of [-.105,.105])beam([3.065,.565,z+zz],[3.065,.765,z+zz],.0016,'#515354',3);
}
current='houseProp7';RB(2.91,.643,.155,.15,.016,.055,.004,'#252a2b',5);for(let i=0;i<5;i++)box(2.855+i*.024,.653,.155,.011,.004,.024,i===0?'#b65a50':'#656f6f',5);
current='furniture';
box(3.535,1.76,.94,.035,.55,1.36,black,1);box(3.510,1.76,.94,.014,.48,1.28,'#f2efe7',2);for(let i=0;i<3;i++){let z=.54+i*.40;box(3.498,1.76,z,.009,.32,.30,['#a6aa9d','#b4a18d','#9da59d'][i],2);box(3.492,1.73,z,.004,.13,.22,['#746f65','#847568','#718575'][i],2);}

for(const [k,a] of fourth){for(let i=before.get(k)||0;i<a.length;i+=8)a[i+2]+=0.68;}}
{const before=new Map([...fourth].map(([k,a])=>[k,a.length]));
// Office 67 x 55 cm, dark wood and ivory front, existing furniture footprint.
const dz=2.185,officeWood='#302a27',officeIvory='#ddd3c7',deskY=.765;
current='officeDesk';RB(3.275,.746,dz,.55,.038,.67,.009,officeWood,1);box(3.52,.37,dz,.045,.72,.67,officeWood,1);for(let z of [dz-.322,dz+.322])box(3.27,.37,z,.53,.72,.026,officeWood,1);
RB(3.275,1.65,dz,.55,.036,.65,.008,officeWood,1);
current='officeSlats';box(3.545,1.685,dz,.018,1.80,.67,'#292522',1);for(let z=dz-.315;z<dz+.33;z+=.044)box(3.53,1.685,z,.018,1.80,.027,officeWood,1);
// AOC 24G2E1: 539 x 322.1 x 47.2 mm body; center 123 cm above floor,
// 3.15 cm above the midpoint of the 76.5–163.2 cm desk-to-shelf opening.
const monX=3.46,monY=1.23;
current='monitorBody';RB(monX,monY,dz,.0472,.3221,.539,.005,'#202123',5);
box(monX-.024,monY-.153,dz,.002,.004,.532,'#a42d32',5);
// Compact fixed VESA 100 x 100 bracket, secured through the slatted backing.
current='monitorMount';box(3.514,monY,dz,.014,.14,.14,'#242628',5);box(3.494,monY,dz,.026,.11,.11,'#202123',5);
for(const y of [monY-.05,monY+.05])for(const z of [dz-.05,dz+.05])box(3.484,y,z,.008,.010,.010,'#65696a',5);
current='monitorBody';
box(monX-.025,monY-.147,dz,.002,.005,.024,'#a1a1a1',5);for(let j=0;j<5;j++)box(monX-.025,monY-.158,dz+.16+j*.018,.003,.006,.009,'#343639',5);
current='monitorOff';box(monX-.0245,monY+.006,dz,.002,.2965,.527,'#171d21',5);
current='monitorOn';box(monX-.0245,monY+.006,dz,.002,.2965,.527,'#405d72',4);
current='monitorDesktop';box(monX-.026,monY-.134,dz,.001,.012,.525,'#20303b',4);for(let i=0;i<5;i++)box(monX-.027,monY+.119-i*.034,dz-.24,.001,.016,.015,['#dae6ee','#61a8c4','#e8c778','#c4d2d9','#a8bead'][i],4);
current='monitorNoSignal';box(monX-.026,monY+.006,dz,.001,.2965,.527,'#151b20',4);box(monX-.027,monY+.005,dz,.001,.031,.125,'#343d45',4);box(monX-.028,monY+.005,dz,.001,.004,.074,'#9ca7af',4);
// Galaxy Glass M Mini: 348 depth x 280 width x 377 height mm, front facing room.
const pcX=3.30,pcZ=dz+.085,pcBottom=1.668,pcH=.377,pcD=.348,pcW=.28,pcTop=pcBottom+pcH,pcL=pcX-pcD/2,pcR=pcX+pcD/2,pcF=pcZ-pcW/2,pcB=pcZ+pcW/2;
current='pcCase';for(const y of [pcBottom+.008,pcTop-.008])box(pcX,y,pcZ,pcD,.016,pcW,'#f1f1ed',5);
box(pcR-.008,pcBottom+pcH/2,pcZ,.016,pcH,pcW,'#e9eae6',5);box(pcX,pcBottom+pcH/2,pcB-.008,pcD,pcH,.016,'#e7e8e5',5);
for(const x of [pcL+.008,pcR-.008])for(const z of [pcF+.008,pcB-.008])box(x,pcBottom+pcH/2,z,.016,pcH,.016,'#f5f5f0',5);
for(const y of [pcBottom+.014,pcTop-.014]){box(pcL+.008,y,pcZ,.016,.016,pcW,'#f5f5f0',5);box(pcX,y,pcF+.008,pcD,.016,.016,'#f5f5f0',5);}
current='pcGlass';quad([pcL+.005,pcBottom+.025,pcF+.016],[pcL+.005,pcBottom+.025,pcB-.016],[pcL+.005,pcTop-.025,pcB-.016],[pcL+.005,pcTop-.025,pcF+.016],'#e4f1f4',7);
quad([pcR-.016,pcBottom+.025,pcF+.005],[pcL+.016,pcBottom+.025,pcF+.005],[pcL+.016,pcTop-.025,pcF+.005],[pcR-.016,pcTop-.025,pcF+.005],'#e4f1f4',7);
current='pcHardware';box(pcR-.030,pcBottom+.205,pcZ,.014,.235,.205,'#303837',5);box(pcR-.048,pcBottom+.235,pcZ+.04,.022,.055,.055,'#a1aaa7',5);
for(let z of [pcZ-.055,pcZ-.035])box(pcR-.050,pcBottom+.23,z,.018,.095,.012,'#202625',5);
box(pcX+.005,pcBottom+.102,pcZ,.27,.039,.15,'#3b4243',5);for(let x of [pcX-.072,pcX+.045])cyl(x,pcBottom+.124,pcZ,.039,.006,'#252b2d',5);
box(pcX+.05,pcBottom+.045,pcZ+.045,.18,.066,.17,'#bfc2be',5);for(let i=0;i<4;i++)box(pcX+.05,pcBottom+.075+i*.011,pcB-.017,.16,.006,.004,'#646e6e',5);
// Two illustrative 120 mm fans, translucent white blades and LED rings.
for(const [fy,fz] of [[pcBottom+.135,pcB-.073],[pcBottom+.267,pcB-.073]]){
 current='pcFans';box(pcR-.049,fy,fz,.025,.12,.12,'#e4e6e2',5);
 const px=pcR-.066;for(let i=0;i<36;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18;const pt=t=>[px,fy+.051*Math.cos(t),fz+.051*Math.sin(t)];beam(pt(a),pt(b),.004,'#a0a9a9',5);}
 ell(px-.005,fy,fz,.007,.017,.017,'#70797a',5);
 for(let i=0;i<7;i++){let a=i*2*Math.PI/7;const v=(r,t)=>[px-.006,fy+r*Math.cos(t),fz+r*Math.sin(t)];quad(v(.014,a),v(.043,a+.35),v(.047,a+.73),v(.017,a+.55),'#a8b1b1',5);}
 current='pcFanLight';for(let i=0;i<36;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18;const pt=t=>[px-.006,fy+.051*Math.cos(t),fz+.051*Math.sin(t)];beam(pt(a),pt(b),.0025,'#ffffff',4);}
}
current='pcPower';RB(pcL-.002,pcTop-.029,pcF+.04,.008,.022,.022,.003,'#8a918d',5);box(pcL-.007,pcTop-.029,pcF+.04,.002,.009,.009,'#e4e7e6',5);
current='pcPowerLight';box(pcL-.008,pcTop-.029,pcF+.04,.002,.005,.005,'#ffffff',4);
current='pcCase';for(let z of [pcF+.080,pcF+.105,pcF+.130])box(pcL-.002,pcTop-.029,z,.005,.009,.015,'#41494b',5);
// Mirror the complete aquarium chassis in Z so the secondary glass is on
// the seated user's left in the final mirrored B unit. Preserve outward normals/winding.
for(const [key,data] of [...fourth])if(/^pc(?:Case|Glass|Hardware|Fans|FanLight|Power|PowerLight)\|/.test(key)){
 const corrected=[];for(let i=0;i<data.length;i+=24)for(const off of [0,16,8]){const j=i+off;corrected.push(data[j],data[j+1],2*pcZ-data[j+2],data[j+3],data[j+4],-data[j+5],data[j+6],data[j+7]);}fourth.set(key,corrected);
}
// Compact two-controller dock, two white controllers in separate cradles.
const dockX=3.275,dockZ=1.95,dockY=pcBottom+.017;
current='xboxDock';RB(dockX,dockY,dockZ,.152,.034,.33,.009,'#28292b',5);
for(const z of [dockZ-.081,dockZ+.081]){
 RB(dockX,pcBottom+.043,z,.087,.024,.125,.012,'#3c3d3f',5);
 box(dockX+.073,pcBottom+.019,z,.002,.004,.018,'#a0a3a1',5);
}
function controller(z,id){
 current=id;const x=dockX-.002,y=pcBottom+.106;
 // Face outward and slightly upward; body, rounded handles and shoulders.
 RB(x,y,z,.046,.079,.137,.019,'#eeeef0',5);
 for(const sign of [-1,1]){
  ell(x-.002,y-.032,z+sign*.054,.027,.046,.027,'#ededee',5,sign*.14);
  RB(x-.004,y+.041,z+sign*.048,.042,.020,.038,.006,'#323537',5);
  RB(x-.019,y+.029,z+sign*.049,.020,.026,.033,.007,'#202326',5);
 }
 // Offset analog sticks, textured caps, hybrid D-pad, ABXY, menu and Xbox button.
 for(const [dy,dz] of [[.012,-.041],[-.017,.022]]){
  ell(x+.026,y+dy,z+dz,.005,.012,.012,'#25272a',5);ell(x+.032,y+dy,z+dz,.006,.009,.009,'#151719',5);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;ell(x+.036,y+dy+.006*Math.cos(t),z+dz+.006*Math.sin(t),.0009,.0011,.0011,'#4c4e50',5);}
 }
 ell(x+.025,y-.017,z-.025,.004,.012,.012,'#242628',5);box(x+.030,y-.017,z-.025,.003,.005,.019,'#3b3d40',5);box(x+.031,y-.017,z-.025,.003,.019,.005,'#3b3d40',5);
 for(const [dy,dz,c] of [[.025,.043,'#d3b95b'],[.004,.043,'#65aa68'],[.014,.054,'#bf5558'],[.014,.032,'#638fc9']])ell(x+.027,y+dy,z+dz,.004,.005,.005,c,5);
 for(const dz of [-.012,0,.012])ell(x+.026,y-.002,z+dz,.003,.003,.003,'#616365',5);
 ell(x+.026,y+.029,z,.004,.008,.008,'#dedfe0',5);
 for(const sign of [-1,1])beam([x+.031,y+.025,z-sign*.0035],[x+.031,y+.033,z+sign*.0035],.0007,'#55595a',5);
}
controller(dockZ-.081,'xboxController0');controller(dockZ+.081,'xboxController1');
// Rotate dock and both controllers 90 degrees as a single rigid assembly.
// Its long axis follows the shelf depth; faces point toward the window.
for(const [key,data] of [...fourth])if(/^xbox(?:Dock|Controller[01])\|/.test(key)){
 for(let i=0;i<data.length;i+=8){const x=data[i]-dockX,z=data[i+2]-dockZ,nx=data[i+3],nz=data[i+5];data[i]=dockX+z;data[i+2]=dockZ-x;data[i+3]=nz;data[i+5]=-nx;}
}
// Wireless compact keyboard, sculpted mouse and graphite mat.
current='houseProp8';RB(3.38,1.681,dz-.23,.175,.023,.125,.004,'#627c79',2);box(3.38,1.695,dz-.23,.165,.004,.118,'#e7ddd0',2);
current='mousepad';RB(3.123,deskY+.0025,dz,.225,.005,.565,.003,'#292a2b',3);
current='keyboard';RB(3.13,deskY+.016,dz+.07,.145,.022,.365,.006,'#343638',5);
for(let row=0;row<5;row++)for(let k=0;k<15;k++){if(row===4&&k>=4&&k<=9)continue;box(3.074+row*.026,deskY+.030,dz+.07-.166+k*.0235,.021,.006,.020,'#232527',5);}
box(3.178,deskY+.030,dz+.07-.166+6.5*.0235,.021,.006,.138,'#232527',5);
current='mouse';RB(3.128,deskY+.025,dz-.215,.112,.047,.067,.022,'#343638',5);box(3.161,deskY+.049,dz-.215,.045,.003,.003,'#18191a',5);RB(3.153,deskY+.051,dz-.215,.020,.010,.010,.004,'#161819',5);
current='deskSlide';RB(3.26,.702,dz,.51,.028,.59,.008,officeWood,1);
current='seatSlide';RB(3.005,.390,dz,.035,.746,.62,.006,officeIvory,1);RB(3.028,.603,dz,.018,.30,.52,.009,'#454746',3);
box(3.235,.225,dz,.39,.33,.45,officeWood,1);current='seatCushion';RB(3.235,.418,dz,.39,.060,.45,.014,'#4a4d4c',3);current='seatSlide';
RB(3.267,.050,dz,.53,.070,.56,.006,officeWood,1);box(3.484,.088,dz,.095,.008,.49,'#505351',3);
for(let z of [dz-.20,dz+.20])box(3.27,.013,z,.48,.025,.035,'#555855',5);
current='switch_ledOffice';RB(3.519,1.05,dz+.303,.003,.032,.032,.001,'#39322e',2);box(3.517,1.05,dz+.303,.001,.006,.006,'#77695b',2);
current='ledOffice';box(3.25,1.631,dz,.008,.002,.58,'#ffe0a5',4);
for(const [k,a] of fourth){for(let i=before.get(k)||0;i<a.length;i+=8)a[i+2]+=-1.825;}}
 // Sofa side tray and mounting hardware removed.
// Japandi kitchen: 136 cm countertop, integrated stainless basin and left draining wing.
const k0=2.55,k1=3.91,cz=2.85,sz=(KITCHEN_SINK_Z0+KITCHEN_SINK_Z1)/2,kt='#956f4e',ki='#ddd3c7',kd='#302a27',kq='#e6dfd1',ks='#d8cfc2',steel='#aeb4b3';
current='kitchenCase';box(3.275,H/2,2.535,.55,H,.028,ki,1);
// Heat-resistant facing is conceptual; actual clearances depend on appliance manuals.
box(3.275,1.43,2.555,.55,.95,.012,ks,2);
box(3.29,.075,3.23,.49,.15,1.36,kd,1);
for(const z of [2.559,3.329,3.901])box(3.26,.507,z,.57,.714,.018,kt,1);
box(3.535,.515,3.23,.018,.73,1.36,kt,1);box(3.26,.159,3.23,.57,.018,1.36,kt,1);
// 78 cm nominal dry bay and widened wet bay; the divider follows the relocated basin.
// A cutout, not a solid countertop underneath the sink.
current='kitchenCounter';
const sx0=3.075,sx1=3.415,sz0=KITCHEN_SINK_Z0,sz1=KITCHEN_SINK_Z1,drainEnd=KITCHEN_DRAIN_Z1;
for(const [x0,x1,z0,z1] of [[2.94,3.55,k0,sz0],[2.94,3.55,drainEnd,k1],[2.94,sx0,sz0,drainEnd],[sx1,3.55,sz0,drainEnd]])box((x0+x1)/2,.925,(z0+z1)/2,x1-x0,.055,z1-z0,kq,2);
box(3.245,.956,k0+.008,.60,.008,.016,kq,2);
// Brushed stainless inset basin, sloping interior and drain.
current='kitchenSink';
for(const x of [sx0-.005,sx1+.005])RB(x,.961,(sz0+drainEnd)/2,.016,.012,drainEnd-sz0+.010,.003,steel,5);
for(const z of [sz0-.005,drainEnd+.005])RB(3.245,.961,z,.34,.012,.014,.003,steel,5);
const sinkFloor=.790,ix0=3.105,ix1=3.385,iz0=sz0+.030,iz1=sz1-.030;
quad([ix0,sinkFloor,iz0],[ix0,sinkFloor,iz1],[ix1,sinkFloor,iz1],[ix1,sinkFloor,iz0],'#909d9c',5);
quad([sx0,.95,sz0],[sx0,.95,sz1],[ix0,sinkFloor,iz1],[ix0,sinkFloor,iz0],steel,5);
quad([sx1,.95,sz1],[sx1,.95,sz0],[ix1,sinkFloor,iz0],[ix1,sinkFloor,iz1],steel,5);
quad([sx1,.95,sz0],[sx0,.95,sz0],[ix0,sinkFloor,iz0],[ix1,sinkFloor,iz0],steel,5);
quad([sx0,.95,sz1],[sx1,.95,sz1],[ix1,sinkFloor,iz1],[ix0,sinkFloor,iz1],steel,5);
cyl(3.30,.793,sz,.031,.006,'#535b5c',5);cyl(3.30,.798,sz,.024,.004,'#bdc3c2',5);for(let i=0;i<8;i++){let t=i*Math.PI/4;cyl(3.30+.015*Math.cos(t),.801,sz+.015*Math.sin(t),.0024,.001,'#3c4343',5);}
// Stamped stainless drainage wing is contiguous with the basin's rim, pitched toward the bowl.
current='kitchenSinkDrainboard';
quad([sx0,.950,sz1],[sx0,.961,drainEnd],[sx1,.961,drainEnd],[sx1,.950,sz1],steel,5);
for(let i=0;i<7;i++){const x=sx0+.035+i*.045;beam([x,.953,sz1+.012],[x,.964,drainEnd-.016],.004,'#909b99',5);}
// Compact removable dish rack placed ON the stainless wing, not on the quartz worktop.
current='kitchenSinkRack';
for(const x of [3.126,3.362])for(const z of [sz1+.025,drainEnd-.025])RB(x,.975,z,.026,.025,.021,.004,kd,5);
for(const x of [3.126,3.362])beam([x,.990,sz1+.020],[x,.990,drainEnd-.020],.006,kd,5);
for(const z of [sz1+.020,drainEnd-.020])beam([3.126,.990,z],[3.362,.990,z],.006,kd,5);
for(const z of [3.754,3.793,3.832,3.856]){
 beam([3.155,1.013,z],[3.326,1.013,z],.0035,steel,5);
 for(const x of [3.155,3.326])beam([x,.991,z],[x,1.050,z],.003,kd,5);
}
for(const [z,c] of [[3.771,'#f2eee5'],[3.810,'#e3ded3'],[3.849,'#f7f3ea']]){
 current=z===3.771?'houseProp0':'kitchenSinkRack';ell(3.242,1.091,z,.083,.083,.007,c,5);ell(3.242,1.091,z+.007,.065,.065,.003,'#ddd8ce',5);
}
current='kitchenTap';cyl(3.49,.966,sz,.027,.016,steel,5);
const faucet=[];for(let i=0;i<=16;i++){const t=i*Math.PI/16;faucet.push([3.39+.10*Math.cos(t),1.115+.118*Math.sin(t),sz]);}
beam([3.49,.97,sz],faucet[0],.012,steel,5);for(let i=1;i<faucet.length;i++)beam(faucet[i-1],faucet[i],.012,steel,5);beam(faucet[16],[3.29,1.085,sz],.012,steel,5);cyl(3.29,1.082,sz,.013,.014,'#6f7979',5);
beam([3.49,1.00,sz+.018],[3.49,1.00,sz+.069],.008,steel,5);
current='kitchenWater';cyl(3.29,.937,sz,.0045,.276,'#a9d4df',7);for(let i=0;i<3;i++)cyl(3.29,.803+i*.004,sz,.014+i*.006,.001,'#badce0',7);
// Board hangs above the integrated drainer, with its cover aligned to the relocated basin.
const boardZ=3.680;
current='kitchenBoardRack';RB(3.522,1.43,boardZ,.010,.45,.40,.004,kd,1);
for(const z of [boardZ-.195,boardZ+.195])RB(3.502,1.43,z,.040,.43,.012,.003,kd,1);
RB(3.502,1.208,boardZ,.040,.018,.40,.004,kd,1);
current='kitchenBoardStored';RB(3.501,1.43,boardZ,.020,.43,.38,.008,'#a9784f',1);
for(const z of [boardZ-.165,boardZ+.165])box(3.490,1.43,z,.001,.38,.003,'#6e4930',1);
current='kitchenBoardCover';RB(3.245,.969,sz,.38,.020,.43,.008,'#a9784f',1);for(const z of [sz-.19,sz+.19])box(3.245,.980,z,.33,.001,.003,'#6e4930',1);
// Full-width auxiliary worktop, aligned with the revised 74 cm cutlery drawer.
// Three conceptual telescoping supports; 40 cm extension retained.
current='kitchenTableRails';for(const z of [2.585,KITCHEN_DRY_Z,3.295])box(3.245,.803,z,.48,.017,.012,'#727b79',5);
current='kitchenTableSlide';RB(3.19,.839,KITCHEN_DRY_Z,.48,.030,.74,.005,kq,2);RB(2.949,.839,KITCHEN_DRY_Z,.024,.040,.74,.004,kt,1);handleX(2.93,.839,KITCHEN_DRY_Z,.42);
for(const z of [2.595,KITCHEN_DRY_Z,3.285])box(3.19,.810,z,.47,.016,.014,'#9ca4a1',5);
// Full-width drawer fronts of 74 cm in nominal 78 cm dry bay.
function pullDrawer(id,y,z,h,w,depth=.49){
 current=id;RB(2.963,y,z,.023,h,w,.004,kt,1);handleX(2.94,y+h/2-.035,z,Math.min(.42,w*.62));
 const xc=2.985+depth/2,floor=y-h/2+.020;
 box(xc,floor,z,depth,.016,w-.036,ki,1);
 for(const zz of [z-w/2+.024,z+w/2-.024])box(xc,y-.010,zz,depth,h-.042,.016,ki,1);
 box(2.985+depth-.009,y-.010,z,.018,h-.042,w-.036,ki,1);
 for(const zz of [z-w/2+.018,z+w/2-.018])box(xc,floor-.012,zz,depth-.02,.008,.010,'#7b8583',5);
}
const dryZ=KITCHEN_DRY_Z,dryW=.74;
pullDrawer('kitchenCutlery',.745,dryZ,.110,dryW);
current='kitchenCutlery';
for(const z of [2.70,2.82,2.94,3.06,3.18])box(3.22,.731,z,.44,.038,.009,kd,1);
for(const [z,kind] of [[2.635,0],[2.755,1],[2.875,2],[2.995,0],[3.115,1],[3.235,2]])for(let i=0;i<3;i++){
 const zz=z-.023+i*.023,y=.725;current=kind===1&&z===2.755&&i===0?'houseProp2':'kitchenCutlery';beam([3.045,y,zz],[3.205,y,zz],.004,steel,5);
 if(kind===0){box(3.22,y,zz,.025,.004,.018,steel,5);for(let k=0;k<3;k++)beam([3.225,y,zz-.006+k*.006],[3.247,y,zz-.006+k*.006],.0014,steel,5);}
 if(kind===1)ell(3.23,y,zz,.025,.005,.011,steel,5);
 if(kind===2)RB(3.247,y,zz,.075,.005,.017,.002,steel,5);
}
pullDrawer('kitchenDrawer0',.590,dryZ,.180,dryW);
current='kitchenDrawer0';
for(const [y,r] of [[.537,.055],[.556,.050]]){cyl(3.40,y,3.22,r,.008,'#aeb4b3',5,r,32);ell(3.40,y+.014,3.22,.020,.009,.020,kd,5);}
pullDrawer('kitchenDrawer1',.331,dryZ,.316,dryW);
// Reusable hollow cookware; storage and the two cooktop slots are mutually exclusive.
function cookwareParts(i,slot,x,y,z){
 const v=COOKWARE[i],r=v.r,h=v.h,p='kitchenVessel'+i+slot,ri=r-.009,n=40,inside=v.pot?'#a4adad':'#33393a';
 current=p+'Body';
 cyl(x,y+.006,z,r*.94,.012,v.color,5,r,40);
 for(let j=0;j<n;j++){
  let a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
  const P=(t,rad,yy)=>[x+rad*Math.cos(t),yy,z+rad*Math.sin(t)];
  quad(P(a,r*.94,y+.012),P(a,r,y+h),P(b,r,y+h),P(b,r*.94,y+.012),v.color,5);
  quad(P(b,ri*.95,y+.013),P(b,ri,y+h),P(a,ri,y+h),P(a,ri*.95,y+.013),inside,5);
  quad(P(a,r,y+h),P(a,ri,y+h),P(b,ri,y+h),P(b,r,y+h),'#b3bdbb',5);
 }
 if(v.pot){
  for(const sign of [-1,1]){const zx=z+sign*r*.89,zo=z+sign*(r+.026);
   beam([x-.023,y+h*.75,zx],[x-.023,y+h*.75,zo],.006,kd,5);beam([x+.023,y+h*.75,zx],[x+.023,y+h*.75,zo],.006,kd,5);beam([x-.023,y+h*.75,zo],[x+.023,y+h*.75,zo],.008,kd,5);}
 }else if(slot==='S'){
  beam([x+r*.88,y+h*.6,z],[x+r+.085,y+h*.6,z],.012,kd,5);
 }else{
  // Handles run parallel to the counter toward its end; do not cross the adjacent zone.
  beam([x,y+h*.6,z-r*.88],[x,y+h*.6,z-r-.097],.012,kd,5);
 }
 current=p+'Inside';cyl(x,y+.014,z,ri*.95,.003,inside,5,ri*.95,40);
 if(v.pot){
  current=p+'Lid';
  cyl(x,y+h+.005,z,r+.002,.010,steel,5,r+.002,40);
  ell(x,y+h+.011,z,r*.94,.012,r*.94,'#b6c0bf',5);
  cyl(x,y+h+.025,z,.022,.013,kd,5);ell(x,y+h+.036,z,.025,.012,.025,'#303638',5);
 }
}
for(let i=0;i<COOKWARE.length;i++){
 const v=COOKWARE[i];cookwareParts(i,'S',v.x,v.y,v.z);
 for(let j=0;j<2;j++)cookwareParts(i,String(j),HOB_X[j],.970,HOB_Z);
 cookwareParts(i,'C',3.24,.953,3.145);cookwareParts(i,'T',3.14,.854,KITCHEN_DRY_Z);
}
// Closed wet-module facade: removable plumbing fascia, continuous side fillers,
// lower pull-out bin front and recessed shadow seals. No exposed pipes or bin when closed.
pullDrawer('kitchenBin',.355,KITCHEN_WET_Z,.380,.556,.37);
current='kitchenBin';RB(3.15,.348,KITCHEN_WET_Z,.26,.29,.32,.014,'#4d5452',5);RB(3.15,.502,KITCHEN_WET_Z,.265,.018,.325,.010,'#242b2a',5);
current='kitchenWetFascia';
box(2.963,.72275,KITCHEN_WET_Z,.023,.3495,.556,kt,1); // aligned front; widened wet module
box(2.978,.5465,KITCHEN_WET_Z,.012,.004,.556,kd,1);
box(2.963,.507,3.325,.023,.781,.022,kt,1);
box(2.963,.507,3.903,.023,.781,.014,kt,1);
box(2.963,.157,KITCHEN_WET_Z,.023,.014,.556,kt,1);
box(2.978,.53,3.338,.016,.73,.005,kd,1);
box(2.978,.53,3.897,.016,.73,.005,kd,1);
// Backing and end infills close side-view gaps without filling the pipe service cavity.
box(3.245,.722,3.901,.60,.35,.018,kt,1);
box(3.245,.722,3.329,.60,.35,.018,kt,1);
// Full-height washable 12 mm partition from the countertop to ceiling.
// Same footprint and finish; no intrusion into fridge clearance or aisle.
const splashBase=.9525,splashHeight=H-splashBase,splashY=splashBase+splashHeight/2;
current='kitchenSplashGuard';RB(3.245,splashY,3.904,.61,splashHeight,.012,.002,kq,2);
box(3.245,.9575,3.896,.61,.010,.004,'#b5aa99',2);
box(3.548,splashY,3.896,.004,splashHeight,.004,'#b5aa99',2);
current='kitchenPlumbing';beam([3.30,.79,sz],[3.30,.68,sz],.023,'#c2c6c3',5);beam([3.30,.68,sz],[3.46,.68,sz],.023,'#c2c6c3',5);
// Domino induction cooktop 30 x 52 cm; two independent full-surface hit areas.
current='kitchenCooktop';RB(3.245,.958,2.78,.52,.018,.30,.005,'#171b1c',5);
for(const [i,xx,r] of [[0,3.125,.086],[1,3.370,.100]]){
 const zz=2.78;
 current='kitchenHob'+i;for(let j=0;j<48;j++){let a=j*Math.PI/24,b=(j+1)*Math.PI/24;beam([xx+r*Math.cos(a),.969,zz+r*Math.sin(a)],[xx+r*Math.cos(b),.969,zz+r*Math.sin(b)],.0014,'#8d9695',5);}
 box(xx,.970,zz,.010,.001,.010,'#747d7d',5);
 current='kitchenHot'+i;for(const rr of [r*.66,r*.91])for(let j=0;j<40;j++){let a=j*Math.PI/20,b=(j+1)*Math.PI/20;beam([xx+rr*Math.cos(a),.972,zz+rr*Math.sin(a)],[xx+rr*Math.cos(b),.972,zz+rr*Math.sin(b)],.002,'#d3d9d7',4);}
}
// Independent visible touch buttons, still accessible with cookware covering the rings.
for(const i of [0,1]){
 const z=2.715+i*.130;current='kitchenHobControl'+i;
 RB(2.997,.973,z,.028,.004,.049,.004,'#383f40',5);
 for(let j=0;j<16;j++){const a=j*Math.PI/8,b=(j+1)*Math.PI/8;beam([2.997+.008*Math.cos(a),.976,z+.012*Math.sin(a)],[2.997+.008*Math.cos(b),.976,z+.012*Math.sin(b)],.0012,'#d9dedb',5);}
 if(i)box(2.984,.976,z+.019,.007,.001,.004,'#b9c2bd',5);
 current='kitchenHobIndicator'+i;box(2.997,.977,z,.008,.001,.011,'#ff9d49',4);
}
// Oven removed; replaced by uninterrupted drawers.
// Concealed recirculating hood, 60 cm wide; controls and filter underneath.
current='kitchenHood';RB(3.28,1.713,cz,.48,.105,.60,.006,'#424849',5);
box(3.04,1.681,cz,.004,.034,.57,'#b1b6b5',5);
for(let i=0;i<22;i++)box(3.28,1.659,cz-.25+i*.023,.35,.003,.009,'#777e7d',5);
for(let i=0;i<3;i++)ell(3.035,1.683,cz+.17+i*.035,.003,.009,.009,'#252a2c',5);
current='kitchenHoodOn';box(3.032,1.683,cz+.17,.001,.005,.005,'#8fe0a0',4);
current='kitchenHoodLight';box(3.13,1.657,cz,.018,.002,.39,'#ffe0a5',4);
// Continuous light sand backsplash; shallow tile joints.
current='kitchenBack';box(3.544,1.47,3.23,.023,1.02,1.36,ks,2);
for(let z=k0+.17;z<k1;z+=.17)box(3.531,1.43,z,.001,.94,.0015,'#bfb5a6',2);
for(let y=1.13;y<1.97;y+=.18)box(3.531,y,3.23,.001,.0015,1.36,'#bfb5a6',2);
// Aligned overhead cabinets and a dedicated open fryer-storage niche.
function kitchenUpper(z0,z1,id,y0=1.97,y1=2.60,x0=3.18,x1=3.55,hasShelf=true){
 current='kitchenUpperCase';let z=(z0+z1)/2,d=z1-z0,x=(x0+x1)/2,w=x1-x0,h=y1-y0,y=(y0+y1)/2;
 for(const yy of [y0+.009,y1-.009])box(x,yy,z,w,.018,d,kt,1);
 for(const zz of [z0+.009,z1-.009])box(x,y,zz,w,h,.018,kt,1);box(x1-.009,y,z,.018,h,d,ki,1);
 if(hasShelf){current='kitchenShelf_'+id;box(x,y,z,w-.035,.018,d-.038,ki,1);for(const zz of [z0+.026,z1-.026])box(x,y-.012,zz,w-.075,.006,.008,steel,5);}
 current=id;faceX(x0-.005,y,z,h-.018,d-.009,ki,1);box(x0-.022,y0+.047,z,.012,.014,d*.55,kd,1);
 dHinges[id]={x:x0-.005,z:z0+.007,sign:-1,control:'upper'};
}
// Align cabinet cases at the same bottom and ceiling. The last bay is an open
// storage niche underneath a shorter closed cupboard; the sink rack stays on the basin wing.
for(const [z0,z1,id] of [[2.55,2.85,'kitchenCab0'],[2.85,3.15,'kitchenCab1'],[3.15,3.50,'kitchenCab2']])kitchenUpper(z0,z1,id,1.77,2.60,3.15,3.55);
const fryerNicheZ=3.705,fryerNicheBottom=1.788,fryerNicheTop=2.22;
current='kitchenFryerNiche';
box(3.35,1.779,fryerNicheZ,.40,.018,.41,kt,1);
for(const z of [3.509,3.901])box(3.35,(1.788+fryerNicheTop)/2,z,.40,fryerNicheTop-1.788,.018,kt,1);
box(3.541,(1.788+fryerNicheTop)/2,fryerNicheZ,.018,fryerNicheTop-1.788,.374,ki,1);
kitchenUpper(3.50,3.91,'kitchenCab3',fryerNicheTop,2.60,3.15,3.55,false);
current='kitchenFryerOutlet';RB(3.523,1.35,3.145,.004,.044,.032,.003,ki,2);for(const z of [3.139,3.151])box(3.520,1.35,z,.001,.012,.003,kd,5);
function fryerParts(prefix,x,y,z){
 current=prefix+'Body';RB(x,y+.16,z,.34,.28,.28,.034,'#272b2c',5);
 RB(x+.005,y+.298,z,.30,.028,.245,.014,'#323738',5);
 for(const xx of [x-.11,x+.11])for(const zz of [z-.09,z+.09])box(xx,y+.008,zz,.035,.016,.035,kd,5);
 for(let i=0;i<7;i++)box(x+.171,y+.18+i*.012,z,.002,.004,.17,'#515859',5);
 current=prefix+'Basket';RB(x-.125,y+.108,z,.102,.175,.258,.018,'#202426',5);
 RB(x-.182,y+.106,z,.022,.104,.045,.009,'#555c5d',5);RB(x-.199,y+.106,z,.012,.076,.034,.006,'#333839',5);
 current=prefix+'Panel';RB(x-.179,y+.247,z,.020,.072,.186,.009,'#14191a',5);
 for(const zz of [z-.054,z+.054])ell(x-.191,y+.245,zz,.003,.012,.012,'#858e8e',5);
 current=prefix+'On';box(x-.192,y+.254,z,.002,.021,.054,'#ffd59c',4);box(x-.192,y+.229,z,.002,.004,.04,'#e2b677',4);
}
// Visible storage position, unplugged. Transfer to the existing dry counter before simulated use.
fryerParts('kitchenFryerStored',3.342,fryerNicheBottom,fryerNicheZ);
fryerParts('kitchenFryerWork',3.255,.953,KITCHEN_FRYER_Z);
current='kitchenFryerTray';RB(3.135,1.032,KITCHEN_FRYER_Z,.22,.016,.228,.009,'#555e5e',5);
for(const z of [KITCHEN_FRYER_Z-.106,KITCHEN_FRYER_Z+.106])box(3.135,1.077,z,.22,.075,.010,'#353b3d',5);
for(let j=0;j<9;j++)beam([3.035+j*.025,1.044,KITCHEN_FRYER_Z-.1],[3.035+j*.025,1.044,KITCHEN_FRYER_Z+.1],.0025,steel,5);
function foodPack(x,y,z,w,h,d,c,lab){RB(x,y+h/2,z,w,h,d,.005,c,2);box(x-w/2-.001,y+h*.53,z,.002,h*.45,d*.78,lab,2);for(let i=0;i<3;i++)box(x-w/2-.002,y+h*.40+i*.015,z,.001,.003,d*.48,'#6c6457',2);box(x,y+h-.006,z,w*.90,.008,d*.95,'#ded6c8',2);}
function foodJar(x,y,z,r,h,c){cyl(x,y+h/2,z,r,h,c,2,r,24);cyl(x,y+h+.005,z,r+.002,.010,kd,5);box(x-r-.001,y+h*.50,z,.002,h*.38,r*1.4,'#e6dfd1',2);}
current='kitchenFood1';foodPack(3.32,2.203,2.635,.13,.22,.105,'#d8c99e','#eee4c9');foodPack(3.33,2.203,2.765,.12,.19,.105,'#c58b61','#e7d5b0');
current='kitchenFood2';for(const [z,c] of [[2.935,'#b7a174'],[3.06,'#88977c']])foodJar(3.32,2.203,z,.046,.165,c);
current='kitchenFood3';for(const [z,c] of [[3.225,'#795940'],[3.325,'#d4be8d'],[3.425,'#8d9b7e']])foodJar(3.36,1.79,z,.033,.080,c);
current='kitchenContainers';for(const z of [3.235,3.405]){RB(3.34,2.234,z,.19,.08,.125,.008,'#b7c8c0',5);RB(3.34,2.279,z,.20,.012,.13,.004,'#748980',5);}
for(const z of [3.235,3.405])foodPack(3.34,2.285,z,.14,.16,.12,'#aab397','#eee7d6');
current='kitchenDishes';const dishZ=3.705;
// Move the plate organizer above the niche, and cups to the free lower shelf of cabinet 1.
RB(3.35,2.249,dishZ,.27,.018,.35,.005,'#747e7d',5);
for(let j=0;j<9;j++)beam([3.235,2.279,dishZ-.15+j*.037],[3.465,2.279,dishZ-.15+j*.037],.003,steel,5);
for(let j=0;j<5;j++)RB(3.36,2.373,dishZ-.125+j*.060,.19,.18,.009,.004,'#f3eee5',2);
current='kitchenCups';
for(const [x,z,c] of [[3.26,2.91,'#d5c8b3'],[3.40,2.91,'#f3eee5'],[3.26,3.045,'#b3bdba'],[3.40,3.045,'#ddd3c7']]){current=x===3.26&&z===2.91?'houseProp1':'kitchenCups';cyl(x,1.833,z,.034,.09,c,2);cyl(x,1.879,z,.029,.002,'#8f8e88',2);for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;beam([x,1.833+.026*Math.cos(a),z+.054+.023*Math.sin(a)],[x,1.833+.026*Math.cos(b),z+.054+.023*Math.sin(b)],.004,c,2);}}
// Refrigerator: hollow cabinet, independent freezer/refrigerator doors and visible interior.
const fz=4.285,fx0=2.805,fx1=3.525,flo=.015,fhi=1.865;
current='kitchenFridgeCase';
for(const z of [fz-.337,fz+.337])RB((fx0+fx1)/2,.94,z,.72,1.85,.026,.009,'#d9dddc',5);
box(fx1-.025,.94,fz,.05,1.85,.65,'#e3e6e4',5);
for(const y of [flo+.022,1.008,fhi-.022])box(3.165,y,fz,.70,.044,.65,'#e4e7e5',5);
for(const y of [.35,.60,.83,1.30,1.55]){box(3.16,y,fz,.61,.012,.61,'#d5dfde',5);box(2.859,y,fz,.022,.019,.61,'#aebebc',5);}
for(const z of [fz-.145,fz+.145]){RB(3.16,.16,z,.49,.23,.27,.012,'#c8d7d4',5);box(2.91,.18,z,.012,.023,.18,'#9bafaa',5);}
for(const [y,z,r,h,c] of [[.66,4.12,.035,.12,'#a0b68a'],[.66,4.24,.035,.12,'#e0c98f'],[.91,4.39,.038,.14,'#f1ece2'],[.91,4.50,.031,.14,'#d2a47f']]){current=z===4.24?'houseProp3':'kitchenFridgeCase';cyl(3.20,y+h/2-.04,z,r,h,c,2);if(z===4.24)cyl(3.20,y+h-.035,z,.025,.012,'#e9d8bc',5);}
for(const z of [4.15,4.39])RB(3.19,1.35,z,.24,.09,.17,.005,'#b9c8cc',5);
for(const [id,y,h,zH] of [['kitchenFridgeLower',.515,.975,4.625],['kitchenFridgeUpper',1.44,.83,4.625]]){
 current=id;RB(2.795,y,fz,.052,h,.69,.013,'#e2e3df',5);
 box(2.823,y,fz,.004,h-.045,.645,'#c6cfcc',5);beam([2.76,y-.19,4.045],[2.76,y+.19,4.045],.010,'#3d4142',5);
 for(const yy of [y-h*.30,y+h*.12]){box(2.885,yy,fz,.11,.014,.55,'#d6dfdd',5);box(2.938,yy+.044,fz,.009,.075,.55,'#b7c7c3',5);}
 dHinges[id]={x:2.795,z:zH,sign:1,control:'fridge'};
}
current='kitchenFridgeLight';box(3.48,.96,fz,.007,.035,.18,'#f6f5df',4);box(3.48,1.80,fz,.007,.035,.18,'#f6f5df',4);
// Open microwave niche above the refrigerator. Independent conceptual shelf/frame;
// no appliance load or heat vent is transferred directly to the refrigerator.
const mwNicheL=3.925,mwNicheR=4.645,mwShelfTop=2.010,mwNicheX0=2.82,mwNicheX1=3.525;
current='kitchenMicrowaveNiche';
RB((mwNicheX0+mwNicheX1)/2,mwShelfTop-.0125,fz,mwNicheX1-mwNicheX0,.025,mwNicheR-mwNicheL,.003,kt,1);
for(const z of [mwNicheL+.009,mwNicheR-.009])box((mwNicheX0+mwNicheX1)/2,(mwShelfTop+H)/2,z,mwNicheX1-mwNicheX0,H-mwShelfTop,.018,ki,1);
box((mwNicheX0+mwNicheX1)/2,H-.009,fz,mwNicheX1-mwNicheX0,.018,mwNicheR-mwNicheL,ki,1);
for(const z of [mwNicheL+.047,mwNicheR-.047]){
 box(3.493,2.074,z,.044,.124,.028,'#626b68',5);
 beam([3.480,2.016,z],[3.340,2.016,z],.009,'#626b68',5);
}
// Compact 20 L-class illustrative microwave, 45 x 35 x 26 cm, not a specific product.
const mwZ=fz,mwZ0=mwZ-.225,mwZ1=mwZ+.225,mwX0=2.858,mwX1=mwX0+.35,mwY0=mwShelfTop+.012,mwY1=mwY0+.26;
const mwBlack='#262a2b',mwInside='#a9aeae',mwFront='#171a1a',mwCavityZ0=mwZ0+.090,mwCavityZ1=mwZ1-.014;
const mwCavityY0=mwY0+.025,mwCavityY1=mwY1-.025;
current='kitchenMicrowaveBody';
// A genuinely hollow cavity: shell, rounded feet, vent slots, metal liner.
RB((mwX0+mwX1)/2,mwY0+.010,mwZ,.35,.020,.45,.005,mwBlack,5);
RB((mwX0+mwX1)/2,mwY1-.010,mwZ,.35,.020,.45,.005,mwBlack,5);
for(const z of [mwZ0+.009,mwZ1-.009])RB((mwX0+mwX1)/2,(mwY0+mwY1)/2,z,.35,.22,.018,.004,mwBlack,5);
box(mwX1-.010,(mwY0+mwY1)/2,mwZ,.020,.22,.414,mwBlack,5);
for(const x of [mwX0+.052,mwX1-.052])for(const z of [mwZ0+.046,mwZ1-.046])RB(x,mwShelfTop+.006,z,.038,.012,.038,.003,mwFront,5);
for(let i=0;i<8;i++)box(mwX0+.065+i*.030,mwY1+.0005,mwZ0+.050,.018,.001,.043,'#555b5c',5);
for(const y of [mwCavityY0,mwCavityY1])box((mwX0+mwX1-.018)/2,y,(mwCavityZ0+mwCavityZ1)/2,mwX1-mwX0-.018,.008,mwCavityZ1-mwCavityZ0,mwInside,5);
for(const z of [mwCavityZ0,mwCavityZ1])box((mwX0+mwX1-.018)/2,(mwCavityY0+mwCavityY1)/2,z,mwX1-mwX0-.018,mwCavityY1-mwCavityY0,.009,mwInside,5);
box(mwX1-.022,(mwCavityY0+mwCavityY1)/2,(mwCavityZ0+mwCavityZ1)/2,.006,mwCavityY1-mwCavityY0,mwCavityZ1-mwCavityZ0,'#9ca5a4',5);
for(let i=0;i<5;i++)box(mwX1-.027,mwCavityY1-.025-i*.013,mwCavityZ0+.035,.002,.004,.028,'#626968',5);
// Glass turntable and a removable illustrated food-safe plate.
const mwPlateZ=(mwCavityZ0+mwCavityZ1)/2,mwPlateX=mwX0+.166;
cyl(mwPlateX,mwCavityY0+.012,mwPlateZ,.115,.012,'#a9c1be',5,.115,48);
cyl(mwPlateX,mwCavityY0+.023,mwPlateZ,.092,.007,'#eeebe2',5,.092,48);
// The fascia is separate from the left-hinged moving door.
current='kitchenMicrowavePanel';
RB(mwX0-.006,(mwY0+mwY1)/2,mwZ0+.043,.022,.244,.079,.004,mwFront,5);
RB(mwX0-.019,mwY1-.048,mwZ0+.043,.008,.044,.065,.004,'#384445',5);
for(const y of [mwY0+.064,mwY0+.094,mwY0+.124])for(const z of [mwZ0+.027,mwZ0+.058])RB(mwX0-.020,y,z,.006,.018,.022,.003,'#777c7c',5);
RB(mwX0-.021,mwY0+.030,mwZ0+.043,.008,.020,.060,.004,'#88928e',5);
current='kitchenMicrowaveOn';
box(mwX0-.024,mwY1-.048,mwZ0+.043,.002,.003,.040,'#8fe0a0',4);
for(const z of [mwZ0+.028,mwZ0+.040,mwZ0+.052])box(mwX0-.024,mwY1-.038,z,.002,.013,.004,'#8fe0a0',4);
current='kitchenMicrowaveLight';
box(mwX0+.22,mwCavityY1-.007,mwCavityZ1-.026,.090,.003,.020,'#ffe1ac',4);
current='kitchenMicrowaveDoor';
const mwDoorZ0=mwZ0+.085,mwDoorZ1=mwZ1-.002,mwDoorW=mwDoorZ1-mwDoorZ0,mwDoorZ=(mwDoorZ0+mwDoorZ1)/2,mwDoorY=(mwY0+mwY1)/2,mwDoorX=mwX0-.010;
for(const y of [mwY0+.016,mwY1-.016])RB(mwDoorX,y,mwDoorZ,.028,.030,mwDoorW,.006,mwFront,5);
for(const z of [mwDoorZ0+.014,mwDoorZ1-.014])RB(mwDoorX,mwDoorY,z,.028,.20,.028,.005,mwFront,5);
box(mwDoorX,mwDoorY,mwDoorZ,.010,.200,mwDoorW-.056,'#313738',5);
RB(mwDoorX-.006,mwDoorY,mwDoorZ,.008,.168,mwDoorW-.084,.003,'#424b4b',5);
for(let j=0;j<10;j++)box(mwDoorX-.011,mwDoorY-.065+j*.014,mwDoorZ,.001,.001,mwDoorW-.102,'#353b3b',5);
// Recessed vertical grip on right edge; left hinge opens toward the aisle.
RB(mwDoorX-.025,mwDoorY,mwDoorZ0+.019,.018,.152,.022,.005,'#737c7c',5);
dHinges.kitchenMicrowaveDoor={x:mwDoorX,z:mwDoorZ1-.006,sign:1,angle:Math.PI/2,control:'microwave'};
// Cleaning storage previously located in this niche is intentionally left unassigned.

// Local touch switch and identical 8 x 2 mm warm COB under upper cabinets.
current='switch_ledKitchen';RB(3.524,1.24,3.20,.003,.032,.032,.001,'#39322e',2);box(3.522,1.24,3.20,.001,.006,.006,'#77695b',2);
current='ledKitchen';box(3.28,1.768,3.53,.008,.002,.75,'#ffe0a5',4);
// Bedroom revision: 294 cm nominal run, 286.5 cm to the finished face of the bath partition.
// 97.5 cm wardrobe + 0.5 cm gap + 188 cm bed + 0.5 cm gap = 286.5 cm.
const darkWood='#302a27',ivory='#ddd3c7',charcoal='#36383c',sand='#c9b79f',MDF=.018;
const wardrobeW=.975,bedZ=.98,bedEnd=2.86,bedX=.02,bedW=1.38,bedMid=bedX+bedW/2,bedCenter=(bedZ+bedEnd)/2;
current='bedroomPaint';box(.915,H/2,2.8635,1.83,H,.003,sand,2);
// Full-height 50 cm deep wardrobe: internal carcass, two sliding fronts, rods and wire baskets.
current='wardCarcass';
box(.009,1.30,wardrobeW/2,.018,2.60,wardrobeW,darkWood,1);
for(const z of [MDF/2,wardrobeW/2,wardrobeW-MDF/2])box(.25,1.30,z,.50,2.60,MDF,darkWood,1);
for(const y of [MDF/2,2.60-MDF/2,2.10,.72,.12])box(.25,y,wardrobeW/2,.50,MDF,wardrobeW,darkWood,1);
for(const z of [.245,.73]){beam([.27,1.99,z-.21],[.27,1.99,z+.21],.012,'metal',5);}
for(const y of [.20,.43])box(.25,y,.73,.45,.018,.45,ivory,1);
for(const [zc,ys] of [[.245,[.18,.34,.50,.66]],[.73,[.46,.62]]])for(const y of ys){
 for(const zz of [zc-.20,zc+.20])for(const yy of [y,y+.12])beam([.05,yy,zz],[.45,yy,zz],.003,'metal',5);
 for(const xx of [.05,.45])for(const yy of [y,y+.12])beam([xx,yy,zc-.20],[xx,yy,zc+.20],.003,'metal',5);
 for(let j=0;j<7;j++){const zz=zc-.20+j*.40/6;for(const xx of [.05,.45])beam([xx,y,zz],[xx,y+.12,zz],.0025,'metal',5);beam([.05,y,zz],[.45,y,zz],.0025,'metal',5);}
 for(let j=0;j<7;j++){const xx=.05+j*.40/6;for(const zz of [zc-.20,zc+.20])beam([xx,y,zz],[xx,y+.12,zz],.0025,'metal',5);}
}
// Wearable garments on individual hangers.
for(let i=0;i<HOUSE_CLOTHES.top.length;i++){
 const z=.085+i*.105,c=HOUSE_CLOTHES.top[i].color;
 current='wardCarcass';beam([.27,1.99,z],[.27,1.92,z],.003,'metal',5);beam([.12,1.84,z],[.27,1.92,z],.006,kt,1);beam([.27,1.92,z],[.42,1.84,z],.006,kt,1);
 current='wardClothT'+i;RB(.27,1.60,z,.227,.48,.045,.005,c,3);
 for(const x of [.105,.435])RB(x,1.77,z,.105,.165,.055,.006,c,3);box(.27,1.824,z+.024,.067,.020,.004,'#d8c9b7',3);
}
for(let i=0;i<HOUSE_CLOTHES.bottom.length;i++){
 const z=.575+i*.145,c=HOUSE_CLOTHES.bottom[i].color;
 current='wardCarcass';beam([.27,1.99,z],[.27,1.90,z],.003,'metal',5);beam([.14,1.90,z],[.40,1.90,z],.006,kt,1);
 current='wardClothB'+i;RB(.27,1.81,z,.24,.18,.045,.004,c,3);
 for(const x of [.205,.335])RB(x,1.47,z,.117,.58,.052,.005,c,3);
}
for(let i=0;i<HOUSE_CLOTHES.shoe.length;i++){current='wardClothS'+i;const z=.125+i*.22,c=HOUSE_CLOTHES.shoe[i].color;for(const zz of [z-.043,z+.043]){RB(.28,2.16,zz,.23,.082,.075,.010,c,3);box(.28,2.12,zz,.23,.012,.075,'#c2b8aa',3);}}
current='wardSlide';faceX(.488,1.30,.245,2.55,.47,ivory,1);handleX(.507,1.25,.055,.10);
current='wardFixed';faceX(.465,1.30,.73,2.55,.47,ivory,1);handleX(.484,1.25,.92,.10);
current='wardMirror0';box(.502,1.30,.245,.002,2.46,.435,'#b7c5c7',10);
current='wardMirror1';box(.479,1.30,.73,.002,2.46,.435,'#b7c5c7',10);
// Same 138 x 188 cm chest bed, with headboard against bathroom and one access side.
current='bedBase';box(bedMid,.055,bedCenter,bedW,.05,1.88,charcoal,1);for(let x of [bedX+.025,bedX+bedW-.025])box(x,.205,bedCenter,.05,.30,1.88,charcoal,3);for(let z of [bedZ+.025,bedEnd-.025])box(bedMid,.205,z,bedW,.30,.05,charcoal,3);for(let z of [1.45,2.05])RB(bedMid,.16,z,.65,.18,.42,.025,'#bfae92',3);
current='bedLid0';RB(bedMid,.355,bedCenter,bedW,.065,1.88,.014,charcoal,1);RB(bedMid,.49,bedCenter,bedW,.20,1.88,.06,'#f2efe7',3);RB(bedMid,.615,1.66,1.34,.06,1.32,.028,'#ddd3c7',3);RB(bedMid,.66,1.15,1.34,.035,.24,.012,'#8b9ba9',3);for(let x of [.36,1.06]){RB(x,.64,2.60,.61,.13,.39,.055,'#f6f2ea',3);RB(x,.72,2.66,.52,.09,.26,.04,'#b8c6ce',3);}
for(const [k,a] of [...fourth])if(k.startsWith('bedLid0|'))for(let n=1;n<=8;n++){let b=a.slice(),ang=.59*n/8,c=Math.cos(ang),s=Math.sin(ang);for(let i=0;i<b.length;i+=8){let z=b[i+2]-bedEnd,y=b[i+1]-.355,nz=b[i+5],ny=b[i+4];b[i+2]=bedEnd+c*z+s*y;b[i+1]=.355-s*z+c*y;b[i+5]=c*nz+s*ny;b[i+4]=-s*nz+c*ny;}fourth.set(k.replace('bedLid0','bedLid'+n),b);}
current='bedroomTrim';box(bedMid,1.055,2.852,bedW,.85,.018,charcoal,1);
// Aerial cabinets: 142 cm each, 50 cm on right wall, 45 cm on bathroom wall; y=2.00–2.60.
function bedroomCase(x,z,w,d){current='bedroomCabinet';for(const y of [2+MDF/2,2.6-MDF/2])box(x,y,z,w,MDF,d,darkWood,1);for(const xx of [x-w/2+MDF/2,x+w/2-MDF/2])box(xx,2.30,z,MDF,.60,d,darkWood,1);for(const zz of [z-d/2+MDF/2,z+d/2-MDF/2])box(x,2.30,zz,w,.60,MDF,darkWood,1);}
function sideCab(z0,z1,id){const z=(z0+z1)/2,d=z1-z0;current='bedroomCabinet';for(const y of [2.009,2.591])box(.25,y,z,.50,MDF,d,darkWood,1);for(const zz of [z0+.009,z1-.009])box(.25,2.30,zz,.50,.60,MDF,darkWood,1);box(.009,2.30,z,MDF,.60,d,darkWood,1);box(.25,2.30,z,.47,.018,d-.036,darkWood,1);current=id;faceX(.488,2.30,z,.56,d-.014,ivory,1);dHinges[id]={x:.488,z:z0+.009,sign:1,control:'bedUpper'};}
sideCab(.995,1.705,'bedCab0');sideCab(1.705,2.415,'bedCab1');
// Rear run x=0–1.42, z=2.415–2.865; corner uses inward roll-up slats.
function rearCase(x0,x1){let x=(x0+x1)/2,w=x1-x0;current='bedroomCabinet';for(const y of [2.009,2.591])box(x,y,2.64,w,MDF,.45,darkWood,1);for(const xx of [x0+.009,x1-.009])box(xx,2.30,2.64,MDF,.60,.45,darkWood,1);box(x,2.30,2.856,w,.60,MDF,darkWood,1);}
rearCase(0,.50);rearCase(.50,.96);rearCase(.96,1.42);
for(const [id,x0,x1,sign] of [['backCab1',.50,.96,1],['backCab2',.96,1.42,-1]]){current=id;RB((x0+x1)/2,2.30,2.427,x1-x0-.014,.56,.024,.005,ivory,1);dHinges[id]={x:sign===1?x0+.007:x1-.007,z:2.427,sign,control:'bedUpper'};}
current='bedroomCabinet';box(.25,2.30,2.64,.466,.018,.40,darkWood,1);box(.96,2.30,2.64,.884,.018,.40,darkWood,1);
// Slats ascend, turn toward the interior and roll within an upper pocket; no external swing.
for(let stage=0;stage<=8;stage++){current='bedRoll'+stage;for(let n=0;n<16;n++){
 const travel=stage*.61/8+n*.035, startY=2.025;let y,z,ang;
 if(travel<=.525){y=startY+travel;z=2.427;ang=0;}else{const t=travel-.525,R=.035;if(t<=R*Math.PI/2){const a=t/R;y=startY+.525+R*Math.sin(a);z=2.427+R*(1-Math.cos(a));ang=a;}else{y=2.585;z=2.462+(t-R*Math.PI/2);ang=Math.PI/2;}}
 if(z<2.83)box(.25,y,z,.464,Math.abs(Math.cos(ang))*.033+Math.abs(Math.sin(ang))*.010,Math.abs(Math.sin(ang))*.033+Math.abs(Math.cos(ang))*.010,ivory,1);
 }}
// Each staged roll-up door includes its own moving pull. A fixed pull at the top permits closing when open.
for(let stage=0;stage<=8;stage++){current='bedRoll'+stage;const lift=Math.min(.535,stage*.61/8);box(.25,2.022+lift,2.419,.12,.019,.015,darkWood,1);}
// Dark shelving to the bed side; 41 cm width available, 45 cm depth, four openings.
current='petTower';const petL=1.42,petR=1.83,petDepth=.45,petZ=2.64;box(petR-.009,1.30,petZ,MDF,2.60,petDepth,darkWood,1);box(petL+.009,.405,petZ,MDF,.81,petDepth,darkWood,1);box(petL+.009,2.005,petZ,MDF,1.19,petDepth,darkWood,1);box((petL+petR)/2,1.30,2.856,petR-petL,2.60,MDF,darkWood,1);
for(const y of [.009,.81,1.41,1.96,2.591])box((petL+petR)/2,y,petZ,petR-petL,MDF,petDepth,darkWood,1);
RB(1.625,.075,2.64,.36,.11,.40,.045,'#b4a494',3);
// Side-accessible bedside niche at 81 cm: the left panel is interrupted from 81 to 141 cm.
current='bedsideNiche';RB(1.565,.837,2.60,.145,.022,.078,.006,'#36383c',5);box(1.565,.850,2.60,.132,.004,.067,'#161e24',5);box(1.73,.856,2.79,.05,.07,.012,ivory,2);for(const x of [1.72,1.74])box(x,.86,2.782,.006,.014,.003,'#36383c',5);
// Discreet bedside touch control: inner side of the niche, near its open front.
// 32 mm face, 2 mm visible projection, center 94 cm above floor and 7 cm inside the niche.
current='switch_ledBedroom';RB(1.811,.94,2.485,.002,.032,.032,.0008,'#39322e',2);
box(1.8095,.94,2.485,.001,.006,.006,'#77695b',2);
current='ledBedroom';box(1.61,1.399,2.62,.33,.002,.008,'#ffe0a5',4);
// Continuous floating L headboard, 80 mm high and 100 mm deep.
// Side run starts flush at the wardrobe, rear run ends flush at the pet tower.
// Two solid members meet at z=2.765, with no open corner or overlapping volumes.
current='headboardL';box(.05,1.82,(.975+2.765)/2,.10,.08,2.765-.975,darkWood,1);
box(.71,1.82,2.815,1.42,.08,.10,darkWood,1);
// Slim borderless COB strips on the underside at y=1.78; the corner is continuous.
current='ledBedroom';box(.05,1.779,(.975+2.819)/2,.008,.002,2.819-.975,'#ffe0a5',4);
box((.054+1.42)/2,1.779,2.815,1.42-.054,.002,.008,'#ffe0a5',4);
// Main 140 x 150 cm sliding window, original opening and sill unchanged.
const windowAl='#343936';
current='windowFrame';
for(const x of [.938,2.302])box(x,1.45,-.050,.036,1.50,.096,windowAl,5);
for(const y of [.718,2.182])box(1.62,y,-.050,1.40,.036,.096,windowAl,5);
for(const z of [-.078,-.021])box(1.62,.742,z,1.328,.012,.012,'#777c78',5);
function sash(id,x0,x1,z){
 current=id;const w=x1-x0;
 for(const x of [x0+.014,x1-.014])box(x,1.45,z,.028,1.408,.025,windowAl,5);
 for(const y of [.760,2.140])box((x0+x1)/2,y,z,w,.028,.025,windowAl,5);
 // Single interior-facing clear pane. Drawn in an alpha pass after opaque geometry.
 const a=[x0+.028,.774,z],b=[x1-.028,.774,z],c=[x1-.028,2.126,z],d=[x0+.028,2.126,z];quad(a,b,c,d,'#d0e7e9',7);
}
sash('windowFixed',.956,1.638,-.078);sash('windowSlide',1.602,2.284,-.021);
current='windowSlide';box(1.638,1.45,.000,.025,.13,.017,'#414744',5);box(1.638,1.45,.014,.018,.086,.014,'#818783',5);
// Procedural illustrative skyline outside an elevated apartment, not a surveyed real view.
// Exterior faces use daylight-independent material; lighting changes with day/night mode.
current='outdoorSky';
for(let i=0;i<12;i++){const y=-12+i*4.5;const u=i/11;
 const col=['#d6e0e3','#cedde3','#c3d7e3','#b6cee0','#a9c6dc','#9abed8','#8bb5d4','#7faccf','#74a2c9','#6b98c2','#6390bd','#5d88b7'][i];
 box(1.62,y,-39,90,4.5,.04,col,8);}
current='outdoorHorizon';
for(let i=0;i<16;i++){let x=-31+i*4.3;box(x,-12.2+1.2*Math.sin(i*1.8),-33,5.2,18+2.2*Math.sin(i*.9),4,'#8b9d95',8);}
const city=[
 [-15,-28,4.0,4.8,1.8],[-9.8,-26,3.8,4.2,-1.0],[-4.3,-29,4.4,3.7,3.1],[.4,-30,3.4,4.3,-.4],[5,-27,3.1,4.0,2.4],[10.2,-29,4.5,4.5,4.7],[15.7,-25,4.3,3.9,.8],
 [-12,-17,3.4,3.4,-3.2],[-6.8,-16,3.6,4.0,-2.2],[-1.9,-19,3.0,3.6,-.9],[3.6,-18,3.7,3.8,-2.9],[8.5,-16,3.1,3.5,-1.6],[13.4,-19,3.7,4.0,-3.7],
 [-5.5,-9,3.2,3.2,-7.2],[.6,-11,4.0,3.5,-5.5],[7.0,-10,3.4,3.0,-6.2]];
for(let i=0;i<city.length;i++){
 const [x,z,w,d,top]=city[i],bottom=-29,h=top-bottom,front=z+d/2,body=['#b4b1a7','#d5cfc1','#a8b0b3','#a3a8a3','#c6b5a3'][i%5];
 current='outdoorBuildings';box(x,(top+bottom)/2,z,w,h,d,body,8);
 box(x,top+.10,z,w+.14,.20,d+.14,'#7d898a',8);
 box(x+.26,top+.39,z-.31,w*.35,.58,d*.35,'#b2b3aa',8);
 for(let row=0;row<Math.min(14,Math.floor(h/1.6));row++){
  const y=top-.82-row*1.6;
  current='outdoorBuildings';box(x,y-.67,front+.008,w,.075,.018,'#9a9d98',8);
  for(let j=0;j<Math.floor(w/.72);j++){
   const xx=x-w/2+.39+j*.72;
   current='outdoorWindows';box(xx,y,front+.019,.46,.87,.020,(i*13+row*7+j*3)%7<3?'#91a6ad':'#697e89',9);
  }
 }
}
current='furniture';
// Double ceiling track, 180 cm span, hidden behind a slim white pelmet.
current='curtainTrack';box(1.62,2.58,.17,1.80,.022,.025,'#f4efe7',2);box(1.62,2.58,.25,1.80,.022,.025,'#f4efe7',2);
box(1.62,2.55,.305,1.84,.10,.018,'#f4efe7',2);
for(const x of [.709,2.531])box(x,2.55,.21,.018,.10,.18,'#f4efe7',2);
// Twenty interpolated folding stages for each of four panels. Pleats deepen as fabric gathers.
function wavePanel(side,closure,z,color,mat){
 const width=.18+.72*closure,sign=side==='L'?1:-1,anchor=side==='L'?.72:2.52;
 const N=48,J=4,amp=.023+.009*(1-closure);
 function pt(i,j){const u=i/N,v=j/J,y=.02+2.52*v;return[anchor+sign*width*u,y,z+amp*Math.sin(u*Math.PI*12)+.004*Math.sin(v*Math.PI*2+u*Math.PI*6)*Math.sin(v*Math.PI)];}
 for(let i=0;i<N;i++)for(let j=0;j<J;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);quad(a,b,c,d,color,mat);quad(d,c,b,a,color,mat);}
}
for(let stage=0;stage<=20;stage++)for(const side of ['L','R']){
 current='curtainLinen'+side+stage;wavePanel(side,stage/20,.17,'#e7dfd3',6);
 current='curtainBlackout'+side+stage;wavePanel(side,stage/20,.25,'#b4a494',3);
}
// Two accessible controls beyond the curtain stack, on the window wall.
for(const [id,y,c] of [['curtainControlLinen',1.27,'#e7dfd3'],['curtainControlBlackout',1.17,'#b4a494']]){
 current=id;RB(2.78,y,.012,.048,.048,.016,.004,'#f4efe7',2);RB(2.78,y,.022,.030,.030,.008,.003,c,3);
 for(const dx of [-.007,.007])box(2.78+dx,y,.027,.002,.018,.001,'#827668',2);
}
current='furniture';
current='ledSala';for(let z of [.70,2.34,3.65]){cyl(2.56,H-.025,z,.075,.05,'#f6f2ea',5,.075,20);cyl(2.56,H-.055,z,.05,.009,'#ffe0a5',4,.05,20);}
// Miniature black-and-tan dachshund: elongated body, short legs, floppy ears, tapered muzzle.
const dogX=1.08,dogZ=.46,fur='#30241f',tan='#ad7545',ear='#392721';
current='dogBody';
ell(dogX,.158,dogZ,.068,.073,.183,fur,3);ell(dogX,.132,dogZ+.098,.065,.073,.085,fur,3);ell(dogX,.153,dogZ-.105,.065,.072,.075,fur,3);
for(const x of [dogX-.048,dogX+.048])for(const z of [dogZ-.105,dogZ+.105]){ell(x,.084,z,.026,.069,.029,fur,3);ell(x,.031,z+.009,.026,.028,.045,tan,3);}
ell(dogX,.139,dogZ+.155,.049,.072,.048,tan,3);
current='dogHead';
ell(dogX,.216,dogZ+.168,.058,.061,.074,fur,3);ell(dogX,.207,dogZ+.235,.038,.034,.073,tan,3);ell(dogX,.214,dogZ+.300,.030,.023,.020,'#17191a',5);
for(const x of [dogX-.055,dogX+.055]){ell(x,.185,dogZ+.156,.023,.071,.043,ear,3);ell(x,.238,dogZ+.198,.012,.010,.012,'#111416',5);ell(x,.242,dogZ+.201,.004,.004,.004,'#eee4d5',5);ell(x*.0+dogX+(x-dogX)*.70,.255,dogZ+.202,.013,.006,.015,tan,3);}
current='dogTail';
beam([dogX,.175,dogZ-.16],[dogX,.208,dogZ-.22],.014,fur,3);beam([dogX,.208,dogZ-.22],[dogX,.243,dogZ-.29],.010,fur,3);beam([dogX,.243,dogZ-.29],[dogX,.255,dogZ-.34],.006,fur,3);ell(dogX,.255,dogZ-.34,.006,.006,.006,fur,3);
current='dogCollar';cyl(dogX,.190,dogZ+.13,.044,.021,'#735c45',3,.044,20);ell(dogX,.174,dogZ+.171,.012,.012,.008,'#cda65b',5);
current='houseProp9';ell(1.55,.064,.32,.055,.055,.055,'#ba785c',3);ell(1.55,.069,.36,.038,.038,.022,'#e2c0a2',3);
// Pet bowls omitted inside the sleeping niche to preserve the small floor area.
// Original block-style characters with nominal heights 1.83 m and 1.62 m.
function characterGeometry(prefix,h,secondary){
 const sc=h/1.83,skin=secondary?'#dcb497':'#d3a17d';
 function B(id,x,y,z,w,hh,d,c){current=prefix+id;box(x*sc,y*sc,z*sc,w*sc,hh*sc,d*sc,c,3);}
 B('Head',0,1.66,0,.27,.30,.255,skin);
 B('Head',0,1.79,-.018,.282,.080,.27,secondary?'#664735':'#47352a');
 B('Head',0,1.67,-.118,.27,.24,.047,secondary?'#664735':'#47352a');
 for(const x of [-.057,.057]){B('Head',x,1.68,.129,.047,.027,.006,'#f0e8dd');B('Head',x,1.68,.134,.019,.023,.004,'#473a31');}
 B('Head',0,1.595,.132,.057,.009,.005,'#976452');B('Head',0,1.47,0,.13,.10,.14,skin);
 if(secondary){for(const x of [-.151,.151])B('Head',x,1.58,-.025,.049,.37,.18,'#664735');B('Head',0,1.48,-.15,.26,.32,.07,'#664735');}
 const tops=secondary?[{color:'#758e82'}]:HOUSE_CLOTHES.top,bottoms=secondary?[{color:'#d2bd9f'}]:HOUSE_CLOTHES.bottom,shoes=secondary?[{color:'#736256'}]:HOUSE_CLOTHES.shoe;
 for(let i=0;i<tops.length;i++){const c=tops[i].color;B('Top'+i,0,1.225,0,.355,.45,.205,c);for(const side of [-1,1]){const tag=side<0?'ArmL':'ArmR';B(tag+i,side*.24,1.275,0,.13,.32,.14,c);B(tag+i,side*.24,1.00,.014,.115,.23,.12,skin);}}
 for(let i=0;i<bottoms.length;i++){const c=bottoms[i].color;B('Bottom'+i,0,.94,0,.355,.14,.20,c);for(const side of [-1,1])B((side<0?'LegL':'LegR')+i,side*.093,.49,0,.162,.78,.17,c);}
 for(let i=0;i<shoes.length;i++)for(const side of [-1,1])B((side<0?'ShoeL':'ShoeR')+i,side*.093,.06,.065,.17,.12,.27,shoes[i].color);
}
characterGeometry('lifeAvatar',1.83,false);characterGeometry('lifePartner',1.62,true);
groups=firstGroups;for(let [k,a] of fourth){let b=a.slice();for(let i=0;i<b.length;i+=8)b[i]+=CX;groups.set('D:'+k,b);}
}


// Preserve the full original corridor footprint, flooring and four ceiling lights.
// Close the boundaries adjoining removed units; only the 1610 doorway remains.
current='hall';box(W/2,-.045,(D+ENTRY_B)/2,W,.09,ENTRY_B-D,'stone',2);
for(let x=.30;x<W;x+=.60)for(let z=D+.25;z<ENTRY_B;z+=.50)box(x,.004,z,.595,.008,.495,'#d2c9bb',2);
box((W+WORLD_W)/2,-.045,(D+ENTRY_B)/2,WORLD_W-W,.09,ENTRY_B-D,'stone',2);
for(let x=W+.30;x<WORLD_W;x+=.60)for(let z=D+.25;z<ENTRY_B;z+=.50)box(x,.004,z,Math.min(.595,2*(WORLD_W-x)),.008,.495,'#d2c9bb',2);
current='hallwalls';wall(-.065,(D+ENTRY_B)/2,.13,ENTRY_B-D);wall(WORLD_W+.065,(D+ENTRY_B)/2,.13,ENTRY_B-D);
wall(WORLD_W/2,D+.065,WORLD_W,.13);wall((W+WORLD_W)/2,ENTRY_B-.065,WORLD_W-W,.13);
current='hallceiling';for(const x of [.68,2.40,CX+.68,CX+2.40])box(x,H-.0175,(D+ENTRY_B)/2,.60,.035,.20,'warm',4);
box(WORLD_W/2,H+.055,(D+ENTRY_B)/2,WORLD_W,.11,ENTRY_B-D,'white');
// Door leaves are truly rotated about their hinges every frame, independently.
const DOOR_X=2.78,DOOR_Z=D-.025;
current='doorA';box(2.40,1.05,DOOR_Z,.76,2.10,.045,'oak',1);box(2.09,1.03,DOOR_Z-.035,.10,.032,.045,'dark',5);box(2.09,1.03,DOOR_Z+.035,.10,.032,.045,'dark',5);
current='hall';function numberPlate(z,last,dx=0){box(dx+1.60,1.62,z,.43,.19,.027,'dark',5);const digits=[1,6,1,last],segs={0:'abcdef',1:'bc',6:'afgecd',2:'abged',3:'abgcd'};for(let i=0;i<4;i++){let x=dx+1.45+i*.10;for(const s of segs[digits[i]]){let [dx,dy,w,h]={a:[0,.057,.060,.010],g:[0,0,.060,.010],d:[0,-.057,.060,.010],f:[-.030,.030,.010,.051],b:[.030,.030,.010,.051],e:[-.030,-.030,.010,.051],c:[.030,-.030,.010,.051]}[s];box(x+dx,1.62+dy,z+(z<D+1? .018:-.018),w,h,.008,'warm',4);}}}numberPlate(ENTRY_B-.15,0);
current='furniture';

// Contextual interaction controls attached to real surfaces.
// Unit A/B: day/night. Unit C: warm LED. Unit D: independent circuit rockers.
function rocker(group,x,y,z){current=group;RB(x,y,z,.021,.098,.092,.006,'#eeeae1',2);RB(x+.016,y,z,.016,.066,.055,.005,'#9b9589',5);}
rocker('switchNight',1.921,1.27,4.36);
rocker('B:switchNight',1.921,1.27,END-4.36);
rocker('C:switchWarm',CX+1.921,1.27,END-4.36);
for(const [i,key] of ['ledSala','ledTV'].entries())rocker('D:switch_'+key,CX+1.921,1.05+i*.117,4.36);
// TV swivel control, separate from the screen on/off action.
function swivelSwitch(prefix,offset){current=prefix+':tvSwivel';RB(offset+2.943,1.46,END-2.48,.035,.095,.074,.009,'#373a38',5);RB(offset+2.918,1.46,END-2.48,.015,.058,.041,.006,'#d0ccc3',5);}
swivelSwitch('B',0);swivelSwitch('C',CX);
// A small handle on the fixed desk edge distinguishes the desk extension from the sliding chair.
current='D:deskHandle';RB(CX+2.987,.752,.36,.024,.021,.20,.005,'#7a7165',5);
current='furniture';
// 1610: preserve its original structural geometry and entry door, replace only the furnishings
// with independent copies of the final 1613 meshes in 1610 local coordinates.
const structuralGroups=new Set(['always','leftwall','rightwall','windowwall','entrywall','ceiling','bath','bathwalls']);
const sharedGroups=new Set(['hall','hallwalls','hallceiling','doorA','doorB']);
for(const [k] of [...groups]){const g=k.split('|')[0];if(!/^[BCD]:/.test(g)&&!structuralGroups.has(g)&&!sharedGroups.has(g))groups.delete(k);}
for(const [k,a] of [...groups]){if(!k.startsWith('D:')||structuralGroups.has(k.slice(2).split('|')[0]))continue;const b=a.slice();for(let i=0;i<b.length;i+=8)b[i]-=CX;groups.set('A:'+k.slice(2),b);}
// Keep only the 1610 and corridor meshes; historical layout templates are not part of the scene.
for(const [k] of [...groups])if(/^[BCD]:/.test(k)||/^door[BCD]\|/.test(k))groups.delete(k);
// 1611 is the exact reflection of the current 1610 across the corridor.
// Reflect Z, reverse triangle winding and normals; the bathroom appears on the right when entering 1611.
for(const [k,a] of [...groups]){const g=k.split('|')[0];if(structuralGroups.has(g))groups.set('B:'+k,mirrorData(a));else if(g.startsWith('A:'))groups.set('B:'+k.slice(2),mirrorData(a));else if(g==='doorA')groups.set(k.replace('doorA','doorB'),mirrorData(a));}
// Only the former 1611 remains at its existing position, now identified as 1610.
for(const [k] of [...groups]){const g=k.split('|')[0];if(!g.startsWith('B:')&&!['hall','hallwalls','hallceiling','doorB'].includes(g))groups.delete(k);}
// 1610 bathroom: nominal 183 x 173 cm; preserve outer shell, original shaft recess.
{
const scene=groups;for(const k of [...scene.keys()])if(/^B:bath(?:walls)?\|/.test(k))scene.delete(k);groups=new Map();
const wood='#956f4e',dark='#302a27',sand='#d8cfc2',q='#e6dfd1',white='#f5f2ea',metal='#343a39',frame='#272c2b',glass='#b1c9c8';
const z0=2.935,z1=4.67,door0=3.215,door1=3.815,top=2.30,sh0=3.155,sh1=4.115;
current='bathwalls';wall(.915,2.90,1.83,.07);wall(1.865,(z0+door0)/2,.07,door0-z0);wall(1.865,(door1+z1)/2,.07,z1-door1);wall(1.865,(door0+door1)/2,.07,.60,H-2.10,(H+2.10)/2);
current='bathFloor';
// Single top skin, clipped to the L-shaped usable floor, never inside shaft volumes.
// Recessed grout plane; tile faces separated by 3 mm and 2 mm above the grout.
const floorFace=(x0,x1,z0,z1,y,c)=>quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],c,2);
for(const [xa,xb,za,zb] of [[.81,1.83,z0,z1],[0,.81,sh0,sh1]]){
 floorFace(xa,xb,za,zb,.034,'#c7bcae');
 for(let x=xa;x<xb-1e-6;x+=.60)for(let z=za;z<zb-1e-6;z+=.60)floorFace(x+.0015,Math.min(x+.60,xb)-.0015,z+.0015,Math.min(z+.60,zb)-.0015,.0375,'#e2d8c9');
}
current='bathCeiling';box(.915,top+.025,(z0+z1)/2,1.83,.05,z1-z0,'#f4efe7',2);
// Single-layer shaft surfaces with an open, recessed technical ventilation grille.
current='bathDuct';box(.405,top/2,3.025,.81,top,.18,sand,2);box(.775,top/2,3.135,.07,top,.04,sand,2);
box(.405,top/2,4.4525,.81,top,.435,sand,2);
for(const [x,w] of [[.035,.07],[.74,.14]])box(x,top/2,4.175,w,top,.12,sand,2);
box(.37,.80,4.175,.60,1.60,.12,sand,2);box(.37,2.25,4.175,.60,.10,.12,sand,2);
// 60 x 60 cm recess, sill 160 cm: open louvers, dark interior, no frosted pane.
current='bathBrise';box(.37,1.90,4.228,.598,.598,.009,'#393e3b',2);
for(const x of [.079,.661])box(x,1.90,4.112,.018,.60,.025,frame,5);
for(const y of [1.609,2.191])box(.37,y,4.112,.60,.018,.025,frame,5);
for(let i=0;i<9;i++){
 const y=1.644+i*.064;
 // Sloped fixed blades, with real gaps for visual ventilation.
 quad([.091,y,4.108],[.649,y,4.108],[.649,y+.025,4.170],[.091,y+.025,4.170],'#555c56',5);
 quad([.091,y+.025,4.170],[.649,y+.025,4.170],[.649,y,4.108],[.091,y,4.108],'#555c56',5);
 box(.37,y-.003,4.107,.558,.007,.009,frame,5);
}
// Internal sliding door, smooth teak leaf parked toward entry-side bathroom wall.
// Keep rails on the interior face; no pocket cut into the structural wall.
current='bathDoorFrame';for(const z of [door0+.009,door1-.009])box(1.865,1.05,z,.070,2.10,.018,dark,1);
box(1.795,2.14,3.845,.075,.055,1.28,dark,1);
box(1.793,2.105,3.845,.047,.018,1.28,frame,5);
current='bathDoorSlide';RB(1.793,1.055,3.515,.036,2.06,.638,.005,wood,1);
for(const z of [3.215,3.815])box(1.793,1.055,z,.037,2.045,.009,'#76543b',1);
// Recessed pulls follow the leaf. Their position at the leading edge keeps them visible at full opening.
for(const x of [1.772,1.814]){RB(x,1.04,3.233,.008,.14,.026,.003,metal,5);box(x+(x<1.793?-.005:.005),1.04,3.233,.002,.108,.016,dark,5);}
// Shower recess 74 x 96 cm, two-panel sliding enclosure and linear drain.
current='bathShower';box(.37,.044,(sh0+sh1)/2,.74,.018,.96,'#c3baac',2);for(let z=sh0+.16;z<sh1;z+=.16)box(.37,.055,z,.735,.001,.002,'#a69c8c',2);quad([.016,.04,sh0],[.016,2.30,sh0],[.016,2.30,sh1],[.016,.04,sh1],'#bdb3a6',2);for(let y=.45;y<2.3;y+=.45)box(.019,y,(sh0+sh1)/2,.002,.002,.956,'#a69c8c',2);
current='bathDrain';RB(.37,.056,4.055,.58,.006,.048,.002,metal,5);for(let i=0;i<22;i++)box(.10+i*.025,.060,4.055,.007,.001,.033,'#b5bdb8',5);
// Two parallel tracks: fixed inner glass, one moving outer glass. No folding joints.
current='bathGlassTrack';
for(const y of [.055,2.08]){
 box(.765,y,(sh0+sh1)/2,.074,.025,.96,frame,5);
 for(const x of [BATH_GLASS_FIXED.x,BATH_GLASS_SLIDE.x])box(x,y+(y<1?.014:-.014),(sh0+sh1)/2,.012,.004,.95,'#515956',5);
}
for(const z of [sh0+.005,sh1-.005])box(.765,1.067,z,.074,2.00,.010,frame,5);
for(const [id,{x,z0:a,z1:b}] of [['bathGlassFixed',BATH_GLASS_FIXED],['bathGlassSlide',BATH_GLASS_SLIDE]]){
 current=id;
 const z=(a+b)/2,w=b-a;
 box(x,1.067,z,.008,1.984,w-.012,glass,7);
 for(const zz of [a+.005,b-.005])box(x,1.067,zz,.014,2.00,.010,frame,5);
 for(const y of [.067,2.067])box(x,y,z,.014,.012,w-.020,frame,5);
}
// Hardware belongs to the moving group, including the external towel rail and internal pull.
current='bathGlassSlide';
const slideX=BATH_GLASS_SLIDE.x,railX=.834,railA=3.735,railB=4.025;
for(const z of [railA,railB]){
 RB(slideX+.013,1.105,z,.019,.040,.026,.004,metal,5);
 beam([slideX+.019,1.105,z],[railX,1.105,z],.008,metal,5);
}
beam([railX,1.105,railA],[railX,1.105,railB],.009,metal,5);
// Slim vertical pull on the wet side, positioned near the trailing edge to remain reachable when open.
for(const y of [.967,1.177])beam([slideX-.006,y,4.086],[.766,y,4.086],.006,metal,5);
beam([.766,.967,4.086],[.766,1.177,4.086],.007,metal,5);
// Square matte black rainfall shower, with a matching control and visible nozzles.
current='bathShowerControl';
RB(.025,1.08,3.62,.034,.14,.17,.007,metal,5);ell(.048,1.08,3.62,.012,.029,.029,'#707a76',5);
RB(.026,2.03,3.63,.032,.058,.058,.006,metal,5);
box(.153,2.03,3.63,.246,.024,.024,'#272c2b',5);
box(.28,2.016,3.63,.026,.028,.026,metal,5);
RB(.28,2.001,3.63,.22,.022,.22,.006,'#272c2b',5);
current='bathShowerWater';
for(let i=0;i<5;i++)for(let j=0;j<5;j++){
 const x=.28+(i-2)*.041,z=3.63+(j-2)*.041;
 current='bathShowerControl';cyl(x,1.988,z,.0035,.005,'#747b77',5,.0035,8);
 current='bathShowerWater';beam([x,1.984,z],[x,.07,z],.0013,'#a6c8d1',7);
}
// Matching L-shaped draining corner shelves with a 4 cm retaining bar, one per person.
function showerShelf(id,shelfY,bottles){
current=id;
const shelfX=.025,shelfZ=3.128,shelfOutX=.365,shelfFarZ=3.465,shelfInnerX=.145,shelfInnerZ=3.255;
const shelfRect=(a,b,c,d,y,h)=>box((a+b)/2,y,(c+d)/2,b-a,h,d-c,metal,5);
// Perimeter and spaced slats form a real open-bottom L, without two coincident corner faces.
shelfRect(shelfX,shelfOutX,shelfZ,shelfZ+.012,shelfY,.014);
shelfRect(shelfX,shelfOutX,shelfInnerZ-.012,shelfInnerZ,shelfY,.014);
shelfRect(shelfX,shelfX+.012,shelfInnerZ,shelfFarZ,shelfY,.014);
shelfRect(shelfInnerX-.012,shelfInnerX,shelfInnerZ,shelfFarZ,shelfY,.014);
for(let x=shelfX+.010;x<shelfOutX-.006;x+=.018)box(x,shelfY,(shelfZ+shelfInnerZ)/2,.009,.010,shelfInnerZ-shelfZ-.024,metal,5);
for(let z=shelfInnerZ+.010;z<shelfFarZ-.004;z+=.018)box((shelfX+shelfInnerX)/2,shelfY,z,shelfInnerX-shelfX-.024,.010,.009,metal,5);
const edge=[[shelfOutX,shelfZ],[shelfOutX,shelfInnerZ],[shelfInnerX,shelfInnerZ],[shelfInnerX,shelfFarZ],[shelfX,shelfFarZ]];
for(let i=0;i<edge.length;i++){
 const [x,z]=edge[i];beam([x,shelfY,z],[x,shelfY+.043,z],.004,metal,5);
 if(i)beam([edge[i-1][0],shelfY+.043,edge[i-1][1]],[x,shelfY+.043,z],.004,metal,5);
}
// Discreet backing tabs and retaining rail against the two solid wall faces.
for(const x of [.08,.29])RB(x,shelfY+.018,3.121,.055,.065,.015,.003,metal,5);
for(const z of [3.19,3.40])RB(.019,shelfY+.018,z,.015,.065,.055,.003,metal,5);
beam([shelfX,shelfY+.043,shelfZ],[shelfOutX,shelfY+.043,shelfZ],.004,metal,5);
beam([shelfX,shelfY+.043,shelfZ],[shelfX,shelfY+.043,shelfFarZ],.004,metal,5);
// Shampoo and body-care bottles sit within both wings, right above the draining slats.
for(const [x,z,h,w,c] of bottles){
 current=x===.205?(id==='bathShowerShelf'?'houseProp4':'houseProp11'):id;RB(x,shelfY+.008+h/2,z,w,h,.065,.010,c,2);
 RB(x,shelfY+.014+h,z,w*.65,.017,.041,.004,metal,5);
 box(x,shelfY+.008+h*.52,z+.033,w*.68,.048,.002,'#e4dbc8',2);
}
}
showerShelf('bathShowerShelf',1.20,[[.205,3.192,.183,.067,'#a8ab8b'],[.30,3.192,.155,.067,'#c3a17c'],[.085,3.315,.20,.070,'#e0d6c5'],[.085,3.42,.135,.065,'#71857b']]);
showerShelf('bathShowerShelfUpper',1.55,[[.205,3.192,.202,.067,'#c8b5a9'],[.30,3.192,.165,.067,'#8f9e91'],[.085,3.315,.185,.070,'#d8c7a8'],[.085,3.42,.14,.065,'#b4a5b3']]);
// Suspended compact WC concept: 36 x 48 cm bowl, concealed cistern/service frame behind a 15 cm panel.
// The structure and plumbing are illustrative; confirm the real installation with the manufacturer and engineer.
const wcX=1.34,wcWall=3.085,wcZ=3.325,wcPanelL=.815,wcPanelR=1.735;
current='bathWCPanel';
box((wcPanelL+wcPanelR)/2,.570,(z0+wcWall)/2,wcPanelR-wcPanelL,1.066,wcWall-z0,sand,2);
RB((wcPanelL+wcPanelR)/2,1.116,(z0+wcWall)/2,wcPanelR-wcPanelL,.026,wcWall-z0,.004,wood,1);
// Discrete imitation grout joints and a slim dual-flush plate flush-mounted in the panel.
box((wcPanelL+wcPanelR)/2,.564,wcWall+.0006,wcPanelR-wcPanelL-.004,.002,.001,'#b9ab9a',2);
current='bathWCFlush';
RB(wcX,.950,wcWall+.005,.162,.104,.012,.007,'#343a39',5);
for(const [x,w] of [[wcX-.038,.066],[wcX+.040,.044]])RB(x,.950,wcWall+.013,w,.054,.006,.004,'#747d78',5);
current='bathWC';
// Sculpted glazed ceramic. Join a flat rear mounting section to the tapered bowl,
// leaving the entire underside free; the inner surfaces form a real hollow basin.
RB(wcX,.329,3.133,.305,.226,.106,.025,white,5);
function wcRing(low,high,c,mat=5){
 const pt=(a,r)=>{const [y,rx,rz,z]=r,p=.78,C=Math.cos(a),S=Math.sin(a);return [wcX+rx*Math.sign(C)*Math.pow(Math.abs(C),p),y,z+rz*Math.sign(S)*Math.pow(Math.abs(S),p)];};
 for(let i=0;i<64;i++){const a=i*Math.PI/32,b=(i+1)*Math.PI/32;quad(pt(a,low),pt(a,high),pt(b,high),pt(b,low),c,mat);}
}
const outer=[[.214,.001,.001,3.272],[.214,.108,.125,3.272],[.223,.132,.157,3.291],[.255,.151,.189,3.308],[.322,.169,.222,3.320],[.412,.180,.240,wcZ],[.446,.179,.239,wcZ],[.454,.174,.233,wcZ]];
for(let i=0;i<outer.length-1;i++)wcRing(outer[i],outer[i+1],white);
const inner=[[.454,.174,.233,wcZ],[.454,.132,.177,wcZ],[.427,.124,.168,wcZ],[.365,.091,.133,wcZ+.002],[.330,.057,.090,wcZ+.006],[.318,.001,.001,wcZ+.006]];
for(let i=0;i<inner.length-1;i++)wcRing(inner[i],inner[i+1],i===inner.length-2?'#d5ded8':white);
// Thin soft-close seat with an open center and a rounded, squared-off silhouette.
const seat=[[.455,.174,.232,wcZ],[.461,.179,.237,wcZ],[.474,.178,.233,wcZ],[.480,.172,.228,wcZ],[.480,.131,.177,wcZ],[.474,.127,.173,wcZ],[.455,.129,.174,wcZ]];
for(let i=0;i<seat.length-1;i++)wcRing(seat[i],seat[i+1],'#eeece6');
for(const x of [wcX-.085,wcX+.085])RB(x,.478,3.111,.045,.012,.034,.004,'#c4c8c1',5);
ell(wcX,.330,wcZ+.006,.052,.0015,.079,'#adbfbd',5);
// Rounded solid soft-close lid, independent of the fixed seat and wall flush plate.
// Match the seat's superellipse and leave a narrow exposed edge at the hinge.
const lidY=.486,lidZ=3.123,lidCenter=3.335;
current='bathWCLid0';
const lidProfile=[[.4815,0,0,lidCenter],[.4815,.163,.209,lidCenter],[.484,.172,.217,lidCenter],[.490,.174,.220,lidCenter],[.497,.171,.217,lidCenter],[.500,.162,.207,lidCenter],[.500,0,0,lidCenter]];
for(let i=0;i<lidProfile.length-1;i++)wcRing(lidProfile[i],lidProfile[i+1],'#f1efe9');
// Snug blue textile lid cover with a white inset band. Same animated pick group as the lid.
const bathBlue='#2c82b5',bathWhite='#ffffff';
const lidCover=[[.487,.176,.223,lidCenter],[.496,.179,.226,lidCenter],[.505,.176,.223,lidCenter],[.512,.167,.213,lidCenter],[.513,.160,.206,lidCenter],[.5135,.153,.199,lidCenter],[.5135,0,0,lidCenter]];
for(let i=0;i<lidCover.length-1;i++)wcRing(lidCover[i],lidCover[i+1],i===4?bathWhite:bathBlue,3);
// Precompute the same hinge rotation for rendered geometry, normals and ray picking.
// At 90 degrees the lid clears the cistern panel and leaves the flush buttons reachable.
for(const [k,a] of [...groups])if(k.startsWith('bathWCLid0|'))for(let n=1;n<=BATH_WC_LID_STEPS;n++){
 const data=a.slice(),ang=(Math.PI/2)*n/BATH_WC_LID_STEPS,c=Math.cos(ang),sn=Math.sin(ang);
 for(let i=0;i<data.length;i+=8){
  const y=data[i+1]-lidY,z=data[i+2]-lidZ,ny=data[i+4],nz=data[i+5];
  data[i+1]=lidY+c*y+sn*z;data[i+2]=lidZ-sn*y+c*z;
  data[i+4]=c*ny+sn*nz;data[i+5]=-sn*ny+c*nz;
 }
 groups.set(k.replace('bathWCLid0','bathWCLid'+n),data);
}
current='bathWCWater';ell(wcX,.336,wcZ+.006,.059,.003,.085,'#a8ccd1',7);
// Thin textile bath mats, with rounded borders and a true U-shaped toilet cutout.
// Curves are sampled into matching contours so the white trim is a real inlaid surface, not overlapping decals.
function matArc(out,cx,cz,r,a,b,n=12){for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;out.push([cx+r*Math.cos(t),cz+r*Math.sin(t)]);}}
function matRoundedRect(x0,x1,z0,z1,r,inset){
 x0+=inset;x1-=inset;z0+=inset;z1-=inset;r-=inset;
 const p=[];matArc(p,x1-r,z0+r,r,-Math.PI/2,0);matArc(p,x1-r,z1-r,r,0,Math.PI/2);matArc(p,x0+r,z1-r,r,Math.PI/2,Math.PI);matArc(p,x0+r,z0+r,r,Math.PI,Math.PI*1.5);return p;
}
function matWCContour(inset){
 // Built in the WC's local orientation; the existing WC transformation mirrors the mat with its bowl.
 const x0=wcX-.27+inset,x1=wcX+.27-inset,z0=3.22+inset,z1=3.80-inset,r=.043-inset,notch=.162+inset;
 const p=[[wcX-notch,z0]];matArc(p,wcX,3.405,notch,Math.PI,0,24);p.push([wcX+notch,z0]);
 matArc(p,x1-r,z0+r,r,-Math.PI/2,0);matArc(p,x1-r,z1-r,r,0,Math.PI/2);matArc(p,x0+r,z1-r,r,Math.PI/2,Math.PI);matArc(p,x0+r,z0+r,r,Math.PI,Math.PI*1.5);return p;
}
// Ear clipping for the concave U-shaped textile surface; preserves the empty cutout.
function matFill(p,y,color){
 const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const inside=(p,a,b,c)=>cross2(a,b,p)>=-1e-10&&cross2(b,c,p)>=-1e-10&&cross2(c,a,p)>=-1e-10;
 const ids=p.map((_,i)=>i),v=q=>[q[0],y,q[1]];let guard=ids.length**2;
 while(ids.length>3&&guard--){let clipped=false;for(let i=0;i<ids.length;i++){
  const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length];
  if(cross2(p[a],p[b],p[c])<=1e-10||ids.some(j=>j!==a&&j!==b&&j!==c&&inside(p[j],p[a],p[b],p[c])))continue;
  tri(v(p[a]),v(p[c]),v(p[b]),color,3);ids.splice(i,1);clipped=true;break;
 }if(!clipped)throw Error('Unable to tessellate bath mat');}
 if(ids.length===3)tri(v(p[ids[0]]),v(p[ids[2]]),v(p[ids[1]]),color,3);
}
function bathMat(id,contour){
 current=id;const outlines=[contour(0),contour(.008),contour(.015),contour(.021)],heights=[.046,.0495,.050,.050],v=(p,y)=>[p[0],y,p[1]];
 const a=outlines[0];
 for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(v(a[i],.038),v(a[i],heights[0]),v(a[j],heights[0]),v(a[j],.038),bathBlue,3);}
 for(let k=0;k<outlines.length-1;k++){
  const a=outlines[k],b=outlines[k+1],c=k===1?bathWhite:bathBlue;
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(v(a[i],heights[k]),v(b[i],heights[k+1]),v(b[j],heights[k+1]),v(a[j],heights[k]),c,3);}
 }
 matFill(outlines[outlines.length-1],heights[heights.length-1],bathBlue);
}
bathMat('bathWCMat',matWCContour);
// Place the sink rug directly in the final bathroom coordinates (not mirrored with the cabinets).
bathMat('bathSinkMat',d=>matRoundedRect(.86,1.42,3.365,3.745,.045,d));
// Matching matte graphite accessories, both to the left of the bowl.
// Square rounded footprint, bin with pedal and removable brush case with drip tray.
current='bathBin';
RB(.968,.172,3.350,.170,.252,.174,.020,'#303635',5);
RB(.968,.305,3.350,.176,.025,.180,.010,'#414744',5);
RB(.968,.065,3.455,.080,.025,.045,.007,'#78847e',5);
current='bathBrush';
RB(.968,.156,3.160,.115,.222,.115,.017,'#303635',5);
RB(.968,.274,3.160,.117,.021,.117,.009,'#414744',5);
beam([.968,.284,3.160],[.968,.454,3.160],.008,metal,5);
RB(.968,.452,3.160,.025,.037,.025,.009,'#414744',5);
// Wall-to-wall usable span above the WC, stopping before the sliding door rail.
// 92 cm outer width, 20 cm carcass depth plus fronts; ceiling-aligned.
const upperL=.815,upperR=1.735,upperMid=(upperL+upperR)/2,upperZ=3.045;
current='bathUpperCase';
for(const y of [1.759,2.291])box(upperMid,y,upperZ,upperR-upperL,.018,.20,wood,1);
for(const x of [upperL+.009,upperR-.009])box(x,2.025,upperZ,.018,.514,.20,wood,1);
box(upperMid,2.025,2.954,upperR-upperL-.036,.514,.018,wood,1);
box(upperMid,2.025,3.054,upperR-upperL-.036,.018,.180,q,1);
for(const [id,x0,x1] of [['bathUpperL',upperL+.006,upperMid-.004],['bathUpperR',upperMid+.004,upperR-.006]]){
 current=id;const x=(x0+x1)/2;
 RB(x,2.025,3.157,x1-x0,.528,.022,.006,'#ddd3c7',1);
 RB(x,1.793,3.171,.135,.012,.008,.003,metal,5);
}
current='bathUpperGoods';
for(let i=0;i<3;i++)cyl(.935+i*.126,1.849,3.055,.052,.12,white,3);
for(let i=0;i<3;i++){current=i===2?'houseProp10':'bathUpperGoods';RB(1.49,2.065+i*.045,3.055,.33,.042,.16,.008,['#e9e0d2','#d4c7b6','#a9b2a5'][i],3);}
// New vanity: 90 cm overall after scale. Basin bay 56 cm, laundry tower 34 cm.
const vx0=.835,vx1=1.815,vz=4.48,vfront=4.30,divider=1.445;
const ivory='#ddd3c7';
current='bathVanityCase';
// Keep 36 cm sink depth; recess laundry tower 10 cm.
const towerFront=4.40,towerBack=4.66,towerZ=(towerFront+towerBack)/2,towerDepth=towerBack-towerFront;
box((vx0+divider)/2,.19,vz,divider-vx0,.018,.36,wood,1);
for(const x of [vx0+.009,divider-.009])box(x,.515,vz,.018,.632,.36,wood,1);
box((vx0+divider)/2,.515,4.647,divider-vx0-.036,.632,.018,wood,1);
current='bathVanityTowerCase';
box((divider+vx1)/2,.19,towerZ,vx1-divider,.018,towerDepth,wood,1);
for(const x of [divider+.009,vx1-.009])box(x,1.2495,towerZ,.018,2.101,towerDepth,wood,1);
box((divider+vx1)/2,1.2495,4.647,vx1-divider-.036,2.101,.018,wood,1);
current='bathVanityCase';
// One open bay shared by the two independently hinged lower fronts.
const sinkMid=(vx0+divider)/2;
box(sinkMid,.431,4.49,divider-vx0-.028,.018,.295,ivory,1);
current='bathVanityGoods';
for(const [x,z,h,c] of [[.94,4.51,.16,'#a9b4a2'],[1.06,4.56,.19,'#e0d7c7'],[1.30,4.53,.13,'#c4a57f']]){
 RB(x,.208+h/2,z,.08,h,.078,.008,c,2);box(x,.208+h,z,.055,.014,.055,metal,5);
}
for(let i=0;i<3;i++)RB(.995,.455+i*.038,4.48,.23,.034,.21,.007,['#e9e0d2','#d4c7b6','#a9b2a5'][i],3);
current='bathVanityPlumbing';beam([1.175,.745,4.49],[1.175,.60,4.49],.019,'#c8c9c4',5);beam([1.175,.60,4.49],[1.175,.60,4.62],.019,'#c8c9c4',5);
// Two large doors, 28 cm nominal each; no central divider inside the cabinet.
const vanityScale=.90/.98,scaledX=x=>.835+(x-.835)*vanityScale;
function vanityDoor(id,x0,x1,y0,y1,z,hinge,c=ivory){
 current=id;const w=x1-x0,h=y1-y0,x=(x0+x1)/2,y=(y0+y1)/2;
 RB(x,y,z,w,h,.018,.003,c,1);
 const grip=hinge==='L'?x1-.036:x0+.036;
 box(grip,y1-.045,z-.013,.020,.062,.007,dark,5);
 dHinges[id]={x:scaledX(hinge==='L'?x0:x1),z:7.605-z,sign:hinge==='L'?-1:1,control:'bath'};
}
vanityDoor('bathVanityDoorL',.841,1.136,.205,.829,4.284,'L');
vanityDoor('bathVanityDoorR',1.144,1.439,.205,.829,4.284,'R');
// Quartz top limited to sink bay, with actual basin cutout and low backsplash.
current='bathCounter';
const bx0=.970,bx1=1.389,bz0=4.35,bz1=4.59;
for(const [a,b,c,d] of [[vx0,bx0,vfront,4.66],[bx1,divider-.010,vfront,4.66],[bx0,bx1,vfront,bz0],[bx0,bx1,bz1,4.66]])box((a+b)/2,.8575,(c+d)/2,b-a,.045,d-c,q,2);
box((vx0+divider-.010)/2,.916,4.653,divider-vx0-.010,.072,.012,q,2);
current='bathBasin';
for(const x of [bx0,bx1])box(x,.882,4.47,.012,.010,.252,white,5);
for(const z of [bz0,bz1])box((bx0+bx1)/2,.882,z,bx1-bx0-.012,.010,.012,white,5);
quad([bx0,.88,bz0],[bx1,.88,bz0],[1.355,.74,4.38],[1.004,.74,4.38],white,5);
quad([bx1,.88,bz0],[bx1,.88,bz1],[1.355,.74,4.56],[1.355,.74,4.38],white,5);
quad([bx1,.88,bz1],[bx0,.88,bz1],[1.004,.74,4.56],[1.355,.74,4.56],white,5);
quad([bx0,.88,bz1],[bx0,.88,bz0],[1.004,.74,4.38],[1.004,.74,4.56],white,5);
box(1.1795,.741,4.47,.351,.007,.18,white,5);cyl(1.1795,.747,4.47,.023,.005,metal,5);
current='bathTap';beam([1.1795,.88,4.625],[1.1795,1.05,4.625],.011,metal,5);beam([1.1795,1.05,4.625],[1.1795,1.05,4.48],.011,metal,5);beam([1.1795,1.05,4.48],[1.1795,1.02,4.48],.010,metal,5);
current='bathTapWater';cyl(1.1795,.885,4.48,.004,.264,'#a6c8d1',7);
// Everyday hygiene on a compact tray to the side of the basin.
current='bathVanityAccessories';RB(.902,.887,4.485,.112,.012,.265,.003,'#c3b3a1',2);
cyl(.902,.947,4.425,.037,.11,'#d4c5b1',2,.037,32);cyl(.902,1.003,4.425,.030,.003,'#8d8070',5);
for(const [x,z,c,tilt] of [[.891,4.411,'#d1b08a',-.012],[.912,4.438,'#9eafa4',.012]]){
 current=x===.891?'houseProp5':'bathVanityAccessories';beam([x,.970,z],[x+tilt,1.105,z],.006,c,5);RB(x+tilt,1.119,z,.016,.031,.010,.003,white,5);for(let i=0;i<4;i++)box(x+tilt,1.108+i*.006,z-.007,.011,.003,.005,'#c5d2cc',3);
}
current='houseProp6';RB(.902,.954,4.568,.082,.119,.075,.012,'#92683d',5);box(.902,.962,4.529,.057,.056,.002,'#e4d7bf',2);cyl(.902,1.023,4.568,.019,.022,metal,5);beam([.902,1.035,4.568],[.902,1.058,4.568],.007,metal,5);beam([.902,1.058,4.568],[.902,1.058,4.53],.007,metal,5);
// Tall shallow hamper: clear envelope about 29 x 22 x 79 cm, ~50 L.
const hx0=1.475,hx1=1.795,hz0=4.411,hz1=4.641,hy0=.215,hy1=1.015,hx=(hx0+hx1)/2,hz=(hz0+hz1)/2;
const hamperPivotY=.199,hamperPivotZ=4.384,hamperAngle=.34;
current='bathHamper0';
RB((divider+vx1)/2,.644,hamperPivotZ,vx1-divider-.012,.88,.018,.004,ivory,1);
box((divider+vx1)/2,1.046,4.370,.17,.015,.008,dark,5);
for(let y=.23;y<.33;y+=.026)box((divider+vx1)/2,y,4.372,.25,.008,.003,'#95836e',1);
current='bathHamperBasket0';
box(hx,hy0-.006,hz,hx1-hx0,.012,hz1-hz0,'#b8aa96',3);
for(const x of [hx0,hx1])for(let z=hz0;z<=hz1+.001;z+=.023)beam([x,hy0,z],[x,hy1,z],.004,'#b8aa96',3);
for(const z of [hz0,hz1])for(let x=hx0;x<=hx1+.001;x+=.025)beam([x,hy0,z],[x,hy1,z],.004,'#b8aa96',3);
for(const y of [hy0,.40,.60,.80,hy1]){for(const x of [hx0,hx1])beam([x,y,hz0],[x,y,hz1],.004,'#b8aa96',3);for(const z of [hz0,hz1])beam([hx0,y,z],[hx1,y,z],.004,'#b8aa96',3);}
RB(1.555,.36,4.52,.14,.25,.17,.025,'#ddd3c7',3);RB(1.714,.44,4.53,.125,.39,.16,.024,'#889a9e',3);RB(1.63,.65,4.53,.25,.16,.17,.025,'#c8b8a3',3);RB(1.60,.78,4.52,.19,.09,.15,.024,'#e3d8c9',3);
for(const [k,a] of [...groups])if(k.startsWith('bathHamperBasket0|')){const target=k.replace('bathHamperBasket0','bathHamper0');groups.set(target,(groups.get(target)||[]).concat(a));groups.delete(k);}
for(const [k,a] of [...groups])if(k.startsWith('bathHamper0|'))for(let n=1;n<=12;n++){const b=a.slice(),ang=hamperAngle*n/12,c=Math.cos(ang),sn=Math.sin(ang);for(let i=0;i<b.length;i+=8){let y=b[i+1]-hamperPivotY,z=b[i+2]-hamperPivotZ,ny=b[i+4],nz=b[i+5];b[i+1]=hamperPivotY+c*y+sn*z;b[i+2]=hamperPivotZ-sn*y+c*z;b[i+4]=c*ny+sn*nz;b[i+5]=-sn*ny+c*nz;}groups.set(k.replace('bathHamper0','bathHamper'+n),b);}
// Shorter upper cabinet, ceiling aligned. Two internal shelves.
current='bathVanityTowerCase';
for(const y of [1.119,2.291])box((divider+vx1)/2,y,4.519,vx1-divider-.036,.018,.238,wood,1);
for(const y of [1.51,1.90])box((divider+vx1)/2,y,4.519,vx1-divider-.038,.018,.222,ivory,1);
vanityDoor('bathVanityTowerDoor',divider+.006,vx1-.006,1.133,2.287,4.384,'R',wood);
current='bathVanityTowerGoods';for(const [x,y,z,w,h,d,c] of [[1.63,1.18,4.53,.24,.10,.17,'#d6cbb9'],[1.63,1.255,4.53,.24,.045,.17,'#b8a78e'],[1.61,1.572,4.53,.20,.10,.17,'#e2d8c8'],[1.61,1.67,4.53,.20,.09,.17,'#a9b2a5'],[1.61,1.98,4.53,.23,.14,.17,'#d9c9af']])RB(x,y,z,w,h,d,.006,c,3);
// Fixed, flush mirror: a thin glass face against finished wall, no storage/backing.
current='bathMirrorFixed';box((vx0+divider-.016)/2,1.431,4.664,divider-vx0-.016,.946,.006,'#b9cbcc',5);
// Upper cabinet only ABOVE the mirror, two independent doors, 20 cm deep, ceiling aligned.
current='bathMirrorCase';
for(const x of [vx0+.009,divider-.019])box(x,2.103,4.558,.018,.394,.204,wood,1);
for(const y of [1.914,2.291])box((vx0+divider-.010)/2,y,4.558,divider-vx0-.046,.018,.204,wood,1);
box((vx0+divider-.010)/2,2.103,4.651,divider-vx0-.046,.359,.018,wood,1);
box((vx0+divider-.010)/2,2.108,4.558,divider-vx0-.048,.018,.181,ivory,1);
vanityDoor('bathMirrorTopL',vx0+.006,1.135,1.93,2.287,4.444,'L');
vanityDoor('bathMirrorTopR',1.143,divider-.016,1.93,2.287,4.444,'R');
current='bathMirrorGoods';for(const [x,z] of [[.95,4.55],[1.10,4.55],[1.26,4.55],[1.37,4.55]])cyl(x,1.983,z,.047,.11,'#eee7db',3,.047,32);
for(const [x,c] of [[.99,'#b9c2ae'],[1.22,'#c2b096']])RB(x,2.177,4.55,.14,.09,.12,.005,c,2);
// Concealed warm LED below top cabinet, and below suspended vanity.
current='ledBathMirror';box((vx0+divider-.010)/2,1.9035,4.469,divider-vx0-.049,.003,.008,'#ffe0a5',4);
current='ledBathVanity';box((vx0+divider)/2,.177,4.34,divider-vx0-.028,.002,.008,'#ffe0a5',4);box((divider+vx1)/2,.177,4.44,vx1-divider-.028,.002,.008,'#ffe0a5',4);
current='ledBathShower';box(.35,2.275,3.21,.60,.002,.008,'#ffe0a5',4);box(.194,1.188,3.14,.322,.003,.008,'#ffe0a5',4);box(.038,1.188,3.355,.008,.003,.19,'#ffe0a5',4);
current='bathLightFixture';for(const [x,z] of [[1.32,3.65],[.37,3.63]])cyl(x,2.283,z,.065,.034,white,5,.065,20);current='ledBathMain';for(const [x,z] of [[1.32,3.65],[.37,3.63]])cyl(x,2.264,z,.048,.008,'#ffe0a5',4,.048,20);
for(const [i,key] of ['ledBathMain','ledBathMirror','ledBathVanity','ledBathShower'].entries()){current='switch_'+key;RB(1.907,1.17+i*.055,3.945,.006,.040,.043,.003,dark,2);box(1.912,1.17+i*.055,3.945,.002,.008,.008,'#baa98f',2);}
// Previous static towel hooks removed; the external towel rail is mounted on bathGlassSlide.
// Swap dry-zone ends, keeping shower and opening where they are. Reverse winding for reflection.
// Vanity narrows from 98 to 90 cm, leaving clearance for the internal sliding leaf.
const built=groups;groups=scene;
for(const [k,a] of built){
 const g=k.split('|')[0],van=/^(bath(?:Vanity|Counter|Basin|Tap|Hamper|Mirror)|ledBath(?:Mirror|Vanity))/.test(g)||['houseProp5','houseProp6'].includes(g),wc=/^bath(?:WC|Upper|Bin|Brush)/.test(g)||g==='houseProp10';
 let data=a;
 if(van||wc){data=mirrorData(a);for(let i=0;i<data.length;i+=8){data[i+2]+=7.605-END;if(van){const scale=.90/.98;data[i]=.835+(data[i]-.835)*scale;const nx=data[i+3]/scale,l=Math.hypot(nx,data[i+4],data[i+5])||1;data[i+3]=nx/l;data[i+4]/=l;data[i+5]/=l;}}}
 groups.set('B:'+k,mirrorData(data));
}
}
// Fendi finish specification. Apply paint only to architectural wall surfaces;
// white trim, glass, fixtures, electronics and the original corridor are unchanged.
const fendiPalette={base:'#e7e0d5',feature:'#9d8f80',bedroom:'#c9b79f',ceiling:'#f4efe7',bath:'#d8cfc2',cabinet:'#c3b6a5',oak:'#cdb38f',walnut:'#79513c',sofa:'#202222'};
function finishColor(group,col,mat){
 if(group==='B:ceiling')return fendiPalette.ceiling;
 if((col==='wall'||col==='#ece7de'||col==='#f2efe7')&&+mat===2){
  if(group==='B:rightwall')return fendiPalette.feature;
  if(group==='B:leftwall')return fendiPalette.bedroom;
  if(group==='B:bathwalls')return fendiPalette.bath;
  if(group==='B:entrywall'||group==='B:windowwall')return fendiPalette.base;
 }
 return col;
}
// Build meshes
let meshes=[];
for(const [key,data] of groups){ const [group,col,mat]=key.split('|'); let b=null; if(gl){ b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW); } meshes.push({group,col:rgb(finishColor(group,col,mat)),mat:+mat,b,count:data.length/8,data:gl?null:data,pickData:data,bounds:pickBounds(data)}); }
const drawMeshes=[...meshes.filter(m=>m.mat!==7),...meshes.filter(m=>m.mat===7)];
if(gl){ gl.enable(gl.DEPTH_TEST); gl.clearColor(0.62,0.63,0.60,1); }

function normalize(v){ let l=Math.hypot(...v)||1; return v.map(x=>x/l); }
function cross(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
function dot(a,b){ return a.reduce((s,x,i)=>s+x*b[i],0); }
function look(eye,target){ const z=normalize(eye.map((x,i)=>x-target[i])), x=normalize(cross([0,1,0],z)), y=cross(z,x); return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]); }
const RENDER_NEAR=.075,RENDER_FAR=25;
function persp(fov,aspect,n,f){ const q=1/Math.tan(fov/2); return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]); }
function mul(a,b){ const c=new Float32Array(16); for(let i=0;i<4;i++) for(let j=0;j<4;j++) for(let k=0;k<4;k++) c[i*4+j]+=a[k*4+j]*b[i*4+k]; return c; }

const WALK_SPEED=1.20,JUMP_HEIGHT=.24,JUMP_GRAVITY=9.81,JUMP_VELOCITY=Math.sqrt(2*JUMP_GRAVITY*JUMP_HEIGHT);
const PLAYER_HEIGHT=1.83, STAND_EYE=1.72, SEAT_EYE=1.26, SOFA_EYE=1.24, SOFA_TV_Y=1.38, SOFA_X=3.10, SOFA_Z=[1.285,1.955];
const stops=[
{name:'Corredor',p:[2.40,STAND_EYE,(D+ENTRY_B)/2],yaw:0,pitch:0,desc:'Corredor do Studio 1610. Aproxime-se da porta para interagir.'},
{name:'1610 · Entrada',p:[2.38,STAND_EYE,4.35],yaw:Math.PI,pitch:-.10,desc:'Sala, cozinha, escritório e quarto dividido.'},
{name:'1610 · Sala',p:[2.22,STAND_EYE,.68],yaw:Math.PI,pitch:-.10,desc:'Sofá de 1,80 m, quadro e painel ripado.'},
{name:'1610 · Sofá',p:[SOFA_X,SOFA_EYE,SOFA_Z[0]],yaw:Math.atan2(1.979-SOFA_X,1.62-SOFA_Z[0]),pitch:Math.atan2(SOFA_TV_Y-SOFA_EYE,Math.hypot(1.979-SOFA_X,1.62-SOFA_Z[0])),desc:'Sentado no sofá. Interaja com a TV; F ou Levantar para sair.'},
{name:'1610 · PC',p:[2.13,STAND_EYE,.36],yaw:Math.PI/2,pitch:-.12,desc:'PC e monitor independentes; puxe a cadeira e interaja com o assento para sentar.'},
{name:'1610 · Quarto',p:[1.52,STAND_EYE,.58],yaw:0,pitch:-.14,desc:'Acesso junto à janela; cortina dupla interativa, nicho de apoio e dachshund.'},
{name:'1610 · Janela',p:[1.94,STAND_EYE,.58],yaw:Math.PI,pitch:-.06,desc:'Abra as cortinas e interaja com a janela de correr. Paisagem urbana ilustrativa.'},
{name:'1610 · Cachorro',p:[1.60,1.38,.68],yaw:-1.8,pitch:-1.05,desc:'Aponte para o dachshund e faça carinho com E, clique ou dois toques.'},
{name:'1610 · Cama',p:[.71,1.10,2.55],yaw:Math.PI,pitch:-.10,desc:'Cama baú, nicho de apoio com botão touch do LED e armários em L.'},
{name:'1610 · Cozinha',p:[2.23,STAND_EYE,3.55],yaw:Math.PI/2,pitch:-.20,desc:'Cozinha Japandi: armários alinhados, Air Fryer em nicho aberto, cuba com escorredor e micro-ondas em nicho acima da geladeira.'},
{name:'1610 · Banheiro',p:[1.36,STAND_EYE,3.86],yaw:-.75,pitch:-.27,desc:'Banheiro Japandi: vaso suspenso e descarga embutida, marcenaria ampla, cesto de 50 L, brise ventilado e LEDs.'} ];
for(let i=1;i<stops.length;i++){const s=stops[i];stops[i]={...s,p:[s.p[0],s.p[1],END-s.p[2]],yaw:Math.PI-s.yaw};}
let eye=[...stops[0].p], yaw=stops[0].yaw, pitch=stops[0].pitch, overview=false, night=false, opened=false, curtainShut=false, tvMode=0, active=0, auto=false, orbit=-0.15, orbitY=1.47, zoom=10.6, drag=null, last=0, tourStart=0, transition=null, deskOpen=false, wardrobeOpen=false, tvUpperOpen=false, bedUpperOpen=false, bedBoxOpen=false, chairAnim=0, deskAnim=0, wardrobeAnim=0, tvUpperAnim=0, bedUpperAnim=0, bedBoxAnim=0;
const doorState={A:{open:false,v:0},B:{open:false,v:0},C:{open:false,v:0},D:{open:false,v:0}}, bState={chair:false,wardrobe:false,bed:false,tv:0,chairAnim:0,wardrobeAnim:0,bedAnim:0,angle:true,angleAnim:1,upper:false,upperAnim:0,bedUpper:false,bedUpperAnim:0};
const cState={...bState,dine:false,dineAnim:0,pantry:false,pantryAnim:0,light:true};const dState={...bState,desk:false,deskAnim:0,tray:false,trayAnim:0,monitor:false,ledSala:true,ledTV:true,ledKitchen:true,ledOffice:true,ledBedroom:true};const aState={...dState,corner:false,cornerAnim:0,lifeTop:0,lifeBottom:0,lifeShoe:0,partnerX:1.06,partnerZ:.57,partnerHeading:0,partnerStep:0,partnerTask:0,partnerWait:0,partnerGreeting:0,dogX:1.08,dogZ:.46,dogHeading:0,dogStep:0,dogTask:0,dogWait:0,dogPlay:0,houseProps:'0'.repeat(12),houseUses:0,houseRest:0,dogTime:0,dogWag:0,dogLook:0,dogPetLeft:0,dogPets:0,wardOther:false,wardOtherAnim:0,linen:true,linenAnim:1,blackout:false,blackoutAnim:0,windowOpen:false,windowAnim:0,pcOn:false,bathDoorOpen:true,bathDoorAnim:1,bathGlassOpen:false,bathGlassAnim:0,bathHamper:false,bathHamperAnim:0,bathUpper:false,bathUpperAnim:0,bathTap:false,bathShower:false,bathFlush:false,bathFlushTime:0,bathWCLid:false,bathWCLidAnim:0,ledBathMain:true,ledBathMirror:true,ledBathVanity:true,ledBathShower:true,kitchenTap:false,kitchenBoard:false,kitchenCutlery:false,kitchenCutleryAnim:0,kitchenTable:false,kitchenTableAnim:0,kitchenAirFryer:false,kitchenFryerAtCounter:false,kitchenMicrowaveOn:false,kitchenFryerBasket:false,kitchenFryerBasketAnim:0,kitchenHood:false,xboxPower:false,xboxGame:false,xboxController0Held:false,xboxController1Held:false,gameLane:4,gameBoard:'.'.repeat(54),gameScore:0,gameLives:3,gameOver:false,kitchenHob0:false,kitchenHob1:false,kitchenVessel0:-1,kitchenVessel1:-1,kitchenVessel2:-1,kitchenVessel3:-1,kitchenVesselLid2:true,kitchenVesselLid3:true,kitchenHob2:false,kitchenHob3:false,kitchenDrawer0:false,kitchenDrawer0Anim:0,kitchenDrawer1:false,kitchenDrawer1Anim:0,kitchenBin:false,kitchenBinAnim:0}, oppositeState={...aState};const cabinetIds=Object.keys(dHinges);for(const s of [aState,oppositeState])for(const k of cabinetIds){s['door_'+k]=false;s['anim_'+k]=0;}const doors=['B'];const unitName=id=>id==='B'?'1610':'';const homeState=()=>zone()==='B'?oppositeState:aState;const isSplitUnit=id=>id==='A'||id==='B';const east=id=>id==='C'||id==='D',north=id=>id==='A'||id==='D';const dControls=[['dMonitor','monitor','Monitor'],['dSala','ledSala','LED sala'],['dTV','ledTV','LED TV'],['dKitchen','ledKitchen','LED cozinha'],['dOffice','ledOffice','LED PC'],['dBedroom','ledBedroom','LED quarto']];
function zone(){return eye[0]<W&&eye[2]>ENTRY_B?'B':'hall';}
function nearestDoor(){let best=null,dist=1.55;for(const id of doors){const d=Math.hypot(eye[0]-(2.4+(east(id)?CX:0)),eye[2]-(north(id)?D:ENTRY_B));if(d<dist){best=id;dist=d;}}return best;}
function doorPose(id){return{x:DOOR_X+(east(id)?CX:0),z:north(id)?DOOR_Z:END-DOOR_Z,a:(north(id)?-1:1)*Math.PI*.50*doorState[id].v};}
const daylightFactor=s=>(1-.37*s.linenAnim)*(1-.92*s.blackoutAnim);
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function doorMatrix(id){let {x,z,a}=doorPose(id),c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x-c*x-s*z,0,z+s*x-c*z,1]);}
function doorDist(x,z,id,v=doorState[id].v){const p=doorPose(id),a=(north(id)?-1:1)*Math.PI*.50*v;let dx=-.76*Math.cos(a),dz=.76*Math.sin(a),t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(.76*.76)));return Math.hypot(x-p.x-t*dx,z-p.z-t*dz);}
function toggleDoor(id=nearestDoor()){if(!doors.includes(id))return;let d=doorState[id];if([0,.25,.5,.75,1].some(v=>doorDist(eye[0],eye[2],id,v)<.16)){setDesc('Afaste-se da área de giro da porta.');return;}d.open=!d.open;setDesc('Porta '+unitName(id)+(d.open?' abrindo.':' fechando.'));updateToggleButtons();}
function updateDoorUI(){if(lastZone!==zone()){lastZone=zone();updateToggleButtons();}$('#zoneLabel').textContent=zone()==='hall'?'Corredor':'Studio '+unitName(zone())+' · Quarto separado';}
const keys=new Set(), $=s=>document.querySelector(s), desc=$('#desc');
const touchOnly=matchMedia('(pointer:coarse)').matches;let freeMouse=false;
let moveTouch=null,lookTouch=null,analogF=0,analogR=0;const tapCandidates=new Map();let lastTap=null;
const joy=$('#joystick'),knob=$('#joystickKnob');
if(touchOnly){document.body.classList.add('mobile-play');$('#menu .meta').textContent='Celular: arraste na esquerda para andar, na direita para olhar; dois toques no objeto para interagir.';$('#menuFoot').textContent='Aproxime-se do objeto e toque duas vezes rapidamente. Arrastar não aciona móveis.';$('#heroGrid .card:nth-child(2) ul').innerHTML='<li><b>Esquerda:</b> arraste para andar.</li><li><b>Direita:</b> arraste para olhar.</li><li><b>Duplo toque:</b> interaja diretamente com o objeto, em qualquer lado da tela.</li><li><b>Menu:</b> pause ou altere a visualização.</li>';}
function resetTouch(){tapCandidates.clear();lastTap=null;hoverUV=null;highlightMobileUntil=0;lastAimKey='';clearHighlight();moveTouch=null;lookTouch=null;drag=null;analogF=0;analogR=0;joy.classList.remove('active');joy.style.left='';joy.style.top='';knob.style.transform='translate(-50%,-50%)';}
function updateStick(x,y){const dx=x-moveTouch.x,dy=y-moveTouch.y,dist=Math.hypot(dx,dy),radius=43,dead=5;const strength=Math.max(0,Math.min(1,(dist-dead)/(radius-dead)));analogF=dist?-dy/dist*strength:0;analogR=dist?dx/dist*strength:0;const k=dist?Math.min(1,radius/dist):0;knob.style.transform=`translate(calc(-50% + ${dx*k}px),calc(-50% + ${dy*k}px))`;}


function setDesc(text){desc.textContent=text;if(actionInProgress)actionMessage=text;}
let officeSeated=false,sofaSeated=null,seatMotion=null,jumpOffset=0,jumpVelocity=0,jumping=false;
function cancelJump(){if(jumping)eye[1]=STAND_EYE;jumpOffset=0;jumpVelocity=0;jumping=false;}
function tryJump(){if(jumping||officeSeated||sofaSeated!==null||seatMotion||overview||!overlay.classList.contains('hidden')||eye[1]<STAND_EYE-.01)return false;transition=null;auto=false;jumpOffset=0;jumpVelocity=JUMP_VELOCITY;jumping=true;updateToggleButtons();return true;}
$('#jumpBtn').onclick=tryJump;
function selectStop(i){cancelJump();officeSeated=false;sofaSeated=stops[i].name==='1610 · Sofá'?0:null;seatMotion=null;resetTouch();active=i;overview=false;const s=stops[i];eye=[...s.p];yaw=s.yaw;pitch=s.pitch;transition=null;updateToggleButtons();document.querySelectorAll('#stops button').forEach((b,j)=>b.classList.toggle('active',j===i));setDesc(s.desc);tourStart=performance.now();}
function updateToggleButtons(){$('#jumpBtn').disabled=jumping||officeSeated||sofaSeated!==null||!!seatMotion||overview;$('#standBtn').style.display=(officeSeated||sofaSeated!==null)&&!overview?'inline-flex':'none';document.body.classList.toggle('overview-mode',overview);$('#overviewBtn').classList.toggle('active',overview);$('#nightBtn').classList.toggle('active',night);$('#nightBtn').textContent=night?'☀ Dia':'☾ Noite';$('#menuNightBtn').textContent=night?'Modo dia':'Modo noite';$('#tourBtn').classList.toggle('active',auto);$('#tourBtn').textContent=auto?'■ Parar':'▶ Tour';$('#menuTourBtn').textContent=auto?'Parar tour':'Iniciar tour guiado';}
function toggleOverview(){ cancelJump();resetTouch(); overview=!overview; if(overview && locked()) document.exitPointerLock(); if(overview)closeMenu(); auto=false; transition=null; setDesc(overview ? 'Vista geral sem teto: Studio 1610 e corredor.' : stops[active].desc); updateToggleButtons(); }
function toggleNight(){ night=!night; updateToggleButtons(); }
function toggleTable(){if(officeSeated||sofaSeated!==null||seatMotion){setDesc('Levante-se antes de recolher a cadeira.');return;}if(isSplitUnit(zone())){const s=homeState(),offset=zone()==='D'?CX:0;if(s.chair&&(s.desk||s.deskAnim>.03)){setDesc('Recolha a extensão da bancada antes da cadeira.');return;}if(!s.chair&&eye[0]>offset+2.22&&Math.abs((zone()==='B'?END-eye[2]:eye[2])-.36)<.41){setDesc('Afaste-se da área de abertura da cadeira.');return;}s.chair=!s.chair;updateToggleButtons();setDesc(s.chair?'Cadeira aberta: acesso pela lateral.':'Cadeira recolhida: painel alinhado à bancada.');return;}if(zone()==='C'){toggleDesk();return;}if(zone()==='B'){setDesc('O 1611 não tem mesa de apoio.');return;}if(!opened&&eye[0]>.65&&eye[0]<1.28&&eye[2]>.43&&eye[2]<1.10&&eye[1]>1.2){setDesc('Afaste-se um pouco para puxar a cadeira.');return;}opened=!opened;updateToggleButtons();}
// The opened chair has a separate interactive seat cushion.
function toggleOfficeSit(){
 if(seatMotion||jumping||sofaSeated!==null)return;
 if(!officeSeated&&(!oppositeState.chair||oppositeState.chairAnim<.98)){setDesc('Puxe a cadeira e aguarde a abertura completa.');return;}
 if(!officeSeated&&zone()!=='B')return;
 resetTouch();keys.clear();auto=false;transition=null;
 officeSeated=!officeSeated;
 const target=officeSeated?[3.235-.66,SEAT_EYE,END-.36]:[2.13,STAND_EYE,END-.36];
 // Shortest rotation to face the monitor, no camera drift after sitting.
 const goal=Math.PI/2,yawDelta=Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw));
 seatMotion={from:eye.slice(),to:target,y0:yaw,y1:yaw+yawDelta,p0:pitch,p1:officeSeated?Math.atan2(1.23+.006-SEAT_EYE,3.4355-(3.235-.66)):-.12,t:performance.now()};
 updateToggleButtons();setDesc(officeSeated?'Sentado no PC. Use Levantar ou F para sair.':'Em pé. Recolha a bancada antes da cadeira.');
}
// Sit on either cushion and face the TV, or return to the clear aisle.
function toggleSofaSit(index=sofaSeated??0){
 if(seatMotion||jumping||officeSeated||zone()!=='B')return;
 const leaving=sofaSeated===index,seat=leaving?sofaSeated:index;
 resetTouch();keys.clear();auto=false;transition=null;sofaSeated=leaving?null:seat;
 const z=END-SOFA_Z[seat],target=[leaving?2.20:SOFA_X,leaving?STAND_EYE:SOFA_EYE,z];
 const dx=1.979-target[0],dz=END-1.62-target[2],goal=leaving?Math.PI/2:Math.atan2(dx,dz);
 const yawDelta=Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw));
 seatMotion={from:eye.slice(),to:target,y0:yaw,y1:yaw+yawDelta,p0:pitch,p1:leaving?-.12:Math.atan2(SOFA_TV_Y-SOFA_EYE,Math.hypot(dx,dz)),t:performance.now()};
 updateToggleButtons();setDesc(leaving?'Em pé na sala.':'Sentado no sofá. Use F ou Levantar para sair.');
}
function standUp(){stopCometa();if(sofaSeated!==null)toggleSofaSit(sofaSeated);else if(officeSeated)toggleOfficeSit();}
$('#standBtn').onclick=standUp;
function toggleDesk(){if(isSplitUnit(zone())){const s=homeState(),offset=zone()==='D'?CX:0;if(!s.desk&&(!s.chair||s.chairAnim<.93)){setDesc('Abra completamente a cadeira antes de estender a bancada.');return;}s.desk=!s.desk;updateToggleButtons();return;}if(zone()==='C'){if(!cState.dine&&eye[0]>CX+2.22&&eye[2]>END-2.27&&eye[2]<END-1.47){setDesc('Afaste-se da mesa antes de abrir.');return;}cState.dine=!cState.dine;updateToggleButtons();setDesc(cState.dine?'Mesa aberta; recolha para liberar a passagem.':'Mesa recolhida.');return;}if(zone()==='B'){setDesc('O 1611 não tem escritório nem mesa de apoio.');return;}deskOpen=!deskOpen; updateToggleButtons(); setDesc(deskOpen?'Mesa articulada expandida.':'Mesa articulada recolhida.');}
function toggleWardrobe(){if(['A','B','C','D'].includes(zone())){const s=homeState();s.wardrobe=!s.wardrobe;updateToggleButtons();return;}wardrobeOpen=!wardrobeOpen; updateToggleButtons(); setDesc(wardrobeOpen?'Roupeiro aberto.':'Roupeiro fechado.');}
function toggleTvUpper(){if(['A','B','C','D'].includes(zone())){const s=homeState();s.upper=!s.upper;updateToggleButtons();return;}tvUpperOpen=!tvUpperOpen; updateToggleButtons(); setDesc(tvUpperOpen?'Armário superior da TV aberto.':'Armário superior da TV fechado.');}
function toggleBedUpper(){if(['A','B','C','D'].includes(zone())){const s=homeState();s.bedUpper=!s.bedUpper;updateToggleButtons();return;}bedUpperOpen=!bedUpperOpen; updateToggleButtons(); setDesc(bedUpperOpen?'Armários aéreos em L abertos.':'Armários aéreos em L fechados.');}
function toggleBedBox(){if(['A','B','C','D'].includes(zone())){const s=homeState();s.bed=!s.bed;updateToggleButtons();return;}bedBoxOpen=!bedBoxOpen; updateToggleButtons(); setDesc(bedBoxOpen?'Cama baú aberta.':'Cama baú fechada.');}
function toggleCurtain(){return;}
function toggleTV(){if(['A','B','C','D'].includes(zone())){const s=homeState();s.tv=1-s.tv;if(!s.tv)stopCometa();updateToggleButtons();return;}tvMode=1-tvMode;updateToggleButtons();setDesc(tvMode?'TV ligada (tela ilustrativa).':'TV desligada.');}
const globalB=()=>bState;
function hiddenGroup(g){const m=/^([AB]):(.+)$/.exec(g);if(!m)return false;const s=m[1]==='A'?aState:oppositeState,k=m[2];if(k.startsWith('led'))return !s[k];
 if(k==='xboxPowerOn')return !s.xboxPower;
 if(/^xboxController[01]$/.test(k))return s[k+'Held'];
 if(k.startsWith('tvGame')){if(!(s.xboxPower&&s.tv===1&&s.xboxGame))return true;if(k==='tvGameBg')return false;const ship=/^tvGameShip(\d)$/.exec(k);if(ship)return +ship[1]!==s.gameLane;const cell=/^tvGame(Gem|Rock)(\d)_(\d)$/.exec(k);return !cell||s.gameBoard[+cell[2]*9+(+cell[3])]!==(cell[1]==='Gem'?'g':'r');}
if(/^bathHamper\d+$/.test(k))return k!=='bathHamper'+Math.round(s.bathHamperAnim*12);if(k==='bathTapWater')return !s.bathTap;if(k==='bathShowerWater')return !s.bathShower;if(k==='bathWCWater')return !s.bathFlush;if(/^bathWCLid\d+$/.test(k))return k!=='bathWCLid'+Math.round(s.bathWCLidAnim*BATH_WC_LID_STEPS);if(k==='kitchenWater')return !s.kitchenTap;if(k==='kitchenBoardStored')return s.kitchenBoard;if(k==='kitchenBoardCover')return !s.kitchenBoard;if(k.startsWith('kitchenFryerStored'))return s.kitchenFryerAtCounter||k.endsWith('On');if(k.startsWith('kitchenFryerWork'))return !s.kitchenFryerAtCounter||(k.endsWith('On')&&!s.kitchenAirFryer);if(k==='kitchenMicrowaveOn')return !s.kitchenMicrowaveOn;if(k==='kitchenMicrowaveLight')return !(s.kitchenMicrowaveOn||s.door_kitchenMicrowaveDoor);if(k==='kitchenFryerTray')return !s.kitchenFryerAtCounter||s.kitchenFryerBasketAnim<.03;if(k==='kitchenHoodOn'||k==='kitchenHoodLight')return !s.kitchenHood;if(k==='kitchenFridgeLight')return !(s.door_kitchenFridgeLower||s.door_kitchenFridgeUpper);if(/^kitchen(?:Hot|HobIndicator)[01]$/.test(k))return !s['kitchenHob'+k.slice(-1)];const vessel=/^kitchenVessel([0-3])([S01CT])(Body|Inside|Lid)$/.exec(k);if(vessel){const i=+vessel[1],slot=({S:-1,C:2,T:3})[vessel[2]]??+vessel[2];if(s['kitchenVessel'+i]!==slot)return true;if(vessel[3]==='Lid')return !s['kitchenVesselLid'+i];return false;}if(k==='pcFanLight'||k==='pcPowerLight')return !s.pcOn;if(k==='monitorOn'||k==='monitorDesktop')return !s.monitor||!s.pcOn;if(k==='monitorNoSignal')return !s.monitor||s.pcOn;if(k==='monitorOff')return s.monitor;const stage=(p,v,n)=>k.startsWith(p)&&k!==p+Math.round(v*n);const fabric=/^curtain(Linen|Blackout)[LR](\d+)$/.exec(k);if(fabric)return +fabric[2]!==Math.round(s[fabric[1].toLowerCase()+'Anim']*20);if(/^bedRoll\d+$/.test(k))return k!=='bedRoll'+Math.round(s.cornerAnim*8);return (k==='tvLiving'&&s.tv!==0)||(k==='tvBed'&&s.tv!==1)||stage('bedLid',s.bedAnim,8)||stage('wardrobeDoor',s.wardrobeAnim,6)||stage('tvUpper',s.upperAnim,6)||stage('bedUpper',s.bedUpperAnim,6);}

function toggleTour(){ auto=!auto; if(auto){ selectStop(0,true); } updateToggleButtons(); }
for(const [i,s] of stops.entries()){ const b=document.createElement('button'); b.textContent=s.name; b.onclick=()=>{ auto=false; updateToggleButtons(); selectStop(i,true); }; $('#stops').appendChild(b); }

function toggleAngle(){if(!['B','C'].includes(zone()))return;const s=homeState();s.angle=!s.angle;updateToggleButtons();setDesc(s.angle?'TV voltada para o sofá.':'TV voltada para a cama.');}
$('#overviewBtn').onclick=toggleOverview;$('#nightBtn').onclick=toggleNight;$('#tourBtn').onclick=toggleTour;
$('#menuOverviewBtn').onclick=()=>{if(!overview)toggleOverview();closeMenu();};$('#menuNightBtn').onclick=toggleNight;$('#menuTourBtn').onclick=()=>{toggleTour();closeMenu();};$('#menuBtn').onclick=()=>openMenu(true);
function togglePantry(){if(zone()!=='C')return;if(!cState.pantry&&eye[0]>CX+2.28&&Math.abs(END-eye[2]-3.19)<.24){setDesc('Afaste-se da despensa antes de abrir.');return;}cState.pantry=!cState.pantry;updateToggleButtons();}
function toggleSofaTray(){if(!isSplitUnit(zone()))return;const s=homeState();s.tray=!s.tray;updateToggleButtons();setDesc(s.tray?'Mesa girada sobre o sofá.':'Mesa recolhida junto ao braço.');}
function toggleWarm(){if(isSplitUnit(zone())){const s=homeState(),v=!s.ledSala;for(const k of ['ledSala','ledTV','ledKitchen','ledOffice','ledBedroom'])s[k]=v;updateToggleButtons();return;}if(zone()!=='C')return;cState.light=!cState.light;updateToggleButtons();}


const overlay=$('#overlay'), enterBtn=$('#enterBtn'), resumeBtn=$('#resumeBtn');
let firstMenu=true,lastZone='';
function locked(){ return document.pointerLockElement===canvas; }
function openMenu(isPause){ stopCometa();cancelJump();$('#jumpBtn').hidden=true;resetTouch(); auto=false; transition=null; updateToggleButtons(); keys.clear(); if(locked()) document.exitPointerLock(); overlay.classList.remove('hidden'); firstMenu=!isPause; resumeBtn.style.display=isPause?'inline-flex':'none'; enterBtn.style.display=isPause?'none':'inline-flex'; }
function closeMenu(){ overlay.classList.add('hidden');$('#jumpBtn').hidden=false;updateToggleButtons(); }
function requestGameMode(useFree=false){resetTouch();freeMouse=!!useFree&&!touchOnly;if(overview)overview=false;updateToggleButtons();closeMenu();if(!touchOnly&&!freeMouse&&canvas.requestPointerLock){try{const res=canvas.requestPointerLock();if(res&&res.catch)res.catch(()=>{freeMouse=true;closeMenu();$('#status').textContent='Mouse livre: arraste para olhar e clique no objeto.';});}catch(e){freeMouse=true;closeMenu();}}else if(!touchOnly){$('#status').textContent='Mouse livre: arraste para olhar, clique no objeto ou use E na mira.';}}
enterBtn.onclick=()=>requestGameMode(false);resumeBtn.onclick=()=>requestGameMode(freeMouse);$('#freeMouseBtn').onclick=()=>requestGameMode(true);
canvas.addEventListener('click',e=>{if(locked()&&!overview&&overlay.classList.contains('hidden')){e.preventDefault();interactAt(.5,.5);}});

document.addEventListener('pointerlockchange',()=>{ const now=locked(); document.body.classList.toggle('locked',now); if(now){ closeMenu(); } else if(!touchOnly && !overview){ openMenu(true); keys.clear(); } });
document.addEventListener('pointerlockerror',()=>{ closeMenu(); freeMouse=true;$('#status').textContent='Mouse livre: arraste para olhar e clique no objeto. ESC abre o menu.'; });
window.addEventListener('keydown',e=>{if(overlay.classList.contains('hidden')&&!overview){
 if(e.key.toLowerCase()==='u'){e.preventDefault();if(!e.repeat)useHouseProp();return;}
 if(e.key.toLowerCase()==='r'){e.preventDefault();if(!e.repeat)returnHouseProp();return;}
 if(/^[0-6]$/.test(e.key)){e.preventDefault();if(!e.repeat)selectLifeSlot(+e.key);return;}
 if(e.key.toLowerCase()==='g'){e.preventDefault();if(!e.repeat)toggleCometa();return;}
 if(oppositeState.xboxGame&&['a','d','arrowleft','arrowright','w','s','arrowup','arrowdown',' '].includes(e.key.toLowerCase())){e.preventDefault();if(e.key.toLowerCase()==='a'||e.key==='ArrowLeft')moveCometa(-1);if(e.key.toLowerCase()==='d'||e.key==='ArrowRight')moveCometa(1);return;}
 }if((e.code==='Space'||e.key===' ')&&overlay.classList.contains('hidden')&&!overview){e.preventDefault();if(!e.repeat)tryJump();return;}if(!e.repeat&&(officeSeated||sofaSeated!==null)&&!overview&&overlay.classList.contains('hidden')&&e.key.toLowerCase()==='f'){e.preventDefault();standUp();return;}if(e.key==='Escape'){if(locked())document.exitPointerLock();else openMenu(true);return;}if(overlay.classList.contains('hidden')&&!e.repeat&&!overview&&e.key.toLowerCase()==='e'){e.preventDefault();interactAt(.5,.5);}});

function rotateCamera(dx,dy){ if(seatMotion||(!dx && !dy)) return; if(transition || auto){ transition=null; auto=false; updateToggleButtons(); } if(overview){ orbit -= dx*0.007; orbitY = Math.max(0.22,Math.min(1.48, orbitY + dy*0.006)); } else { yaw -= dx*0.005; pitch = Math.max(-1.4,Math.min(1.4,pitch - dy*0.005)); } }
document.addEventListener('mousemove',e=>{ if(locked() && !overview){ rotateCamera(e.movementX||0,e.movementY||0); } });
canvas.addEventListener('pointerdown',e=>{
 if(locked()||!overlay.classList.contains('hidden'))return;
 if(!overview&&(e.pointerType==='touch'||e.button===0)){if(tapCandidates.size){for(const p of tapCandidates.values())p.moved=true;lastTap=null;}tapCandidates.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),moved:tapCandidates.size>0,type:e.pointerType});}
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
 const tap=tapCandidates.get(e.pointerId);if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9){tap.moved=true;lastTap=null;}
 if(moveTouch?.id===e.pointerId){updateStick(e.clientX,e.clientY);return;}
 if(lookTouch?.id===e.pointerId){const dx=e.clientX-lookTouch.x,dy=e.clientY-lookTouch.y;lookTouch.x=e.clientX;lookTouch.y=e.clientY;rotateCamera(dx*.85,dy*.85);return;}
 if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;rotateCamera(dx,dy);
});
function endPointer(e){const tap=tapCandidates.get(e.pointerId);tapCandidates.delete(e.pointerId);if(tap&&e.type==='pointerup'&&!tap.moved&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=9&&performance.now()-tap.t<500&&!overview&&overlay.classList.contains('hidden')){handleSceneTap(tap,e.clientX,e.clientY);}else if(tap)lastTap=null;if(moveTouch?.id===e.pointerId){moveTouch=null;analogF=analogR=0;joy.classList.remove('active');joy.style.left='';joy.style.top='';knob.style.transform='translate(-50%,-50%)';}if(lookTouch?.id===e.pointerId)lookTouch=null;if(drag?.id===e.pointerId)drag=null;}
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,endPointer);
window.addEventListener('blur',()=>{resetTouch();if(locked())document.exitPointerLock();keys.clear();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetTouch();keys.clear();}});
window.addEventListener('orientationchange',resetTouch);
canvas.addEventListener('wheel',e=>{ if(overview){ zoom=Math.max(4.1,Math.min(20.0, zoom+e.deltaY*0.008)); e.preventDefault(); } }, {passive:false});

const moveMap={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r'};
window.addEventListener('keydown',e=>{ if(oppositeState.xboxGame)return;const k=moveMap[e.key.toLowerCase()]; if(k){ keys.add(k); e.preventDefault(); } });
window.addEventListener('keyup',e=> keys.delete(moveMap[e.key.toLowerCase()]));
document.querySelectorAll('[data-move]').forEach(btn=>{ btn.onpointerdown=e=>{ e.preventDefault(); btn.setPointerCapture(e.pointerId); keys.add(btn.dataset.move); }; for(const evt of ['pointerup','pointercancel','lostpointercapture']) btn.addEventListener(evt,()=>keys.delete(btn.dataset.move)); });

function clearA(x,z){return clearD(x,z,aState);}

function clearB(x,z){const r=.10,rects=[[.02,1.97,1.42,2.86],[.04,1.84,.06,1.14],[2.90,3.56,.02,1.26],[2.94,3.56,1.26,2.53],[2.90,3.56,2.53,3.91],[2.75,3.56,3.93,4.64],[0,1.83,2.865,2.935],[1.83,1.90,2.935,3.215],[1.83,1.90,3.815,4.67],[0,.81,2.935,3.155],[0,.81,4.115,4.67],[.815,1.735,4.52,4.67],[1.16,1.52,4.04,4.52],[.835,1.395,2.945,3.335],[1.395,1.735,2.945,3.24],[.88,1.056,4.1275,4.345],[.9095,1.0265,4.3865,4.5035]];return !rects.some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r);}
function clearD(x,z,state=dState){let r=.10,rects=[[0,.51,0,.975],[.02,1.40,.98,2.86],[1.83,1.945,1.035,2.90],[1.42,1.83,2.415,2.865],[3.00,3.56,.025,.70],[2.48,3.56,.72,2.52],[3.00,3.56,2.52,2.55],[2.90,3.56,2.55,3.91],[2.75,3.56,3.93,4.64],[0,1.83,2.865,2.935],[1.83,1.90,2.935,3.215],[1.83,1.90,3.815,4.67],[0,.81,2.935,3.155],[0,.81,4.115,4.67],[.815,1.735,4.52,4.67],[1.16,1.52,4.04,4.52],[.835,1.395,2.945,3.335],[1.395,1.735,2.945,3.24],[.88,1.056,4.1275,4.345],[.9095,1.0265,4.3865,4.5035]];{const p=BATH_DOOR_TRAVEL*(state.bathDoorAnim??1);rects.push([1.775,1.811,3.196+p,3.834+p]);}{const a=BATH_GLASS_FIXED,b=BATH_GLASS_SLIDE,d=b.travel*(state.bathGlassAnim??0);rects.push([a.x-.007,a.x+.007,a.z0,a.z1],[b.x-.019,b.x+.007,b.z0-d,b.z1-d],[b.x+.006,.843,3.726-d,4.034-d]);}rects.push([.025,.365,3.128,3.255],[.025,.145,3.255,3.465]);if(state.bathHamperAnim>.03)rects.push([1.39,1.74,3.205,3.24+.29*state.bathHamperAnim]);
for(const k of ['bathVanityDoorL','bathVanityDoorR','bathVanityTowerDoor'])if(state['anim_'+k]>.03){const h=dHinges[k],a=h.sign*1.24*state['anim_'+k],dir=k.endsWith('L')?1:-1,len=(k==='bathVanityTowerDoor'?.358:.295)*.90/.98,dx=dir*len*Math.cos(a),dz=-dir*len*Math.sin(a),t=Math.max(0,Math.min(1,((x-h.x)*dx+(z-h.z)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-h.x-t*dx,z-h.z-t*dz)<.11)return false;}if(state.chairAnim>.03)rects.push([2.9875-.66*state.chairAnim,3.532-.66*state.chairAnim,.05,.67]);if(state.deskAnim>.03)rects.push([3.005-.15*state.deskAnim,3.52,.065,.655]);if(state.kitchenCutleryAnim>.03)rects.push([2.93-.34*state.kitchenCutleryAnim,2.98,KITCHEN_DRY_Z0,KITCHEN_DRY_Z1]);if(state.kitchenTableAnim>.03)rects.push([2.93-.40*state.kitchenTableAnim,2.96,KITCHEN_DRY_Z0,KITCHEN_DRY_Z1]);
for(const [k,z0,z1] of [['kitchenDrawer0',KITCHEN_DRY_Z0,KITCHEN_DRY_Z1],['kitchenDrawer1',KITCHEN_DRY_Z0,KITCHEN_DRY_Z1],['kitchenBin',3.339,3.895]])if(state[k+'Anim']>.03)rects.push([2.93-(k==='kitchenBin'?.28:.34)*state[k+'Anim'],2.96,z0,z1]);
for(const [k,hx,hz,len,sign] of [['kitchenFridgeLower',2.795,4.625,.69,1],['kitchenFridgeUpper',2.795,4.625,.69,1]])if(state['anim_'+k]>.03){const a=1.24*state['anim_'+k],dx=-len*Math.sin(a),dz=-sign*len*Math.cos(a),t=Math.max(0,Math.min(1,((x-hx)*dx+(z-hz)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-hx-t*dx,z-hz-t*dz)<.12)return false;}return !rects.some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r);}
function clearPoint(x,z){if(x<.13||x>WORLD_W-.13||z<D+.23||z>END-.13)return false;if(doorDist(x,z,'B')<.145)return false;const inDoor=x>2.15&&x<2.65;if(z>ENTRY_B){if(x>W-.13||z<ENTRY_B+.13&&!inDoor)return false;return clearD(x,END-z,oppositeState);}if(z>ENTRY_B-.23&&!inDoor)return false;return true;}
function hideOverview(g){return overview&&(/^B:outdoor/.test(g)||['windowFrame','windowFixed','windowSlide','ceiling','leftwall','rightwall','windowwall','entrywall','bathwalls','bathCeiling','hallwalls','hallceiling'].includes(g.replace(/^[ABCD]:/,'')));}
function visibleGroup(g){if(houseHidden(g)||hiddenGroup(g)||hideOverview(g))return false;return g.startsWith('B:')||['hall','hallwalls','hallceiling','doorB'].includes(g);}
const map=document.getElementById('map'), mc=map.getContext('2d');
function drawMap(){const s=24,ox=12,oz=12-D*s;mc.clearRect(0,0,map.width,map.height);
function r(x,z,w,d,c,b=false){mc.fillStyle=c;mc.fillRect(ox+x*s,oz+(b?END-z-d:z)*s,w*s,d*s);}
r(0,D,WORLD_W,ENTRY_B-D,'#c9c0b3');
for(const id of doors){const b=id==='B',st=b?oppositeState:aState;const R=(x,z,w,d,c)=>r(x,z,w,d,c,b);R(0,0,W,D,'#e8dfd0');R(0,2.935,1.83,1.735,'#e2d8c9');R(0,2.935,.81,.22,'#9e9689');R(0,4.115,.81,.555,'#9e9689');R(0,3.155,.74,.96,'#c3baac');R(.815,4.52,.92,.15,'#d8cfc2');R(1.16,4.04,.36,.48,'#f5f2ea');R(.835,2.945,.56,.36,'#e6dfd1');R(1.395,2.945,.34,.26,'#956f4e');R(.88,4.1275,.176,.2175,'#303635');R(.9095,4.3865,.117,.117,'#303635');{const a=BATH_GLASS_FIXED,b=BATH_GLASS_SLIDE,d=b.travel*st.bathGlassAnim;R(a.x-.007,a.z0,.014,a.z1-a.z0,'#829b98');R(b.x-.007,b.z0-d,.014,b.z1-b.z0,'#597a77');R(.825,3.735-d,.018,.29,'#343a39');}R(1.775,3.196+BATH_DOOR_TRAVEL*st.bathDoorAnim,.036,.638,'#956f4e');R(.92,0,1.4,.05,'#8bbdc7');R(.02,.98,1.38,1.88,'#36383c');R(0,0,.50,.975,'#302a27');R(1.83,1.035,.115,1.83,'#956f4e');R(1.42,2.415,.41,.45,'#302a27');R(2.48,.72,1.08,1.80,'#252728');R(3,.025,.56,.675,'#cdb38f');if(st.chairAnim>.03){R(3.002-.66*st.chairAnim,.08,.53,.56,'#cdb38f');R(3.04-.66*st.chairAnim,.135,.39,.45,'#4a4d4c');R(2.9875-.66*st.chairAnim,.05,.035,.62,'#a78b64');}R(2.94,2.55,.62,1.36,'#e6dfd1');R(2.985,2.63,.52,.30,'#202426');for(let i=0;i<COOKWARE.length;i++){const j=st['kitchenVessel'+i],v=COOKWARE[i];if(j>=0&&j<2)R(HOB_X[j]-v.r,HOB_Z-v.r,v.r*2,v.r*2,st['kitchenHob'+j]?'#e2a35e':v.color);else if(j===2)R(3.24-v.r,3.145-v.r,v.r*2,v.r*2,v.color);else if(j===3)R(3.14-.40*st.kitchenTableAnim-v.r,KITCHEN_DRY_Z-v.r,v.r*2,v.r*2,v.color);}R(3.075,KITCHEN_SINK_Z0,.34,KITCHEN_SINK_Z1-KITCHEN_SINK_Z0,'#aeb4b3');R(3.075,KITCHEN_SINK_Z1,.34,KITCHEN_DRAIN_Z1-KITCHEN_SINK_Z1,'#8c9997');if(st.kitchenFryerAtCounter)R(3.085,KITCHEN_FRYER_Z-.14,.34,.28,'#272b2c');R(2.94,3.898,.61,.012,'#b5aa99');if(st.kitchenTableAnim>.03)R(2.93-.40*st.kitchenTableAnim,KITCHEN_DRY_Z0,.40*st.kitchenTableAnim,KITCHEN_DRY_Z1-KITCHEN_DRY_Z0,'#e6dfd1');R(2.80,3.93,.72,.70,'#a3afb0');mc.strokeStyle='#51584d';mc.strokeRect(ox,oz+(b?ENTRY_B:0)*s,W*s,D*s);mc.font='bold 9px system-ui';mc.fillStyle='#3d473b';mc.fillText(unitName(id),ox+1.15*s,oz+(b?END-.2:.3)*s);const p=doorPose(id);mc.beginPath();mc.moveTo(ox+p.x*s,oz+p.z*s);mc.lineTo(ox+(p.x-.76*Math.cos(p.a))*s,oz+(p.z+.76*Math.sin(p.a))*s);mc.strokeStyle='#805b36';mc.stroke();}
mc.strokeStyle='#51584d';mc.strokeRect(ox,oz+D*s,WORLD_W*s,(ENTRY_B-D)*s);mc.fillStyle='#3d473b';mc.fillText('Corredor',ox+28,oz+(D+.8)*s);const x=ox+eye[0]*s,z=oz+eye[2]*s;mc.fillStyle='#974a2c';mc.beginPath();mc.arc(x,z,3.5,0,Math.PI*2);mc.fill();mc.beginPath();mc.moveTo(x,z);mc.lineTo(x+Math.sin(yaw)*11,z+Math.cos(yaw)*11);mc.strokeStyle='#974a2c';mc.stroke();}

// CPU depth-buffer renderer: correct occlusion even without WebGL.
let soft=[],lastSig='',depth=null,pixels=null;
if(!gl){for(const m of drawMeshes){const d=m.data;for(let i=0;i<d.length;i+=24){let a=d.slice(i,i+3),b=d.slice(i+8,i+11),c=d.slice(i+16,i+19);let u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]),n=cross(u,v),len=Math.hypot(...n);if(len<1e-10)continue;let normals=[d.slice(i+3,i+6),d.slice(i+11,i+14),d.slice(i+19,i+22)];soft.push({a,b,c,n:normalize(n),normals,center:a.map((x,j)=>(x+b[j]+c[j])/3),m});}}}
function poseGroup(g){if(/^door[AB]$/.test(g))return doorPose(g.slice(-1));if(!/^[AB]:/.test(g))return null;const b=g.startsWith('B:'),s=b?oppositeState:aState,k=g.slice(2);let p=housePose(k,s,b);if(p){if(b)return {...p,z:END-p.z,a:-p.a,dz:-(p.dz||0)};return p;}if(k==='windowSlide')p={x:0,z:0,a:0,dx:-.646*s.windowAnim};else if(k==='wardSlide')p={x:0,z:0,a:0,dz:.465*s.wardrobeAnim};else if(k==='wardFixed')p={x:0,z:0,a:0,dz:-.465*s.wardOtherAnim};else if(k==='dogTail')p={x:1.08,z:.30,a:s.dogWag};else if(k==='dogHead')p={x:1.08,z:.59,a:s.dogLook};else if(k==='bathDoorSlide')p={x:0,z:0,a:0,dz:BATH_DOOR_TRAVEL*s.bathDoorAnim};else if(k==='bathGlassSlide')p={x:0,z:0,a:0,dz:-BATH_GLASS_SLIDE.travel*s.bathGlassAnim};else if(k==='bathUpperL')p={x:.821,z:4.448,a:1.20*s.bathUpperAnim};else if(k==='bathUpperR')p={x:1.729,z:4.448,a:-1.20*s.bathUpperAnim};else if(k==='kitchenCutlery')p={x:0,z:0,a:0,dx:-.34*s.kitchenCutleryAnim};else if(k==='kitchenTableSlide')p={x:0,z:0,a:0,dx:-.40*s.kitchenTableAnim};else if(/^kitchenVessel[0-3]T/.test(k))p={x:0,z:0,a:0,dx:-.40*s.kitchenTableAnim};else if(/^kitchenVessel[0-3]S/.test(k))p={x:0,z:0,a:0,dx:-.34*s['kitchenDrawer'+COOKWARE[+k[13]].drawer+'Anim']};else if(/^kitchen(?:Drawer[01]|Bin)$/.test(k))p={x:0,z:0,a:0,dx:-(k==='kitchenBin'?.28:.34)*s[k+'Anim']};else if(k==='kitchenFryerWorkBasket'||k==='kitchenFryerTray')p={x:0,z:0,a:0,dx:-.15*s.kitchenFryerBasketAnim};else if(k==='deskSlide')p={x:0,z:0,a:0,dx:-.15*s.deskAnim};else if(k==='seatSlide'||k==='seatCushion')p={x:0,z:0,a:0,dx:-.66*s.chairAnim};else {const h=dHinges[k];if(h)p={x:h.x,z:h.z,a:h.sign*(h.angle??1.24)*s['anim_'+k]};}if(!p)return null;if(b)return {...p,z:END-p.z,a:-p.a,dz:-(p.dz||0)};return p;}
 function modelGroup(g){const p=poseGroup(g);if(!p)return identity;const {x,z,a}=p,c=Math.cos(a),sn=Math.sin(a);return new Float32Array([c,0,-sn,0,0,1,0,0,sn,0,c,0,x-c*x-sn*z+(p.dx||0),p.dy||0,z+sn*x-c*z+(p.dz||0),1]);}
 function renderSoftware(e,target,fov,w,h){const selected=mirrorRendering?null:highlightedGroup();const sig=[mirrorRendering,mirrorReady,selected,...e,...target,fov,w,h,night,opened,overview,tvMode,deskAnim.toFixed(2),wardrobeAnim.toFixed(2),tvUpperAnim.toFixed(2),bedUpperAnim.toFixed(2),bedBoxAnim.toFixed(2),chairAnim.toFixed(2),doorState.A.v,doorState.B.v,bState.chair,bState.wardrobeAnim,bState.bedAnim,bState.tv,bState.angleAnim.toFixed(3),bState.chairAnim.toFixed(3),bState.upperAnim.toFixed(3),bState.bedUpperAnim.toFixed(3),doorState.C.v,...Object.values(cState),doorState.D.v,...Object.values(dState),...Object.values(aState),...Object.values(oppositeState)].join(',');if(sig===lastSig)return;lastSig=sig;
 if(!depth||depth.length!==w*h){depth=new Float64Array(w*h);pixels=ctx.createImageData(w,h)}depth.fill(0);let arr=pixels.data;let bg=night?[37,40,39]:[164,166,159];for(let i=0;i<arr.length;i+=4){arr[i]=bg[0];arr[i+1]=bg[1];arr[i+2]=bg[2];arr[i+3]=255;}
 const forward=normalize(target.map((v,i)=>v-e[i])),right=normalize(cross(forward,[0,1,0])),up=cross(right,forward),f=h/(2*Math.tan(fov/2));
 function view(p){let d=p.map((v,i)=>v-e[i]);return[dot(d,right),dot(d,up),dot(d,forward)]}
 function clip(poly){let o=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ina=a[2]>=RENDER_NEAR,inb=b[2]>=RENDER_NEAR;if(ina)o.push(a);if(ina!==inb){let t=(RENDER_NEAR-a[2])/(b[2]-a[2]);o.push(a.map((v,j)=>v+t*(b[j]-v)));}}return o}
 function project(p){return[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2],1/p[2]]}
 function raster(a,b,c,R,G,B,sheer=false,alpha=1,mirror=false){let minx=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),maxx=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),miny=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),maxy=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));if(maxx<minx||maxy<miny)return;let ax=a[0],ay=a[1],ux=b[0]-ax,uy=b[1]-ay,vx=c[0]-ax,vy=c[1]-ay,den=ux*vy-uy*vx;if(Math.abs(den)<1e-9)return;let inv=1/den,du=vy*inv,dv=-uy*inv;for(let y=miny;y<=maxy;y++){let X=minx+.5-ax,Y=y+.5-ay,U=(X*vy-Y*vx)*inv,V=(ux*Y-uy*X)*inv;for(let x=minx;x<=maxx;x++,U+=du,V+=dv){if(U<-.00001||V<-.00001||U+V>1.00001||(sheer&&x%2===0&&y%2===0))continue;let z=a[2]+U*(b[2]-a[2])+V*(c[2]-a[2]),i=y*w+x;if(z>depth[i]+1e-9*Math.max(1,Math.abs(z),Math.abs(depth[i]))){let j=i*4;if(alpha<1){arr[j]=Math.round(arr[j]*(1-alpha)+R*alpha);arr[j+1]=Math.round(arr[j+1]*(1-alpha)+G*alpha);arr[j+2]=Math.round(arr[j+2]*(1-alpha)+B*alpha);}else{depth[i]=z;if(mirror&&softMirrorImage){const p=(y*w+(w-1-x))*4;arr[j]=Math.round(softMirrorImage[p]*.94+11);arr[j+1]=Math.round(softMirrorImage[p+1]*.94+12);arr[j+2]=Math.round(softMirrorImage[p+2]*.94+12);}else{arr[j]=R;arr[j+1]=G;arr[j+2]=B;}}}}}}
 for(const raw of soft){let m=raw.m;if(!visibleGroup(m.group))continue;let t=raw;if(poseGroup(m.group)){let {x,z,a,dx=0,dy=0,dz=0}=poseGroup(m.group),c=Math.cos(a),s=Math.sin(a);const rot=v=>[c*v[0]+s*v[2],v[1],-s*v[0]+c*v[2]],pos=v=>{let q=rot([v[0]-x,v[1],v[2]-z]);return[q[0]+x+dx,q[1]+dy,q[2]+z+dz]};t={...raw,a:pos(raw.a),b:pos(raw.b),c:pos(raw.c),center:pos(raw.center),n:rot(raw.n),normals:raw.normals.map(rot)};}if(dot(t.n,e.map((v,i)=>v-t.center[i]))<=0)continue;const wp=mirrorRendering?clipMirrorWorld([t.a,t.b,t.c]):[t.a,t.b,t.c];if(wp.length<3)continue;let poly=clip(wp.map(view));if(poly.length<3)continue;let points=poly.map(project);if(points.every(v=>v[0]<0)||points.every(v=>v[0]>w)||points.every(v=>v[1]<0)||points.every(v=>v[1]>h))continue;let n=normalize(t.normals[0].map((x,i)=>x+t.normals[1][i]+t.normals[2][i])),d=[1.62+(/^[CD]:/.test(m.group)?CX:0)-t.center[0],1.9-t.center[1],(/^[BC]:/.test(m.group)?END+.45:-.45)-t.center[2]],day=Math.max(0,dot(n,normalize(d)))/(1+dot(d,d)*.11),df=m.group.startsWith('B:')?daylightFactor(oppositeState):1,br=(night?.29:.19+.36*df)+(night?.025:.65*df)*day;for(let k=0;k<3;k++){d=[2.45+(/^[CD]:/.test(m.group)?CX:0)-t.center[0],2.5-t.center[1],(/^[BC]:/.test(m.group)?END-.85-k*1.4:.85+k*1.4)-t.center[2]];br+=Math.max(0,dot(n,normalize(d)))*(.15+.52*night)/(1+dot(d,d)*.55)}let warmBed=0;const [bx,by,bz]=t.center,lz=END-bz;if(oppositeState.ledBedroom&&m.group.startsWith('B:')&&bx>=-.02&&bx<=1.83&&lz>=.95&&lz<=2.88&&by<1.78){const a=[.05-bx,1.78-by,END-Math.max(.975,Math.min(2.815,lz))-bz],b=[Math.max(.05,Math.min(1.42,bx))-bx,1.78-by,END-2.815-bz];warmBed=Math.max(Math.max(0,dot(n,normalize(a)))/(1+5*dot(a,a)),Math.max(0,dot(n,normalize(b)))/(1+5*dot(b,b)))*(.22+.55*night);}if(oppositeState.ledOffice&&m.group.startsWith('B:')&&bx>2.93&&bx<3.57&&bz>10.48&&bz<11.20&&by<1.632){const a=[3.25-bx,1.632-by,Math.max(10.55,Math.min(11.13,bz))-bz];warmBed+=Math.max(0,dot(n,normalize(a)))/(1+5*dot(a,a))*(.22+.55*night);}if(oppositeState.ledKitchen&&m.group.startsWith('B:')&&bx>2.90&&bx<3.57&&bz>7.29&&bz<8.65&&by<1.769){const a=[3.28-bx,1.769-by,Math.max(7.32,Math.min(8.62,bz))-bz];warmBed+=Math.max(0,dot(n,normalize(a)))/(1+3*dot(a,a))*(.35+.65*night);}if(oppositeState.kitchenHood&&m.group.startsWith('B:')&&bx>2.95&&bx<3.57&&bz>8.05&&bz<8.65&&by<1.657){const a=[3.13-bx,1.657-by,Math.max(8.1,Math.min(8.6,bz))-bz];warmBed+=Math.max(0,dot(n,normalize(a)))/(1+4*dot(a,a))*(.25+.45*night);}if(m.group.startsWith('B:')&&bx>=0&&bx<1.83&&bz>6.53&&bz<8.265&&by<2.30)for(const [k,x,y,z,str,fall] of [['ledBathMain',1.32,2.26,7.55,.48,1],['ledBathMirror',1.11,1.9035,8.064,.40,3],['ledBathVanity',1.285,.177,7.935,.40,4],['ledBathShower',.35,2.275,7.99,.40,3]])if(oppositeState[k]){const v=[x-bx,y-by,z-bz];warmBed+=str*Math.max(0,dot(n,normalize(v)))/(1+fall*dot(v,v))*(1+night*.7);}br*=.87+.13*Math.min(1,t.center[1]/.55);let color=m.col.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*255*(m.mat===4?1:br+warmBed*[1,.77,.49][i])*(night&&i===2?.90:1)*((m.group.startsWith('C:')&&cState.light||m.group.startsWith('D:')&&Object.keys(dState).some(k=>k.startsWith('led')&&dState[k])||m.group.startsWith('A:')&&Object.keys(aState).some(k=>k.startsWith('led')&&aState[k])||m.group.startsWith('B:')&&Object.keys(oppositeState).some(k=>k.startsWith('led')&&oppositeState[k]))?[1.09,1.025,.90][i]:1)))));if(m.mat===7)color=m.col.map((v,i)=>Math.round(255*(night?[.38,.52,.62][i]:v)));else if(m.mat===8)color=m.col.map((v,i)=>Math.round(255*v*(night?[.20,.25,.38][i]:1)));else if(m.mat===9)color=(night?(m.col[0]>=.59?[.93,.71,.40]:[.035,.055,.08]):m.col).map(v=>Math.round(255*v));for(let i=1;i<points.length-1;i++)raster(points[0],points[i],points[i+1],...color,m.mat===6,m.mat===7?.105:1,m.mat===10&&mirrorReady&&!mirrorRendering);}
 // Draw the same model-space edges in the software renderer, with depth occlusion.
 if(selected){const model=modelGroup(selected);for(const edge of highlightEdges(selected)){let a=view(transformHighlightPoint(edge[0],model)),b=view(transformHighlightPoint(edge[1],model));const near=RENDER_NEAR;if(a[2]<near&&b[2]<near)continue;if(a[2]<near||b[2]<near){const t=(near-a[2])/(b[2]-a[2]),p=a.map((v,j)=>v+(b[j]-v)*t);if(a[2]<near)a=p;else b=p;}a=project(a);b=project(b);const dx=b[0]-a[0],dy=b[1]-a[1];let lo=0,hi=1;for(const [p,q] of [[-dx,a[0]],[dx,w-1-a[0]],[-dy,a[1]],[dy,h-1-a[1]]]){if(Math.abs(p)<1e-9){if(q<0){lo=1;hi=0;break;}}else if(p<0)lo=Math.max(lo,q/p);else hi=Math.min(hi,q/p);}if(lo>hi)continue;const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*(hi-lo)));for(let k=0;k<=steps;k++){const t=lo+(hi-lo)*k/steps,x=Math.round(a[0]+dx*t),y=Math.round(a[1]+dy*t),z=a[2]+(b[2]-a[2])*t;if(x<0||y<0||x>=w||y>=h)continue;const i=y*w+x;if(z>=depth[i]-1e-5){const j=i*4;arr[j]=48;arr[j+1]=255;arr[j+2]=102;}}}}
 if(!mirrorRendering)ctx.putImageData(pixels,0,0);
}
// Context-sensitive interaction engine: no invisible action buttons or nearest-object guessing.
function pickBounds(data){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<data.length;i+=8)for(let j=0;j<3;j++){let v=data[i+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v;}return{lo,hi};}
function rayBox(o,d,b,limit){let near=0,far=limit;for(let j=0;j<3;j++){if(Math.abs(d[j])<1e-9){if(o[j]<b.lo[j]-1e-6||o[j]>b.hi[j]+1e-6)return false;continue;}let a=(b.lo[j]-o[j])/d[j],c=(b.hi[j]-o[j])/d[j];if(a>c)[a,c]=[c,a];near=Math.max(near,a);far=Math.min(far,c);if(near>far+1e-6)return false;}return far>=0;}
function hitTriangles(o,d,a,limit){let best=limit;const [ox,oy,oz]=o,[dx,dy,dz]=d;for(let i=0;i<a.length;i+=24){const ax=a[i],ay=a[i+1],az=a[i+2],ux=a[i+8]-ax,uy=a[i+9]-ay,uz=a[i+10]-az,vx=a[i+16]-ax,vy=a[i+17]-ay,vz=a[i+18]-az;const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,det=ux*px+uy*py+uz*pz;if(Math.abs(det)<1e-9)continue;const inv=1/det,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*inv;if(u<-.00001||u>1.00001)continue;const qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<-.00001||u+v>1.00001)continue;const t=(vx*qx+vy*qy+vz*qz)*inv;if(t>RENDER_NEAR&&t<best)best=t;}return best;}
function actionFor(group){const door=/^door([ABCD])$/.exec(group);if(door){const id=door[1];if(!doors.includes(id))return null;return{key:'door:'+id,label:(doorState[id].open?'Fechar ':'Abrir ')+'porta '+unitName(id),run:()=>toggleDoor(id)};}
 const pref=/^([ABCD]):/.exec(group),id=pref?pref[1]:'A',k=pref?group.slice(2):group;if(zone()!==id)return null;const state=homeState(),make=(key,label,run)=>({key:id+':'+key,label,run});
 const extra=houseAction(k,state,make);if(extra)return extra;
 if(k==='bathDoorSlide')return make('bathDoor',state.bathDoorOpen?'Fechar porta do banheiro':'Abrir porta do banheiro',()=>{const z=END-eye[2];if(Math.abs(eye[0]-1.793)<.15&&z>3.08&&z<4.62){setDesc('Afaste-se da passagem para fechar.');return;}state.bathDoorOpen=!state.bathDoorOpen;});
 if(k==='bathGlassSlide')return make('bathGlass',state.bathGlassOpen?'Fechar box':'Abrir box',()=>{const z=END-eye[2];if(state.bathGlassOpen&&eye[0]>.65&&eye[0]<.95&&z>3.55&&z<4.22){setDesc('Afaste-se da passagem do box.');return;}state.bathGlassOpen=!state.bathGlassOpen;});
 if(/^bathHamper\d+$/.test(k))return make('bathHamper',state.bathHamper?'Recolher cesto de roupas':'Abrir cesto de roupas',()=>{if(!state.bathHamper&&eye[0]>1.29&&eye[0]<1.84&&END-eye[2]>3.15&&END-eye[2]<3.64){setDesc('Afaste-se para abrir o cesto.');return;}state.bathHamper=!state.bathHamper;});
 if(/^bath(?:VanityDoor[LR]|VanityTowerDoor|MirrorTop[LR])$/.test(k)){const prop='door_'+k;return make(k,(state[prop]?'Fechar ':'Abrir ')+(k==='bathVanityTowerDoor'?'armário vertical':k.startsWith('bathMirrorTop')?'armário superior':'gabinete da pia'),()=>{const h=dHinges[k];if(!state[prop]&&(k.startsWith('bathVanityDoor')||k==='bathVanityTowerDoor')&&Math.abs(eye[0]-h.x)<.34&&END-eye[2]<3.67&&END-eye[2]>3.24){setDesc('Afaste-se um pouco para abrir.');return;}state[prop]=!state[prop];});}
 if(k==='bathUpperL'||k==='bathUpperR')return make('bathUpper',state.bathUpper?'Fechar armário de toalhas':'Abrir armário de toalhas',()=>{state.bathUpper=!state.bathUpper;});
 if(k==='bathTap'||k==='bathTapWater')return make('bathTap',state.bathTap?'Fechar torneira':'Abrir torneira',()=>{state.bathTap=!state.bathTap;});
 if(k==='bathShowerControl'||k==='bathShowerWater')return make('bathShower',state.bathShower?'Desligar chuveiro':'Ligar chuveiro',()=>{state.bathShower=!state.bathShower;});
 if(/^bathWCLid\d+$/.test(k))return make('bathWCLid',state.bathWCLid?'Fechar tampa do vaso':'Abrir tampa do vaso',()=>{state.bathWCLid=!state.bathWCLid;});
 if(k==='bathWCFlush'||k==='bathWC')return make('bathFlush','Dar descarga',()=>{state.bathFlush=true;state.bathFlushTime=2;});
 if(/^switch_ledBath(?:Main|Mirror|Vanity|Shower)$/.test(k)){const p=k.slice(7),name={ledBathMain:'luz principal',ledBathMirror:'LED do espelho',ledBathVanity:'LED inferior',ledBathShower:'LED do box'}[p];return make(p,(state[p]?'Apagar ':'Acender ')+name,()=>{state[p]=!state[p];});}
 if(k==='windowFixed'||k==='windowSlide'||k==='windowFrame')return make('window',state.windowOpen?'Fechar janela':'Abrir janela',()=>{state.windowOpen=!state.windowOpen;updateToggleButtons();});
 const curtainLayer=/^curtain(?:Control)?(Linen|Blackout)(?:[LR]\d+)?$/.exec(k);if(curtainLayer){const prop=curtainLayer[1].toLowerCase(),label=prop==='linen'?'cortina de linho':'blackout';return make(prop,(state[prop]?'Abrir ':'Fechar ')+label,()=>{state[prop]=!state[prop];updateToggleButtons();});}
 if(k==='switchNight')return make('night',night?'Alternar para dia':'Alternar para noite',toggleNight);
 if(k==='switchWarm')return make('warm',cState.light?'Desligar LED':'Ligar LED',toggleWarm);
 if(k==='switch_ledKitchen'&&isSplitUnit(id))return make('ledKitchen',state.ledKitchen?'Apagar LED da cozinha (touch)':'Acender LED da cozinha (touch)',()=>{state.ledKitchen=!state.ledKitchen;updateToggleButtons();});
 if(k==='switch_ledOffice'&&isSplitUnit(id))return make('ledOffice',state.ledOffice?'Apagar LED do escritório (touch)':'Acender LED do escritório (touch)',()=>{state.ledOffice=!state.ledOffice;updateToggleButtons();});
 if(k==='switch_ledBedroom'&&isSplitUnit(id))return make('ledBedroom',state.ledBedroom?'Apagar LED do quarto (touch)':'Acender LED do quarto (touch)',()=>{state.ledBedroom=!state.ledBedroom;updateToggleButtons();});
 if(k.startsWith('switch_led')&&isSplitUnit(id)){const p=k.slice(7),label=({ledSala:'sala',ledTV:'TV',ledKitchen:'cozinha',ledOffice:'escritório',ledBedroom:'quarto'})[p];if(!label)return null;return make(p,(state[p]?'Desligar':'Ligar')+' LED '+label,()=>{state[p]=!state[p];updateToggleButtons();});}
 if(k==='xboxBody'||k==='xboxPower'||k==='xboxPowerOn'||k==='xboxVent')return make('xboxPower',state.xboxPower?'Desligar Xbox':'Ligar Xbox',()=>{state.xboxPower=!state.xboxPower;if(!state.xboxPower)stopCometa();setDesc(state.xboxPower?'Xbox ligado. Ligue a TV e selecione um controle.':'Xbox desligado.');});
 if(/^xboxController[01]$/.test(k))return make(k,'Pegar controle '+(+k.slice(-1)+1),()=>takeController(+k.slice(-1)));
 if(k==='xboxDock'&&heldItem()?.type==='controller')return make('dock','Devolver controle à base',()=>returnController());
 if(k.startsWith('tvGame'))return make('xboxGame','Pausar Cometa',()=>stopCometa());
 if(k==='tvLiving'||k==='tvBed'||k==='tvParked'||k==='tvFrame')return make('tv',(state.tv)?'Desligar TV':'Ligar TV',toggleTV);
 if(k==='tvHead'||k==='tvSwivel')return make('swivel','Girar TV',toggleAngle);
 if(/^bedRoll\d+$/.test(k)||k==='bedRollHandle')return make('corner',state.corner?'Fechar porta de enrolar':'Recolher porta de enrolar',()=>{state.corner=!state.corner;updateToggleButtons();});
 if(k==='wardSlide'||k==='wardFixed'){const first=k==='wardSlide',prop=first?'wardrobe':'wardOther',other=first?'wardOther':'wardrobe';return make(k,state[prop]?'Fechar porta do roupeiro':'Abrir porta do roupeiro',()=>{const next=!state[prop];state[prop]=next;if(next)state[other]=false;updateToggleButtons();});}
 if(/^dog(?:Body|Head|Tail|Collar)$/.test(k))return make('dogPet','Fazer carinho no dachshund',()=>{state.dogPetLeft=4;state.dogPets++;setDesc('O dachshund gostou do carinho!');});
 if(k==='kitchenTap'||k==='kitchenWater')return make('kitchenTap',state.kitchenTap?'Fechar torneira':'Abrir torneira',()=>{if(state.kitchenBoard&&!state.kitchenTap){setDesc('Retire a tábua antes de abrir a água.');return;}state.kitchenTap=!state.kitchenTap;});
 if(k==='kitchenBoardStored'||k==='kitchenBoardCover'||k==='kitchenBoardRack')return make('kitchenBoard',state.kitchenBoard?'Retirar tábua da cuba':'Colocar tábua sobre a cuba',()=>{if(state.kitchenTap&&!state.kitchenBoard){setDesc('Feche a torneira primeiro.');return;}state.kitchenBoard=!state.kitchenBoard;});
 if(k==='kitchenCutlery')return make('kitchenCutlery',state.kitchenCutlery?'Fechar gaveta de talheres':'Abrir gaveta de talheres',()=>{if(!state.kitchenCutlery&&(state.kitchenTable||state.kitchenTableAnim>.03)){setDesc('Recolha a bancada auxiliar primeiro.');return;}if(!state.kitchenCutlery&&eye[0]>2.50&&Math.abs(END-eye[2]-KITCHEN_DRY_Z)<.47){setDesc('Afaste-se para abrir a gaveta de talheres.');return;}state.kitchenCutlery=!state.kitchenCutlery;});
 if(k==='kitchenHood'||k==='kitchenHoodOn'||k==='kitchenHoodLight')return make('kitchenHood',state.kitchenHood?'Desligar depurador':'Ligar depurador',()=>{state.kitchenHood=!state.kitchenHood;});
 if(k==='kitchenMicrowaveDoor')return make('kitchenMicrowaveDoor',state.door_kitchenMicrowaveDoor?'Fechar micro-ondas':'Abrir micro-ondas',()=>{state.door_kitchenMicrowaveDoor=!state.door_kitchenMicrowaveDoor;if(state.door_kitchenMicrowaveDoor)state.kitchenMicrowaveOn=false;});
 if(k==='kitchenMicrowavePanel'||k==='kitchenMicrowaveOn')return make('kitchenMicrowavePower',state.kitchenMicrowaveOn?'Desligar micro-ondas':'Ligar micro-ondas',()=>{if(state.door_kitchenMicrowaveDoor||state.anim_kitchenMicrowaveDoor>.03){setDesc('Feche a porta do micro-ondas antes de ligar.');return;}state.kitchenMicrowaveOn=!state.kitchenMicrowaveOn;});
 if(k.startsWith('kitchenFryerStored'))return make('kitchenFryerTransfer','Colocar Air Fryer na bancada',()=>{if(HOUSE_PROPS.some((p,i)=>propSlot(i)===2)||COOKWARE.some((_,i)=>state['kitchenVessel'+i]===2)){setDesc('Retire o utensílio da bancada primeiro.');return;}state.kitchenFryerAtCounter=true;});
 if(k==='kitchenFryerWorkBody')return make('kitchenFryerTransfer','Guardar Air Fryer no nicho',()=>{if(state.kitchenAirFryer||state.kitchenFryerBasket||state.kitchenFryerBasketAnim>.03){setDesc('Desligue a Air Fryer e feche o cesto antes de guardar.');return;}state.kitchenFryerAtCounter=false;setDesc('Air Fryer guardada. Na vida real, aguarde o aparelho esfriar.');});
 if(k==='kitchenFryerWorkPanel'||k==='kitchenFryerWorkOn')return make('kitchenAirFryer',state.kitchenAirFryer?'Desligar Air Fryer':'Ligar Air Fryer',()=>{if(state.kitchenFryerBasket||state.kitchenFryerBasketAnim>.03){setDesc('Feche o cesto antes de ligar.');return;}state.kitchenAirFryer=!state.kitchenAirFryer;});
 if(k==='kitchenFryerWorkBasket'||k==='kitchenFryerTray')return make('kitchenFryerBasket',state.kitchenFryerBasket?'Fechar cesto':'Abrir cesto',()=>{if(state.kitchenAirFryer){setDesc('Desligue a Air Fryer primeiro.');return;}state.kitchenFryerBasket=!state.kitchenFryerBasket;});
 if(k==='kitchenTableSlide'&&heldItem()?.type==='vessel'&&state.kitchenTable&&state.kitchenTableAnim>.95)return make('placeAux','Colocar na bancada auxiliar',()=>placeVessel(3));
 if(k==='kitchenTableSlide')return make('kitchenTable',state.kitchenTable?'Recolher bancada auxiliar':'Puxar bancada auxiliar',()=>{if(state.kitchenTable&&COOKWARE.some((_,i)=>state['kitchenVessel'+i]===3)){setDesc('Retire o utensílio da bancada auxiliar primeiro.');return;}if(!state.kitchenTable&&(state.kitchenCutlery||state.kitchenCutleryAnim>.03||state.kitchenDrawer0||state.kitchenDrawer0Anim>.03||state.kitchenDrawer1||state.kitchenDrawer1Anim>.03)){setDesc('Feche os gavetões e a gaveta de talheres antes de puxar a bancada.');return;}if(!state.kitchenTable&&eye[0]>2.43&&Math.abs(END-eye[2]-KITCHEN_DRY_Z)<.47){setDesc('Afaste-se para puxar a bancada.');return;}state.kitchenTable=!state.kitchenTable;});

 const item=heldItem();
 if(item?.type==='vessel'){
  if(/^kitchen(?:Hob|Hot)[01]$/.test(k)){const j=+k.slice(-1);return make('place'+j,'Colocar '+COOKWARE[item.id].name+' na zona '+(j+1),()=>placeVessel(j));}
  if(k==='kitchenCounter')return make('placeCounter','Colocar na bancada',()=>placeVessel(2));
  const drawer='kitchenDrawer'+COOKWARE[item.id].drawer;
  if(k===drawer&&state[drawer]&&state[drawer+'Anim']>.85)return make('placeDrawer','Guardar '+COOKWARE[item.id].name,()=>placeVessel(-1));
 }
 const cookware=/^kitchenVessel([0-3])([S01CT])(Body|Inside|Lid)$/.exec(k);
 if(cookware){
  const i=+cookware[1],v=COOKWARE[i],prop='kitchenVessel'+i,lid='kitchenVesselLid'+i,slot=state[prop],part=cookware[3],drawer='kitchenDrawer'+v.drawer;
  if(slot>=0&&v.pot&&(part==='Lid'||part==='Inside'))return make(lid,state[lid]?'Retirar tampa':'Recolocar tampa',()=>{state[lid]=!state[lid];});
  return make(prop,'Pegar '+v.name,()=>takeVessel(i));
 }
 if(/^kitchen(?:Hob|Hot|HobControl|HobIndicator)[01]$/.test(k)){
  const j=+k.slice(-1),p='kitchenHob'+j;
  return make(p,(state[p]?'Desligar':'Ligar')+' zona '+(j+1),()=>{
   if(!state[p]&&!COOKWARE.some((_,i)=>state['kitchenVessel'+i]===j)){setDesc('Coloque uma panela ou frigideira nesta zona primeiro.');return;}
   state[p]=!state[p];
  });
 }
 if(/^kitchen(?:Drawer[01]|Bin)$/.test(k))return make(k,(state[k]?'Recolher ':'Abrir ')+(k==='kitchenBin'?'lixeira':k==='kitchenDrawer1'?'gavetão de panelas':'gavetão de frigideiras'),()=>{if(k!=='kitchenBin'&&!state[k]&&(state.kitchenTable||state.kitchenTableAnim>.03)){setDesc('Recolha a bancada auxiliar primeiro.');return;}const z=k==='kitchenBin'?KITCHEN_WET_Z:KITCHEN_DRY_Z,span=k==='kitchenBin'?.38:.47;if(!state[k]&&eye[0]>2.50&&Math.abs(END-eye[2]-z)<span){setDesc('Afaste-se para abrir.');return;}state[k]=!state[k];});
 if(dHinges[k]){const prop='door_'+k;return make(k,state[prop]?'Fechar esta porta':'Abrir esta porta',()=>{state[prop]=!state[prop];updateToggleButtons();});}
 if(/^bedLid\d+$/.test(k)||k==='bedBase')return make('bed',(state.bed)?'Fechar cama baú':'Abrir cama baú',toggleBedBox);
 if(/^bedUpper\d+$/.test(k)||/^cabLeft|^cabCross|^bedCab|^backCab/.test(k))return make('bedUpper',(state.bedUpper)?'Fechar armários do quarto':'Abrir armários do quarto',toggleBedUpper);
 if(/^tvUpper\d+$/.test(k)||/^cabTV|^cabKitchen|^cabFridge|^kitchenCab|^fridgeCab/.test(k))return make('upper',(state.upper)?'Fechar armários superiores':'Abrir armários superiores',toggleTvUpper);
 const sofaPart=/^sofa(?:Seat|Pillow)([01])$/.exec(k);if(sofaPart){const i=+sofaPart[1];return make('sofaSit'+i,sofaSeated===i?'Levantar':'Sentar no sofá',()=>toggleSofaSit(i));}
 if(k==='sofaBody'){const i=sofaSeated??(END-eye[2]<1.62?0:1);return make('sofaSit'+i,sofaSeated!==null?'Levantar':'Sentar no sofá',()=>toggleSofaSit(i));}
 if(k==='seatCushion')return state.chair?make('officeSit',officeSeated?'Levantar':'Sentar no PC',toggleOfficeSit):make('chair','Puxar cadeira',toggleTable);
 if(k==='seatSlide'&&officeSeated)return make('officeSit','Levantar',toggleOfficeSit);
 if(k==='seatSlide'||k==='tableClosed'||k==='tableOpen')return make('chair',(state.chair)?'Recolher cadeira':'Puxar cadeira',toggleTable);
 if(/^deskLeaf\d+$/.test(k)||k==='deskSlide'||k==='deskHandle')return make('desk',(state.desk)?'Recolher bancada':'Estender bancada',toggleDesk);
 if(k==='dineSlide')return make('dine',cState.dine?'Recolher mesa':'Abrir mesa',toggleDesk);
 if(k==='pantrySlide')return make('pantry',cState.pantry?'Fechar despensa':'Abrir despensa',togglePantry);
 
 if(/^pc(?:Case|Glass|Hardware|Fans|FanLight|Power|PowerLight)$/.test(k))return make('pcPower',state.pcOn?'Desligar PC':'Ligar PC',()=>{state.pcOn=!state.pcOn;updateToggleButtons();});
 if(/^monitor(?:Off|On|Body|Desktop|NoSignal)$/.test(k))return make('monitor',state.monitor?'Desligar monitor':'Ligar monitor',()=>{state.monitor=!state.monitor;updateToggleButtons();});
 return null;
}
function pickRay(o,d,limit=2.75){let best=limit,hit=null;const poses=new Map();for(const m of meshes){if(!visibleGroup(m.group))continue;let r=poses.get(m.group);if(!r){const p=poseGroup(m.group);if(p){const c=Math.cos(p.a),s=Math.sin(p.a),x=o[0]-p.x-(p.dx||0),z=o[2]-p.z-(p.dz||0);r={o:[c*x-s*z+p.x,o[1]-(p.dy||0),s*x+c*z+p.z],d:[c*d[0]-s*d[2],d[1],s*d[0]+c*d[2]]};}else r={o,d};poses.set(m.group,r);}if(!rayBox(r.o,r.d,m.bounds,best))continue;const t=hitTriangles(r.o,r.d,m.pickData,best);if(t<best){best=t;hit=m.group;}}if(hit==='B:kitchenCooktop'){const x=o[0]+d[0]*best,z=END-(o[2]+d[2]*best);const i=(x>=3.245?1:0);hit='B:kitchenHob'+i;}return hit?{group:hit,distance:best,action:actionFor(hit)}:null;}
function cameraRay(u,v){const w=canvas.clientWidth||1,h=canvas.clientHeight||1,fov=w<h?Math.PI*.46:Math.PI*.39;const forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],right=normalize(cross(forward,[0,1,0])),up=cross(right,forward),sx=(u*2-1)*Math.tan(fov/2)*w/h,sy=(1-v*2)*Math.tan(fov/2);return normalize(forward.map((x,i)=>x+sx*right[i]+sy*up[i]));}
function pickAt(u,v){if(overview||!overlay.classList.contains('hidden'))return null;return pickRay(eye,cameraRay(u,v))?.action||null;}
let actionInProgress=false,actionMessage='',feedbackUntil=0,feedbackText='',lastAimAt=-Infinity,lastAimKey='';
// Keep the selected real mesh group, not just the action name.
let hoverUV=null,highlightHit=null,highlightMobileUntil=0;
const highlightBounds=new Map();
function clearHighlight(){highlightHit=null;$('#crosshair').classList.remove('target');}
function hitAt(u,v){if(overview||!overlay.classList.contains('hidden'))return null;const hit=pickRay(eye,cameraRay(u,v));return hit?.action?hit:null;}
function pointerUV(x,y){const r=canvas.getBoundingClientRect();const u=(x-r.left)/r.width,v=(y-r.top)/r.height;return Number.isFinite(u)&&Number.isFinite(v)&&u>=0&&u<=1&&v>=0&&v<=1?{u,v}:null;}
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||locked())return;hoverUV=pointerUV(e.clientX,e.clientY);lastAimKey='';});
canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||locked())return;hoverUV=pointerUV(e.clientX,e.clientY);lastAimKey='';});
canvas.addEventListener('pointerleave',()=>{hoverUV=null;lastAimKey='';if(!locked())clearHighlight();});
document.addEventListener('pointerlockchange',()=>{hoverUV=null;lastAimKey='';clearHighlight();});
function groupBounds(group){if(highlightBounds.has(group))return highlightBounds.get(group);const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const m of meshes)if(m.group===group){for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],m.bounds.lo[j]);hi[j]=Math.max(hi[j],m.bounds.hi[j]);}}let b=lo.every(Number.isFinite)&&hi.every(Number.isFinite)?{lo,hi}:null;const hob=/^B:kitchen(?:Hob|Hot)([01])$/.exec(group);if(hob){const i=+hob[1],xl=i?3.245:2.985,xh=i?3.505:3.245,zl=2.63,zh=2.93;b={lo:[xl,.968,END-zh],hi:[xh,.974,END-zl]};}highlightBounds.set(group,b);return b;}
function transformHighlightPoint(p,m){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];}
// A world-space wireframe: its edges use the object's model transform,
// not a screen-aligned DOM rectangle. Depth testing hides occluded edges.
const highlightBuffers=new Map();
function highlightedGroup(){return highlightHit&&!overview&&overlay.classList.contains('hidden')&&visibleGroup(highlightHit.group)&&(!touchOnly||performance.now()<=highlightMobileUntil)?highlightHit.group:null;}
function highlightEdges(group){const b=groupBounds(group);if(!b)return [];const pad=.0025,pts=Array.from({length:8},(_,i)=>[i&1?b.hi[0]+pad:b.lo[0]-pad,i&2?b.hi[1]+pad:b.lo[1]-pad,i&4?b.hi[2]+pad:b.lo[2]-pad]);const edges=[];for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(i&bit))edges.push([pts[i],pts[i|bit]]);return edges;}
function drawWorldHighlight(){const group=highlightedGroup();if(!group)return;let entry=highlightBuffers.get(group);if(!entry){const data=[];for(const edge of highlightEdges(group))for(const p of edge)data.push(...p,0,1,0,0,0);if(!data.length)return;const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);entry={buffer,count:data.length/8};highlightBuffers.set(group,entry);}
gl.uniformMatrix4fv(loc.model,false,modelGroup(group));gl.uniform3fv(loc.col,[.19,1,.40]);gl.uniform1f(loc.mat,4);gl.bindBuffer(gl.ARRAY_BUFFER,entry.buffer);gl.vertexAttribPointer(loc.a,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,32,12);if(loc.uv>=0)gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,32,24);gl.enableVertexAttribArray(loc.a);gl.enableVertexAttribArray(loc.n);if(loc.uv>=0)gl.enableVertexAttribArray(loc.uv);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.drawArrays(gl.LINES,0,entry.count);gl.depthMask(true);gl.depthFunc(gl.LESS);}

function showFeedback(text,ms=1500){lastAimKey='';feedbackText=text;feedbackUntil=performance.now()+ms;const el=$('#interactionHint');el.textContent=text;el.classList.add('shown');}
function executeAction(a){if(!a)return false;actionMessage='';actionInProgress=true;try{a.run();}finally{actionInProgress=false;}showFeedback(actionMessage||a.label);lastAimKey='';return true;}
function interactAt(u,v){const a=pickAt(u,v);if(a)return executeAction(a);showFeedback('Aproxime-se e aponte para um objeto interativo.',900);return false;}
function handleSceneTap(tap,x,y){const uv=pointerUV(x,y);if(!uv)return;const hit=hitAt(uv.u,uv.v),a=hit?.action;if(tap.type!=='touch'){hoverUV=uv;lastAimKey='';if(a)executeAction(a);return;}const now=performance.now();hoverUV=uv;highlightHit=hit;highlightMobileUntil=now+700;lastAimKey='';if(a&&lastTap&&a.key===lastTap.key&&now-lastTap.t<=360&&Math.hypot(x-lastTap.x,y-lastTap.y)<=38){lastTap=null;executeAction(a);return;}lastTap=a?{key:a.key,x,y,t:now}:null;if(a)showFeedback('Toque novamente · '+a.label,700);}
function refreshAim(t){const el=$('#interactionHint'),cross=$('#crosshair'),playing=!overview&&overlay.classList.contains('hidden');document.body.classList.toggle('aim-mode',playing&&!touchOnly);if(!playing){clearHighlight();hoverUV=null;lastAimKey='';el.classList.remove('shown');return;}
const now=performance.now();if(touchOnly&&(now>highlightMobileUntil||tapCandidates.size)){clearHighlight();if(now>=feedbackUntil)el.classList.remove('shown');return;}
const aim=touchOnly?hoverUV:locked()?{u:.5,v:.5}:hoverUV;
// Free mouse follows cursor; E still uses the central ray. No highlight on drag or off-canvas.
if(!aim||(!touchOnly&&!locked()&&drag)){clearHighlight();lastAimKey='';if(now>=feedbackUntil)el.classList.remove('shown');return;}
if(t-lastAimAt>=55){lastAimAt=t;const sig=[...eye,yaw,pitch,aim.u,aim.v,locked(),...doors.map(id=>doorState[id].v),chairAnim,deskAnim,wardrobeAnim,tvUpperAnim,bedUpperAnim,bedBoxAnim,tvMode,...Object.values(bState),...Object.values(cState),...Object.values(dState),...Object.values(aState),...Object.values(oppositeState),canvas.clientWidth,canvas.clientHeight].map(v=>typeof v==='number'?v.toFixed(4):v).join('|');if(sig!==lastAimKey){lastAimKey=sig;highlightHit=hitAt(aim.u,aim.v);cross.classList.toggle('target',!touchOnly&&locked()&&!!highlightHit);}}
if(now>=feedbackUntil){const a=highlightHit?.action;el.textContent=a?(touchOnly?'Toque novamente · ':locked()?'E / clique · ':'Clique · ')+a.label:'';el.classList.toggle('shown',!!a);}
}
function renderHouseGL(e,target,fov,w,h,reflection=false){
 gl.uniform1f(loc.mirrorPass,reflection?1:0);gl.uniform1f(loc.mirrorReady,mirrorReady&&!reflection?1:0);gl.uniform2f(loc.screenSize,w,h);gl.uniform1i(loc.mirrorImage,0);
 gl.uniformMatrix4fv(loc.vp,false,mul(persp(fov,w/h,RENDER_NEAR,RENDER_FAR),look(e,target))); gl.uniform1f(loc.night, night?1:0); gl.uniform3fv(loc.eye,e);gl.uniform1f(loc.bedroomLED,oppositeState.ledBedroom?1:0);gl.uniform1f(loc.curtainDaylight,daylightFactor(oppositeState));gl.uniform1f(loc.officeLED,oppositeState.ledOffice?1:0);gl.uniform1f(loc.kitchenLED,oppositeState.ledKitchen?1:0);gl.uniform1f(loc.hoodLED,oppositeState.kitchenHood?1:0);for(const [u,k] of [['bathMainLED','ledBathMain'],['bathMirrorLED','ledBathMirror'],['bathVanityLED','ledBathVanity'],['bathShowerLED','ledBathShower']])gl.uniform1f(loc[u],oppositeState[k]?1:0); for(const m of drawMeshes){ if(!visibleGroup(m.group))continue;const bathSolid=/^B:bath(?:walls|Duct|Ceiling|Floor|VanityCase|VanityTowerCase|MirrorCase|UpperCase)$/.test(m.group);if(bathSolid)gl.enable(gl.CULL_FACE);if(m.mat===7){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}gl.uniformMatrix4fv(loc.model,false,modelGroup(m.group));gl.uniform1f(loc.unit,/^[BC]:/.test(m.group)||/^door[BC]$/.test(m.group)?1:0);gl.uniform1f(loc.offsetX,/^[CD]:/.test(m.group)||/^door[CD]$/.test(m.group)?CX:0);gl.uniform1f(loc.warmUnit,(m.group.startsWith('C:')&&cState.light||m.group.startsWith('D:')&&Object.keys(dState).some(k=>k.startsWith('led')&&dState[k])||m.group.startsWith('A:')&&Object.keys(aState).some(k=>k.startsWith('led')&&aState[k]))?1:0); gl.bindBuffer(gl.ARRAY_BUFFER,m.b); gl.vertexAttribPointer(loc.a,3,gl.FLOAT,false,32,0); gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,32,12); if(loc.uv>=0)gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,32,24); gl.enableVertexAttribArray(loc.a); gl.enableVertexAttribArray(loc.n); if(loc.uv>=0)gl.enableVertexAttribArray(loc.uv); gl.uniform3fv(loc.col,m.col); gl.uniform1f(loc.bathSurface,/^B:(bath|ledBath|switch_ledBath)/.test(m.group)?1:0);gl.uniform1f(loc.mat,m.mat); gl.drawArrays(gl.TRIANGLES,0,m.count);if(bathSolid)gl.disable(gl.CULL_FACE);if(m.mat===7){gl.depthMask(true);gl.disable(gl.BLEND);} }
 if(!reflection)drawWorldHighlight();
}
function frame(t){ const dt=Math.min(0.05, (t-last)/1000 || 0); last=t; for(const id of doors){const d=doorState[id],v=d.open?1:0;d.v=Math.abs(v-d.v)<.002?v:d.v+(v-d.v)*Math.min(1,dt*6);}for(const [prop,key] of [['chair','chairAnim'],['wardrobe','wardrobeAnim'],['bed','bedAnim'],['angle','angleAnim'],['upper','upperAnim'],['bedUpper','bedUpperAnim']]){bState[key]+=((bState[prop]?1:0)-bState[key])*Math.min(1,dt*7);cState[key]+=((cState[prop]?1:0)-cState[key])*Math.min(1,dt*7);dState[key]+=((dState[prop]?1:0)-dState[key])*Math.min(1,dt*7);aState[key]+=((aState[prop]?1:0)-aState[key])*Math.min(1,dt*7);oppositeState[key]+=((oppositeState[prop]?1:0)-oppositeState[key])*Math.min(1,dt*7);}dState.deskAnim+=((dState.desk?1:0)-dState.deskAnim)*Math.min(1,dt*7);dState.trayAnim+=((dState.tray?1:0)-dState.trayAnim)*Math.min(1,dt*7);for(const k of ['desk','tray','corner','wardOther'])for(const s of [aState,oppositeState])s[k+'Anim']+=((s[k]?1:0)-s[k+'Anim'])*Math.min(1,dt*7);for(const s of [aState,oppositeState]){for(const k of ['linen','blackout','window']){const a=k+'Anim',v=(k==='window'?s.windowOpen:s[k])?1:0;s[a]=Math.abs(s[a]-v)<.002?v:s[a]+(v-s[a])*Math.min(1,dt*5);}for(const k of ['kitchenDrawer0','kitchenDrawer1','kitchenBin','kitchenTable','kitchenCutlery','kitchenFryerBasket','bathGlass','bathHamper','bathUpper','bathDoor']){const a=k+'Anim',v=(k==='bathDoor'?s.bathDoorOpen:k==='bathGlass'?s.bathGlassOpen:s[k])?1:0;s[a]=Math.abs(s[a]-v)<.002?v:s[a]+(v-s[a])*Math.min(1,dt*7);}for(const k of cabinetIds){const a='anim_'+k,v=s['door_'+k]?1:0;s[a]=Math.abs(s[a]-v)<.002?v:s[a]+(v-s[a])*Math.min(1,dt*7);}{const v=s.bathWCLid?1:0,a=s.bathWCLidAnim;s.bathWCLidAnim=Math.abs(a-v)<.002?v:a+(v-a)*Math.min(1,dt*(v?7:4));}s.bathFlushTime=Math.max(0,s.bathFlushTime-dt);s.bathFlush=s.bathFlushTime>0;s.dogPetLeft=Math.max(0,s.dogPetLeft-dt);s.dogTime+=dt;const active=s.dogPetLeft>0;s.dogWag=Math.sin(s.dogTime*(active?15:3))*(active?.72:.18);s.dogLook=Math.sin(s.dogTime*(active?4:1.1))*(active?.21:.08);}for(const k of ['dine','pantry'])cState[k+'Anim']+=((cState[k]?1:0)-cState[k+'Anim'])*Math.min(1,dt*7); chairAnim += ((opened?1:0)-chairAnim)*Math.min(1,dt*8); deskAnim += ((deskOpen?1:0)-deskAnim)*Math.min(1,dt*8); wardrobeAnim += ((wardrobeOpen?1:0)-wardrobeAnim)*Math.min(1,dt*8); tvUpperAnim += ((tvUpperOpen?1:0)-tvUpperAnim)*Math.min(1,dt*8); bedUpperAnim += ((bedUpperOpen?1:0)-bedUpperAnim)*Math.min(1,dt*8); bedBoxAnim += ((bedBoxOpen?1:0)-bedBoxAnim)*Math.min(1,dt*7); if(transition){ const k=Math.min(1,(t-transition.t)/700), s=k*k*(3-2*k); eye=transition.from.map((x,i)=>x+(transition.to[i]-x)*s); yaw=transition.y0+(transition.y1-transition.y0)*s; pitch=transition.p0+(transition.p1-transition.p0)*s; if(k===1) transition=null; }
  if(seatMotion){const k=Math.max(0,Math.min(1,(t-seatMotion.t)/550)),v=k*k*(3-2*k);eye=seatMotion.from.map((x,i)=>x+(seatMotion.to[i]-x)*v);yaw=seatMotion.y0+(seatMotion.y1-seatMotion.y0)*v;pitch=seatMotion.p0+(seatMotion.p1-seatMotion.p0)*v;if(k===1){seatMotion=null;updateToggleButtons();}}
  if(!officeSeated&&sofaSeated===null&&!seatMotion&&(keys.size||Math.abs(analogF)>0||Math.abs(analogR)>0) && !overview && overlay.classList.contains('hidden')){ if(eye[1]<1.2){const b=zone()==='B',z=eye[0]>1.8?.84:.58;eye=[eye[0]>1.8?2.13:1.52,STAND_EYE,b?END-z:z];}else eye[1]=STAND_EYE+jumpOffset; transition=null; auto=false; updateToggleButtons(); const f=(keys.has('f')?1:0)-(keys.has('b')?1:0)+analogF, r=(keys.has('r')?1:0)-(keys.has('l')?1:0)+analogR, len=Math.max(1,Math.hypot(f,r)); const dx=(Math.sin(yaw)*f-Math.cos(yaw)*r)*dt*WALK_SPEED/len, dz=(Math.cos(yaw)*f+Math.sin(yaw)*r)*dt*WALK_SPEED/len; if(clearPoint(eye[0]+dx,eye[2])) eye[0]+=dx; if(clearPoint(eye[0],eye[2]+dz)) eye[2]+=dz; }
  // Integrate vertical motion separately from the unchanged horizontal collision map.
  // 24 cm jump keeps a 183 cm character below ordinary 210 cm door lintels.
  if(jumping&&!overview&&overlay.classList.contains('hidden')){
    jumpOffset+=jumpVelocity*dt-.5*JUMP_GRAVITY*dt*dt;jumpVelocity-=JUMP_GRAVITY*dt;
    if(jumpOffset<=0&&jumpVelocity<0){cancelJump();updateToggleButtons();}
    else eye[1]=STAND_EYE+Math.max(0,jumpOffset);
  }
  const ratio=gl?Math.min(devicePixelRatio||1,touchOnly?1.25:1.5):Math.min(1,(touchOnly?420:600)/Math.max(canvas.clientWidth,canvas.clientHeight)), w=Math.round(canvas.clientWidth*ratio), h=Math.round(canvas.clientHeight*ratio); if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; }
  if(gl){ gl.viewport(0,0,w,h); gl.clearColor(night?0.13:0.62, night?0.14:0.63, night?0.15:0.60, 1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); }
  let e=eye, target=[eye[0]+Math.sin(yaw)*Math.cos(pitch), eye[1]+Math.sin(pitch), eye[2]+Math.cos(yaw)*Math.cos(pitch)];
  if(overview){ target=[WORLD_W/2,0.70,(D+END)/2]; e=[target[0]+zoom*Math.cos(orbitY)*Math.sin(orbit), target[1]+zoom*Math.sin(orbitY), target[2]+zoom*Math.cos(orbitY)*Math.cos(orbit)]; }
  const fov=overview ? Math.PI/3 : (w<h ? Math.PI*0.46 : Math.PI*0.39);
  tickHouse(dt);tickCometa(dt);refreshAim(t);
  mirrorReady=false;
  if(wantMirror(e,target)){
   const [me,mt]=mirrorCamera(e,target);
   if(gl&&prepareMirror(w,h)){
    gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFbo);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.viewport(0,0,mirrorW,mirrorH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    mirrorRendering=true;renderHouseGL(me,mt,fov,mirrorW,mirrorH,true);mirrorRendering=false;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.bindTexture(gl.TEXTURE_2D,mirrorTex);mirrorReady=true;
   }else if(!gl){
    mirrorRendering=true;renderSoftware(me,mt,fov,w,h);softMirrorImage=new Uint8ClampedArray(pixels.data);mirrorRendering=false;mirrorReady=true;
   }
  }
  if(gl){renderHouseGL(e,target,fov,w,h,false);}else{renderSoftware(e,target,fov,w,h);}
  drawLifeAvatar(t,fov);updateLifeHUD();updateHouseHUD();updateDoorUI();drawMap(); requestAnimationFrame(frame);
}
if(gl)canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const u=new URL(location.href);u.searchParams.set('render','2d');location.replace(u.href);},{once:true});
selectStop(0,false); updateToggleButtons(); openMenu(false); requestAnimationFrame(frame);
