import {spawn} from 'child_process';import {io} from 'socket.io-client';import assert from 'assert';
const srv=spawn('node',['server/index.js'],{env:{...process.env,PORT:'3111'}});await new Promise(r=>srv.stdout.once('data',r));
const all=[],conn=()=>{const s=io('http://localhost:3111',{transports:['websocket']});all.push(s);return new Promise(r=>s.on('connect',()=>r(s)))};
const ask=(s,...a)=>new Promise(r=>s.emit(...a,r));
try{const a=await conn(),{code}=await ask(a,'create','A');
 for(let i=0;i<4;i++)assert((await ask(await conn(),'join',code,'p')).ok);
 assert.equal((await ask(await conn(),'join',code,'p')).error,'Room is full');
 assert.equal((await ask(await conn(),'join','NOPE1','p')).ok,false);
 const moved=new Promise(r=>all[1].once('moved',r));a.emit('move',{x:999,z:999});const m=await moved;assert(m.x<3&&m.z<15,'teleport rejected');
 const left=new Promise(r=>a.once('players',r));all[1].disconnect();assert.equal((await left).length,4);
 console.log('ALL TESTS PASSED')}finally{all.forEach(s=>s.disconnect());srv.kill()}

