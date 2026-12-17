import * as THREE from '../lib/three.module.js';
const T=THREE,$=s=>document.getElementById(s),{sin,cos,PI,hypot,abs,min,max}=Math,S=new T.Scene,C=new T.PerspectiveCamera(62,1,.08,1600),R=new T.WebGLRenderer({antialias:true});
R.domElement.id='world';document.body.append(R.domElement)
let high=true,ui=0,mode=0,X=2.55,Z=128,A=0,V=6,goal=null,route=[],keys={},lap=0,timer=0,best=0;
let quality=1
const touchDevice=(navigator.maxTouchPoints||0)>0||matchMedia('(pointer:coarse)').matches;
const desktopMode=matchMedia('(min-width:600px) and (min-height:650px)').matches;
let desktopHudActive=false;
if(desktopMode){
 document.body.classList.add('desktop-mode');
 V=0;
}
if(touchDevice)document.body.classList.add('touch-device');
function activateDesktopHUD(){
 if(!desktopMode)return;
 desktopHudActive=!desktopHudActive;
 document.body.classList.toggle('desktop-hud-ready',desktopHudActive);
 const button=$('activate-desktop-hud');
 if(button)button.textContent=desktopHudActive?'مخفی‌کردن HUD':'فعال‌کردن HUD';
 if(desktopHudActive){
  sound();
  note('HUD کامل فعال شد');
 }
}
window.activateDesktopHUD=activateDesktopHUD;
function resize(){
 let w=innerWidth,h=innerHeight;C.aspect=w/h;C.updateProjectionMatrix();R.setPixelRatio(1)
 let scale=quality===2?min(3840/max(w,h),2160/min(w,h)):quality?min(devicePixelRatio,1.6):.8
 let W=Math.round(w*scale),H=Math.round(h*scale)
 R.setSize(W,H,false);R.domElement.style.width=w+'px';R.domElement.style.height=h+'px'
 $('quality').textContent=quality===2?'4K • '+R.domElement.width+'×'+R.domElement.height:quality?'گرافیک بالا':'گرافیک سبک'
}
window.onresize=resize;resize();$('quality').onclick=()=>{quality=(quality+1)%3;high=quality>0;resize()}
$('view').onclick=()=>{$('view').textContent=['دوربین ۱','نزدیک','کاپوت','هوایی','کابین'][mode=(mode+1)%5]}
S.background=new T.Color(0x84cef8);S.fog=new T.FogExp2(0xffe6ce,.0031)
let sun=new T.DirectionalLight(0xffedd5,2.1);sun.position.set(-80,110,40);S.add(sun,new T.HemisphereLight(0xfffaff,0x9396ae,1.65))
let state=881,random=()=>((state=state*16807%2147483647)/2147483647)
function texture(w,h,paint){
 let e=document.createElement('canvas');e.width=w;e.height=h;paint(e.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(e);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
let env=texture(1024,512,(k,w,h)=>{
let g=k.createLinearGradient(0,0,0,h);for(let [f,c] of [[0,'#1b528e'],[.32,'#5196ce'],[.46,'#ffdeae'],[.52,'#fff3cf'],[.53,'#242f41'],[1,'#57595c']])g.addColorStop(f,c)
k.fillStyle=g;k.fillRect(0,0,w,h)
for(let i=0;i<100;i++){k.fillStyle=random()>.4?'#263548':'#778da0';k.fillRect(i*10,215+random()*48,10,75)}
for(let j of [40,410,820]){k.fillStyle='white';k.fillRect(j,135,118,16)}
});env.mapping=T.EquirectangularReflectionMapping
const sky=new T.Mesh(new T.SphereGeometry(1100,36,24),new T.ShaderMaterial({uniforms:{dark:{value:0},rainy:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float dark,rainy;varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(13.71,71.43)))*48538.); }
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec3 n=normalize(v);float a=max(.0,n.y);vec2 p=n.xz/(a+.04)*1.8;
float f=noise(p)*.55+noise(p*2.1)*.27+noise(p*4.3)*.14+noise(p*9.)*.07;
vec3 c=mix(vec3(1.,.46,.21),vec3(.043,.19,.49),smoothstep(.0,.39,a));c=mix(c,vec3(1.,.68,.46),smoothstep(.51,.76,f)*.8*smoothstep(.03,.24,a));
float b=max(0.,dot(n,normalize(vec3(-.21,.19,-1.))));c+=vec3(1.,.72,.35)*(pow(b,18.)*.19+pow(b,680.)*.75+step(.99965,b)*1.8);c=mix(c,vec3(.22,.3,.38)+f*.24,rainy*.8); c=mix(c,vec3(.003,.011,.042)+vec3(.04,.04,.055)*f+step(.999,dot(n,normalize(vec3(.25,.33,-1.))))*.8,dark);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}))
S.add(sky);S.fog=new T.FogExp2(0xe5a889,.0039)
S.children.find(m=>m.isHemisphereLight).intensity=1.36
sun.color.set(0xffce88);sun.intensity=2.65;S.add(sun.target)
sun.castShadow=true;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:280});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.035
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;', 'return mix(shadow,1.0,smoothstep(.35,.5,max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5))));')
let asphalt=texture(768,768,(k,w,h)=>{
let bytes=k.createImageData(w,h)
for(let j=0;j<w*h;j++){let v=76+random()*29+random()*18-8*cos(j%w/768*8*PI);bytes.data.set([v-7,v,v+10,255],j*4)}k.putImageData(bytes,0,0)
for(let i=0;i<2000;i++){k.fillStyle='rgba(16,25,32,.055)';k.fillRect(random()*w,random()*h,random()*8,random()*85)}
for(let i=0;i<12;i++){let x=random()*w,y=random()*h;k.beginPath();k.moveTo(x,y);for(let j=0;j<18;j++)k.lineTo(x+=random()*10-4,y+=random()*8);k.strokeStyle='#16171d55';k.stroke()}
})
let facades=Array.from({length:5},(_,i)=>texture(512,512,(k,w,h)=>{
 k.fillStyle=['#d2bda8','#b28166','#dee0d7','#9baab0','#e3c9ac'][i];k.fillRect(0,0,w,h)
 for(let j=0;j<512;j+=8){k.fillStyle='#59483c33';k.fillRect(0,j,w,1)}
 for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
 let a=i===3?1:7,b=i===3?2:11;k.fillStyle='#343233';k.fillRect(x+a-2,y+b-2,68-a*2,68-b*2)
 let g=k.createLinearGradient(0,y,0,y+64);g.addColorStop(0,'#203246');g.addColorStop(1,random()>.83?'#edd39a':'#7798ac');k.fillStyle=g;k.fillRect(x+a,y+b,64-a*2,64-b*2)
 k.fillStyle='#d2c2aa';k.fillRect(x+31,y+b,2,64-b*2);k.fillRect(x+a-4,y+64-b,72-a*2,4);k.fillStyle='#1f22364c';k.fillRect(x+a-3,y+68-b,70-2*a,5)
 if(random()<.29){k.fillStyle='#e2d7bd88';k.fillRect(x+a,y+b,64-2*a,random()*30)}
 }
}))
let pools=new Map(),leaf=new T.IcosahedronGeometry(1,1)
function addInstance(geo,map,x,y,z,w,h,d,c,a=0,rep=1){
let id=geo.uuid+(map?.uuid||'')+rep
if(!pools.has(id)){let tex=map?.clone();if(tex){tex.repeat.y=rep;tex.needsUpdate=true}pools.set(id,{geo,tex,items:[]})}
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=a;dummy.updateMatrix();pools.get(id).items.push([dummy.matrix.clone(),c])
}
const foliage=texture(384,384,k=>{
for(let j=0;j<90;j++){let a=j*2.4,r=Math.sqrt(random()),x=192+114*r*cos(a),y=192+131*r*sin(a)
for(let i=0;i<140;i++){let b=random()*PI*2,t=Math.sqrt(random())*47,u=x+t*cos(b),v=y+t*sin(b)
let l=18+(y-v)*.23+(384-y)*.036+random()*11;k.fillStyle='hsl('+(82+random()*48)+',43%,'+l+'%)';k.beginPath();k.ellipse(u,v,4+random()*7,4,b,0,PI*2);k.fill()}}
})
let planes=new T.PlaneGeometry()
function tree(x,z){
addInstance(cube,null,x,2.4,z,.39,4.8,.4,0x574439)
for(let j=0;j<3;j++)addInstance(planes,foliage,x,5.8,z,6,7,1,0xffffff,j*PI/3)
}
let cube=new T.BoxGeometry(),batch=[],dummy=new T.Object3D(),seed=12,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function box(x,y,z,w,h,d,c,a=0){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=a;dummy.updateMatrix();batch.push([dummy.matrix.clone(),c])}
function mesh(geo,c,x,y,z,parent=S){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.43}));parent.add(m);m.position.set(x,y,z);return m}
function board(x,y,z,t,u,col='#073e49',w=14){
let e=document.createElement('canvas');e.width=768;e.height=256;let k=e.getContext('2d');k.fillStyle=col;k.fillRect(0,0,768,256);k.strokeStyle='#a1ffdc';k.lineWidth=9;k.strokeRect(9,9,750,238);k.textAlign='center';k.fillStyle='white';k.font='bold 86px Arial';k.fillText(t,384,117,720);k.fillStyle='#78ffca';k.font='bold 54px Arial';k.fillText(u,384,205,725)
let tex=new T.CanvasTexture(e);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,w/3),new T.MeshBasicMaterial({map:tex}));S.add(m);m.position.set(x,y,z);box(x,y/2,z+.2,.35,y,.35,0x495766)}
box(0,-.32,0,2400,.5,2400,0x859b62)
let nodes=[],edges=[],N=(x,z)=>{let n={x,z,next:[]};nodes.push(n);return n},dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function road(p,q,track=false){
p.next.push(q);q.next.push(p);edges.push([p,q]);let x=(p.x+q.x)/2,z=(p.z+q.z)/2,d=dist(p,q),a=Math.atan2(q.x-p.x,q.z-p.z)
addInstance(cube,asphalt,x,track?-.018:-.026,z,22,.06,d+(track?1.4:21.9),0xffffff,a,track?1:7)
for(let s of [-1,1]){
box(x+s*10*cos(a),.024,z-s*10*sin(a),track?1:.18,.02,track?d:d-21,track?(edges.length%2?0xef4437:0xffffff):0xffca60,a)
for(let j=-d/2+14;j<d/2-10;j+=10)box(x+sin(a)*j+s*5*cos(a),.03,z+cos(a)*j-s*5*sin(a),.15,.02,4,0xeee9d9,a)}
if(!track)box(x,.025,z,.18,.02,d-21,0xffe098,a)}
let shops=Array.from({length:3},(_,n)=>texture(1024,160,(k,w,h)=>{
for(let i=0;i<4;i++){let x=i*256
let g=k.createLinearGradient(0,50,0,160);g.addColorStop(0,'#1a2636');g.addColorStop(.63,'#708594');g.addColorStop(1,'#243246');k.fillStyle=g;k.fillRect(x,0,256,160)
for(let j=0;j<20;j++){k.fillStyle=random()>.45?'#ffc88677':'#16213199';k.fillRect(x+random()*245,89+random()*46,9,15)}
k.fillStyle='#18212e';for(let j=0;j<5;j++)k.fillRect(x+j*63,48,5,112)
k.fillStyle=['#066d74','#942c2e','#172639','#906535','#254361'][(n+i)%5];k.fillRect(x,0,255,48);k.fillStyle='#fff4c9';k.font='bold 30px Arial';k.textAlign='center';k.fillText(['کافه تهران','کتاب‌فروشی','رهگذر','فروشگاه پارس','آزادی','تهران موتور'][(n+i)%6],x+128,35,236)
k.fillRect(x+12,51,230,3)
}
}))
let grid=[]
for(let i=0;i<5;i++){grid[i]=[];for(let j=0;j<5;j++){let x=i*150-300,z=j*150-300,n=grid[i][j]=N(x,z);if(i)road(grid[i-1][j],n);if(j)road(grid[i][j-1],n)
if(i===4||j===4)continue
box(x+75,0,z+75,127,.23,127,0xb5b0a7)
for(let f=0;f<4;f++)for(let g=0;g<4;g++){
let u=x+30+30*f,v=z+30+30*g,h=9+Math.floor(rand()*11)*3
if(abs(u)<50&&v>0&&v<150)h=15+Math.floor(rand()*3)*3; if(h<15||hypot(u,v)<86){box(u,.2,v,29,.28,29,0x708852);for(let t of [-7,6])tree(u+t,v);continue}
addInstance(cube,facades[Math.floor(rand()*5)],u,h/2,v,25,h,25,0xffffff,0,Math.round(h/23))
box(u,h,v,26,.65,26,0xe0d5c6);box(u,h+1,v,6,2,7,0x90979b)
addInstance(cube,shops[(f+g+i)%3],u,1.6,v,25.25,3,25.25,0xffffff);box(u,3.2,v,25.6,.38,25.6,0xe2d1bd)
for(let k=-12;k<=12;k+=4)box(u+k,1.6,v,.21,3.1,25.4,0xbcae9c)
}
for(let t=18;t<140;t+=26){box(x+12,4,z+t,.22,8,.22,0x526576);box(x+10.5,8,z+t,3.3,.24,.55,0xfef1c4)}
for(let t=16;t<136;t+=16){tree(x+13,z+t+6);tree(x+t,z+13)}
for(let t=0;t<64;t++)for(let q of [12,138]){let c=t%2?0xfef5df:0x16877e;box(x+q,.13,z+12+t*2,.4,.26,2,c);box(x+12+t*2,.13,z+q,2,.26,.4,c)}

board(x+12,9,z+68,'ʀᴀʜɢᴢʀ ☇','سازنده بازی','#12243b',12)
board(x-13,5,z+35,['انقلاب','ولیعصر','آزادی','تهرانپارس'][i]+' ↑',['Enghelab','Valiasr','Azadi','Tehranpars'][i],'#086954',9)
}}
let west=[]
for(let i=0;i<2;i++){west[i]=[]
for(let j=0;j<5;j++){
let x=-500-i*200,z=-300+j*150,n=west[i][j]=N(x,z)
road(n,i?west[0][j]:grid[0][j]);if(j)road(west[i][j-1],n)
if(j===4)continue
for(let t=0;t<6;t++){tree(x+19+t*29,z+17);tree(x+19+t*29,z+133)}
if(i===0&&j===1)continue
for(let k=0;k<4;k++)for(let q=0;q<2;q++){let h=24+random()*54;addInstance(cube,facades[(k+j)%5],x+36+k*42,h/2,z+43+q*63,33,h,36,0xffffff,0,Math.round(h/24))}
}}
function tower(y,r1,r2,h,col){let m=mesh(new T.CylinderGeometry(r1,r2,h,24),col,-400,y,-75);m.castShadow=true;return m}
tower(54,4,10,108,0xe6dbca);tower(116,17,5,16,0xd4c4ae);tower(128,14,17,9,0x265578)
for(let j=0;j<4;j++)tower(124+j*3,17-j,17-j,1,0xf0f0dd)
tower(137,6,14,9,0xe5dfcf);tower(159,.75,2.4,37,0xf9eee5);tower(184,.22,.85,15,0xe44234).material.emissive.set(0xfa2436)
board(-325,7,13,'برج میلاد','MILAD  ←')
let ring=[];for(let i=0;i<80;i++){let a=i*PI/40;ring.push(N(500-150*cos(a),-150*sin(a)));if(i)road(ring[i-1],ring[i],true)}road(ring[79],ring[0],true);road(grid[4][2],ring[0])
for(let i=0;i<20;i++)for(let j=0;j<2;j++)box(340.5+i,.06,j,1,.04,1,(i+j)%2?0xffffff:0x13181e)
for(let j=0;j<100;j++){
 let a=j*PI/50
 for(let r of [137,163]){
 if(j<3||j>97)continue
 box(500-r*cos(a),.62,-r*sin(a),.32,1.12,r*.064,j%2?0xe8edee:0xc32836,-a)
 if(j%4===0){box(500-r*cos(a),2.9,-r*sin(a),.17,5.8,.17,0x637185)
 box(500-r*cos(a),5,-r*sin(a),.23,1.48,3.8,j%8?0xff6627:0x15bdd9,-a)}
 }}
board(364,7,-4,'TEHRAN','پیست سرعت')
for(let j=0;j<2;j++){let geo=new T.PlaneGeometry(2000,310,170,28),pos=geo.attributes.position,cols=[]
for(let i=0;i<pos.count;i++){let x=pos.getX(i),v=(pos.getY(i)+155)/310,y=-12+v*(83+27*sin(x*.016+j)+17*sin(x*.036)+8*sin(x*.13)+random()*14+j*39);pos.setXYZ(i,x,y,-415-j*100+random()*32+80*(1-v));let c=new T.Color(y>78+j*33+random()*21?0xffeee6:0x81769b);cols.push(c.r,c.g,c.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();let m=mesh(geo,0xffffff,0,0,0);m.material.vertexColors=true;m.material.flatShading=false;m.material.fog=true;m.material.emissive.set(0x39263e);m.material.roughness=1}
// Azadi
for(let s of [-1,1])for(let q of [-1,1]){
let shape=new T.Shape();shape.moveTo(0,25);shape.bezierCurveTo(10,21,10,7,16,0);shape.lineTo(27,0);shape.bezierCurveTo(15,13,13,25,13,41);shape.lineTo(0,41);shape.closePath()
let m=mesh(new T.ExtrudeGeometry(shape,{depth:5,bevelThickness:.22,bevelSize:.2,bevelSegments:2}),0xfff2d9,0,0,q*6-2.5);m.scale.x=s;m.material.emissive.set(0x726251)
for(let i=0;i<9;i++)box(s*(1+i*1.35),36,q*6, .65,4.2,5.6,0x236b7a)}
box(0,40,0,25,2,17,0xfdf6da);box(0,41,0,20,1,13,0x189eaf)
for(let i=0;i<14;i++)box(0,25+i*.61,0,12+i*.72,.19,17.4,0xc0ad95)
for(let s of [-1,1])for(let i=0;i<18;i++)box(s*(i*.7+.4),29.8,8.52,.033,6.6,.035,0xab9e8e)
for(let i=0;i<12;i++)box(0,27+i*.54,8.53,23+i*.18,.026,.025,0xb7aa9c)
for(let x of [-300,-150,0,150,300])for(let z of [-300,-150,0,150]){
 if(x===0&&z===0)continue
 for(let j=0;j<12;j++)box(x+j*1.6-8.8,.047,z+15,.8,.013,3.15,0xd3cfc3)
 box(x+5,.048,z+18,9.3,.014,.3,0xe6e1d3)
}
for(let s of [-1,1]){
 for(let j=0;j<21;j++){
 let t=j/20,xx=16*(1-t)**3+30*(1-t)**2*t+30*(1-t)*t*t,yy=21*(1-t)**2*t+63*(1-t)*t*t+25*t*t*t
 box(s*(xx+1.6),yy,8.528,3.1,.09,.08,0xbda993)
 }
 for(let z=18;z<=138;z+=24){
 box(s*11.36,3.7,z,.126,7.4,.126,0x344351)
 for(let [i,c] of [0xb62b32,0xffffee,0x16865b].entries())box(s*10.36,6.18+i*.435,z,2,.435,.08,c)
 }
 for(let z of [55,105]){
 for(let i=0;i<3;i++){let m=mesh(new T.CylinderGeometry(.24,.24,.14,16),[0xe74349,0x593b19,0x38ff90][i],s*9.15,4.55+i*.59,z);m.rotation.x=PI/2;m.material.emissive.set(i===2?0x18efac:0x160909)}
 box(s*9.15,5.13,z-.13,.68,1.92,.17,0x141f28)
 box(s*10.9,3,z-.13,.13,6.1,.13,0x344253)
 box(s*10,5,z-.23,1.8,.11,.08,0x354351)
 }
}
for(let z of [31,76,108]){
 for(let x of [-7.5,-2.5,2.5,7.5]){
 let sign=x>0?1:-1
 box(x,.049,z,.23,.015,2.8,0xe1e0cf)
 for(let s of [-1,1])box(x+s*.36,.049,z-.76*sign,.235,.014,1.36,0xe1e0cf,sign*s*.61)
 }}

for(let x of [-270,-120,30,180])for(let z of [-270,-120,30,180]){
 for(let side of [-1,1])for(let j=0;j<4;j++){
 let xx=x+side*12.7,zz=z+j*6;
 box(xx,4.7,zz,.7,.14,4.5,0xc7b9a2);
 box(xx,5.25,zz,.08,1.1,4.5,0x596573);
 for(let k=0;k<6;k++)box(xx,5.25,zz-2+k*.8,.08,1.1,.07,0x424e61);
 }
}
let city=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),batch.length);batch.forEach(([m,c],i)=>{city.setMatrixAt(i,m);city.setColorAt(i,new T.Color(c))});S.add(city)
city.receiveShadow=true
for(let {geo,tex,items} of pools.values()){
let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({map:tex||null}),items.length);items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,new T.Color(c))});if(geo===planes){m.material.side=T.DoubleSide;m.material.alphaTest=.48}m.receiveShadow=true;m.castShadow=geo===planes||!tex||tex.image.width===512;S.add(m)}
S.children.filter(m=>m.geometry?.type==='ExtrudeGeometry').forEach(m=>{m.castShadow=m.receiveShadow=true})
const halo=texture(64,64,k=>{let g=k.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'white');g.addColorStop(1,'#ffffff00');k.fillStyle=g;k.fillRect(0,0,64,64)})
const plateTex=texture(512,128,k=>{k.fillStyle='white';k.fillRect(0,0,512,128);k.fillStyle='#175bac';k.fillRect(0,0,59,128);k.fillStyle='black';k.font='bold 80px Arial';k.fillText('RAHGZR',72,94);k.font='bold 49px Arial';k.fillText('IR',425,54);k.fillText('11',425,107)})

let car=new T.Group();S.add(car)
let options=['مدل|لامبورگینی|بوگاتی|پیکان|پراید|موتور اسپرت|موتور شهری','موتور|استاندارد|توربو|مسابقه‌ای','باتری|معمولی|لیتیومی','لاستیک|شهری|اسپرت|پیست','رینگ|نقره‌ای|طلایی|مشکی','ترمز|معمولی|سرامیکی','بال عقب|بدون بال|اسپرت']
let fields=options.map(t=>{let [name,...a]=t.split('|'),label=document.createElement('label');label.innerHTML=name+'<select>'+a.map(v=>'<option>'+v+'</option>').join('')+'</select>';$('fields').append(label);return label.lastChild})
const grille=texture(512,80,k=>{
 k.fillStyle='#080b12';k.fillRect(0,0,512,80)
 for(let y=0;y<80;y+=6)for(let x=0;x<512;x+=8){k.strokeStyle='#313845';k.lineWidth=.85;k.beginPath();for(let i=0;i<7;i++){let a=PI*i/3;k.lineTo(x+(y%12?4:0)+3.6*sin(a),y+3.6*cos(a))}k.stroke()}
 k.fillStyle='#dae2ef';k.font='italic bold 17px Arial';k.textAlign='center';k.fillText('R A H G Z R',256,46)
})
let cfg=[0,1,0,1,0,0,1,'#ffb400'];try{cfg=JSON.parse(localStorage.drive||'null')||cfg}catch{}
function model(p){
car.traverse(m=>{if(m.material){m.material.dispose();if(m.isMesh&&m.geometry!==cube)m.geometry.dispose()}});car.clear()
let i=p[0],bike=i>3,sport=i<2,c=p[7],dark=0x121b29,W=[2.09,2,1.77,1.64,.6,.48][i],L=[4.65,4.35,4.42,3.98,2.24,2.1][i],h=bike?.89:sport?.8:1
function B(x,y,z,w,h,d,col,a=0){let m=mesh(cube,col,x,y,z,car);m.scale.set(w,h,d);m.rotation.x=a;return m}
function wheel(x,y,z,r,d,col){let m=mesh(new T.CylinderGeometry(r,r,d,24),col,x,y,z,car);m.rotation.z=PI/2}
let shadow=mesh(new T.CircleGeometry(1,28),0x060c18,0,.074,0,car);shadow.rotation.x=-PI/2;shadow.scale.set(W*.68,L*.6,1);shadow.material.transparent=true;shadow.material.opacity=.55
for(let s of [-1,1])for(let q of bike?[0]:[-1,1]){let x=q*(W*.5-.1),z=s*L*(bike?.35:.32)
wheel(x,.41,z,.36,.29,0x101117);wheel(x,.41,z,.245,.31,bike?0xafb6c1:0x252731);wheel(x,.41,z,.13,.32,dark)}
if(bike){B(0,.45,0,W*.97,.26,L*.98,dark);B(0,(h+.46)/2,0,W,h-.46,L,c)}
if(bike){B(0,.99,-.23,W,.35,.68,c,-.24);B(0,1,.46,.43,.13,.67,dark);B(0,1.19,-.68,1,.09,.13,dark);B(0,1.46,0,.48,.8,.42,0x192640,-.4);mesh(new T.SphereGeometry(.265,20,16),c,0,1.99,-.25,car);for(let s of [-1,1]){B(s*.32,.81,.05,.17,.7,.26,dark);B(s*.3,1.37,-.43,.15,.15,.71,dark,-.44)}}
else{
function shell(rows,color,metal,rough){
let pts=[],idx=[],count=24
for(let [z,w,b,t] of rows)for(let j=0;j<count;j++){
let a=j*PI*2/count,f=n=>Math.sign(n)*Math.pow(abs(n),sport?.53:.37),x=f(cos(a)),y=f(sin(a))
pts.push(x*w*W*.5*(1-max(0,y)*(color===glass?.16:.036)),b+(t-b)*(y+1)*.5,z*L*.5)
}
for(let j=0;j<(rows.length-1)*count;j++){let k=j%count===count-1?j-count+1:j+1;idx.push(j,k,k+count,j,k+count,j+count)}
for(let j=1,e=(rows.length-1)*count;j<count-1;j++)idx.push(0,j+1,j,e,e+j,e+j+1)
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals()
let m=mesh(geo,color,0,0,0,car);Object.assign(m.material,{metalness:metal,roughness:rough,envMap:env,envMapIntensity:1.55})
}
let glass=0x20324a,roof=h+(sport?.48:.6),back=L*.5
shell([[-1,.82,.22,sport?.52:.87],[-.92,.96,.18,sport?.59:.98],[-.68,1,.21,h+.03],[-.48,.99,.23,h+.04],[-.14,.94,.18,h],[.24,.96,.18,h],[.59,1.04,.2,h+.11],[.78,1.03,.22,h+.12],[.97,.97,.22,h+.07],[1,.9,.29,h+.01]],c,.52,.24)
shell([[-.59,.78,h-.11,h+.02],[-.44,.89,h-.1,h+.14],[-.17,.87,h-.12,roof-.045],[-.065,.86,h-.1,roof],[.23,.86,h-.1,roof],[.34,.88,h-.12,roof-.05],[sport?.67:.53,.86,h-.1,h+.08]],glass,.63,.1)
shell([[-.17,.65,roof-.06,roof-.03],[-.07,.69,roof-.025,roof+.018],[.23,.7,roof-.03,roof+.015],[.34,.66,roof-.08,roof-.04]],c,.5,.21)
let rear=B(0,h-.091,back,W*.905,.248,.055,0xffffff);rear.material.map=grille
B(0,.307,back,W*.85,.215,.085,0x0e1018)
B(0,.173,back,W*.91,.04,.22,0x0b121e)
for(let j=-4;j<=4;j++)B(j*.112,.224,back+.04,.023,.154,.19,0x0c1020,-.22)
let plate=B(0,.448,back+.056,.465,.118,.023,0xffffff);plate.material.map=plateTex;plate.material.emissiveMap=plateTex;plate.material.emissive.set(0x959595)
function strip(x,y,z,x2,y2,z2,w,col,light=false){
 let u=new T.Vector3(x,y,z),v=new T.Vector3(x2,y2,z2),delta=v.clone().sub(u)
 let m=B((x+x2)/2,(y+y2)/2,(z+z2)/2,delta.length()+.008,w,w,col)
 m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),delta.normalize())
 if(light){m.material.emissive.set(col);m.userData.lamp=true}
 return m
}
for(let s of [-1,1]){
 let u=s*W,z=back+.042,y=h-.05
 if(i===0){
 for(let f of [0,.054]){let n=y-f;strip(u*.133,n,z,u*.31,n,z,.024,0xff0529,true)
 strip(u*.31,n,z,u*.35,n+.051,z,.024,0xff0529,true)
 strip(u*.35,n+.051,z,u*.438,n+.051,z,.024,0xff0529,true)
 strip(u*.31,n,z,u*.36,n-.056,z,.02,0xff0529,true)}
 }else if(i===1){
 strip(0,y,z,.39*u,y,z,.035,0xff0922,true)
 strip(.39*u,y,z,.43*u,y-.059,z,.035,0xff0922,true)
 }else{
 for(let k=0;k<3;k++)B(u*(.274+.064*k),y-.04,z,.098,.15,.043,k===2?0xff8616:0xff1525).material.emissive.set(0xff1717)
 }
 strip(u*.26,.522,z,u*.45,.45,z,.033,c)
 strip(u*.402,.245,z,u*.47,.42,z,.042,0x141522)
 strip(u*.46,.42,z,u*.47,.67,back-.07,.043,c)
 B(s*W*.497,.48,-.01,.08,.28,.84,0x0e1724).rotation.x=.17
 if(sport){
 strip(s*.64,roof-.005,L*.147,s*.867,h+.12,L*.39,.062,c)
 strip(s*.68,roof-.02,L*.13,s*.83,h+.14,L*.34,.032,0x172535)
 B(s*.66,h+.13,L*.35,.117,.037,.58,0x0c1421,-.16)
 }

 B(s*W*.5,h+.13,-.68,.22,.102,.164,c);B(s*W*.47,.207,0,.13,.09,L*.53,dark)
 B(s*W*.405,h+.237,.25,.055,.49,.073,dark)
 for(let q of [-1,1]){
 let x=s*(W*.5+.058),z=q*L*.32
 for(let j=0;j<7;j++){let a=j*PI/7,m=B(x,.41,z,.026,.44,.03,[0xbfcbd8,0xfbc664,0x363945][p[4]]);m.rotation.x=a;m.userData.spin=a}
 wheel(x,.41,z,.065,.044,0x171d24)
 }
 for(let j=0;j<2;j++){let m=mesh(new T.CylinderGeometry(.066,.066,.136,24),0xadb5bc,s*(W*.31+j*.145),.314,back+.019,car);m.rotation.x=PI/2;let n=mesh(new T.CircleGeometry(.051,24),0x05070a,m.position.x,.314,back+.089,car)}
 if(p[6]){B(s*.56,h+.177,L*.413,.044,.27,.11,dark);B(s*W*.494,h+.309,L*.42,.03,.13,.29,dark)}
 let glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xff1622,blending:T.AdditiveBlending,opacity:.56,depthWrite:false}));glow.scale.set(1.05,.34,1);glow.position.set(s*.29*W,h-.066,back+.08);car.add(glow)

 B(s*W*.32,h-.3,-back,.42,.055,.04,0xffffee).material.emissive.set(0xfffaff)
}
if(p[6])B(0,h+.3,L*.42,W,.042,.206,dark,-.1)
if(sport)for(let sign of [-1,1]){
 B(sign*.55,h+.14,L*.34,.06,.025,.75,0xa9bac5,-.17);
 for(let j=0;j<9;j++)B(sign*.81,h+.1,L*.26+j*.05,.2,.025,.017,0x11151c);
}
if(sport)for(let j=0;j<6;j++)B(0,h+.107+j*.044,L*.36-j*.085,1.08,.044,.07,dark)
if(i===2)B(0,.35,back+.03,W,.087,.16,0xd1dadb)

}
car.traverse(m=>{if(m.isMesh&&m.material&&m!==shadow){m.castShadow=true;m.receiveShadow=true;if(m.material.color.equals(new T.Color(c)))Object.assign(m.material,{envMap:env,metalness:.55,roughness:.17})}})
if(bike)











for(let s of [-1,1])for(let q of [-1,1]){let m=B(s*W*.325,h-.065,q*L*.515,W*.28,sport?.084:.14,.055,q>0?0xff1531:0xffffcc);m.material.emissive.set(q>0?0xff0022:0xffffce)}
}
model(cfg)
function values(){return [...fields.map(f=>f.selectedIndex),$('paint').value]}
$('shop').oninput=()=>{fields[6].disabled=fields[0].selectedIndex>3;model(values());assembly()}
function save(){cfg=values();try{localStorage.drive=JSON.stringify(cfg)}catch{}closeUI()}
function openUI(n){heldWheel=null;turn=slip=0;stage=4;$('shop').scrollTop=0;$('repair').textContent='تعمیر • '+damage+'٪';steer=0;$('prefs').hidden=true;ui=n;keys={};$('hud').hidden=true;$('atlas').hidden=n!==1;$('shop').hidden=n!==2;if(n===1)draw($('big'));else{fields.forEach((f,i)=>f.selectedIndex=cfg[i]);$('paint').value=cfg[7];$('shop').oninput()}}
function closeUI(){$('prefs').hidden=true;parts.forEach(m=>m.visible=false);if(ui===2)model(cfg);ui=0;$('hud').hidden=false;$('atlas').hidden=$('shop').hidden=true}
function snap(x,z){let best=Infinity,res;for(let [a,b] of edges){let u=b.x-a.x,v=b.z-a.z,t=min(1,max(0,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v))),px=a.x+t*u,pz=a.z+t*v,d=hypot(px-x,pz-z);if(d<best){best=d;res={x:px,z:pz,a,b,d}}}return res}
let sensitivity=1,assist=true;let blocked=0,reverseHold=0,camHeading=0,contactUntil=0,resetUntil=0,heldWheel=null
const wrap=a=>Math.atan2(sin(a),cos(a))
function recover(automatic=false){
 let p=snap(X,Z),a=Math.atan2(p.b.x-p.a.x,p.a.z-p.b.z)
 if(cos(a-A)<0)a+=PI
 if(lap||(X>330&&abs(hypot(X-500,Z)-150)<14)){let theta=Math.atan2(-Z,500-X);X=500-150*cos(theta);Z=-150*sin(theta);a=theta}
 else{
 X=p.x;Z=p.z
 let dx=sin(a),dz=-cos(a)
 if(snap(X+dx*18,Z+dz*18).d>4)a+=PI
 X+=sin(a)*2;Z-=cos(a)*2
 }
 A=camHeading=wrap(a);V=turn=slip=blocked=reverseHold=steer=0;immune=sim+2;resetUntil=sim+.45
 keys={};heldWheel=null
 if(heat){heat=0;police.visible=false}
 note(automatic?'ماشین آزاد شد • دوباره گاز بده':'بازگشت به مسیر')
}
function reset(){recover(false);$('prefs').hidden=true}
function moveCar(dt){
 let desired=clamp((keys.r||0)-(keys.l||0)+steer,-1,1)
 let speed=abs(V),response=desired===0?16:12
 turn+=(desired-turn)*(1-Math.exp(-response*dt))
 if(abs(turn)<.002)turn=0
 let push=keys.b||keys.rev||keys.g
 if(keys.b){
  let force=(26+cfg[5]*10)*dt
  V=V>0?max(0,V-force):min(0,V+force)
  reverseHold=0
 }else if(keys.rev){
  if(V>.01){V=max(0,V-(26+cfg[5]*10)*dt);reverseHold=0}
  else {reverseHold+=dt;if(reverseHold>.22)V=max(-14,V-9*dt)}
 }else{
 reverseHold=0
 if(keys.g)V=V<0?min(0,V+32*dt):min(300/3.6,V+(10+cfg[1]*3+cfg[2])*(1-damage*.003)*dt)
 else V=Math.sign(V)*max(0,abs(V)-dt*(3+abs(V)*.015))
 }
 let dir=V<0?-1:1
 let yaw=[.68,.88,1.14][sensitivity]*(keys.drift?1.35:1)*(2.18+cfg[3]*.12)/(1+speed*.033)
 if(lap&&assist&&V>0&&!keys.drift){
 let theta=Math.atan2(-Z,500-X),radius=hypot(X-500,Z)
 let aim=theta+clamp((radius-150)*.035,-.25,.25)
 A=wrap(A+dt*(V/max(130,radius)+clamp(wrap(aim-A)*3,-1.7,1.7))*min(1,V*.2))
 yaw*=.56
 }
 A=wrap(A+turn*yaw*dt*dir*min(1,speed/2.5+(push?.34:0)))
 let x=X+V*dt*sin(A-slip),z=Z-V*dt*cos(A-slip),p=snap(x,z),bound=8.95
 let nx=0,nz=0
 if(p.d>bound){
 nx=(x-p.x)/p.d;nz=(z-p.z)/p.d
 x=p.x+nx*bound;z=p.z+nz*bound
 }
 if(abs(x)>14&&abs(x)<29&&abs(z)>2.35&&abs(z)<10.7){
 if(abs(Z)<=2.36||abs(X)>14&&abs(X)<29){nz=Math.sign(z);nx=0;z=nz*2.35}
 else {let inside=abs(X)<=14;nx=Math.sign(x)*(inside?1:-1);nz=0;x=Math.sign(x)*(inside?14:29)}
 }
 if(nx||nz){
 let dot=clamp(dir*(sin(A)*nx-cos(A)*nz))
 if(sim>contactUntil&&dot*speed>6)hit(dot*speed)
 contactUntil=sim+.32
 if(dot>.001){
 let normal=Math.atan2(nx,-nz),diff=wrap(A+(dir<0?PI:0)-normal),side=abs(diff)<.12?(Math.sign(turn)*dir||1):Math.sign(diff)
 A=wrap(A+side*min(PI/2+.065-abs(diff),dt*(2.5+dot*1.6)))
 V*=Math.exp(-dt*dot*6)
 }
 }
 let distance=hypot(X-x,Z-z)
 blocked=push&&(nx||nz)&&distance<dt*1.25?blocked+dt:0
 X=x;Z=z
 if(blocked>.95)recover(true)
}
function advance(dt){
 let count=Math.max(1,Math.ceil(dt*90))
 for(let i=0;i<count;i++)moveCar(dt/count)
 camHeading=wrap(camHeading+wrap(A-camHeading)*(1-Math.exp(-dt*10)))
}

function navigate(){
route=[];if(!goal)return
let p=snap(X,Z);if(dist(p,goal)<11){goal=null;return}
if(p.a===goal.a&&p.b===goal.b){route=[p,goal];return}
let todo=nodes.slice();for(let n of todo){n.cost=Infinity;n.prev=null}
for(let n of [p.a,p.b])n.cost=dist(p,n)
while(todo.length){todo.sort((a,b)=>b.cost-a.cost);let a=todo.pop();for(let b of a.next){let d=a.cost+dist(a,b);if(d<b.cost){b.cost=d;b.prev=a}}}
let n=[goal.a,goal.b].sort((a,b)=>a.cost+dist(a,goal)-b.cost-dist(b,goal))[0];route=[goal];while(n){route.unshift(n);n=n.prev}route.unshift(p)
}
function draw(e){
navigate();
 let guide=$('guidance');guide.hidden=!goal
 if(goal&&route.length>1){
 let next=route[1],distance=dist({x:X,z:Z},next)
 if(distance<18&&route.length>2)next=route[2]
 let heading=Math.atan2(next.x-X,Z-next.z),delta=wrap(heading-A)
 guide.textContent=(abs(delta)>2.35?'دور بزن':delta>.43?'راست بپیچ':delta<-.43?'چپ بپیچ':'مستقیم برو')+' • '+Math.round(dist({x:X,z:Z},next))+' متر'
 }
 let k=e.getContext('2d'),f=e.width/1500;k.setTransform(f,0,0,f,790*f,562.5*f);k.fillStyle='#0a1525';k.fillRect(-790,-562.5,1500,1125)
if(e===$('mini')){let f=e.width/680;k.setTransform(f,0,0,f,e.width/2-X*f,e.height/2-Z*f)}
for(let o of traffic)if(o.visible)line([o.position,o.position],'#f4fcff',10)
;k.lineCap='round'
function line(list,c,w){k.strokeStyle=c;k.lineWidth=w;k.beginPath();for(let n of list)k.lineTo(n.x,n.z);k.stroke()}
for(let pair of edges)line(pair,'#52657c',14)
if(heat)line([police.position,police.position],'#ff1238',28);if(goal){line(route,'#50ffd0',12);line([goal,goal],'#ff8046',32)}
k.font=e===$('mini')?'bold 36px Arial':'bold 39px Arial';k.textAlign='center';k.fillStyle='white';k.fillText('میلاد',-400,-64);k.fillText('آزادی',0,-32);k.fillText('پیست',500,10);k.fillText('انقلاب',-160,-332)
k.translate(X,Z);k.rotate(A);k.fillStyle='#d9ff4f';k.strokeStyle='#101a2b';k.lineWidth=5;k.beginPath();k.moveTo(0,-36);k.lineTo(26,26);k.lineTo(0,16);k.lineTo(-26,26);k.closePath();k.fill();k.stroke()
}
$('big').onclick=e=>{let r=e.target.getBoundingClientRect();goal=snap((e.clientX-r.left)*1500/r.width-790,(e.clientY-r.top)*1125/r.height-562.5);closeUI()}
function race(){$('finish').hidden=true;closeUI();rank=4;notifyTime=0;raceTime=heat=0;X=350;Z=0;A=camHeading=turn=slip=V=timer=blocked=reverseHold=0;goal=null;lap=1}
for(let id of ['l','r','b','rev','g','drift','h']){let e=$(id);e.onpointerdown=t=>{e.setPointerCapture(t.pointerId);keys[id]=1};e.onlostpointercapture=e.onpointercancel=e.onpointerup=()=>keys[id]=0}
window.onblur=()=>{keys={};steer=0;heldWheel=null;turn=slip=0}
const keyboardMap={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'g',ArrowDown:'rev',KeyA:'l',KeyD:'r',KeyW:'g',KeyS:'rev',KeyE:'b',Space:'drift',KeyH:'h'};
function handleKeyboard(e,pressed){
 let id=keyboardMap[e.code]||({a:'l',d:'r',w:'g',s:'rev',e:'b',' ':'drift',h:'h'}[String(e.key).toLowerCase()]);
 if(id){keys[id]=+pressed;e.preventDefault()}
 if(pressed&&e.key==='Escape')closeUI()
}
addEventListener('keydown',e=>handleKeyboard(e,true));
addEventListener('keyup',e=>handleKeyboard(e,false));
let clock=.25,lighting=0,wet=false,autoRain=false,night=0,damage=0,immune=0,slip=0,steer=0,heat=0,caught=0,notifyTime=0,sim=0,audio,engine,gain,horn,braking,siren,mute=false
let policeTrail=[],raceTime=0,rank=1
const clamp=(v,l=0,h=1)=>max(l,min(h,v))
function note(msg){$('msg').textContent=msg;notifyTime=sim+3}
function sound(){
 if(audio){audio.resume();return}
 try{audio=new AudioContext()
 function tone(type,f){let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(audio.destination);o.start();return [o,g.gain]}
 ;[engine,gain]=tone('sawtooth',48);horn=tone('square',392);siren=tone('sine',600)
 let buf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=1850;filter.Q.value=3;g.gain.value=0;src.connect(filter).connect(g).connect(audio.destination);src.start();braking=g.gain
 }catch{audio=null}
}
addEventListener('pointerdown',sound);addEventListener('keydown',()=>{if(!desktopMode||desktopHudActive)sound()})
function mix(){
 if(!audio)return
 let on=!(mute||ui||document.hidden||!$('prefs').hidden),set=(param,n)=>param.setTargetAtTime(on?n:0,audio.currentTime,.045)
 engine.frequency.setTargetAtTime((cfg[0]>=4?70:36)+(abs(V)%17)*4+abs(V)*.62+cfg[1]*9,audio.currentTime,.08)
 set(gain,.021+(keys.g?.025:0));set(horn[1],keys.h?.09:0);set(braking,(abs(V)>4&&keys.b||abs(slip)>.21)?.32:0)
 siren[0].frequency.value=780+210*sin(sim*8);set(siren[1],heat?.045:0)
}
document.addEventListener('visibilitychange',()=>{keys={};steer=0;if(audio&&document.hidden)audio.suspend()})
let wheelUI=$('steer'),startAngle
function angle(e){let b=wheelUI.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)}
let centerX,centerY,dragRadius,dragStart,dragMid,roll=0
wheelUI.onpointerdown=e=>{
 if(heldWheel!==null)return
 heldWheel=e.pointerId;wheelUI.setPointerCapture(heldWheel)
 let r=wheelUI.getBoundingClientRect();centerX=r.left+r.width/2;centerY=r.top+r.height/2;dragRadius=wheelUI.offsetWidth/2
 let x=e.clientX-centerX,y=e.clientY-centerY
 dragMid=hypot(x,y)<dragRadius*.57;dragStart=e.clientX;startAngle=Math.atan2(y,x);roll=0
}
wheelUI.onpointermove=e=>{
 if(e.pointerId!==heldWheel)return
 let x=e.clientX-centerX,y=e.clientY-centerY,a=Math.atan2(y,x)
 if(dragMid)steer=clamp((e.clientX-dragStart)/(dragRadius*.71),-1,1)
 else if(hypot(x,y)>dragRadius*.23){roll=clamp(roll+wrap(a-startAngle),-1.08,1.08);startAngle=a;steer=roll/1.08}
}
wheelUI.onpointerup=wheelUI.onpointercancel=wheelUI.onlostpointercapture=e=>{if(e.pointerId===heldWheel){heldWheel=null;steer=0}}
document.addEventListener('contextmenu',e=>e.preventDefault())

let hemi=S.children.find(m=>m.isHemisphereLight),head=new T.SpotLight(0xffecc8,0,58,.51,.51,1.35);S.add(head,head.target)
let rainGeo=new T.BufferGeometry(),drops=new Float32Array(6*1100)
for(let i=0;i<drops.length;i+=6){drops[i]=random()*60-30;drops[i+1]=random()*32;drops[i+2]=random()*60-30}
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xb8deff,transparent:true,opacity:.46}));rain.frustumCulled=false;S.add(rain)
let smoke=Array.from({length:28},()=>{let m=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,color:0xd9e2ef}));m.visible=false;S.add(m);return m}),sm=0
let lightPools=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:halo,color:0xffae51,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),80)
let lamps=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffddaa}),80)
for(let i=0;i<80;i++){let x=Math.floor(i/20)*150-290,z=Math.floor(i%20/5)*150-282+i%5*26
 dummy.rotation.set(-PI/2,0,0);dummy.scale.set(10,18,1);dummy.position.set(x-2,.071,z);dummy.updateMatrix();lightPools.setMatrixAt(i,dummy.matrix)
 dummy.rotation.set(0,0,0);dummy.scale.set(2.9,.18,.51);dummy.position.set(x+.5,7.88,z);dummy.updateMatrix();lamps.setMatrixAt(i,dummy.matrix)}
S.add(lightPools,lamps)
let roadMats=[],windows=[]
S.children.forEach(m=>{let tex=m.material?.map;if(!m.isInstancedMesh||!tex)return
if(tex.image===asphalt.image){m.material.dispose();m.material=new T.MeshStandardMaterial({map:tex,envMap:env,envMapIntensity:0});roadMats.push(m.material)}
if(tex.image.width===512){m.material.emissiveMap=tex;windows.push(m.material)}})
function weather(dt){
 clock=(clock+(ui?0:dt)/180)%1;night=lighting===0?clamp(.5-sin(clock*PI*2)*1.3):lighting===1?0:1
 let day=1-night,dim=wet?.66:1
 sky.material.uniforms.dark.value=night;sky.material.uniforms.rainy.value=wet?1:0
 sun.intensity=day*3.25*dim+.11;hemi.color.set(0xc3d3ff);hemi.intensity=.46+day*dim;S.fog.color.set( wet?0x91a6b8:0xe5a889).lerp(new T.Color(0x0c1935),night)
 S.fog.density=wet?.0057:.0026
 for(let m of roadMats){m.roughness=wet?.135:.47;m.metalness=wet?.4:.14;m.envMapIntensity=wet?.67-.43*night:.23-.16*night}
 windows.forEach(m=>m.emissive.setRGB(.86*night,.59*night,.26*night))
 lightPools.material.opacity=night*(wet?.72:.35);lamps.visible=night>.2
 head.intensity=(night*450+(wet?120:0));head.position.set(X+2*sin(A),1,Z-2*cos(A));head.target.position.set(X+19*sin(A),0,Z-19*cos(A))
 rain.visible=wet&&ui!==2;if(wet){rain.position.set(X,0,Z);for(let i=0;i<drops.length;i+=6){drops[i+1]=(drops[i+1]+32-dt*28)%32;drops[i+3]=drops[i]-.16;drops[i+4]=drops[i+1]+.88;drops[i+5]=drops[i+2]+.06}rainGeo.attributes.position.needsUpdate=true}
}
function drift(dt){
 slip+=((keys.drift&&abs(V)>5?turn*.78:0)-slip)*dt*(keys.drift?5:3.3)
 if(abs(slip)>.12){let m=smoke[sm++%smoke.length],s=sm%2?1:-1;m.visible=true;m.userData.life=1;m.position.set(X-1.6*sin(A)+s*.72*cos(A),.25,Z+1.6*cos(A)+s*.72*sin(A))}
 for(let m of smoke)if(m.visible){let l=m.userData.life-=dt*1.15;m.position.y+=dt;m.scale.setScalar(3-2.2*l);m.material.opacity=max(0,l*.58);m.visible=l>0}
}
function hit(speed){if(sim<immune)return;immune=sim+.85;damage=min(100,damage+max(2,Math.round(speed*.45)));note(damage>=100?'برای تعمیر وارد گاراژ شو':'برخورد • آسیب '+damage+'٪')
 car.children.forEach(m=>{if(m.isMesh&&m.position.z<-.6){m.position.z+=.04;if(!m.userData.originalColor)m.userData.originalColor=m.material.color.getHex();m.material.color.multiplyScalar(.94)}})
}
function npc(c,type='city'){
 let o=new T.Group();S.add(o)
 function block(x,y,z,w,h,d,color,lit=false){let m=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));m.scale.set(w,h,d);m.position.set(x,y,z);o.add(m);return m}
 let racer=type==='race'
 function body(w,h,d,y,z,r,col){
 let geo=new T.BoxGeometry(w,h,d,4,2,6),v=geo.attributes.position
 for(let j=0;j<v.count;j++){
 let t=v.getY(j)/h+.5,b=abs(v.getZ(j)*2/d)
 v.setX(j,v.getX(j)*(1-r*t-.089*b**4))
 v.setZ(j,v.getZ(j)*(1-r*1.35*t))
 v.setY(j,v.getY(j)-.08*b*b)
 }
 geo.computeVertexNormals();let m=mesh(geo,col,0,y,z,o);m.material.envMap=env;m.material.metalness=.38
 }
 body(1.98,.67,4.35,.603,0,.043,c);body(1.8,racer?.48:.63,2.95,racer?1.09:1.18,.06,.22,0x243852)
 body(1.42,.09,1.8,racer?1.32:1.49,.12,.02,c)
 block(0,.67,2.122,1.63,.18,.09,0x0d1523);block(0,.43,2.17,.43,.115,.04,0xd6e0e9)
 block(0,.237,0,1.86,.13,4.3,0x111823)
 if(racer)block(0,1.19,1.8,2,.06,.26,0x111624)
 for(let s of [-1,1]){for(let q of [-1,1]){let m=mesh(new T.CylinderGeometry(.358,.358,.25,16),0x12141a,s*.9,.4,q*1.36,o);m.rotation.z=PI/2;let n=mesh(new T.CylinderGeometry(.218,.218,.26,12),0x626979,s*.9,.4,q*1.36,o);n.rotation.z=PI/2}
 if(racer)block(s*.59,.98,1.8,.05,.41,.13,0x111624)
 block(s*.564,.68,2.18,.51,.074,.04,0xff1837,true);block(s*.591,.75,-2.14,.42,.12,.04,0xfff9cd,true)}

 if(type==='police'){o.lights=[block(-.3,1.69,0,.57,.2,.3,0xff1441,true),block(.3,1.69,0,.57,.2,.3,0x006eff,true)];block(0,.76,0,1.96,.28,4.31,0x117d56)}
 o.visible=false;return o
}
let traffic=Array.from({length:26},(_,i)=>{let o=npc([0xeab837,0xf6f2e6,0x4c728f,0xcd4922,0x787777][i%5]);o.axis=i%2;o.lane=(Math.floor(i/2)%5)*150-300;o.sign=(i%2===0?1:-1)*(i%4<2?1:-1);o.pos=i===4?-62:i===14?-88:(i*127+80)%600-300;o.speed=9+i%8;return o})
let police=npc(0xffffff,'police'),rivals=[npc(0xe93f29,'race'),npc(0x1ac7ff,'race'),npc(0xf7bf1b,'race')]
function chase(){
 if(heat){heat=0;police.visible=false;return}
 if(lap||X>324){note('برای تعقیب به شهر برگرد');return}
 let p=snap(X,Z),n=(p.a.x-p.b.x)*sin(A)-(p.a.z-p.b.z)*cos(A)<0?p.a:p.b;if(dist(p,n)<8)n=n===p.a?p.b:p.a;let unused=0,f=min(1,32/max(1,dist(p,n)))
 police.position.set(p.x+(n.x-p.x)*f,0,p.z+(n.z-p.z)*f);policeTrail=[p];heat=1;caught=0;note('تعقیب آغاز شد • فاصله بگیر')
}
function driveOthers(dt){
 for(let o of traffic){
 let gap=(X-o.position.x)*(-sin(o.rotation.y))+(Z-o.position.z)*(-cos(o.rotation.y)),off=abs((X-o.position.x)*cos(o.rotation.y)-(Z-o.position.z)*sin(o.rotation.y))
 o.pos+=o.sign*o.speed*dt*(gap>0&&gap<10&&off<2?clamp((gap-4.8)/5):1);if(abs(o.pos)>305)o.pos=-o.sign*304
 let x=o.axis?o.pos:o.lane+o.sign*6,z=o.axis?o.lane+o.sign*1.6:-o.pos
 o.position.set(x,0,z);o.rotation.y=o.axis?-o.sign*PI/2:o.sign>0?0:PI
 let d=hypot(X-x,Z-z);o.visible=d<112&&ui!==2
 if(!ui&&d<4.2&&sim>immune){
 let lateral=abs((x-X)*cos(A)+(z-Z)*sin(A)),ahead=(x-X)*sin(A)-(z-Z)*cos(A)
 if(lateral<1.78&&ahead*V>0&&abs(V)>2){hit(abs(V));V*=.42;immune=sim+1.6}
 }
 }
 if(heat&&!ui){
 let p=police.position,q=policeTrail[0];if(dist(policeTrail.at(-1),{x:X,z:Z})>2)policeTrail.push({x:X,z:Z})
 let d=dist(q,p),a=Math.atan2(q.x-p.x,p.z-q.z),step=min(d,dt*(17+min(25,heat*.6)))
 p.x+=sin(a)*step;p.z-=cos(a)*step;police.rotation.y=-a;while(policeTrail.length>1&&dist(p,policeTrail[0])<2)policeTrail.shift()
 police.lights.forEach((m,i)=>m.visible=i===Math.floor(sim*7)%2);heat+=dt
 let gap=hypot(p.x-X,p.z-Z);caught=gap<4?caught+dt:0
 if(caught>1.8||gap>128||X>325){note(caught>1.8?'پلیس متوقفت کرد':'از تعقیب خارج شدی');if(caught>1.8)V=0;heat=0}
 }
 police.visible=!!heat&&ui!==2
 if(lap&&!ui){raceTime+=dt;rank=1}
 rivals.forEach((o,i)=>{o.visible=!!lap&&ui!==2;if(!lap||ui)return
 let radius=144+i*6,a=min(PI*2,(9+i*6+(28+3*i)*(raceTime-(1-Math.exp(-raceTime*.65))/.65))/radius)
 o.position.set(500-radius*cos(a),0,-radius*sin(a));o.rotation.y=-a
 let angle=Math.atan2(-Z,500-X);if(angle<0&&lap>2)angle+=PI*2
 if(a>angle||a>=2*PI)rank++
 })
}
let garage=new T.Group();S.add(garage);garage.position.y=320
let floor=mesh(new T.CylinderGeometry(5,5,.2,72),0x293443,0,-.1,0,garage)
let wall=mesh(new T.CylinderGeometry(10,10,14,48,1,true),0x141d2a,0,4,0,garage);wall.material.side=T.DoubleSide
for(let i=0;i<20;i++){let a=i*PI/10,m=mesh(cube,0x10425e,9.7*sin(a),3,9.7*cos(a),garage);m.scale.set(.12,7,.13);m.material.emissive.set(0x20ddca)}
for(let r of [2.8,4.7]){let m=mesh(new T.TorusGeometry(r,.024,8,90),0xffffff,0,.01,0,garage);m.rotation.x=PI/2;m.material.emissive.set(0x21ffce)}
let workshopLight=new T.PointLight(0xfffaff,100,12);workshopLight.position.set(1,4,1);garage.add(workshopLight)
let parts=[],stage=4
function assembly(){
 parts.forEach(m=>{garage.remove(m);m.material.dispose()});parts=[]
 let bike=fields[0].selectedIndex>=4
 function piece(x,y,z,w,h,d,c,step){let m=mesh(cube,c,x,y,z,garage);m.scale.set(w,h,d);m.visible=stage>=step;parts.push(m)}
 piece(0,.39,0,bike?.27:1.55,.14,bike?2:4,0x414958,0)
 piece(0,.68,bike?0:-1,bike?.44:.75,.46,.78,[0x868f96,0x177ec1,0xe74923][fields[1].selectedIndex],1)
 for(let i=0;i<4;i++)piece(0,.94,(bike?0:-1)+i*.16-.24,bike?.32:.6,.07,.07,0xdfdfdf,1)
 piece(bike?0:.58,.63,bike?.64:-1,.35,.34,.48,fields[2].selectedIndex?0x31cbb2:0x151f26,2)
 piece(bike?0:.58,.82,bike?.64:-1,.36,.065,.49,0xe42623,2)
 if(stage===3){
 for(let side of [-1,1])for(let end of [-1,1].slice(bike?1:0)){
 let m=mesh(new T.CylinderGeometry(.36,.36,.25,24),0x171b23,side*(bike?0:.91),.4,end*(bike?.78:1.4),garage)
 m.rotation.z=PI/2;parts.push(m)
 }
 }
 car.children.forEach(m=>{m.visible=stage===4})
 $('mount').textContent=['نصب موتور','نصب باتری','نصب چرخ‌ها','نصب بدنه','مونتاژ از ابتدا'][stage]
 $('go').disabled=stage!==4
}
$('mount').onclick=()=>{stage=(stage+1)%5;assembly()}
$('repair').onclick=()=>{damage=0;model(values());assembly();$('repair').textContent='تعمیر شد ✓'}
let dash=$('dash'),ctx=dash.getContext('2d')
function cabin(){
 $('meter').hidden=mode===4;dash.hidden=mode!==4||ui!==0;if(dash.hidden)return
 let k=ctx;k.clearRect(0,0,1000,500);
 if(cfg[0]>=4){
 k.strokeStyle='#253448';k.lineWidth=28;k.beginPath();k.moveTo(230,500);k.lineTo(420,354);k.lineTo(580,354);k.lineTo(770,500);k.stroke();
 k.fillStyle='#132031';k.fillRect(400,332,200,75);k.fillStyle='#54ffce';k.font='italic bold 40px Arial';k.textAlign='center';k.fillText(Math.round(abs(V*3.6)),500,380);
 for(let x of [230,770]){k.fillStyle='#080e17';k.fillRect(x-48,445,96,55);k.fillStyle='#668091';k.fillRect(x-22,455,44,12)}
 return
 }
 k.fillStyle='#101824';k.beginPath();k.moveTo(0,300);k.quadraticCurveTo(500,245,1000,300);k.lineTo(1000,500);k.lineTo(0,500);k.fill()
 k.fillStyle='#040d16';k.fillRect(322,302,356,146);k.textAlign='center';k.fillStyle='#55ffe0';k.font='italic bold 42px Arial';k.fillText(Math.round(abs(V*3.6)),500,370);k.font='14px Arial';k.fillText('KM/H     •     GT',500,394)
 for(let j=0;j<30;j++){k.fillStyle=j<abs(V)*.36?'#40ffd7':'#394859';k.fillRect(351+10*j,311,7,8)}

}
function services(dt){
 if(!ui&&$('prefs').hidden)sim+=dt
 garage.visible=ui===2;workshopLight.intensity=ui===2?100:0
 if(ui===2){car.position.set(0,320,0);car.rotation.y=0}
 weather(dt);if($('prefs').hidden)driveOthers(ui?0:dt);mix();cabin()
 wheelUI.style.transform='rotate('+turn*95+'deg)'
 $('msg').textContent=notifyTime>sim?$('msg').textContent:lap?'رتبه '+rank+' از ۴':heat?'تعقیب پلیس • '+Math.round(hypot(police.position.x-X,police.position.z-Z))+' متر':damage?'آسیب '+damage+'٪':''
}

let last=0,stamp=-100,turn=0
function frame(t){
let dt=min(.085,(t-last)/1000);last=t
if(!ui&&$('prefs').hidden&&$('finish').hidden){
drift(dt);advance(dt)
if(lap){timer+=dt;if(abs(hypot(X-500,Z)-150)>12)lap=0;else if(dist({x:X,z:Z},ring[lap*20%80])<14&&++lap>4){best=best?min(best,timer):timer;try{localStorage.bestGT=best}catch{}$('resultText').textContent='رتبه '+rank+' از ۴ • زمان '+timer.toFixed(1)+' ثانیه • رکورد '+best.toFixed(1);$('finish').hidden=false;keys={};note("پایان مسابقه • رتبه "+rank+" از ۴ • "+timer.toFixed(1)+" ثانیه");timer=0;lap=0}}
$('gear').textContent=V<0?'R':'D';$('speed').textContent=Math.round(abs(V*3.6)).toString().padStart(3,'0');$('bar').style.width=abs(V)*1.2+'%'
if(t-stamp>100){stamp=t;draw($('mini'));$('info').textContent=goal?'مقصد • '+Math.round(route.reduce((d,n,i)=>d+(i?dist(n,route[i-1]):0),0))+' متر':lap?'زمان '+timer.toFixed(1)+(best?' • رکورد '+best.toFixed(1):''):X<-315?'منطقهٔ میلاد':X>325?'پیست • شروع از نقشه':['انقلاب','ولیعصر','آزادی','تهرانپارس','شرق'][min(4,max(0,Math.round(X/150)+2))]+' • تهران'}
}
car.position.set(X,0,Z);car.rotation.y=-A;car.visible=(mode!==2&&mode!==4)||ui===2;services(dt)
let a=mode<=1?camHeading:A,d=[6.35,5.25,-1,12][mode],y=[2.22,1.48,1.42,23][mode],look=mode===3?4:mode===2?24:9
if(ui===0&&mode<2){
 let back=snap(X-d*sin(a),Z+d*cos(a))
 if(back.d>10.9){y+=min(3,(back.d-10.9)*.8);d-=min(2,back.d-10.9)}
 }
 if(mode===4){d=-.28;y=1.38;look=32}if(ui===2){a=t*.0004;d=6.9;y=2.3;look=0}
sky.position.copy(C.position);sun.target.position.set(Math.round(X),0,Math.round(Z));sun.position.copy(sun.target.position).add(new T.Vector3(-28,58,-85));sun.castShadow=high
car.children.forEach(m=>{if(m.userData.spin!==undefined)m.rotation.x-=V*dt/.36;if(m.userData.lamp)m.material.emissiveIntensity=keys.b?4:1.28})
C.fov=ui===2?47:54+abs(V)*.16;C.updateProjectionMatrix()
C.position.set(X-d*sin(a),y,Z+d*cos(a));C.lookAt(X+look*sin(a),ui===2?.8:1,Z-look*cos(a));C.clearViewOffset();if(ui===2){C.position.set(-d*sin(a),320+y,d*cos(a));C.lookAt(0,320.8,0)}
if(ui===2)C.setViewOffset(innerWidth,innerHeight,innerWidth>innerHeight?min(innerWidth*.215,200):0,innerWidth>innerHeight?0:innerHeight*.23,innerWidth,innerHeight)
if(ui!==1)R.render(S,C);requestAnimationFrame(frame)}
requestAnimationFrame(frame)

/* Bridge module-scoped game actions/state used by HTML inline controls. */
Object.assign(window,{$,openUI,reset,chase,closeUI,race,save,activateDesktopHUD});
Object.defineProperties(window,{
 keys:{configurable:true,get:()=>keys,set:value=>{keys=value}},
 steer:{configurable:true,get:()=>steer,set:value=>{steer=value}},
 turn:{configurable:true,get:()=>turn,set:value=>{turn=value}},
 lighting:{configurable:true,get:()=>lighting,set:value=>{lighting=value}},
 wet:{configurable:true,get:()=>wet,set:value=>{wet=value}},
 mute:{configurable:true,get:()=>mute,set:value=>{mute=value}},
 sensitivity:{configurable:true,get:()=>sensitivity,set:value=>{sensitivity=value}},
 assist:{configurable:true,get:()=>assist,set:value=>{assist=value}},
 goal:{configurable:true,get:()=>goal,set:value=>{goal=value}}
});

