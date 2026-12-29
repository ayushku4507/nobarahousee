import * as THREE from 'three';
import {io} from 'socket.io-client';
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xf4a56f);scene.fog=new THREE.Fog(0xe9a477,48,125);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);
scene.add(new THREE.HemisphereLight(0xffe3c4,0x4b5362,1.65));
const sun=new THREE.DirectionalLight(0xffc58a,3.3);sun.position.set(-22,28,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const fill=new THREE.DirectionalLight(0x9bc8ed,1.05);fill.position.set(18,10,-18);scene.add(fill);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(parent,x,y,z,w,h,d,color,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,opts.r??.8,opts.m??0));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,color){const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),mat(color));o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,rt,rb,h,color,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),mat(color));o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const world=new THREE.Group();scene.add(world);
// Quiet Japanese suburban street at golden hour, inspired by the supplied exterior reference.
const ground=box(world,0,-.55,0,74,.9,74,0x777b68);ground.material.color.set(0x777b68);
box(world,0,-.02,13,72,.12,13,0x777b75); // asphalt street
box(world,0,.045,6.1,72,.035,.12,0xe8d5a0); // curb line
for(let x=-32;x<34;x+=8)box(world,x,.04,13,4,.025,.12,0xc9c5a9);
function gableHouse(x,z,w,frontColor,roofColor,sideColor=0xd7d2c7){
  const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
  box(g,0,2.25,0,w,4.5,6,frontColor);
  box(g,0,4.95,-3,w+.15,.22,6.2,0xddd3bf);
  const roof1=box(g,-w*.25,5.15,0,w*.55,.22,6.6,roofColor);roof1.rotation.z=-.48;
  const roof2=box(g,w*.25,5.15,0,w*.55,.22,6.6,roofColor);roof2.rotation.z=.48;
  box(g,w/2+.04,2.2,0,.12,4.4,6,sideColor);
  box(g,0,1.0,3.06,w*.96,2,0.12,0xc9b99f);
  box(g,0,2.1,3.15,w*.98,.12,.16,0xf0e6d4);
  for(let xx of [-w*.27,w*.27]){box(g,xx,2.65,3.13,1.35,1.15,.12,0x567b91);box(g,xx,2.65,3.05,.08,1.2,.08,0xe6dfd0);box(g,xx,2.65,3.05,1.4,.08,.08,0xe6dfd0)}
  box(g,0,1.15,3.18,.9,2.25,.2,0x69483b);
  box(g,0,2.2,3.3,.65,.05,.03,0xb7a17e);
  return g;
}
// Main two-storey family home, with a recognisable layered gable silhouette.
gableHouse(0,-7,17,0xe6dfd1,0x52677a,0xc9c5bd);
const upper=box(world,-1,6.65,-9,8,4.2,4.5,0xe8e0d3);
box(world,-1,8.8,-11.25,8.2,.18,4.8,0x53677a);
let ur1=box(world,-3,9.1,-9,4.7,.2,5.3,0x53677a);ur1.rotation.z=-.43;
let ur2=box(world,1,9.1,-9,4.7,.2,5.3,0x53677a);ur2.rotation.z=.43;
box(world,-1,6.7,-6.68,2.1,1.65,.12,0x486d87);box(world,-1,6.7,-6.58,.1,1.7,.08,0xece5d7);box(world,-1,6.7,-6.58,2.2,.1,.08,0xece5d7);
box(world,0,4.5,-3.88,16.8,.18,.22,0xf6ead6);
box(world,-8.6,2.2,-3.9,.18,4.4,.22,0xf6ead6);box(world,8.6,2.2,-3.9,.18,4.4,.22,0xf6ead6);
// Front boundary wall, brick piers and sliding gate.
for(let x=-17;x<=17;x+=4.2){box(world,x,1.0,2.1,.38,2,.45,0xb78d68);box(world,x,2.05,2.1,.5,.16,.56,0xd4b18a)}
for(let x=-15;x<=15;x+=.72){if(Math.abs(x)>2.3)box(world,x,.95,2.1,.68,1.7,.36,0xb98e6b)}
box(world,-.0,1.05,2.05,4.1,2.05,.28,0x4b5961);for(let x=-1.8;x<=1.8;x+=.42)box(world,x,1.05,1.86,.055,1.8,.06,0xc3b8a5);
box(world,-2.3,2.15,2.05,.15,.15,.42,0xe0c18e);box(world,2.3,2.15,2.05,.15,.15,.42,0xe0c18e);
// Driveway and front garden.
box(world,0,.015,5.2,8,.08,5.6,0xb6a58b);
for(let x of [-7,-5.5,5.5,7]){cyl(world,x,.42,4.4,.22,.32,.8,0x9d694d);for(let i=0;i<6;i++){let a=i*Math.PI/3;let leaf=sphere(world,x+Math.cos(a)*.24,1.05+(i%2)*.1,4.4+Math.sin(a)*.24,.28,i%2?0x4b8054:0x689b5d);leaf.scale.set(.7,1.35,.7)}}
function tree(x,z,s=1){cyl(world,x,1.7*s,z,.32*s,.48*s,3.4*s,0x76513b);for(let i=0;i<5;i++){let a=i*Math.PI*2/5;sphere(world,x+Math.cos(a)*.8*s,3.1*s+(i%2)*.35*s,z+Math.sin(a)*.65*s,1.05*s,i%2?0x477b4c:0x5e9658)}}
tree(-11,-1,1.1);tree(11,-2,.95);tree(-18,-8,1.3);tree(18,-8,1.15);
// Neighbouring homes and distant rooftops frame the street.
gableHouse(-24,-10,10,0xd8c9b5,0x687a87,0xb9b1a5);gableHouse(24,-12,11,0xd8c16f,0x596f7e,0xb6a77d);
box(world,-24,4.1,-13,5,2.2,3,0xe4d8c7);box(world,24,4.2,-16,6,2.5,3,0xd9c27a);
// Utility poles, transformer and overhead wires.
for(let x of [-30,-14,15,31]){cyl(world,x,5,9,.18,.24,10,0x75533e);box(world,x,9.8,9,2.8,.16,.16,0x70533e);for(let dx of [-1,0,1])cyl(world,x+dx,9.65,9,.055,.055,.35,0x514a42)}
function wire(x1,z1,x2,z2,y){const a=new THREE.Vector3(x1,y,z1),b=new THREE.Vector3(x2,y,z2),d=new THREE.Vector3().subVectors(b,a);const o=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,d.length(),6),mat(0x393d42));o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());world.add(o)}
wire(-30,9,15,9,9.8);wire(-14,9,31,9,10.2);wire(-30,9,31,9,11.3);wire(-24,9,24,9,8.8);
// Keep the home playable: open roof/cutaway interior behind the visible facade.
box(world,0,.18,-5,17,.35,12,0x9a795c);
box(world,-8.4,2.1,-5,.25,4.2,12,0xf0e4d1);box(world,8.4,2.1,-5,.25,4.2,12,0xf0e4d1);
box(world,0,4.1,-10.9,17,.25,.25,0x8e6e58);
box(world,-3.0,1.5,-5,.16,3,5.8,0xf0e4d1);box(world,3.0,1.5,-5,.16,3,5.8,0xf0e4d1);
box(world,0,1.5,-1.9,6,.16,.2,0xf0e4d1);
function tatami(x,z,w,d){box(world,x,.25,z,w,.12,d,0xb8a477);for(let i=1;i<4;i++)box(world,x-w/2+i*w/4,.32,z,.025,.02,d,0x8c9a70)}
tatami(-5,-4,5,4);tatami(5,-4,5,4);
function table(x,z){box(world,x,.95,z,2.1,.18,1.2,0x9b6545);for(let dx of [-.85,.85])for(let dz of [-.42,.42])box(world,x+dx,.48,z+dz,.12,.9,.12,0x70472f)}
table(-5,-3.8);table(5,-3.8);
function sofa(x,z){box(world,x,.65,z,3,.7,1,0x6b9c9a);box(world,x,.95,z-.42,3,.75,.2,0x54817f);for(let dx of [-1.1,1.1])box(world,x+dx,.45,z,.22,.85,.9,0x54817f)}
sofa(0,-8.0);
function bed(x,z){box(world,x,.55,z,3.3,.5,4.2,0x8c604c);box(world,x,.88,z,3.15,.18,4.05,0xf0d8bd);box(world,x-1,.99,z-1.45,1,.22,.8,0xf2f0dc);box(world,x+1,.99,z-1.45,1,.22,.8,0xe4a6a2)}
bed(5,-.5);
function cabinet(x,z){box(world,x,1.3,z,1.6,2.6,.7,0x9b6545);for(let y of [.7,1.5,2.3])box(world,x,y,z+.38,1.35,.06,.04,0xe7c38a)}
cabinet(-5,-8.2);
function plant(x,z){cyl(world,x,.45,z,.38,.28,.8,0xb66d4c);for(let i=0;i<7;i++){let a=i*Math.PI*2/7;let leaf=sphere(world,x+Math.cos(a)*.35,1.2+(i%3)*.16,z+Math.sin(a)*.35,.28,i%2?0x4e995a:0x75b96b);leaf.scale.set(.65,1.5,.7)}}
for(let p of [[-7,-9],[7,-9],[-7,0],[7,0],[0,0]])plant(...p);
// Interactive household props positioned naturally around the interior.
const propSpots=[[-6,-3,'plant'],[-3,-8,'lamp'],[1,-8,'book'],[5,-3,'stool'],[7,-1,'box'],[-6,0,'book'],[0,-4,'lamp'],[4,-9,'plant'],[-1,0,'stool'],[7,-8,'box']];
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
