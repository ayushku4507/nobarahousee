import * as T from 'three';
export const colliders=[],solids=[];
const noise=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
// procedural colour + normal + roughness maps
function surface(base,kind,rx=1,ry=1){const N=256,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
 const h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=noise(x,y)*.15+noise(x>>3,y>>3)*.1;
  if(kind==='wood')v+=.12*noise(y>>2,(x>>6)+9)-(y%42<2?.5:0);
  if(kind==='tatami')v+=(y%4<2?.14:0)-(x%128<5?.5:0);
  if(kind==='tile'||kind==='roof')v-=(x%32<2||y%32<2)?.45:0;
  h[y*N+x]=v}
 const cs=[mk(),mk(),mk()],ds=cs.map(c=>c.getContext('2d').createImageData(N,N)),col=new T.Color(base).convertLinearToSRGB();
 const H=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,v=H(x,y),k=.86+v*.6,dx=H(x-1,y)-H(x+1,y),dy=H(x,y+1)-H(x,y-1);
  const px=[[col.r*255*k,col.g*255*k,col.b*255*k],[128+dx*200,128+dy*200,255],Array(3).fill(kind==='tile'?60+(1-v)*60:190+v*60)];
  px.forEach((p,j)=>ds[j].data.set([...p,255],i))}
 const [map,normalMap,roughnessMap]=cs.map((c,j)=>{c.getContext('2d').putImageData(ds[j],0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(!j)t.colorSpace=T.SRGBColorSpace;return t});
 return new T.MeshStandardMaterial({map,normalMap,roughnessMap})}
export function buildHouse(scene){
 const M=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const wood=M(0x8a5428),light=M(0xc98d4b),cream=M(0xf3e2bd,.9),blue=M(0x3f7fd0),green=M(0x4c9a4a),white=M(0xf4f4f0,.3),dark=M(0x20242a,.25),stone=M(0xb9b9b4,.9),aqua=M(0x55bcd6,.15);
 const add=(geo,mat,x,y,z,solid)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);
  if(solid){const b=new T.Box3().setFromObject(m);colliders.push(b);solids.push(m)}return m};
 const box=(w,h,d,mat,x,z,y=0,solid=true)=>add(new T.BoxGeometry(w,h,d),mat,x,y+h/2,z,solid);
 const ball=(r,mat,x,y,z)=>add(new T.SphereGeometry(r,16,12),mat,x,y,z);
 const floor=(x1,x2,z1,z2,mat,y=0)=>{const m=add(new T.PlaneGeometry(x2-x1,z2-z1),mat,(x1+x2)/2,y,(z1+z2)/2);m.rotation.x=-Math.PI/2};
 floor(-40,40,-40,40,surface(0x7da052,'',24,24),-.03);
 floor(-12,-4,-8,-1,surface(0xd8c27a,'tatami',4,3));floor(-4,4,-8,-1,surface(0xd8c27a,'tatami',4,3));
 floor(4,12,-8,-1,surface(0xb9793d,'wood',3,3));floor(-12,6,1,8,surface(0xb9793d,'wood',7,3));
 floor(-12,12,-1,1,surface(0xa96a34,'wood',9,1));floor(6,12,1,8,surface(0x5aa9d6,'tile',5,6));
 floor(-40,40,11.6,15,surface(0x9a9a98,'',30,2),-.01);
 // walls: [fixed, from, to, door centres]
 const wall=(alongX,f,a,b,doors=[])=>{let s=a;for(const d of [...doors,null]){const e=d===null?b:d-.8;
   if(e>s){const c=(s+e)/2,l=e-s;alongX?box(l,2.6,.18,cream,c,f):box(.18,2.6,l,cream,f,c);alongX?box(l,.1,.22,wood,c,f,2.6,false):box(.22,.1,l,wood,f,c,2.6,false)}
   if(d!==null)s=d+.8}};
 wall(true,-8,-12,12,[-8,0]);wall(true,8,-12,12,[-2]);wall(false,-12,-8,8);wall(false,12,-8,8);
 wall(true,-1,-12,12,[-8,0,8]);wall(true,1,-12,12,[-8,-2,3,9]);
 for(const x of [-4,4])wall(false,x,-8,-1);for(const x of [-4,0,6])wall(false,x,1,8);
 // living room
 box(1,.45,2.8,green,-5,-4.5);box(.3,1,2.8,green,-4.5,-4.5);box(1.6,.45,1,light,-8,-4.5);box(3,.02,2.4,blue,-8,-4.5,.01,false);
 box(.6,.6,2,wood,-11.4,-5);box(.12,.9,1.5,dark,-11.4,-5,.6);box(.6,1.8,1,light,-11.4,-2.3);
 // tatami room with alcove and sliding doors
 box(1.4,.25,.6,wood,2.3,-7.4);ball(.2,green,2.3,.62,-7.4);box(.9,1.3,.05,white,2.3,-7.85,.8,false);
 for(const z of [-6,-3.5]){box(.12,2.2,2,cream,-3.85,z);box(.14,.35,2,blue,-3.84,z,1,false)}
 // bedroom
 box(1.8,.45,2.8,wood,10.8,-6.2);box(1.7,.2,2.7,blue,10.8,-6.2,.45,false);box(1.1,.18,.6,white,10.8,-7.2,.65,false);
 box(2,.75,.9,light,7,-7.3);box(.6,.45,.6,blue,7,-6.3);box(.4,.3,.05,dark,7,-7.5,.75,false);box(.9,2,.5,wood,4.6,-7.4);
 for(let i=0;i<14;i++)box(.07,.3,.25,[blue,green,white,light][i%4],4.25+i*.055,-7.1,1.2,false);
 box(3,.02,2,green,7.5,-4.5,.01,false);
 // kitchen and dining
 box(5,.9,.7,light,-8.5,7.5);box(1,.04,.5,stone,-8,7.5,.9,false);box(1,1.9,.8,white,-11.3,6.8);
 box(2.2,.75,1.3,light,-8,4);for(const [x,z] of [[-8.6,2.9],[-7.4,2.9],[-8.6,5.1],[-7.4,5.1]]){box(.55,.45,.55,blue,x,z)}
 for(const x of [-8.6,-7.4])ball(.14,white,x,.86,4);
 // genkan, washroom, toilet
 box(.5,.7,1.6,wood,-3.6,3);box(1,.9,1,white,.8,7.3);box(1.1,.8,.6,white,2.6,7.5);box(1,1.2,.05,aqua,2.6,7.85,1.1,false);
 box(.5,.45,.7,white,5.2,7.3);box(.6,.5,.25,white,5.2,7.75,.45);
 // bath
 box(3,.6,1.6,aqua,9,6.8);box(2.7,.03,1.3,M(0xbfeaf5,.05),9,6.8,.6,false);box(.5,.3,.4,green,7,4);for(let i=0;i<3;i++)box(.15,.35,.15,[blue,green,aqua][i],11.6,3+i*.3,.9,false);
 // backyard
 for(let i=0;i<5;i++)box(.8,.04,.6,stone,0,-9-i*.9,0,false);box(1.6,2,1.2,stone,10,-11.5);
 for(const x of [-6,-2])box(.1,1.8,.1,stone,x,-11);box(4,.06,.06,stone,-4,-11,1.75,false);box(.8,.9,.03,white,-4.8,-11,.85,false);box(.8,.7,.03,blue,-3.2,-11,1.05,false);
 const tree=(x,z)=>{box(.3,1.6,.3,wood,x,z);for(const [a,b,c] of [[0,2.2,0],[.5,1.9,.2],[-.5,1.9,-.1]])ball(.7,green,x+a,b,z+c)};
 tree(-10.5,-11);tree(6,-12);tree(-9,10);tree(7,10);
 // boundary, gate, front porch roof
 for(const [w,d,x,z] of [[28,.2,0,-14],[.2,25,-14,-1.5],[.2,25,14,-1.5],[11,.2,-8.5,11],[14.5,.2,6.7,11]])box(w,1.1,d,stone,x,z);
 const tiles=surface(0xc4402a,'roof',3,1);box(3.6,.18,1.6,tiles,-2,8.6,2.65,false);for(const x of [-3.6,-.4])box(.12,2.65,.12,wood,x,9.3);
 // warm lamps
 const glow=new T.MeshStandardMaterial({color:0xfff2cc,emissive:0xffd27a,emissiveIntensity:2});
 for(const [x,z] of [[-8,-4.5],[0,-4.5],[8,-4.5],[-8,4],[3,4],[9,4]]){box(.7,.08,.7,glow,x,z,2.8,false);const l=new T.PointLight(0xffd9a0,5,9,1.6);l.position.set(x,2.5,z);scene.add(l)}
}

