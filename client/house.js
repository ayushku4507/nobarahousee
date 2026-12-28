import * as T from 'three';

export const colliders=[],solids=[],doors=[],ponds=[];

const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function canvasTexture(base,kind,repeatX=1,repeatY=1){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
 ctx.fillStyle='#'+new T.Color(base).getHexString();ctx.fillRect(0,0,512,512);
 if(kind==='wood'){
  for(let y=0;y<512;y++){const v=hash(y,17);ctx.fillStyle=`rgba(${v>.5?255:12},${v>.5?220:6},${v>.5?150:0},${.04+v*.07})`;ctx.fillRect(0,y,512,1)}
  for(let y=0;y<512;y+=86){ctx.strokeStyle='rgba(64,34,17,.2)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(140,y-5,300,y+6,512,y);ctx.stroke()}
 }else if(kind==='tatami'){
  for(let y=0;y<512;y+=5){ctx.fillStyle=y%10?'rgba(63,81,35,.12)':'rgba(247,232,176,.2)';ctx.fillRect(0,y,512,2)}
  for(let x=0;x<512;x+=4){ctx.fillStyle=x%8?'rgba(91,77,40,.1)':'rgba(247,232,176,.16)';ctx.fillRect(x,0,1,512)}
  ctx.strokeStyle='rgba(62,78,43,.65)';ctx.lineWidth=8;ctx.strokeRect(6,6,500,500);
 }else if(kind==='wall'){
  for(let i=0;i<2800;i++){const x=hash(i,3)*512,y=hash(i,8)*512,a=.02+hash(i,9)*.06;ctx.fillStyle=`rgba(109,82,56,${a})`;ctx.fillRect(x,y,1+hash(i,2)*3,1+hash(i,4)*2)}
 }else if(kind==='tile'){
  for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){ctx.strokeStyle='rgba(255,255,255,.24)';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,58,58);ctx.fillStyle='rgba(24,82,100,.08)';ctx.fillRect(x+4,y+4,56,56)}
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeatX,repeatY);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;return map;
}

export function buildHouse(scene){
 const mat=(color,roughness=.78,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
 const wood=mat(0x8e5a35,.52,{map:canvasTexture(0x95613b,'wood',2,1)}),darkWood=mat(0x533625,.55,{map:canvasTexture(0x63452d,'wood',1,1)});
 const trim=mat(0x6f482b,.5,{map:canvasTexture(0x795332,'wood',2,1)}),cream=mat(0xf0e4d2,.92,{map:canvasTexture(0xeee0cb,'wall',3,2)});
 const tatami=mat(0xb5a674,.92,{map:canvasTexture(0xb8aa7c,'tatami',2,1)}),tile=mat(0x899997,.4,{map:canvasTexture(0x8da2a1,'tile',2,2)});
 const paper=mat(0xffedce,.82,{color:0xffedce,emissive:0xf3d8aa,emissiveIntensity:.11,transparent:true,opacity:.91,side:T.DoubleSide});
 const fabric=mat(0x9c3843,.94),navy=mat(0x354d65,.92),sage=mat(0x758367,.9),white=mat(0xf6f2e9,.35),black=mat(0x16191b,.24),metal=mat(0x8b9698,.3,{metalness:.72});
 const add=(geo,material,x,y,z,{solid=false,cast=true,receive=true}={})=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;scene.add(m);if(solid){solids.push(m);colliders.push(new T.Box3().setFromObject(m))}return m};
 const box=(w,h,d,material,x,y,z,opt={})=>add(new T.BoxGeometry(w,h,d),material,x,y,z,opt);
 const sphere=(r,material,x,y,z)=>add(new T.SphereGeometry(r,20,14),material,x,y,z);
 const cylinder=(rt,rb,h,material,x,y,z)=>add(new T.CylinderGeometry(rt,rb,h,18),material,x,y,z);
 const floor=(x1,x2,z1,z2,material)=>{const m=add(new T.PlaneGeometry(x2-x1,z2-z1),material,(x1+x2)/2,.008,(z1+z2)/2,{cast:false});m.rotation.x=-Math.PI/2;return m};
 // A compact, lived-in 1980s Japanese family home with a visible yard and entry step.
 floor(-40,40,-40,40,mat(0x668250,.98));
 floor(-12,-4,-8,-1,tatami);floor(-4,4,-8,-1,tatami);floor(4,12,-8,-1,wood);
 floor(-12,12,-1,1,wood);floor(-12,-5,1,8,wood);floor(-5,5,1,8,tile);floor(5,12,1,8,tile);
 floor(-12,-4,-8,-1,mat(0xc0ad7c,.9,{map:canvasTexture(0xc1b080,'tatami',2,2)}));
 // Walls are split around real sliding-door openings; timber caps and skirting add depth.
 const wall=(alongX,f,a,b,openings=[])=>{let cursor=a;for(const d of [...openings,null]){const end=d===null?b:d-.9;if(end>cursor){const len=end-cursor,mid=(cursor+end)/2;
  if(alongX){box(len,2.65,.22,cream,mid,1.325,f,{solid:true});box(len,.11,.26,trim,mid,2.68,f);box(len,.14,.27,darkWood,mid,.13,f)}
  else{box(.22,2.65,len,cream,f,1.325,mid,{solid:true});box(.26,.11,len,trim,f,2.68,mid);box(.27,.14,len,darkWood,f,.13,mid)}
 }if(d!==null)cursor=d+.9}};
 wall(true,-8,-12,12,[-8,0]);wall(true,8,-12,12,[-2]);wall(false,-12,-8,8);wall(false,12,-8,8);
 wall(true,-1,-12,12,[-8,0,8]);wall(true,1,-12,12,[-8,-2,3,9]);
 for(const x of [-5,5])wall(false,x,-8,-1,[-4]);for(const x of [-5,0,5])wall(false,x,1,8,[4]);
 // Ceiling panels frame each room but leave the porch and garden open.
 for(const [x1,x2,z1,z2] of [[-12,-5,-8,-1],[-5,5,-8,-1],[5,12,-8,-1],[-12,-5,1,8],[-5,5,1,8],[5,12,1,8]]){
  const c=add(new T.PlaneGeometry(x2-x1,z2-z1),mat(0xe8ddca,.96), (x1+x2)/2,2.83,(z1+z2)/2,{cast:false});c.rotation.x=Math.PI/2;
  box(x2-x1,.06,.08,trim,(x1+x2)/2,2.78,z1);box(x2-x1,.06,.08,trim,(x1+x2)/2,2.78,z2);
 }
 // Sliding shoji screens with dark timber rails and glowing paper panels.
 const makeDoor=(name,x,z,axis='x',front=false)=>{
  const group=new T.Group();group.position.set(x,0,z);group.rotation.y=axis==='z'?Math.PI/2:0;scene.add(group);
  const frame=box(1.78,.12,.12,trim,0,2.24,0);frame.parent.remove(frame);group.add(frame);
  const sill=box(1.78,.1,.14,darkWood,0,.04,0);sill.parent.remove(sill);group.add(sill);
  const panels=[];
  for(const side of [-1,1]){const p=new T.Group();p.position.x=side*.42;group.add(p);
   const paperPanel=box(.79,2.03,.045,paper,0,1.12,0);paperPanel.parent.remove(paperPanel);p.add(paperPanel);
   for(const yy of [.12,2.12]){const rail=box(.84,.065,.09,trim,0,yy,0);rail.parent.remove(rail);p.add(rail)}
   for(const xx of [-.41,.41]){const rail=box(.065,2.07,.09,trim,xx,1.12,0);rail.parent.remove(rail);p.add(rail)}
   for(let i=1;i<=5;i++){const rail=box(.79,.027,.065,trim,0,.2+i*.32,0);rail.parent.remove(rail);p.add(rail)}
   panels.push(p)
  }
  const d={name,x,z,axis,group,panels,open:false,progress:0,front};doors.push(d);return d;
 };
 makeDoor('Entry',-2,7.86,'x',true);makeDoor('Living room',0,-1,'x');makeDoor('Tatami room',-8,-1,'x');makeDoor('Bedroom',-5,-4,'z');makeDoor('Bath',0,4,'z');makeDoor('Kitchen',5,4,'z');
 // Exterior shoji windows: pale paper catches sunlight through a proper wood lattice.
 const windowWall=(x,z,alongX=true)=>{const g=new T.Group();g.position.set(x,1.42,z);if(!alongX)g.rotation.y=Math.PI/2;scene.add(g);
  const pane=box(2.2,1.35,.045,paper,0,0,0);pane.parent.remove(pane);g.add(pane);
  for(const xx of [-1.15,1.15]){const q=box(.08,1.52,.11,trim,xx,0,0);q.parent.remove(q);g.add(q)}
  for(const yy of [-.73,.73]){const q=box(2.36,.08,.11,trim,0,yy,0);q.parent.remove(q);g.add(q)}
  for(let i=1;i<6;i++){const q=box(.035,1.35,.06,wood,-1.1+i*.36,0,.02);q.parent.remove(q);g.add(q)}
  for(let i=1;i<3;i++){const q=box(2.2,.035,.06,wood,0,-.73+i*.48,.02);q.parent.remove(q);g.add(q)}
 };
 windowWall(-7.5,-7.88);windowWall(8,-7.88);windowWall(11.88,4,false);windowWall(-11.88,4,false);
 // Tokonoma alcove and family scroll.
 box(1.9,.18,.72,darkWood,2.6,1.15,-7.3);box(1.42,1.54,.08,mat(0xe8dcc7,.95),2.6,1.92,-7.84);
 box(.06,1.34,.08,trim,2.6,1.91,-7.78);box(.72,.98,.025,mat(0xe9dfce,.94),2.6,1.98,-7.72);
 for(let i=0;i<3;i++){const ink=mat([0x365745,0xa14538,0x2f5066][i],.8);box(.06,.6-i*.08,.02,ink,2.43+i*.16,2.06,-7.68)}
 cylinder(.18,.22,.34,mat(0xb88252,.68),2.6,.43,-7.32);sphere(.17,sage,2.6,.68,-7.32);sphere(.11,mat(0xc9a442,.8),2.48,.73,-7.3);
 // Living room: raised TV console, CRT-like television, couch and a fabric-covered kotatsu.
 box(3.2,.17,.56,darkWood,-8, .67,-4.25,{solid:true});box(3.28,.11,.62,wood,-8,.82,-4.25);
 for(const x of [-9.35,-8,-6.65])box(.08,.45,.08,trim,x,.36,-4.25);box(2.9,.42,.11,trim,-8,.34,-3.98);
 box(1.48,.12,.12,black,-8,1.24,-4.18);box(1.36,.82,.11,black,-8,1.63,-4.23);
 const tvScreen=mat(0x17232a,.2,{emissive:0x4aa7c8,emissiveIntensity:.32});box(1.22,.67,.025,tvScreen,-8,1.64,-4.16,{cast:false});
 box(.12,.1,.08,metal,-8,1.15,-4.13);box(.72,.025,.3,trim,-8,1.08,-4.13);
 // Soft rectangular sofa with back, arms, seat seams and visible cushions.
 box(3.1,.28,1.02,sage,-5.7,.53,-4.45,{solid:true});box(3.1,.94,.3,sage,-5.7,1.12,-4.84,{solid:true});
 for(const x of [-7.22,-4.18])box(.3,.72,1.08,sage,x,.88,-4.45,{solid:true});
 for(const x of [-6.55,-5.72,-4.89]){box(.74,.12,.8,mat(0x879174,.93),x,.73,-4.45);box(.66,.54,.14,mat(0x839077,.93),x,1.12,-4.64)}
 // Kotatsu low table and draped quilt.
 box(2.6,.12,1.45,mat(0x8e6040,.48),-8,.52,-6.45,{solid:true});
 for(const x of [-9.08,-6.92])for(const z of [-7.02,-5.88])box(.12,.45,.12,darkWood,x,.25,z);
 box(2.9,.2,1.72,fabric,-8,.38,-6.45);box(2.42,.11,1.26,wood,-8,.68,-6.45);
 for(const [x,z,c] of [[-9.7,-6.45,0xb64a4c],[-6.3,-6.45,0x5f728b],[-8,-5.25,0xbba76e]]){
  box(.72,.18,.72,mat(c,.95),x,.16,z);box(.55,.1,.55,mat(c,.95),x,.26,z)
 }
 // Book shelf, clock and small family objects.
 box(.18,1.85,1.65,trim,-11.3,1.06,-4.6,{solid:true});box(.2,.09,1.68,darkWood,-11.3,1.65,-4.6);box(.2,.09,1.68,darkWood,-11.3,.98,-4.6);box(.2,.09,1.68,darkWood,-11.3,.31,-4.6);
 const bookColors=[0x6683a8,0x9b523b,0xc4a34a,0x637957,0x8a668b,0xd1c2a1];
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){const h=.35+(i%2)*.08;box(.11,h,.19,mat(bookColors[(row+i)%bookColors.length],.75),-11.16,.58+row*.66+h/2,-5.2+i*.27)}
 cylinder(.25,.25,.08,black,-10.7,2.16,-7.35);cylinder(.19,.19,.02,white,-10.7,2.21,-7.35);box(.025,.14,.018,trim,-10.7,2.27,-7.34);
 // Dining room table and four chair frames.
 box(2.75,.16,1.55,wood,-8.25,.86,4.15,{solid:true});box(2.83,.08,1.62,mat(0xc08a52,.42),-8.25,.97,4.15);
 for(const x of [-9.35,-7.15])for(const z of [3.58,4.72])box(.09,.78,.09,trim,x,.39,z);
 const chair=(x,z,rot=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const a=box(.67,.1,.68,mat(0x9d6d43,.65),0,.48,0,{solid:true});a.parent.remove(a);g.add(a);
  for(const xx of [-.27,.27])for(const zz of [-.27,.27]){const leg=box(.07,.47,.07,trim,xx,.23,zz);leg.parent.remove(leg);g.add(leg)}
  const back=box(.68,.68,.09,mat(0x956540,.66),0,.86,-.3);back.parent.remove(back);g.add(back);
  for(const yy of [.68,.86,1.04]){const slat=box(.58,.035,.06,trim,0,yy,-.33);slat.parent.remove(slat);g.add(slat)} };
 chair(-8.25,3.05,Math.PI);chair(-8.25,5.22);chair(-10.05,4.15,Math.PI/2);chair(-6.45,4.15,-Math.PI/2);
 cylinder(.16,.2,.1,white,-8.8,1.09,4.1);cylinder(.13,.13,.03,mat(0x9f4333,.4),-8.8,1.16,4.1);box(.4,.025,.25,mat(0xdbcba9,.8),-7.7,1.07,4.2);
 // Kitchen: tiled splashback, cupboards, counter, sink, stove, fridge and kettle.
 box(5.1,.94,.78,wood,-8.55,.49,7.38,{solid:true});box(5.16,.1,.84,mat(0xe2ddd1,.28,{metalness:.1}),-8.55,1.02,7.38);
 box(5.2,.62,.12,tile,-8.55,1.52,7.84);for(let x=-10.7;x<-6.2;x+=1.08)box(.8,.66,.06,cream,x,1.85,7.72);
 box(1.05,.035,.57,metal,-8.4,1.09,7.34);box(.08,.3,.08,metal,-8.4,1.24,7.08);box(.06,.24,.28,metal,-8.4,1.37,7.18);
 for(const x of [-10.15,-9.45]){cylinder(.2,.2,.035,black,x,1.09,7.25);cylinder(.12,.12,.025,metal,x,1.12,7.25)}
 box(.92,1.86,.88,white,-11.25,.93,6.88,{solid:true});box(.78,.66,.035,mat(0xd9e4e0,.3),-11.25,1.67,7.34);box(.7,.05,.04,trim,-11.25,1.23,7.36);
 // upper cabinets
 for(const x of [-10.55,-9.35,-8.15,-6.95]){box(1.05,.82,.32,wood,x,2.24,7.54);box(.035,.7,.035,darkWood,x+.48,2.24,7.34);sphere(.025,metal,x+.37,2.22,7.3)}
 cylinder(.13,.14,.22,metal,-7.25,1.23,7.28);cylinder(.09,.09,.08,mat(0x252b2c,.22),-7.25,1.38,7.28);
 // Bedroom: simple futon, duvet folds, study desk, chair and school notebooks.
 box(2.12,.18,2.72,darkWood,9.2,.27,-5.8,{solid:true});box(2.22,.2,2.83,navy,9.2,.47,-5.8);
 box(2.12,.08,1.4,mat(0x526885,.93),9.2,.6,-6.28);box(1.18,.18,.6,white,9.2,.65,-6.67);
 for(let i=0;i<4;i++)box(1.72,.022,.035,mat(0x7487a1,.95),9.2,.59,-5.9+i*.27);
 box(2.6,.12,.75,wood,7.15,.78,-7.2,{solid:true});for(const x of [6.05,8.25])box(.08,.74,.08,trim,x,.37,-7.2);
 box(1.2,.045,.55,mat(0xded2b7,.8),6.75,.88,-7.16);box(.42,.055,.32,mat(0x52739a,.88),7.42,.93,-7.2);box(.38,.035,.27,white,7.4,.98,-7.2);
 box(.58,.08,.58,wood,7.15,.46,-6.3);for(const x of [6.9,7.4])box(.06,.44,.06,trim,x,.22,-6.3);box(.58,.62,.08,trim,7.15,.78,-6.58);
 box(.92,1.95,.62,trim,11.25,.98,-7.32,{solid:true});for(let i=0;i<4;i++)box(.8,.035,.6,darkWood,11.25,.55+i*.43,-6.98);
 for(let i=0;i<8;i++)box(.07,.23+(i%3)*.06,.14,mat(bookColors[i%bookColors.length],.8),10.92+i*.09,.77,-6.93);
 // Bathroom, wash area and a raised Japanese tub.
 box(2.95,.12,1.65,white,8.5,.39,6.65,{solid:true});box(2.7,.52,1.4,mat(0xb9e1e5,.19),8.5,.68,6.65);box(2.48,.06,1.2,mat(0xd6f0ee,.1),8.5,.98,6.65);
 box(1.0,.72,.46,white,5.05,.46,7.15,{solid:true});box(.78,.18,.58,white,5.05,.9,7.16);box(.12,.35,.12,metal,5.05,1.05,7.28);
 box(.66,.47,.8,white,2.95,.42,7.3,{solid:true});box(.76,.09,.9,white,2.95,.67,7.3);box(.43,.08,.55,mat(0xeff1ea,.25),2.95,.73,7.28);box(.08,.35,.08,white,2.95,.96,7.6);
 // Genkan, shoe cabinet and footwear at the entrance.
 box(2.5,.25,1.6,tile,-2,.08,7.1);box(2.5,.18,1.55,wood,-2,.28,6.2);
 box(.16,1.5,1.7,trim,-10.9,.75,6.15,{solid:true});for(let i=0;i<4;i++)box(.2,.06,1.74,darkWood,-10.9,.28+i*.38,6.15);
 for(let i=0;i<3;i++){box(.24,.1,.34,mat(0x443d38,.9),-10.65,.17,5.62+i*.44);box(.16,.08,.3,mat(0x857d6d,.9),-10.4,.17,5.62+i*.44)}
 // Garden path and stepping stones.
 for(let i=0;i<6;i++){const s=box(.85,.055,.62,mat(0x999b91,.96),-2, .02,9.2+i*.76);s.rotation.y=(i%2?-.08:.08)}
 const tree=(x,z)=>{cylinder(.13,.19,1.5,darkWood,x,.75,z);for(const [dx,dy,dz,r] of [[0,1.85,0,.68],[.42,1.6,.15,.54],[-.42,1.55,-.12,.55],[0,2.25,.2,.5]])sphere(r,sage,x+dx,dy,z+dz)};
 tree(-10.5,-11);tree(6,-12);tree(-9,10.5);tree(8,10);
 const shrub=(x,z,s=1)=>{for(const [dx,dz,r] of [[0,0,.62],[-.42,.05,.45],[.39,-.08,.48],[.04,.34,.4]]){const b=sphere(r*s,sage,x+dx*s,.42*s,z+dz*s);b.scale.y=.78}};
 shrub(-11.6,2.9,.9);shrub(11.5,3,.92);shrub(-10.7,-10.8,.8);shrub(10.6,-10.6,.85);
 // Continuous, tall concrete boundary with an iron gate. Every segment is a collider.
 const boundary=mat(0xaaa99f,.92,{map:canvasTexture(0xb4b3aa,'wall',2,1)});
 box(28,2.5,.2,boundary,0,1.25,-14,{solid:true});
 box(.2,2.5,28,boundary,-14,1.25,0,{solid:true});box(.2,2.5,28,boundary,14,1.25,0,{solid:true});
 box(11.5,2.5,.2,boundary,-8.25,1.25,14,{solid:true});box(11.5,2.5,.2,boundary,8.25,1.25,14,{solid:true});
 box(5,.16,.18,darkWood,0,1.05,13.94,{solid:true});
 for(const x of [-2.4,-1.2,0,1.2,2.4])box(.09,2.1,.1,trim,x,1.15,13.94,{solid:true});
 box(5.1,.12,.14,trim,0,2.2,13.94,{solid:true});
 // Narrow neighborhood road and utility poles outside the yard.
 floor(-22,22,14.15,18.5,mat(0x353b3e,.96));
 box(44,.07,.1,mat(0xd7d0ad,.8),0,.04,18.1);box(44,.07,.1,mat(0xd7d0ad,.8),0,.04,14.6);
 const wire=mat(0x343c41,.5,{metalness:.3});
 for(const x of [-19,19]){
  cylinder(.11,.14,6.4,mat(0x77776d,.7),x,3.2,16.2);
  box(1.25,.13,.14,mat(0x77776d,.7),x,5.35,16.2);box(.9,.1,.12,mat(0x77776d,.7),x,4.55,16.2);
  for(const dx of [-.48,0,.48])cylinder(.035,.035,.52,mat(0x9da5a0,.5),x+dx,5.02,16.2);
 }
 const cable=(a,b)=>{const curve=new T.CatmullRomCurve3([new T.Vector3(...a),new T.Vector3((a[0]+b[0])/2,Math.min(a[1],b[1])-.7,(a[2]+b[2])/2),new T.Vector3(...b)]);scene.add(new T.Mesh(new T.TubeGeometry(curve,24,.018,6,false),wire))};
 cable([-19,5.2,16.2],[19,5.2,16.2]);cable([-19,4.55,16.2],[19,4.55,16.2]);
 // Two koi garden ponds with stone rims and softly rippled water. The basin interior is blocked.
 const waterMat=new T.MeshPhysicalMaterial({color:0x438c91,roughness:.2,metalness:.08,transparent:true,opacity:.88,clearcoat:.85,clearcoatRoughness:.12});
 const makePond=(x,z,w,d)=>{
  box(w,.16,d,mat(0x666c64,.95),x,.1,z,{solid:true});
  for(const [xx,zz,ww,dd] of [[x,z-d/2,w,.24],[x,z+d/2,w,.24],[x-w/2,z,.24,d],[x+w/2,z,.24,d]])box(ww,.28,dd,mat(0x9b9a8a,.88),xx,.2,zz,{solid:true});
  const water=add(new T.PlaneGeometry(w-.4,d-.4),waterMat,x,.2,z,{cast:false});water.rotation.x=-Math.PI/2;ponds.push({mesh:water,x,z,w:w-.4,d:d-.4,phase:Math.random()*6});
  for(const [dx,dz,r] of [[-.62,-.22,.27],[.48,.31,.22],[-.08,.4,.16]]){const lily=add(new T.CircleGeometry(r,20),mat(0x608b52,.9),x+dx,.23,z+dz,{cast:false});lily.rotation.x=-Math.PI/2}
  for(const [dx,dz,c] of [[-.8,-.1,0xc15c47],[.55,-.28,0xe1ad52]]){const koi=sphere(.12,mat(c,.42),x+dx,.28,z+dz);koi.scale.set(1,.45,.6)}
 };
 makePond(7.1,10.5,3.8,2.3);makePond(-8.2,10.4,3.4,2.2);
 // Study nook detail based on the supplied reference: book wall, curtained shoji and desk setup.
 for(const x of [9.6,10.15])box(.12,1.55,.18,mat(bookColors[x===9.6?2:4],.76),x,1.72,-7.72);
 box(.72,.62,.1,black,6.45,1.26,-7.55);box(.58,.45,.025,mat(0x75a6af,.35,{emissive:0x23464a,emissiveIntensity:.2}),6.45,1.27,-7.48);
 for(const x of [6.15,8.15]){const curtain=box(.4,1.42,.12,sage,x,1.42,-7.72);curtain.rotation.z=x<7?-.08:.08}
 // Full Japanese suburban house silhouette: intersecting red gable roofs and a raised upstairs wing.
 const roof=mat(0x9b3728,.62,{map:canvasTexture(0x9c3829,'tile',4,1),side:T.DoubleSide});
 const fascia=mat(0x6b3027,.62),gable=mat(0xe9dfca,.94,{map:canvasTexture(0xe9dfca,'wall',2,1),side:T.DoubleSide});
 const roofFace=points=>{const geo=new T.BufferGeometry(),verts=points.flat();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();const mesh=new T.Mesh(geo,roof);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh};
 const roofSection=(x1,x2,z1,z2,axis='x',eave=3.02,peak=4.55)=>{
  if(axis==='x'){
   const mid=(z1+z2)/2;
   roofFace([[x1,peak,mid],[x2,peak,mid],[x2,eave,z1],[x1,eave,z1]]);
   roofFace([[x1,peak,mid],[x2,peak,mid],[x2,eave,z2],[x1,eave,z2]]);
   for(const z of [z1,z2]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x1,eave,z,(x1+x2)/2,peak,z,x2,eave,z],3));g.computeVertexNormals();const m=new T.Mesh(g,gable);scene.add(m)}
   box(x2-x1+.14,.13,.16,fascia,(x1+x2)/2,eave,z1);box(x2-x1+.14,.13,.16,fascia,(x1+x2)/2,eave,z2);
   box(x2-x1+.22,.2,.22,roof,(x1+x2)/2,peak,mid);
  }else{
   const mid=(x1+x2)/2;
   roofFace([[mid,peak,z1],[mid,peak,z2],[x1,eave,z2],[x1,eave,z1]]);
   roofFace([[mid,peak,z1],[mid,peak,z2],[x2,eave,z2],[x2,eave,z1]]);
   for(const x of [x1,x2]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x,eave,z1,x,peak,(z1+z2)/2,x,eave,z2],3));g.computeVertexNormals();const m=new T.Mesh(g,gable);scene.add(m)}
   box(.16,.13,z2-z1+.14,fascia,x1,eave,(z1+z2)/2);box(.16,.13,z2-z1+.14,fascia,x2,eave,(z1+z2)/2);
   box(.22,.2,z2-z1+.22,roof,mid,peak,(z1+z2)/2);
  }
 };
 roofSection(-12,12,-8,8,'x',3.04,4.7);
 roofSection(-7,1,-8,0,'z',3.1,4.85);
 roofSection(2,12,-3,8,'z',3.02,4.42);
 roofSection(-12,-5,-1,8,'z',3.02,4.18);
 // Upstairs room volume with cream siding, dark beams and blue-panel windows.
 box(7.1,1.65,5.5,gable,.1,3.9,-4.2);box(7.3,.12,5.7,trim,.1,3.12,-4.2);
 for(const x of [-3.35,3.55])box(.16,1.75,.16,trim,x,3.95,-4.2);
 for(const [x,z] of [[-1.9,-6.99],[1.8,-6.99]]){
  box(1.25,1.02,.09,trim,x,4.05,z);box(1.02,.78,.035,mat(0x9fc8d5,.28,{metalness:.08}),x,4.05,z+.055);
  box(.07,1.02,.12,trim,x,4.05,z);box(1.25,.075,.12,trim,x,4.05,z);
 }
 roofSection(-3.7,3.8,-7.1,-1.3,'x',4.78,6.15);
 // A small upstairs gable vent and porch awning details echo the reference silhouette.
 box(.62,.46,.09,darkWood,.1,4.33,-7.02);box(.43,.28,.035,mat(0xa4d0dc,.3),.1,4.33,-6.96);
 for(const x of [-3.85,-.15])box(.12,2.55,.12,trim,x,1.28,9.35);
 roofSection(-4,0,6.7,9.55,'x',3.04,4.18);
 // Front windows, corner posts and a small gable vent give the street-facing elevation depth.
 windowWall(-8,7.88);windowWall(7.4,7.88);
 for(const x of [-11.8,-5.2,1,11.8])box(.15,2.62,.18,trim,x,1.31,7.84);
 box(23.8,.13,.2,trim,0,2.68,7.83);
 box(.68,.54,.08,darkWood,5.4,3.58,7.91);box(.46,.32,.035,mat(0xa7d1dc,.3),5.4,3.58,7.96);
 // Warm ceiling lanterns and small bounce lights for softer, readable indoor shadows.
 const glow=mat(0xffedcb,.3,{emissive:0xffd995,emissiveIntensity:1.1});
 for(const [x,z] of [[-8,-4.4],[0,-4.4],[8,-4.4],[-8,4],[0,4],[8,4]]){box(.54,.1,.54,glow,x,2.72,z,{cast:false});const l=new T.PointLight(0xffd6a0,13,8,1.7);l.position.set(x,2.48,z);scene.add(l)}
 const paperLamp=new T.Group();paperLamp.position.set(-2,2.25,-4.25);scene.add(paperLamp);cylinder(.22,.3,.42,mat(0xffe4b6,.9,{emissive:0xffb958,emissiveIntensity:.6,transparent:true,opacity:.82}),-2,2.25,-4.25);
 const fill=new T.HemisphereLight(0xd7e4ff,0x644936,.42);scene.add(fill);
 return doors;
}

