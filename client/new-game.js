import * as THREE from 'three';
import {io} from 'socket.io-client';
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bd6e9);scene.fog=new THREE.Fog(0x9bd6e9,35,95);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,150);
scene.add(new THREE.HemisphereLight(0xdaf5ff,0x88704f,2.0));
const sun=new THREE.DirectionalLight(0xffe7bd,3.1);sun.position.set(-12,24,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(parent,x,y,z,w,h,d,color,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,opts.r??.8,opts.m??0));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,color){const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),mat(color));o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,rt,rb,h,color,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),mat(color));o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const world=new THREE.Group();scene.add(world);
// garden / floating stylized island
box(world,0,-.42,0,34,.8,30,0x6eaa75);box(world,0,-.02,0,29,.12,25,0xd8bd91);
for(let i=0;i<32;i++){let x=(Math.random()-.5)*32,z=(Math.random()-.5)*28;sphere(world,x,.12,z,.12, i%2?0x4e965b:0x83bd69)}
// house shell: open-front dollhouse layout, visible roof removed for gameplay
box(world,0,.18,-2,19,.35,14,0x8d654c);box(world,0,3.15,-9,19,6, .35,0xf5e7cf);box(world,-9.4,3.15,-2, .35,6,14,0xf5e7cf);box(world,9.4,3.15,-2,.35,6,14,0xf5e7cf);
box(world,0,6.2,-2,19,.35,14,0x9b4e42);
for(let x of [-9.2,0,9.2])box(world,x,3.15,-2,.25,6,.25,0x805b46);
// partition rooms
box(world,-3.3,1.5,-5.5,.18,3,6.5,0xf4e4cd);box(world,3.3,1.5,-5.5,.18,3,6.5,0xf4e4cd);box(world,0,1.5,1.1,6.6,3,.18,0xf4e4cd);
function windowAt(x,y,z,w,h){box(world,x,y,z,w,h,.12,0x78c6d8);box(world,x,y,z-.08,.12,h+.18,.12,0xf8f0df);box(world,x,y,z-.08,w+.18,.12,.12,0xf8f0df)}
windowAt(-6,3,-8.78,2.2,1.5);windowAt(6,3,-8.78,2.2,1.5);
function tatami(x,z,w,d){box(world,x,.25,z,w,.12,d,0xb8a477);for(let i=1;i<4;i++)box(world,x-w/2+i*w/4,.32,z,.025,.02,d,0x8c9a70)}
tatami(-6,-3,5,4);tatami(6,-3,5,4);
function table(x,z){box(world,x,.95,z,2.1,.18,1.2,0x9b6545);for(let dx of [-.85,.85])for(let dz of [-.42,.42])box(world,x+dx,.48,z+dz,.12,.9,.12,0x70472f)}
table(-6,-2.8);table(5,-2.8);
function sofa(x,z){box(world,x,.65,z,3,.7,1,0x6b9c9a);box(world,x,.95,z-.42,3,.75,.2,0x54817f);for(let dx of [-1.1,1.1])box(world,x+dx,.45,z,.22,.85,.9,0x54817f)}
sofa(0,-7.3);
function bed(x,z){box(world,x,.55,z,3.3,.5,4.2,0x8c604c);box(world,x,.88,z,3.15,.18,4.05,0xf0d8bd);box(world,x-1,.99,z-1.45,1,.22,.8,0xf2f0dc);box(world,x+1,.99,z-1.45,1,.22,.8,0xe4a6a2)}
bed(6,1.5);
function cabinet(x,z){box(world,x,1.3,z,1.6,2.6,.7,0x9b6545);for(let y of [.7,1.5,2.3])box(world,x,y,z+.38,1.35,.06,.04,0xe7c38a)}
cabinet(-6,-7.5);
function plant(x,z){cyl(world,x,.45,z,.38,.28,.8,0xb66d4c);for(let i=0;i<7;i++){let a=i*Math.PI*2/7;let leaf=sphere(world,x+Math.cos(a)*.35,1.2+(i%3)*.16,z+Math.sin(a)*.35,.28,i%2?0x4e995a:0x75b96b);leaf.scale.set(.65,1.5,.7)}}
for(let p of [[-11,-9],[11,-9],[-11,7],[11,7],[0,9]])plant(...p);
// Japanese garden, stepping stones, tree, fence
for(let i=0;i<10;i++){let x=-12+i*2.65;box(world,x,.12,11,.14,1,.14,0x8c6041);box(world,x,.65,11,2.65,.12,.14,0xf0d7ad)}
cyl(world,-13,1,3,.35,.48,2,0x76513a);sphere(world,-13,2.6,3,1.5,0x4b945d);sphere(world,-12.1,3.2,3.1,1.05,0x69ad68);
for(let i=0;i<18;i++){let x=-8+i*.85,z=7+Math.sin(i*.7)*.5;sphere(world,x,.13,z,.24,0xd6c9ad)}
// detailed prop set that visually belongs in rooms
const propSpots=[[-7,-2,'plant'],[-4,-7,'lamp'],[1,-7,'book'],[6,-5,'stool'],[8,3,'box'],[-7,1,'book'],[0,-3,'lamp'],[4,-8,'plant'],[-1,2,'stool'],[8,-8,'box']];
const props=[];
function makeProp(kind){const g=new THREE.Group();if(kind==='plant'){cyl(g,0,.2,0,.2,.16,.4,0xb36d48);for(let i=0;i<6;i++){let a=i*Math.PI/3;let l=sphere(g,Math.cos(a)*.15,.65+(i%2)*.12,Math.sin(a)*.15,.15,i%2?0x4b9856:0x70b86c);l.scale.set(.7,1.5,.7)}}if(kind==='book'){for(let i=0;i<3;i++){let b=box(g,0,.08+i*.13,0,.62,.13,.45,[0xb65c54,0x5686a2,0xd5ad5c][i]);b.rotation.y=(i-1)*.12}}if(kind==='lamp'){cyl(g,0,.06,0,.2,.2,.12,0x76553c);cyl(g,0,.38,0,.04,.05,.55,0xb18a55);let sh=cyl(g,0,.75,0,.12,.3,.36,0xf4d9a1);sh.material.side=THREE.DoubleSide}if(kind==='box'){box(g,0,.3,0,.62,.6,.58,0xb88a55);box(g,0,.61,0,.66,.04,.6,0xd5ad78)}if(kind==='stool'){cyl(g,0,.57,0,.35,.35,.14,0x956341);for(let x of [-.23,.23])for(let z of [-.23,.23])cyl(g,x,.28,z,.045,.05,.5,0x754c34)}return g}
for(const [x,z,k] of propSpots){let g=makeProp(k);g.position.set(x,.35,z);world.add(g);props.push({x,z,k,g})}
function avatar(color=0x47a9c5){const g=new THREE.Group();let body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.48,5,12),mat(color));body.position.y=.65;body.castShadow=true;g.add(body);let head=new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),mat(0xffd5b9));head.position.y=1.28;head.castShadow=true;g.add(head);for(let x of [-.12,.12]){sphere(g,x,1.31,.29,.045,0x26384b);sphere(g,x-.015,1.33,.33,.015,0xffffff)}let hair=new THREE.Mesh(new THREE.SphereGeometry(.36,20,12,0,Math.PI*2,0,Math.PI/2),mat(0x302b35));hair.position.y=1.42;g.add(hair);for(let x of [-.12,.12]){let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.3,4,8),mat(0x344a62));leg.position.set(x,.19,0);g.add(leg)}return g}
const socket=io(import.meta.env.VITE_SERVER_URL||undefined);let room=null,slot=0,me={x:0,z:9,r:Math.PI},others=new Map(),players=[],round={phase:'lobby',endsAt:0,players:[]},disguise=null,solo=false,bot=null,soloStart=0;
const mine=avatar();scene.add(mine);const keys={};let yaw=0,pitch=.25,started=false,paused=false;
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,2200)}
function propFor(k){return makeProp(k)}
function setMine(k){disguise=k;if(mine.parent)scene.remove(mine);for(const o of props)if(o.playerProp){scene.remove(o.playerProp);o.playerProp=null}if(k){let p=propFor(k);p.position.set(me.x,.25,me.z);scene.add(p);mine.userData.disguise=p}else{mine.userData.disguise=null;scene.add(mine)}}
function begin(code){room=code;started=true;$('menu').hidden=true;$('hud').hidden=$('room').hidden=$('bottom').hidden=false;$('room').textContent=(solo?'SOLO':'ROOM')+' · '+code;toast('Welcome! Explore the house.')}
function updateHud(){let p=round.players.find(p=>p.id===socket.id);let text=solo?'SOLO EXPLORATION · Find a hiding place':round.phase==='playing'?(p?.role==='seeker'?'YOU ARE THE SEEKER':'YOU ARE A HIDER')+' · '+Math.max(0,Math.ceil((round.endsAt-Date.now())/1000))+'s':'Waiting for friends…';$('hud').innerHTML='<b>GHAR CHHUPAN</b><br>'+text+'<br>Players: '+(players.length||1)+'/5';}
$('create').onclick=()=>{let n=$('name').value||'Player';socket.emit('create',n,slot,r=>{if(!r.ok){$('msg').textContent=r.error;return}begin(r.code)})};
$('join').onclick=()=>{let n=$('name').value||'Player';socket.emit('join',$('code').value.toUpperCase(),n,slot,r=>{if(!r.ok){$('msg').textContent=r.error;return}begin(r.code)})};
$('solo').onclick=()=>{solo=true;begin('TRAINING');round={phase:'playing',endsAt:Date.now()+90000,players:[]};bot=avatar(0xe9a84e);bot.position.set(5,0,3);scene.add(bot);soloStart=Date.now();updateHud()};
socket.on('players',list=>{players=list;for(let p of list){if(p.id===socket.id){me.x=p.x;me.z=p.z;continue}let o=others.get(p.id);if(!o){o={g:avatar([0xe9a84e,0xe58c9b,0x71ae7c,0x9679bc][p.slot%4]),p};scene.add(o.g);others.set(p.id,o)}o.p=p}});socket.on('moved',p=>{let o=others.get(p.id);if(o)o.p=p});socket.on('round',r=>{round=r;updateHud()});socket.on('disguise',e=>{let o=others.get(e.id);if(o){o.g.visible=!e.kind;o.p.disguise=e.kind}});socket.on('caught',()=>toast('A player was found!'));
$('room').onclick=()=>navigator.clipboard?.writeText(room).then(()=>toast('Room code copied'));
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyF'&&started){let kinds=['plant','book','lamp','box','stool'];setMine(kinds[(kinds.indexOf(disguise)+1)%kinds.length]);if(!solo)socket.emit('transform',disguise);toast('Disguise: '+disguise)}if(e.code==='KeyR'&&started){setMine(null);if(!solo)socket.emit('transform',null)}if(e.code==='KeyE')toast('Doorway interaction coming soon')});addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(started)renderer.domElement.requestPointerLock()});addEventListener('mousemove',e=>{if(document.pointerLockElement){yaw-=e.movementX*.0025;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.002,-.9,.9)}});
const clock=new THREE.Clock();let send=0;
function blocked(x,z){return Math.abs(x)>14||z>12||z< -10}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.05);if(started&&!paused){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);let l=Math.hypot(f,s)||1,spd=(keys.ShiftLeft?6:3.6)*dt;let dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*spd/l,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*spd/l;if(!blocked(me.x+dx,me.z))me.x+=dx;if(!blocked(me.x,me.z+dz))me.z+=dz;me.r=Math.atan2(dx,dz);let own=mine.userData.disguise||mine;if(own){own.position.set(me.x,own===mine?0:.2,me.z);own.rotation.y=me.r}if(!solo&&++send%5===0)socket.emit('move',me);if(solo&&bot){let dx=me.x-bot.position.x,dz=me.z-bot.position.z,l=Math.hypot(dx,dz)||1;bot.position.x+=dx/l*dt*2;bot.position.z+=dz/l*dt*2;if(l<1.1)toast('Bot found you! Press Solo to restart.')}updateHud()}
for(let o of others.values()){o.g.position.lerp(new THREE.Vector3(o.p.x,o.p.y||0,o.p.z),.22);o.g.rotation.y=o.p.r||0;o.g.visible=!o.p.disguise}
let focus=new THREE.Vector3(me.x,1.1,me.z);camera.position.set(me.x+Math.sin(yaw)*7,4.2+pitch*3,me.z+Math.cos(yaw)*7);camera.lookAt(focus);renderer.render(scene,camera)}
animate();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});renderer.setSize(innerWidth,innerHeight);
