import * as T from 'three';
import {io} from 'socket.io-client';
import {Sky} from 'three/addons/objects/Sky.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {buildHouse,colliders,solids,doors,ponds} from './house.js';
const $=id=>document.getElementById(id);
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.7;document.body.append(ren.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,500);
const sunDir=new T.Vector3(.4,.7,.55).normalize();
const sky=new Sky();sky.scale.setScalar(400);const u=sky.material.uniforms;u.sunPosition.value.copy(sunDir);u.turbidity.value=3;u.rayleigh.value=1.2;
const envScene=new T.Scene();envScene.add(sky);scene.environment=new T.PMREMGenerator(ren).fromScene(envScene).texture;scene.environmentIntensity=.5;scene.add(sky);
const sun=new T.DirectionalLight(0xfff0d8,2.2);sun.position.copy(sunDir).multiplyScalar(30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18});sun.shadow.normalBias=.03;scene.add(sun);
buildHouse(scene);
// dust particles
const pts=new Float32Array(900).map((_,i)=>i%3===1?Math.random()*2.5:(Math.random()-.5)*24);
const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pts,3)),new T.PointsMaterial({color:0xfff2c0,size:.025,transparent:true,opacity:.6}));scene.add(dust);
const comp=new EffectComposer(ren);comp.addPass(new RenderPass(scene,cam));const ao=new GTAOPass(scene,cam,1,1);comp.addPass(ao);
comp.addPass(new UnrealBloomPass(new T.Vector2(1,1),.25,.4,.95));comp.addPass(new OutputPass());
comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=texture2D(tDiffuse,v).rgb;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.18);c*=1.-.35*pow(length(v-.5),2.);gl_FragColor=vec4(c,1.);}'}));
const resize=()=>{ren.setSize(innerWidth,innerHeight);comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
// Original procedural 3D anime chibi cast (not franchise character replicas).
const AVATAR_COLORS=[0x39a9d2,0xe6b34e,0xe98e9c,0x55a879,0x9875bd];
function chibi(slot){
 const g=new T.Group(),shirt=AVATAR_COLORS[slot],skin=0xffd7bd;
 const part=(geo,color,x,y,z,roughness=.62,metalness=0)=>{const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness,metalness}));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh};
 const sphere=r=>new T.SphereGeometry(r,24,18),capsule=(r,l)=>new T.CapsuleGeometry(r,l,5,12);
 if(slot===0){
  // Blue Helper Bot: round original robot mascot, antenna and glowing chest display.
  part(sphere(.38),0x37a9d2,0,1.08,0,.38,.18);
  part(new T.CylinderGeometry(.23,.28,.43,24),0x2387b6,0,.58,0,.42,.22);
  part(sphere(.255),0xf4f5ee,0,1.02,.255,.28);
  for(const x of [-.105,.105]){part(sphere(.065),0x172b40,x,1.09,.47,.22);part(sphere(.026),0xffffff,x-.015,1.115,.525,.18)}
  part(new T.BoxGeometry(.2,.12,.035),0x123b56,0,.59,.27,.3);
  part(new T.BoxGeometry(.11,.045,.025),0x8de5e9,0,.6,.293,.25);
  part(capsule(.055,.19),0x2387b6,0,1.53,0,.4,.3);part(sphere(.075),0xf2c65e,0,1.66,0,.3,.25);
 }else{
  part(capsule(slot===3?.25:.205,.22),shirt,0,.58,0);
  part(sphere(.31),skin,0,1.08,0,.72);
  if(slot===1){part(sphere(.32),0x252329,0,1.25,-.025);part(new T.SphereGeometry(.28,20,12,0,Math.PI*2,0,Math.PI/2),0x252329,0,1.2,.02)}
  if(slot===2){part(sphere(.34),0x3a2528,0,1.25,-.045);part(capsule(.075,.35),0x3a2528,-.29,.94,0);part(capsule(.075,.35),0x3a2528,.29,.94,0)}
  if(slot===3){part(sphere(.34),0x24252a,0,1.27,-.035);part(new T.BoxGeometry(.46,.12,.18),0x24252a,0,1.32,.13)}
  if(slot===4){part(sphere(.32),0x443044,0,1.25,-.04);part(new T.ConeGeometry(.15,.28,8),0x443044,.2,1.37,.02)}
  for(const side of [-1,1]){
   part(sphere(.043),0x25252b,side*.105,1.08,.285,.22);part(sphere(.014),0xffffff,side*.09,1.095,.32,.18);
   part(capsule(.075,.18),0x33445a,side*.12,.18,0);part(capsule(.085,.2),shirt,side*.285,.62,0).rotation.z=side*.48;
  }
  part(new T.BoxGeometry(.12,.025,.02),0x9a514d,0,.94,.294);
  if(slot===1)part(new T.BoxGeometry(.12,.035,.035),0xf4d27c,0,.73,.22);
  if(slot===2)part(sphere(.075),0xf6d5df,0,1.49,0);
  if(slot===3)part(new T.BoxGeometry(.18,.12,.06),0x314a3c,0,.59,.2);
  if(slot===4)part(new T.BoxGeometry(.22,.07,.08),0xeee1c8,0,1.43,.03);
 }
 for(const side of [-1,1]){part(capsule(.075,.2),slot===0?0x176b91:0x34445b,side*.12,.17,.015);if(slot===0)part(sphere(.09),0x2a8eb8,side*.3,.62,0)}
 scene.add(g);return g;
}

// Household prop disguises are lightweight Three.js meshes shared by local and remote players.
const disguiseKinds=['plant','book','lamp','box','stool'];
const disguiseLabels={plant:'Potted plant',book:'Stack of books',lamp:'Table lamp',box:'Cardboard box',stool:'Wooden stool'};
function makeDisguise(kind){
 const g=new T.Group();
 const mat=(color,roughness=.8)=>new T.MeshStandardMaterial({color,roughness});
 const add=(geo,color,x,y,z)=>{const o=new T.Mesh(geo,mat(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
 if(kind==='plant'){
  add(new T.CylinderGeometry(.2,.15,.35,12),0xb96f45,0,.18,0);
  add(new T.CylinderGeometry(.16,.19,.05,12),0x70452f,0,.37,0);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=add(new T.SphereGeometry(.12,10,8),i%2?0x4b9255:0x6aaa60,Math.cos(a)*.16,.62+(i%3)*.08,Math.sin(a)*.16);leaf.scale.set(.65,1.6,.65);leaf.rotation.z=-Math.cos(a)*.5}
 }else if(kind==='book'){
  for(let i=0;i<3;i++){const b=add(new T.BoxGeometry(.48,.12,.34),[0x9c4e43,0x3f718d,0xd4a64c][i],0,.08+i*.12,0);b.rotation.y=(i-1)*.12}
 }else if(kind==='lamp'){
  add(new T.CylinderGeometry(.18,.2,.08,16),0x6e5140,0,.04,0);
  add(new T.CylinderGeometry(.035,.045,.48,12),0xb78a50,0,.31,0);
  add(new T.CylinderGeometry(.07,.23,.27,16,1,true),0xf1d7a0,0,.66,0);
  add(new T.SphereGeometry(.055,12,8),0xffe8a8,0,.52,0);
 }else if(kind==='box'){
  add(new T.BoxGeometry(.52,.48,.48),0xb98a53,0,.24,0);
  add(new T.BoxGeometry(.09,.49,.49),0xd0a36a,0,.24,.002);
  add(new T.BoxGeometry(.54,.035,.49),0x9b7043,0,.49,0);
 }else{
  add(new T.CylinderGeometry(.25,.25,.12,16),0x986b48,0,.52,0);
  for(const x of [-.17,.17])for(const z of [-.17,.17])add(new T.CylinderGeometry(.035,.045,.48,8),0x765038,x,.24,z);
 }
 g.userData.kind=kind;return g;
}
function setPlayerDisguise(record,kind){
 if(record.g)scene.remove(record.g);
 if(record.prop)scene.remove(record.prop);
 record.disguise=kind||null;
 if(kind){record.prop=makeDisguise(kind);scene.add(record.prop);record.g=null}
 else{record.g=chibi(record.slot??0);scene.add(record.g);record.prop=null}
}
let ownProp=null,ownDisguise=null,disguiseIndex=0;
function updateOwnDisguise(kind){
 ownDisguise=kind||null;
 if(ownProp)scene.remove(ownProp);
 ownProp=kind?makeDisguise(kind):null;
 if(ownProp)scene.add(ownProp);
 avatar.visible=!kind&&cameraMode==='third';
}
function cycleDisguise(){
 const state=round.players.find(p=>p.id===socket.id);
 if(!room||localSolo||round.phase!=='playing'||state?.role!=='hider'||state?.caught){showToast('Disguise sirf active Hider use kar sakta hai');return}
 disguiseIndex=(disguiseIndex+1)%disguiseKinds.length;
 socket.emit('transform',disguiseKinds[disguiseIndex]);
 showToast('Disguise: '+disguiseLabels[disguiseKinds[disguiseIndex]]+' · F se badlo');
}

const socket=io(import.meta.env.VITE_SERVER_URL||undefined),others=new Map(),me={x:-2,y:0,z:10,r:Math.PI,vy:0},keys={};
let room=null,myName='',avatar=chibi(0),yaw=0,pitch=.35,paused=false,slot=0,cameraMode='third',localSolo=false,bot=null,soloEnds=0,soloCaught=false;
const characterNames=['Blue Helper Bot','Bookish Kid','Gentle Friend','Strong Pal','Clever Pal'];
let selected=0;
let round={phase:'lobby',endsAt:0,roundNo:0,players:[]};
const cards=[...document.querySelectorAll('.character')];
let occupiedSlots=new Set();
function refreshCards(){cards.forEach((c,i)=>{c.classList.toggle('selected',i===selected);c.classList.toggle('taken',occupiedSlots.has(i));c.disabled=occupiedSlots.has(i);c.setAttribute('aria-pressed',String(i===selected));});$('picked').textContent=characterNames[selected]+(occupiedSlots.has(selected)?' · occupied':' chuna');}
cards.forEach((c,i)=>c.onclick=()=>{if(c.classList.contains('taken'))return;selected=i;refreshCards()});
const done=res=>{if(!res.ok){$('msg').textContent=res.error;room=null;$('menu').hidden=false;if(res.taken)occupiedSlots=new Set(res.taken);refreshCards();return}localSolo=false;room=res.code;$('menu').hidden=true;$('hud').hidden=$('room').hidden=$('viewmode').hidden=false;$('playhint').hidden=false;$('room').textContent='ROOM · '+room;updateCameraLabel()};
$('create').onclick=()=>{myName=$('name').value||'Player';socket.emit('create',myName,selected,done)};
$('join').onclick=()=>{myName=$('name').value||'Player';socket.emit('join',$('code').value,myName,selected,done)};
$('solo').onclick=()=>{localSolo=true;myName=$('name').value||'Player';room='SOLO';slot=selected;scene.remove(avatar);avatar=chibi(slot);me.x=-2;me.y=0;me.z=10;me.r=Math.PI;soloCaught=false;soloEnds=Date.now()+90000;const botSlot=(selected+1)%characterNames.length;bot={g:chibi(botSlot),x:4.4,z:5.6,r:Math.PI,speed:3};scene.remove(bot.g);scene.add(bot.g);bot.g.position.set(bot.x,0,bot.z);$('menu').hidden=true;$('hud').hidden=$('room').hidden=$('viewmode').hidden=false;$('playhint').hidden=false;$('room').textContent='SOLO · BOT SEEKER';$('hud').replaceChildren(...['Solo round · 90s','BOT SEEKER · Human speed','Bot: '+characterNames[botSlot]].map(t=>Object.assign(document.createElement('div'),{textContent:t})));updateCameraLabel();showToast('Solo round shuru · bot se bachkar raho')};
socket.on('connect',()=>{if(room)socket.emit('join',room,myName,selected,done)});
socket.on('connect_error',()=>$('msg').textContent='Server se connect nahi ho pa raha');
socket.on('disconnect',()=>$('room').textContent='Reconnecting…');
socket.on('players',list=>{occupiedSlots=new Set(list.filter(p=>p.id!==socket.id).map(p=>p.slot));refreshCards();const ids=new Set(list.map(p=>p.id));
 for(const [id,o] of others)if(!ids.has(id)){scene.remove(o.g);others.delete(id)}
 for(const p of list){
  if(p.id===socket.id){if(p.slot!==slot){scene.remove(avatar);avatar=chibi(slot=p.slot)}Object.assign(me,{x:p.x,z:p.z});if(p.disguise!==ownDisguise)updateOwnDisguise(p.disguise)}
  else if(!others.has(p.id)){const record={g:null,prop:null,p,slot:p.slot,disguise:null};setPlayerDisguise(record,p.disguise);others.set(p.id,record)}
  else{const o=others.get(p.id);o.p=p;o.slot=p.slot;if(p.disguise!==o.disguise)setPlayerDisguise(o,p.disguise)}
 }
 $('hud').replaceChildren(...['Players '+list.length+'/5',...list.map(p=>'● '+p.name+' · '+characterNames[p.slot]+(p.id===socket.id?' (aap)':''))].map(t=>Object.assign(document.createElement('div'),{textContent:t})));renderRound() });
socket.on('moved',p=>{const o=others.get(p.id);if(o){o.p=p;if(p.disguise!==o.disguise)setPlayerDisguise(o,p.disguise)}});
socket.on('disguise',e=>{if(e.id===socket.id){updateOwnDisguise(e.kind);return}const o=others.get(e.id);if(o)setPlayerDisguise(o,e.kind)});
socket.on('round',r=>{round=r;renderRound()});
socket.on('caught',e=>{const p=round.players.find(p=>p.id===e.id);if(p)p.caught=true;renderRound();showToast(e.id===socket.id?'Pakde gaye! Agli round tak dekho.':'Ek hider pakda gaya!')});
function renderRound(){if(!$('hud')||$('hud').hidden)return;const meState=round.players.find(p=>p.id===socket.id);let label='Waiting for players…';if(localSolo){const left=Math.max(0,Math.ceil((soloEnds-Date.now())/1000));label=soloCaught?'BOT NE PAKAD LIYA · Dobara solo dabao':left?'BOT SEEKER · Bachkar raho · '+left+'s':'HUMAN JEETA · Dobara solo dabao'}else if(round.phase==='playing'){const left=Math.max(0,Math.ceil((round.endsAt-Date.now())/1000));label='ROUND '+(round.roundNo||1)+' · '+(meState?.role==='seeker'?'SEEKER · Tag nearby props':'HIDER · F: transform · '+(meState?.disguise||'character'))+' · '+left+'s';if(meState?.caught)label='PAKDE GAYE · '+left+'s'}else if(round.phase==='hiders-win')label='HIDERS WIN · Next random seeker soon';else if(round.phase==='seeker-wins')label='SEEKER WINS · Next random seeker soon';let line=$('roundLine');if(!line){line=document.createElement('div');line.id='roundLine';line.style.cssText='font-weight:900;color:#edc474;margin-bottom:6px';$('hud').prepend(line)}line.textContent=label}
function showToast(text){const t=$('toast');t.textContent=text;t.hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.hidden=true,2500)}
setInterval(()=>{if(round.phase==='playing')renderRound()},1000);
$('room').onclick=async()=>{if(!room)return;try{await navigator.clipboard.writeText(room);showToast('Room code copy ho gaya: '+room)}catch{showToast('Room code: '+room)}};
function updateCameraLabel(){$('viewmode').textContent=cameraMode==='first'?'FIRST PERSON · 1':cameraMode==='overview'?'HOUSE OVERVIEW · 4':'THIRD PERSON · 3'}
function setCamera(mode){cameraMode=mode;avatar.visible=mode==='third';if(bot)bot.g.visible=mode!=='overview';updateCameraLabel();showToast(mode==='first'?'First-person view · 1':mode==='overview'?'House overview · 4':'Third-person view · 3')}
function interactDoor(){let nearest=null,best=2.35;for(const d of doors){const distance=Math.hypot(me.x-d.x,me.z-d.z);if(distance<best){best=distance;nearest=d}}if(!nearest){showToast('Door ke paas jao, phir E dabao');return}nearest.open=!nearest.open;showToast(nearest.name+' door '+(nearest.open?'khul gaya':'band ho gaya'))}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true;if(e.code==='Space'&&me.y===0)me.vy=4;if(e.code==='Escape')paused=!paused;if(e.code==='KeyV')setCamera(cameraMode==='third'?'first':cameraMode==='first'?'overview':'third');if(e.code==='Digit1')setCamera('first');if(e.code==='Digit3')setCamera('third');if(e.code==='Digit4')setCamera('overview');if(e.code==='KeyE'&&room)interactDoor();if(e.code==='KeyF')cycleDisguise();if(e.code==='KeyR'&&room){socket.emit('transform',null);showToast('Character form restored')}});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
ren.domElement.onclick=()=>{paused=false;ren.domElement.requestPointerLock()};
addEventListener('mousemove',e=>{if(!document.pointerLockElement)return;yaw-=e.movementX*.0025;pitch=T.MathUtils.clamp(pitch-e.movementY*.002,-1.5,1.5);if(room&&cameraMode!=='overview')me.r=Math.atan2(-Math.sin(yaw),-Math.cos(yaw))});
const blocked=(x,z)=>colliders.some(b=>b.max.y>.2&&x>b.min.x-.25&&x<b.max.x+.25&&z>b.min.z-.25&&z<b.max.z+.25)||ponds.some(p=>Math.abs(x-p.x)<p.w/2+.28&&Math.abs(z-p.z)<p.d/2+.28)||doors.some(d=>{const across=d.axis==='z'?Math.abs(z-d.z):Math.abs(x-d.x),normal=d.axis==='z'?Math.abs(x-d.x):Math.abs(z-d.z);return !d.open&&d.progress<.72&&across<.88&&normal<.48});
const ray=new T.Raycaster(),head=new T.Vector3(),dir=new T.Vector3(),clock=new T.Clock();let sent=0;
ren.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);
 let f=((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0),s=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0);
 if(room&&!paused&&(f||s)){const l=Math.hypot(f,s),sp=(keys.ShiftLeft?5:3)*dt/l;
  const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*sp,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*sp;
  if(!blocked(me.x+dx,me.z))me.x+=dx;if(!blocked(me.x,me.z+dz))me.z+=dz;me.r=Math.atan2(dx,dz)}
 me.vy-=12*dt;me.y=Math.max(0,me.y+me.vy*dt);if(!me.y)me.vy=0;
 for(const d of doors){const target=d.open?1:0;d.progress=T.MathUtils.damp(d.progress,target,8,dt);d.panels[0].position.x=-.42-d.progress*.9;d.panels[1].position.x=.42+d.progress*.9}
 for(const p of ponds)p.mesh.position.y=.2+Math.sin(clock.elapsedTime*1.4+p.phase)*.018;
 avatar.position.set(me.x,me.y,me.z);avatar.rotation.y=me.r;avatar.visible=!ownDisguise&&cameraMode==='third';if(ownProp){ownProp.position.set(me.x,me.y,me.z);ownProp.rotation.y=me.r;}
 if(localSolo&&bot&&!soloCaught&&Date.now()<soloEnds){const vx=me.x-bot.x,vz=me.z-bot.z,len=Math.hypot(vx,vz)||1,step=bot.speed*dt;let bx=vx/len*step,bz=vz/len*step;if(blocked(bot.x+bx,bot.z))bx=0;if(blocked(bot.x,bot.z+bz))bz=0;if(!bx&&!bz){for(const turn of [Math.PI/2,-Math.PI/2,Math.PI]){const ax=(vx*Math.cos(turn)-vz*Math.sin(turn))/len*step,az=(vx*Math.sin(turn)+vz*Math.cos(turn))/len*step;if(!blocked(bot.x+ax,bot.z+az)){bx=ax;bz=az;break}}}bot.x+=bx;bot.z+=bz;bot.r=Math.atan2(bx,bz);bot.g.position.set(bot.x,0,bot.z);bot.g.rotation.y=bot.r;if(Math.hypot(me.x-bot.x,me.z-bot.z)<1.15){soloCaught=true;renderRound();showToast('Bot ne pakad liya! Solo button se phir khelo')}}
 for(const o of others.values()){const p=o.p;if(o.g){o.g.position.lerp(head.set(p.x,p.y,p.z),.25);o.g.rotation.y=p.r}if(o.prop){o.prop.position.lerp(head.set(p.x,p.y,p.z),.25);o.prop.rotation.y=p.r}}
 head.set(me.x,me.y+(cameraMode==='first'?1.58:1.2),me.z);
 if(cameraMode==='overview'){const orbitYaw=yaw+.65,elevation=T.MathUtils.clamp(.45+pitch*.4,.12,1.35),distance=42;cam.position.set(Math.sin(orbitYaw)*distance,1.3+Math.sin(elevation)*distance,Math.cos(orbitYaw)*distance);cam.lookAt(0,1.3,0)}
 else if(cameraMode==='first'){dir.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));cam.position.copy(head);cam.lookAt(head.clone().addScaledVector(dir,8))}
 else{dir.set(Math.sin(yaw),0,Math.cos(yaw));ray.set(head,dir);ray.far=5.8;const hit=ray.intersectObjects(solids)[0];const distance=hit?Math.max(.4,hit.distance-.15):5.8;cam.position.copy(head).addScaledVector(dir,distance);cam.position.y=Math.max(.65,head.y+2.2);const focus=head.clone().add(new T.Vector3(-Math.sin(yaw)*3,Math.sin(pitch)*7,-Math.cos(yaw)*3));cam.lookAt(focus)}
 dust.position.y=Math.sin(clock.elapsedTime*.3)*.1;
 if(localSolo){if(Date.now()>=soloEnds&&!soloCaught)renderRound();if((sent+=dt)>.3){sent=0;renderRound()}}else if(room&&(sent+=dt)>.066){sent=0;socket.emit('move',me)}
 comp.render()});

