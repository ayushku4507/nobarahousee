import express from 'express';import http from 'http';import {Server} from 'socket.io';
const app=express();app.use(express.static('dist'));
const server=http.createServer(app),io=new Server(server,{cors:{origin:process.env.CLIENT_ORIGIN||true,methods:['GET','POST']}}),rooms=new Map();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,+v||0));
const send=c=>{const r=rooms.get(c);r&&io.to(c).emit('players',[...r.values()])};
const roundState=c=>{const r=rooms.get(c);if(r)io.to(c).emit('round',{phase:r.phase||'lobby',endsAt:r.endsAt||0,players:[...r.values()].map(p=>({id:p.id,role:p.role||'hider',caught:!!p.caught}))})};
const startRound=c=>{const r=rooms.get(c);if(!r||r.size<2)return;r.phase='playing';r.endsAt=Date.now()+90000;const first=[...r.values()][0];for(const p of r.values()){p.role=p===first?'seeker':'hider';p.caught=false}roundState(c)};
io.on('connection',s=>{
 let code=null;
 const leave=()=>{const r=rooms.get(code);if(!r)return;r.delete(s.id);s.leave(code);if(r.size){if(r.size<2){r.phase='lobby';r.endsAt=0;for(const p of r.values()){delete p.role;p.caught=false}}send(code);roundState(code)}else rooms.delete(code);code=null};
 const enter=(c,name,wanted,cb)=>{leave();const r=rooms.get(c);
  const used=[...r.values()].filter(p=>p.id!==s.id).map(p=>p.slot);
  const requested=Number.isInteger(+wanted)&&wanted!==null&&+wanted>=0&&+wanted<5?+wanted:null;
  if(requested!==null&&used.includes(requested))return cb({ok:false,error:'Yeh character kisi aur ne chun liya hai. Doosra chuno.',taken:used});
  const slot=requested??[0,1,2,3,4].find(i=>!used.includes(i));
  if(slot===undefined)return cb({ok:false,error:'Saare characters chun liye gaye hain',taken:used});
  code=c;s.join(c);r.set(s.id,{id:s.id,slot,name:String(name||'Player').slice(0,14),x:-2+slot*.6-.6,y:0,z:10,r:Math.PI,t:Date.now()});
  cb({ok:true,code:c});if(r.size>=2&&r.phase!=='playing')startRound(c);send(c);roundState(c)};
 s.on('create',(name,wanted,cb)=>{if(typeof wanted==='function'){cb=wanted;wanted=null}if(typeof cb!=='function')return;let c;do c=Math.random().toString(36).slice(2,7).toUpperCase().padEnd(5,'X');while(rooms.has(c));rooms.set(c,new Map());enter(c,name,wanted,cb)});
 s.on('join',(c,name,wanted,cb)=>{if(typeof wanted==='function'){cb=wanted;wanted=null}if(typeof cb!=='function')return;c=String(c).toUpperCase();const r=rooms.get(c);
  if(!r)return cb({ok:false,error:'Room nahi mila'});if(r.size>=5&&!r.has(s.id))return cb({ok:false,error:'Room bhar gaya hai'});enter(c,name,wanted,cb)});
 s.on('move',m=>{const p=rooms.get(code)?.get(s.id);if(!p||!m)return;const now=Date.now(),max=7*Math.min((now-p.t)/1000,.5)+.5;
  let x=clamp(m.x,-14,14),z=clamp(m.z,-14,14);const d=Math.hypot(x-p.x,z-p.z);if(d>max){x=p.x+(x-p.x)*max/d;z=p.z+(z-p.z)*max/d}
  Object.assign(p,{x,z,y:clamp(m.y,0,1.5),r:clamp(m.r,-7,7),t:now});s.to(code).emit('moved',p);
  const r=rooms.get(code);if(r?.phase==='playing'&&p.role==='seeker')for(const h of r.values())if(h.role==='hider'&&!h.caught&&Math.hypot(p.x-h.x,p.z-h.z)<1.25){h.caught=true;io.to(code).emit('caught',{id:h.id});if([...r.values()].filter(q=>q.role==='hider').every(q=>q.caught)){r.phase='seeker-wins';roundState(code)}}
 });
 s.on('disconnect',leave);
});
setInterval(()=>{const now=Date.now();for(const [c,r] of rooms)if(r.phase==='playing'&&now>=r.endsAt){r.phase='hiders-win';roundState(c)}},500);
server.listen(process.env.PORT||3000,()=>console.log('Server on',process.env.PORT||3000));

