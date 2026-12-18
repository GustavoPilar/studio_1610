'use strict';
// Studio 1610: original block-style first-person character, item inventory and arcade game.
// All item ownership is kept in the scene state. The hotbar stores only references.
const lifeSlots=Array(7).fill(null); // slot 0 = empty hands
let lifeSelected=0,lifeUIReady=false,lifeHUDSignature='',cometaTime=0;
const LIFE_NAMES=['frigideira pequena','frigideira grande','panela pequena','panela grande'];
function heldItem(){return lifeSlots[lifeSelected]||null;}
function lifeItemName(v){return !v?'Mão livre':v.type==='vessel'?LIFE_NAMES[v.id]:v.type==='prop'?HOUSE_PROPS[v.id].name:'Controle '+(v.id+1);}
function selectLifeSlot(n){
 if(!Number.isInteger(n)||n<0||n>6)return;
 lifeSelected=n;
 if(oppositeState.xboxGame&&heldItem()?.type!=='controller')stopCometa();
 clearHighlight();lastAimKey='';updateLifeHUD();
}
function addLifeItem(type,id){
 const already=lifeSlots.findIndex(v=>v?.type===type&&v.id===id);
 if(already>0){selectLifeSlot(already);return false;}
 const idx=lifeSlots.findIndex((v,i)=>i>0&&!v);
 if(idx<0){setDesc('Inventário cheio. Coloque ou devolva um item primeiro.');return false;}
 lifeSlots[idx]={type,id};selectLifeSlot(idx);return true;
}
function clearHeld(){
 lifeSlots[lifeSelected]=null;selectLifeSlot(0);
}
function takeVessel(i){
 const s=oppositeState,v=COOKWARE[i],key='kitchenVessel'+i,slot=s[key],drawer='kitchenDrawer'+v.drawer;
 if(slot===-2)return;
 if(slot===-1&&(!s[drawer]||s[drawer+'Anim']<.85)){setDesc('Abra totalmente o gavetão.');return;}
 if(slot>=0&&slot<2&&s['kitchenHob'+slot]){setDesc('Desligue a zona antes de pegar o utensílio.');return;}
 if(!addLifeItem('vessel',i))return;
 s[key]=-2;setDesc('Você pegou '+v.name+'. Aponte para um local de apoio.');
}
function placeVessel(slot){
 const item=heldItem(),s=oppositeState;if(item?.type!=='vessel')return;
 const i=item.id,v=COOKWARE[i],drawer='kitchenDrawer'+v.drawer;
 if(slot>=0&&COOKWARE.some((_,j)=>j!==i&&s['kitchenVessel'+j]===slot)){setDesc('Este lugar já está ocupado.');return;}
 if(slot>=0&&slot<2&&s['kitchenHob'+slot]){setDesc('Desligue a zona antes de colocar.');return;}
 if(slot===2&&HOUSE_PROPS.some((p,i)=>propSlot(i)===2)){setDesc('Retire o objeto da bancada primeiro.');return;}
 if(slot===2&&s.kitchenFryerAtCounter){setDesc('Guarde a Air Fryer primeiro.');return;}
 if(slot===3&&(!s.kitchenTable||s.kitchenTableAnim<.95)){setDesc('Abra a bancada auxiliar completamente.');return;}
 if(slot===-1&&(!s[drawer]||s[drawer+'Anim']<.85)){setDesc('Abra totalmente o gavetão correspondente.');return;}
 s['kitchenVessel'+i]=slot;if(slot===-1&&v.pot)s['kitchenVesselLid'+i]=true;
 clearHeld();setDesc(v.name+' '+(slot<0?'guardada':slot<2?'na zona '+(slot+1):slot===2?'na bancada':'na bancada auxiliar')+'.');
}
function takeController(i){
 const s=oppositeState;if(s['xboxController'+i+'Held'])return;
 if(!addLifeItem('controller',i))return;
 s['xboxController'+i+'Held']=true;setDesc('Controle '+(i+1)+' na mão. Sente-se no sofá para jogar.');
}
function returnController(){
 const v=heldItem();if(v?.type!=='controller')return;
 stopCometa();oppositeState['xboxController'+v.id+'Held']=false;clearHeld();setDesc('Controle devolvido à base.');
}
function stopCometa(){if(typeof oppositeState!=='undefined'){oppositeState.xboxGame=false;keys.clear();}cometaTime=0;}
function toggleCometa(){
 const s=oppositeState;
 if(s.xboxGame&&!s.gameOver){stopCometa();setDesc('Cometa pausado.');updateLifeHUD();return;}
 if(!s.xboxPower||s.tv!==1){showFeedback('Ligue o Xbox e a TV primeiro.');return;}
 if(heldItem()?.type!=='controller'){showFeedback('Selecione um controle no inventário.');return;}
 if(sofaSeated===null||seatMotion){showFeedback('Sente-se no sofá para jogar.');return;}
 s.xboxGame=true;s.gameBoard='.'.repeat(54);s.gameLane=4;s.gameScore=0;s.gameLives=3;s.gameOver=false;cometaTime=0;keys.clear();
 setDesc('Cometa: desvie dos meteoros e recolha estrelas.');updateLifeHUD();
}
function moveCometa(d){
 const s=oppositeState;if(s.xboxGame&&!s.gameOver)s.gameLane=Math.max(0,Math.min(8,s.gameLane+d));
}
function tickCometa(dt){
 const s=oppositeState;
 if(!s.xboxGame)return;
 if(!s.xboxPower||s.tv!==1||sofaSeated===null||heldItem()?.type!=='controller'||overview||!overlay.classList.contains('hidden')){stopCometa();return;}
 if(s.gameOver)return;
 cometaTime+=dt;
 if(cometaTime<Math.max(.24,.58-s.gameScore*.012))return;
 cometaTime=0;
 const row=Array(9).fill('.');
 const rock=Math.floor(Math.random()*9);row[rock]='r';
 let gem=(rock+1+Math.floor(Math.random()*8))%9;row[gem]='g';
 const next=row.join('')+s.gameBoard.slice(0,45);
 const bottom=next[45+s.gameLane];
 if(bottom==='g')s.gameScore++;if(bottom==='r')s.gameLives--;
 s.gameBoard=next;
 if(s.gameLives<=0)s.gameOver=true;
}
function updateLifeHUD(){
 const hud=document.getElementById('lifeHUD'),stats=document.getElementById('cometaHUD');
 if(!hud||!stats)return;
 if(!lifeUIReady){
  lifeUIReady=true;
  for(let i=0;i<7;i++){
   const button=document.getElementById('lifeSlot'+i);button.onclick=()=>selectLifeSlot(i);
  }
  document.getElementById('gameToggle').onclick=toggleCometa;
  document.getElementById('cometaLeft').onclick=()=>moveCometa(-1);
  document.getElementById('cometaRight').onclick=()=>moveCometa(1);
  document.getElementById('cometaStop').onclick=()=>{stopCometa();updateLifeHUD();};
 }
 const s=oppositeState,active=heldItem(),visible=!overview&&overlay.classList.contains('hidden');
 hud.hidden=!visible;stats.hidden=!visible||!s.xboxGame;
 const sig=[visible,lifeSelected,lifeSlots.map(v=>v?v.type+v.id:'-').join(','),s.xboxGame,s.gameScore,s.gameLives,s.gameOver,s.xboxPower,s.tv].join('|');
 if(sig===lifeHUDSignature)return;lifeHUDSignature=sig;
 for(let i=0;i<7;i++){
  const btn=document.getElementById('lifeSlot'+i),item=lifeSlots[i];
  btn.classList.toggle('chosen',i===lifeSelected);btn.classList.toggle('occupied',!!item);
  btn.setAttribute('aria-pressed',String(i===lifeSelected));btn.title=i===0?'Mão livre':item?lifeItemName(item):'Espaço vazio';
  btn.querySelector('.slotSymbol').textContent=i===0?'✋':item?(item.type==='controller'?'🎮':item.type==='prop'?HOUSE_PROPS[item.id].symbol:COOKWARE[item.id].pot?'🍲':'🍳'):'·';
 }
 document.getElementById('lifeHeld').textContent=lifeItemName(active);
 document.getElementById('gameToggle').hidden=active?.type!=='controller';
 document.getElementById('gameToggle').textContent=s.xboxGame&&!s.gameOver?'Pausar (G)':s.gameOver?'Reiniciar (G)':'Jogar (G)';
 document.getElementById('cometaScore').textContent=s.gameOver?'Fim · '+s.gameScore+' pontos':'Cometa · '+s.gameScore+' pts · '+s.gameLives+' vidas';
}
function drawLifeAvatar(t,fov){
 const layer=document.getElementById('avatarView');if(!layer)return;
 const visible=!overview&&overlay.classList.contains('hidden');
 layer.hidden=!visible;if(!visible)return;
 const ctx=layer.getContext('2d');if(!ctx)return;
 const w=Math.max(1,Math.round(canvas.clientWidth)),h=Math.max(1,Math.round(canvas.clientHeight));
 if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
 ctx.clearRect(0,0,w,h);
 const polys=[],f=h/(2*Math.tan(fov/2)),near=.085,nightScale=night?.72:1;
 const shade=(c,m)=>{const a=c.replace('#','');return 'rgb('+[0,2,4].map(i=>Math.round(Math.min(255,parseInt(a.slice(i,i+2),16)*m*nightScale))).join(',')+')';};
 const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const norm=a=>{let d=Math.hypot(...a)||1;return a.map(v=>v/d);};
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul3=(a,k)=>a.map(v=>v*k);
 function poly(p,color){
  let pts=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ai=a[2]>=near,bi=b[2]>=near;if(ai)pts.push(a);if(ai!==bi){const r=(near-a[2])/(b[2]-a[2]);pts.push(a.map((v,j)=>v+r*(b[j]-v)));}}
  if(pts.length<3)return;
  polys.push({p:pts,z:pts.reduce((sum,v)=>sum+v[2],0)/pts.length,color});
 }
 function prism(a,b,width,depth,color,transform=p=>p){
  const axis=norm(sub(b,a)),u=norm(cross3(axis,Math.abs(axis[2])>.92?[0,1,0]:[0,0,1])),v=norm(cross3(axis,u)),corners=[];
  for(const p of [a,b])for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])corners.push(transform(add(p,add(mul3(u,i*width/2),mul3(v,j*depth/2)))));
  const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
  for(let i=0;i<faces.length;i++){const p=faces[i].map(k=>corners[k]),n=norm(cross3(sub(p[1],p[0]),sub(p[2],p[0])));if(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]>0)continue;poly(p,shade(color,.72+.28*Math.max(0,-n[0]*.35+n[1]*.75-n[2]*.35)));}
 }
 function box3(x,y,z,wx,hy,dz,c){prism([x,y-hy/2,z],[x,y+hy/2,z],wx,dz,c);}
 const stand=sofaSeated===null&&!officeSeated,walking=stand&&(keys.size||Math.abs(analogF)+Math.abs(analogR)>.08),sway=walking?Math.sin(t*.010)*.026:Math.sin(t*.002)*.003;
 const item=heldItem(),controller=item?.type==='controller',vessel=item?.type==='vessel',prop=item?.type==='prop';
 const skin='#d3a17d',sleeve=HOUSE_CLOTHES.top[oppositeState.lifeTop].color,cuff=sleeve,pants=HOUSE_CLOTHES.bottom[oppositeState.lifeBottom].color,shoe=HOUSE_CLOTHES.shoe[oppositeState.lifeShoe].color;
 // Body is anchored to the character, not the view: looking down reveals legs and boots.
 if(pitch<-.38){
  const cp=Math.cos(pitch),sp=Math.sin(pitch);
  const transform=p=>[p[0],p[1]*cp-p[2]*sp,p[1]*sp+p[2]*cp];
  if(stand){
   // The eye is ahead of the torso; keep the upper body out of its own downward view.
   for(const sign of [-1,1]){
    const step=walking?Math.sin(t*.010+sign*Math.PI/2)*.13:0;
    prism([sign*.097,-.88,-.035],[sign*.097,-1.54,.17+step],.155,.15,pants,transform);
    prism([sign*.097,-1.62,.08+step],[sign*.097,-1.62,.40+step],.17,.14,shoe,transform);
   }
  }else{
   for(const sign of [-1,1]){
    prism([sign*.11,-.58,.02],[sign*.11,-.65,.43],.17,.20,pants,transform);
    prism([sign*.11,-.65,.43],[sign*.11,-1.08,.46],.16,.16,pants,transform);
    prism([sign*.11,-1.13,.40],[sign*.11,-1.13,.63],.17,.12,shoe,transform);
   }
  }
 }
 const sideScale=Math.min(1,w/h*1.18);
 const arm=(sign,hx,hy,hz)=>{
  const shoulder=[sign*.46*sideScale,-.53,.18],elbow=[sign*.36*sideScale,-.42+sway*sign,.42],wrist=[hx,hy-.045,hz-.085],hand=[hx,hy,hz];
  prism(shoulder,elbow,.14,.15,sleeve);prism(elbow,add(elbow,mul3(sub(wrist,elbow),.30)),.133,.139,cuff);
  prism(add(elbow,mul3(sub(wrist,elbow),.28)),wrist,.116,.119,skin);prism(wrist,hand,.126,.13,skin);
 };
 if(controller){
  const handX=.139*sideScale,hy=-.31+sway*.25,hz=.69;
  arm(-1,-handX,hy,hz);arm(1,handX,hy,hz);
  const cY=hy+.078,cz=hz+.015;
  box3(0,cY,cz,.236*sideScale,.078,.105,'#eeeef0');
  for(const sign of [-1,1])box3(sign*.101*sideScale,cY-.045,cz-.045,.072*sideScale,.12,.09,'#d8d9dc');
  box3(-.070*sideScale,cY+.046,cz-.018,.037,.019,.036,'#30363a');
  box3(.030*sideScale,cY+.046,cz-.042,.033,.018,.034,'#30363a');
  for(const [dx,dz,color] of [[.076,.012,'#87b76c'],[.046,.033,'#dbab4d'],[.100,.034,'#ba6d69'],[.076,.054,'#659bcf']])box3(dx*sideScale,cY+.043,cz+dz,.017,.009,.017,color);
  box3(-.045*sideScale,cY+.044,cz+.038,.048,.007,.013,'#41494b');box3(-.045*sideScale,cY+.046,cz+.038,.013,.008,.048,'#41494b');
 }else{
  const hx=(vessel||prop ? .28 : .36)*sideScale,hy=-.27+sway,hz=.76;
  arm(1,hx,hy,hz);
  if(prop){
   const group='B:houseProp'+item.id,bb=groupBounds(group);if(bb){const center=bb.lo.map((v,i)=>(v+bb.hi[i])/2),scale=Math.min(1.7,.22/Math.max(...bb.hi.map((v,i)=>v-bb.lo[i]))),map=p=>[hx+(p[0]-center[0])*scale,hy+.11+(p[1]-center[1])*scale,hz+.065+(p[2]-center[2])*scale];for(const m of meshes){if(m.group!==group)continue;const d=m.pickData,hex='#'+m.col.map(a=>Math.round(a*255).toString(16).padStart(2,'0')).join('');for(let j=0;j<d.length;j+=24){const p=[map(d.slice(j,j+3)),map(d.slice(j+8,j+11)),map(d.slice(j+16,j+19))],n=norm(cross3(sub(p[1],p[0]),sub(p[2],p[0])));if(dot(n,p[0])>0)continue;poly(p,shade(hex,.8+.2*Math.abs(n[1])));}}}
  }
  if(vessel){
   // Render the same cookware geometry in the hand, in camera-space; no world duplicate.
   const i=item.id,base='B:kitchenVessel'+i+'0',cx=hx-.040,cy=hy+.025,cz=hz+.095;
   const map=p=>[cx+(p[2]-(END-HOB_Z))*1.12,cy+(p[1]-.970),cz+(p[0]-HOB_X[0])*1.12];
   for(const m of meshes){if(!m.group.startsWith(base))continue;if(m.group.endsWith('Lid')&&!oppositeState['kitchenVesselLid'+i])continue;
    const d=m.pickData,hex='#'+m.col.map(a=>Math.round(a*255).toString(16).padStart(2,'0')).join('');
    for(let j=0;j<d.length;j+=24){const p=[map(d.slice(j,j+3)),map(d.slice(j+8,j+11)),map(d.slice(j+16,j+19))],n=norm(cross3(sub(p[1],p[0]),sub(p[2],p[0])));
     // Mapping reverses winding. Cull the far-facing triangles accordingly.
     if(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]<0)continue;
     poly(p,shade(hex,.82+.18*Math.abs(n[1])));
    }
   }
  }
 }
 polys.sort((a,b)=>b.z-a.z);
 for(const face of polys){ctx.beginPath();for(let i=0;i<face.p.length;i++){const p=face.p[i],x=w/2+p[0]*f/p[2],y=h/2-p[1]*f/p[2];if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.fillStyle=face.color;ctx.fill();}
}
