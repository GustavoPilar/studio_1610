'use strict';
// Wardrobe, household interactions, independent characters and shared planar reflection.
const HOUSE_CLOTHES={
 top:[{name:'camiseta terracota',color:'#a25b41'},{name:'camiseta azul',color:'#2c82b5'},{name:'camiseta branca',color:'#e9e6df'},{name:'camiseta preta',color:'#34383a'}],
 bottom:[{name:'calça grafite',color:'#37474a'},{name:'jeans azul',color:'#465e7b'},{name:'calça bege',color:'#b29a7d'}],
 shoe:[{name:'sapatos marrons',color:'#37302c'},{name:'tênis branco',color:'#e0ded6'}]
};
const HOUSE_PROPS=[
 {name:'Prato',symbol:'🍽️',room:'kitchen',use:'Usou o prato para servir a refeição.'},
 {name:'Caneca',symbol:'☕',room:'kitchen',surface:'kitchenCounter',use:'Bebeu na caneca.'},
 {name:'Colher',symbol:'🥄',room:'kitchen',use:'Usou a colher para misturar.'},
 {name:'Suco',symbol:'🧃',room:'kitchen',surface:'kitchenCounter',use:'Tomou um pouco de suco.'},
 {name:'Shampoo',symbol:'🧴',room:'bath',use:'Usou shampoo no banho.'},
 {name:'Escova de dentes',symbol:'🪥',room:'bath',use:'Escovou os dentes.'},
 {name:'Sabonete líquido',symbol:'🧼',room:'bath',use:'Lavou as mãos.'},
 {name:'Controle remoto',symbol:'📺',room:'living',use:'Alternou a TV.'},
 {name:'Caderno',symbol:'📓',room:'office',use:'Fez uma anotação no caderno.'},
 {name:'Bolinha do cachorro',symbol:'🎾',room:'bedroom',use:'Brincou com o salsichinha.'},
 {name:'Toalha',symbol:'🧺',room:'bath',use:'Usou a toalha para se secar.'},
 {name:'Shampoo superior',symbol:'🧴',room:'bath',use:'Usou shampoo no banho.'}
];
let mirrorRendering=false,mirrorReady=false,softMirrorImage=null,houseHudKey='',houseUIReady=false;
const MIRROR_PLANE=.4915, MIRROR_CLIP=.504;
function propSlot(i){return +(oppositeState.houseProps[i]||0);}
function setPropSlot(i,n){const a=oppositeState.houseProps.split('');a[i]=String(n);oppositeState.houseProps=a.join('');lastAimKey='';}
function propHomeOpen(i){
 const s=oppositeState;
 if(i===1)return s.anim_kitchenCab1>.85;
 if(i===2)return s.kitchenCutleryAnim>.85;
 if(i===3)return s.anim_kitchenFridgeLower>.85;
 if(i===10)return s.bathUpperAnim>.85;
 return true;
}
function takeHouseProp(i){
 if(propSlot(i)===1)return;
 if(propSlot(i)===0&&!propHomeOpen(i)){setDesc('Abra completamente o compartimento primeiro.');return;}
 if(!addLifeItem('prop',i))return;
 setPropSlot(i,1);setDesc('Pegou '+HOUSE_PROPS[i].name+'. U usa · R devolve ao local original.');
}
function inHouseRoom(room){if(zone()!=='B')return false;const z=END-eye[2],x=eye[0];return room==='kitchen'?x>1.85&&z>2.48:room==='bath'?x<1.83&&z>2.935:room==='office'?x>1.83&&z<.85:room==='living'?x>1.83&&z<2.55: x<1.83&&z<2.935;}
function useHouseProp(){
 const v=heldItem(),s=oppositeState;if(v?.type!=='prop'){showFeedback('Selecione um objeto utilizável no inventário.');return;}
 const p=HOUSE_PROPS[v.id];if(!inHouseRoom(p.room)){showFeedback('Use '+p.name+' no ambiente correspondente.');return;}
 if((v.id===4||v.id===11)&&!s.bathShower){showFeedback('Ligue o chuveiro primeiro.');return;}
 if((v.id===5||v.id===6)&&!s.bathTap){showFeedback('Abra a torneira do banheiro primeiro.');return;}
 if(v.id===7)toggleTV();
 if(v.id===9){s.dogPlay=5;s.dogWait=0;s.dogTask=1;}
 s.houseUses++;setDesc(p.use);showFeedback(p.use,1800);
}
function returnHouseProp(){
 const v=heldItem();if(v?.type!=='prop'){showFeedback('Selecione um objeto para devolver.');return;}
 const b=groupBounds('B:houseProp'+v.id);if(!b||zone()!=='B'||Math.hypot(eye[0]-(b.lo[0]+b.hi[0])/2,eye[2]-(b.lo[2]+b.hi[2])/2)>1.35){showFeedback('Aproxime-se do local original de '+HOUSE_PROPS[v.id].name+'.');return;}
 if(!propHomeOpen(v.id)){showFeedback('Abra o compartimento original primeiro.');return;}
 setPropSlot(v.id,0);clearHeld();showFeedback('Objeto devolvido ao local original.');
}
function placeHouseProp(){
 const v=heldItem(),s=oppositeState;if(v?.type!=='prop'||!HOUSE_PROPS[v.id].surface)return;
 if(s.kitchenFryerAtCounter||COOKWARE.some((_,i)=>s['kitchenVessel'+i]===2)||HOUSE_PROPS.some((p,i)=>propSlot(i)===2)){setDesc('A bancada de preparo está ocupada.');return;}
 setPropSlot(v.id,2);clearHeld();setDesc('Objeto colocado na bancada.');
}
function houseAction(k,s,make){
 const clothing=/^wardCloth([TBS])(\d)$/.exec(k);
 if(clothing){const key=({T:'top',B:'bottom',S:'shoe'})[clothing[1]],i=+clothing[2],prop=({top:'lifeTop',bottom:'lifeBottom',shoe:'lifeShoe'})[key];
  return make(k,'Vestir '+HOUSE_CLOTHES[key][i].name,()=>{
   const left=key!=='bottom',opened=left?s.wardrobeAnim>.88:s.wardOtherAnim>.88;
   if(!opened){setDesc('Abra a folha correspondente do roupeiro.');return;}
   s[prop]=i;setDesc('Vestindo '+HOUSE_CLOTHES[key][i].name+'.');
  });
 }
 if(k==='wardMirror0'||k==='wardMirror1'){
  const p=k==='wardMirror0'?'wardrobe':'wardOther',other=p==='wardrobe'?'wardOther':'wardrobe';
  return make(k,s[p]?'Fechar porta espelhada':'Abrir porta espelhada',()=>{s[p]=!s[p];if(s[p])s[other]=false;updateToggleButtons();});
 }
 const prop=/^houseProp(\d+)$/.exec(k);if(prop){const i=+prop[1];return make(k,'Pegar '+HOUSE_PROPS[i].name,()=>takeHouseProp(i));}
 const v=heldItem();if(v?.type==='prop'&&HOUSE_PROPS[v.id].surface===k)return make('placeProp','Colocar '+HOUSE_PROPS[v.id].name+' na bancada',placeHouseProp);
 if(k.startsWith('lifePartner'))return make('partner','Conversar',()=>{s.partnerGreeting=3;s.partnerWait=3;setDesc('Ela sorriu e cumprimentou você.');});
 if(k==='keyboard'||k==='mouse')return make('pcInput',k==='keyboard'?'Digitar no teclado':'Usar mouse',()=>{if(!s.monitor||!s.pcOn){setDesc('Ligue o PC e o monitor primeiro.');return;}s.houseUses++;setDesc(k==='keyboard'?'Digitou no computador.':'Usou o mouse.');});
 if(k==='bathBin')return make(k,'Usar lixeira',()=>{s.houseUses++;setDesc('Usou a lixeira do banheiro.');});
 if(k==='bathBrush')return make(k,'Limpar vaso',()=>{s.houseUses++;setDesc('Limpou o vaso sanitário.');});
 if(k==='bedsideNiche')return make(k,'Descansar',()=>{s.houseRest++;setDesc('Fez uma pausa para descansar.');});
 if(k==='mediaPhoto'||k==='mediaPhotoTop'||k==='mediaPhotoBottom')return make(k,'Observar quadro',()=>{setDesc('Observou a decoração da sala.');});
 return null;
}
function houseHidden(g){
 if(!g.startsWith('B:'))return false;const k=g.slice(2),s=oppositeState;
 if(k.startsWith('wardMirror'))return mirrorRendering;
 if(k.startsWith('lifeAvatar')){
  if(!mirrorRendering)return true;
  const m=/^lifeAvatar(Top|ArmL|ArmR|Bottom|LegL|LegR|ShoeL|ShoeR)(\d)$/.exec(k);
  if(m){const prop=/^(Top|Arm)/.test(m[1])?'lifeTop':/^(Bottom|Leg)/.test(m[1])?'lifeBottom':'lifeShoe';return +m[2]!==s[prop];}
 }
 const c=/^wardCloth([TBS])(\d)$/.exec(k);if(c)return +c[2]===s[({T:'lifeTop',B:'lifeBottom',S:'lifeShoe'})[c[1]]];
 const p=/^houseProp(\d+)$/.exec(k);if(p)return propSlot(+p[1])===1;
 return false;
}
function housePose(k,s,b){
 if(k==='wardMirror0')return {x:0,z:0,a:0,dz:.465*s.wardrobeAnim};
 if(k==='wardMirror1')return {x:0,z:0,a:0,dz:-.465*s.wardOtherAnim};
 if(k.startsWith('lifeAvatar'))return {x:0,z:0,a:Math.PI-yaw,dx:eye[0],dy:Math.max(0,eye[1]-STAND_EYE),dz:END-eye[2]};
 if(k.startsWith('lifePartner')){
  const side=/[LR]0$/.exec(k)?.[0]?.[0]==='L'?-1:1;
  const swing=/Arm/.test(k)?-.06*Math.sin(s.partnerStep)*side:/Leg|Shoe/.test(k)?.055*Math.sin(s.partnerStep)*side:0;
  const gesture=/ArmR/.test(k)&&(s.partnerWait>0||s.partnerGreeting>0)?Math.sin(s.dogTime*4)*.025+.055:0;
  return {x:0,z:0,a:s.partnerHeading,dx:s.partnerX+Math.sin(s.partnerHeading)*(swing+gesture),dz:s.partnerZ+Math.cos(s.partnerHeading)*(swing+gesture),dy:/Shoe|Leg/.test(k)?Math.max(0,swing*.32):0};
 }
 if(/^dog(?:Body|Head|Tail|Collar)$/.test(k)){
  const wig=k==='dogTail'?s.dogWag:k==='dogHead'?s.dogLook:0,pivot=k==='dogTail'?.30:k==='dogHead'?.59:.46,delta=pivot-.46,c=Math.cos(s.dogHeading),sn=Math.sin(s.dogHeading),ax=-Math.sin(wig)*delta,az=(1-Math.cos(wig))*delta;
  return {x:1.08,z:.46,a:s.dogHeading+wig,dx:s.dogX-1.08+c*ax+sn*az,dz:s.dogZ-.46-sn*ax+c*az,dy:s.dogPlay>0?Math.max(0,.018*Math.sin(s.dogTime*10)):Math.max(0,.006*Math.sin(s.dogStep))};
 }
 const p=/^houseProp(\d+)$/.exec(k);
 if(p){const i=+p[1];if(propSlot(i)===2){const bb=groupBounds('B:'+k);if(bb)return {x:0,z:0,a:0,dx:3.24-(bb.lo[0]+bb.hi[0])/2,dy:.953-bb.lo[1],dz:3.13-(END-(bb.lo[2]+bb.hi[2])/2)};}
  if(i===2)return {x:0,z:0,a:0,dx:-.34*s.kitchenCutleryAnim};
 }
 return null;
}
// Ordered waypoints in local plan coordinates, walking in the clear aisle.
const PARTNER_ROUTE=[
 [1.00,.58,3.0,'Organizando roupas'],[1.58,.58,.7,'Caminhando'],[2.16,.57,1.5,'Olhando o escritório'],[2.20,1.05,.5,'Caminhando'],[2.20,2.12,2.8,'Passeando pela sala'],[2.20,3.48,4,'Preparando algo na cozinha'],[2.20,2.10,.6,'Caminhando'],[2.20,.58,.6,'Caminhando'],[1.55,.58,.4,'Caminhando']
];
const DOG_ROUTE=[[.84,.40,2],[1.28,.52,1],[1.57,.39,2],[1.45,.76,2],[.88,.68,3]];
function moveHouseActor(prefix,route,dt,speed){
 const s=oppositeState,step=prefix+'Step',idx=prefix+'Task',wait=prefix+'Wait',x=prefix+'X',z=prefix+'Z',heading=prefix+'Heading';
 if(s[wait]>0){s[wait]=Math.max(0,s[wait]-dt);s[step]*=.80;return;}
 const target=route[s[idx]%route.length],dx=target[0]-s[x],dz=target[1]-s[z],d=Math.hypot(dx,dz);
 if(d<.055){s[wait]=target[2];s[idx]=(s[idx]+1)%route.length;return;}
 const dir=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(dir-s[heading]),Math.cos(dir-s[heading]));s[heading]+=diff*Math.min(1,dt*8);
 const f=Math.min(d,speed*dt)/d,nx=s[x]+dx*f,nz=s[z]+dz*f;
 // Let the player pass, without trapping them with a moving collision body.
 if(Math.hypot(eye[0]-nx,END-eye[2]-nz)<(prefix==='partner'?.36:.20)){s[step]*=.8;return;}
 if(!clearD(nx,nz,s)){s[wait]=.7;return;}
 if(prefix==='dog'&&Math.hypot(nx-s.partnerX,nz-s.partnerZ)<.19){s[wait]=.6;return;}
 s[x]=nx;s[z]=nz;s[step]+=dt*9;
}
function tickHouse(dt){
 if(!overlay.classList.contains('hidden')||overview)return;const s=oppositeState;
 s.partnerGreeting=Math.max(0,s.partnerGreeting-dt);s.dogPlay=Math.max(0,s.dogPlay-dt);
 moveHouseActor('partner',PARTNER_ROUTE,dt,.37);
 if(!s.dogPetLeft)moveHouseActor('dog',DOG_ROUTE,dt,s.dogPlay>0?.62:.36);
}
function updateHouseHUD(){
 const box=document.getElementById('houseActions');if(!box)return;
 if(!houseUIReady){houseUIReady=true;document.getElementById('houseUse').onclick=useHouseProp;document.getElementById('houseReturn').onclick=returnHouseProp;}
 const v=heldItem(),visible=!overview&&overlay.classList.contains('hidden')&&v?.type==='prop';
 box.hidden=!visible;
 const k=[visible,v?.id,oppositeState.lifeTop,oppositeState.lifeBottom,oppositeState.lifeShoe].join('|');if(k===houseHudKey)return;houseHudKey=k;
 if(visible)document.getElementById('houseUse').textContent='Usar (U)';
}
function wantMirror(e,target){
 if(overview||e[0]<.54||e[0]>2.1||END-e[2]>1.8||END-e[2]<-.2)return false;
 return target[0]<e[0]+.12;
}
function mirrorCamera(e,target){return [[2*MIRROR_PLANE-e[0],e[1],e[2]],[2*MIRROR_PLANE-target[0],target[1],target[2]]];}
function clipMirrorWorld(p){
 const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ai=a[0]>=MIRROR_CLIP,bi=b[0]>=MIRROR_CLIP;if(ai)out.push(a);if(ai!==bi){const t=(MIRROR_CLIP-a[0])/(b[0]-a[0]);out.push(a.map((v,j)=>v+t*(b[j]-v)));}}return out;
}
let mirrorFbo=null,mirrorTex=null,mirrorDepth=null,mirrorW=0,mirrorH=0;
function prepareMirror(w,h){
 const ratio=Math.min(1,700/Math.max(w,h)),rw=Math.max(1,Math.round(w*ratio)),rh=Math.max(1,Math.round(h*ratio));
 if(mirrorFbo&&rw===mirrorW&&rh===mirrorH)return true;
 if(!mirrorFbo){mirrorFbo=gl.createFramebuffer();mirrorTex=gl.createTexture();mirrorDepth=gl.createRenderbuffer();}
 mirrorW=rw;mirrorH=rh;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mirrorTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorTex,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth);
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);if(!ok){mirrorW=0;mirrorH=0;}return ok;
}
