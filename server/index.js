import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
app.use(express.static('dist'));
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_ORIGIN || true, methods: ['GET','POST'] } });
const rooms = new Map();
const ROUND_MS = 90000;
const NEXT_ROUND_MS = 5000;
const clamp = (v,min,max) => Math.min(max,Math.max(min,Number(v)||0));
const publicPlayers = room => [...room.values()].map(p => ({
  id:p.id, slot:p.slot, name:p.name, x:p.x, y:p.y, z:p.z, r:p.r,
  role:p.role || 'hider', caught:!!p.caught, disguise:p.disguise || null
}));
function emitRoom(code) {
  const room=rooms.get(code); if(!room)return;
  io.to(code).emit('players',publicPlayers(room));
  io.to(code).emit('round',{phase:room.phase||'lobby',endsAt:room.endsAt||0,roundNo:room.roundNo||0,players:publicPlayers(room).map(p=>({id:p.id,role:p.role,caught:p.caught,disguise:p.disguise}))});
}
function startRound(code) {
  const room=rooms.get(code); if(!room||room.size<2)return;
  const players=[...room.values()];
  const candidates=players.filter(p=>p.id!==room.lastSeeker);
  const pool=candidates.length?candidates:players;
  const seeker=pool[Math.floor(Math.random()*pool.length)];
  room.lastSeeker=seeker.id; room.roundNo=(room.roundNo||0)+1;
  room.phase='playing'; room.endsAt=Date.now()+ROUND_MS; room.nextRoundAt=0;
  for(const p of players){p.role=p.id===seeker.id?'seeker':'hider';p.caught=false;p.disguise=null}
  emitRoom(code);
}
function finishRound(code,phase) {
  const room=rooms.get(code); if(!room||room.phase!=='playing')return;
  room.phase=phase; room.endsAt=0; room.nextRoundAt=Date.now()+NEXT_ROUND_MS;
  for(const p of room.values())p.disguise=null;
  emitRoom(code);
}
function removePlayer(code,id) {
  const room=rooms.get(code); if(!room)return;
  room.delete(id);
  if(!room.size){rooms.delete(code);return}
  if(room.size<2){room.phase='lobby';room.endsAt=0;room.nextRoundAt=0;for(const p of room.values()){p.role='hider';p.caught=false;p.disguise=null}}
  else if(room.phase==='playing'&&[...room.values()].filter(p=>p.role==='hider'&&!p.caught).length===0)finishRound(code,'seeker-wins');
  emitRoom(code);
}
io.on('connection',socket=>{
 let code=null;
 const leave=()=>{if(!code)return;const old=code;socket.leave(old);removePlayer(old,socket.id);code=null};
 const enter=(c,name,wanted,cb)=>{
  leave();const room=rooms.get(c);if(!room)return cb({ok:false,error:'Room nahi mila'});
  if(room.size>=5)return cb({ok:false,error:'Room bhar gaya hai (maximum 5 players)'});
  const used=[...room.values()].map(p=>p.slot);
  const requested=Number.isInteger(+wanted)&&wanted!==null&&+wanted>=0&&+wanted<5?+wanted:null;
  if(requested!==null&&used.includes(requested))return cb({ok:false,error:'Yeh character kisi aur ne chun liya hai. Doosra chuno.',taken:used});
  const slot=requested??[0,1,2,3,4].find(i=>!used.includes(i));
  if(slot===undefined)return cb({ok:false,error:'Saare character slots bhar gaye hain',taken:used});
  code=c;socket.join(c);
  room.set(socket.id,{id:socket.id,slot,name:String(name||'Player').slice(0,14),x:-2+slot*.6-.6,y:0,z:10,r:Math.PI,t:Date.now(),role:'hider',caught:false,disguise:null});
  cb({ok:true,code:c});
  if(room.size>=2&&room.phase!=='playing'&&!room.nextRoundAt)startRound(c);
  emitRoom(c);
 };
 socket.on('create',(name,wanted,cb)=>{if(typeof wanted==='function'){cb=wanted;wanted=null}if(typeof cb!=='function')return;let c;do c=Math.random().toString(36).slice(2,7).toUpperCase().padEnd(5,'X');while(rooms.has(c));rooms.set(c,new Map());enter(c,name,wanted,cb)});
 socket.on('join',(c,name,wanted,cb)=>{if(typeof wanted==='function'){cb=wanted;wanted=null}if(typeof cb!=='function')return;c=String(c||'').toUpperCase();enter(c,name,wanted,cb)});
 socket.on('move',m=>{
  const room=rooms.get(code),p=room?.get(socket.id);if(!p||!m||room.phase!=='playing'||p.caught)return;
  const now=Date.now(),max=7*Math.min((now-p.t)/1000,.5)+.5;
  let x=clamp(m.x,-14,14),z=clamp(m.z,-14,14);const d=Math.hypot(x-p.x,z-p.z);
  if(d>max){x=p.x+(x-p.x)*max/d;z=p.z+(z-p.z)*max/d}
  Object.assign(p,{x,z,y:clamp(m.y,0,1.5),r:clamp(m.r,-7,7),t:now});
  socket.to(code).emit('moved',{id:p.id,x:p.x,y:p.y,z:p.z,r:p.r,disguise:p.disguise,caught:p.caught,role:p.role});
  if(p.role==='seeker'){
   for(const h of room.values())if(h.role==='hider'&&!h.caught&&Math.hypot(p.x-h.x,p.z-h.z)<1.35){
    h.caught=true;h.disguise=null;io.to(code).emit('caught',{id:h.id});
   }
   if([...room.values()].filter(q=>q.role==='hider'&&!q.caught).length===0)finishRound(code,'seeker-wins');
  }
 });
 socket.on('transform',kind=>{
  const room=rooms.get(code),p=room?.get(socket.id);
  const allowed=['plant','book','lamp','box','stool'];
  if(!p||room.phase!=='playing'||p.role!=='hider'||p.caught)return;
  p.disguise=allowed.includes(kind)?kind:null;
  io.to(code).emit('disguise',{id:p.id,kind:p.disguise});
  emitRoom(code);
 });
 socket.on('disconnect',leave);
});
setInterval(()=>{
 const now=Date.now();
 for(const [code,room] of rooms){
  if(room.phase==='playing'&&now>=room.endsAt)finishRound(code,'hiders-win');
  else if(room.phase!=='playing'&&room.nextRoundAt&&now>=room.nextRoundAt){
   room.nextRoundAt=0;
   if(room.size>=2)startRound(code);else{room.phase='lobby';emitRoom(code)}
  }
 }
},250);
server.listen(process.env.PORT||3000,()=>console.log('Ghar Chhupan server on',process.env.PORT||3000));
