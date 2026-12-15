import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b9d1cb');
scene.fog = new THREE.Fog('#b9d1cb', 20, 52);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight('#e5f3ee', '#82766a', 2.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d8', 3.1);
sun.position.set(-7, 13, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);
const roomLight = new THREE.PointLight('#ffdfb5', 18, 24);
roomLight.position.set(0, 6, 0);
scene.add(roomLight);

const interior = new THREE.Group();
scene.add(interior);
const mats = {
  floor: new THREE.MeshStandardMaterial({ color: '#c7b9a3', roughness: .9 }),
  wall: new THREE.MeshStandardMaterial({ color: '#eee5d5', roughness: .95 }),
  trim: new THREE.MeshStandardMaterial({ color: '#8c654b', roughness: .8 }),
  wood: new THREE.MeshStandardMaterial({ color: '#9b7252', roughness: .82 }),
  green: new THREE.MeshStandardMaterial({ color: '#78927c', roughness: .9 }),
  glass: new THREE.MeshStandardMaterial({ color: '#9fc8c4', roughness: .2, metalness: .05 }),
  dark: new THREE.MeshStandardMaterial({ color: '#354b4a', roughness: .85 }),
  cream: new THREE.MeshStandardMaterial({ color: '#f4ead8', roughness: .8 }),
  rug: new THREE.MeshStandardMaterial({ color: '#b5a28c', roughness: 1 })
};
const box = (w,h,d,mat,x,y,z,parent=interior) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
};
const cylinder = (r1,r2,h,mat,x,y,z,parent=interior) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),mat);
  mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
};
const sphere = (r,mat,x,y,z,parent=interior) => {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r,12,10),mat);
  mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
};

const people = [];
let userAvatar = null;
const matCache = new Map();
function material(color, roughness=.82, metalness=0) {
  const key=color+'|'+roughness+'|'+metalness;
  if(!matCache.has(key)) matCache.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness}));
  return matCache.get(key);
}
function roundedBox(w,h,d,mat,r=.08) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  mesh.castShadow=true; mesh.receiveShadow=true;
  return mesh;
}
function makePerson(x,z,shirt,skin,hair,phase=0,parent=interior) {
  const group=new THREE.Group();
  group.position.set(x,0,z); parent.add(group);
  const shirtMat=material(shirt,.88), skinMat=material(skin,.9), hairMat=material(hair,.96);
  const trouserMat=material(['#384653','#46515a','#5b4b48','#354b47'][Math.floor(Math.abs(phase*7)%4)],.92);
  const shoeMat=material('#303b40',.92);
  const torso=new THREE.Group(); torso.position.y=1.12; group.add(torso);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.58,6,12),shirtMat);
  body.castShadow=true; body.receiveShadow=true; torso.add(body);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,8,18),material('#e9dfce'));
  collar.rotation.x=Math.PI/2; collar.position.set(0,.28,-.015); torso.add(collar);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.2,12),skinMat);
  neck.position.y=.43; torso.add(neck);
  const headGroup=new THREE.Group(); headGroup.position.set(0,.78,-.015); torso.add(headGroup);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.285,24,20),skinMat);
  head.scale.set(.92,1.08,.94); head.castShadow=true; headGroup.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.292,24,16,0,Math.PI*2,0,Math.PI*.58),hairMat);
  hairCap.position.y=.065; hairCap.scale.set(1.02,1.03,1.02); hairCap.castShadow=true; headGroup.add(hairCap);
  // Soft fringe and side locks give each face a less toy-like silhouette.
  const fringe=new THREE.Mesh(new THREE.SphereGeometry(.16,16,12),hairMat);
  fringe.scale.set(1.3,.45,.75); fringe.position.set(0,.12,-.225); headGroup.add(fringe);
  for(const side of [-1,1]){
    const ear=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),skinMat);
    ear.position.set(side*.27,-.025,0); headGroup.add(ear);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.027,12,10),material('#292c2c',.4));
    eye.position.set(side*.095,.005,-.258); headGroup.add(eye);
    const brow=new THREE.Mesh(new THREE.BoxGeometry(.075,.018,.025),hairMat);
    brow.position.set(side*.095,.065,-.26); headGroup.add(brow);
    const lock=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),hairMat);
    lock.scale.set(.75,1.5,.85); lock.position.set(side*.235,-.025,-.015); headGroup.add(lock);
  }
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),skinMat);
  nose.scale.set(.8,1.15,.8); nose.position.set(0,-.045,-.275); headGroup.add(nose);
  const arms=[];
  for(const side of [-1,1]){
    const shoulder=new THREE.Group(); shoulder.position.set(side*.31,.27,0); torso.add(shoulder);
    const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.34,5,10),shirtMat);
    upper.position.y=-.22; upper.castShadow=true; shoulder.add(upper);
    const elbow=new THREE.Group(); elbow.position.y=-.42; shoulder.add(elbow);
    const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.082,.31,5,10),skinMat);
    lower.position.y=-.19; lower.castShadow=true; elbow.add(lower);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),skinMat);
    hand.position.y=-.39; elbow.add(hand);
    arms.push({shoulder,elbow,side});
  }
  const legs=[];
  for(const side of [-1,1]){
    const hip=new THREE.Group(); hip.position.set(side*.145,.76,0); group.add(hip);
    const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.38,5,10),trouserMat);
    thigh.position.y=-.22; thigh.castShadow=true; hip.add(thigh);
    const knee=new THREE.Group(); knee.position.y=-.43; hip.add(knee);
    const calf=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.34,5,10),trouserMat);
    calf.position.y=-.18; calf.castShadow=true; knee.add(calf);
    const shoe=roundedBox(.19,.13,.32,shoeMat,.05); shoe.position.set(0,-.38,-.065); knee.add(shoe);
    legs.push({hip,knee,side});
  }
  const bag=new THREE.Mesh(new THREE.BoxGeometry(.27,.38,.16),material('#8c7059'));
  bag.position.set(.22,-.02,.23); bag.rotation.z=-.12; torso.add(bag);
  const person={group,phase,legs,arms,headGroup,torso,body,walk:false,seated:false,gesture:Math.sin(phase*2),baseX:x,baseZ:z,
    activity:['study','read','chat','idle'][Math.floor(Math.abs(phase*11)%4)],
    target:new THREE.Vector3(x,0,z), nextMove:2+Math.abs(Math.sin(phase*4))*5,
    home:new THREE.Vector3(x,0,z),stationary:false};
  people.push(person);
  return person;
}
function spawnStudent(x,z,shirt,skin,hair,phase,activity='study',rotation=0) {
  const p=makePerson(x, z, shirt, skin, hair, phase);
  p.activity=activity; p.stationary=true; p.seated=true;
  p.group.rotation.y=rotation;
  return p;
}
function makeBookStack(x,y,z,count=4) {
  const colors=['#8b594b','#526d63','#c69b61','#53677d','#a87558'];
  for(let i=0;i<count;i++){
    const book=box(.34,.075,.48,material(colors[i%colors.length],.9),x,y+i*.08,z);
    book.rotation.y=(i%2)*.08;
  }
}
function makeStudyLamp(x,z) {
  cylinder(.18,.2,.08,mats.dark,x,1.48,z);
  cylinder(.045,.055,.48,mats.trim,x,1.72,z);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.24,.22,16,1,true),material('#d9bd87',.65));
  shade.position.set(x,1.99,z); shade.rotation.x=Math.PI; interior.add(shade);
  const glow=new THREE.PointLight('#ffe0a8',1.5,3); glow.position.set(x,1.88,z); interior.add(glow);
}
function makeWallClock(x,y,z) {
  cylinder(.42,.42,.08,mats.cream,x,y,z);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,8,32),mats.trim);
  rim.position.set(x,y,z+.06); interior.add(rim);
  box(.025,.27,.025,mats.dark,x,y+.08,z+.12);
  box(.2,.025,.025,mats.dark,x+.08,y,z+.12);
}
function makePlant(x,z,scale=1) {
  cylinder(.48*scale,.6*scale,.55*scale,mats.trim,x,.2*scale,z);
  for(let i=0;i<5;i++){
    const leafMat=new THREE.MeshStandardMaterial({color:i%2?'#6f8c70':'#8da17c'});
    const leaf=sphere(.28*scale,leafMat,x+(Math.random()-.5)*.5*scale,.75*scale+Math.random()*.55*scale,z+(Math.random()-.5)*.45*scale);
    leaf.scale.set(.65,1.5,.7);
  }
}
function makeDesk(x,z,width=2.5) {
  box(width,.16,1.15,mats.wood,x,1.35,z);
  for(const dx of [-width*.4,width*.4]) for(const dz of [-.42,.42]) box(.12,1.35,.12,mats.trim,x+dx,.67,z+dz);
  // Laptop, notebook, pen and a small adjustable reading lamp.
  box(.82,.045,.55,mats.dark,x,1.47,z-.12);
  const screen=box(.78,.62,.055,mats.dark,x,1.79,z-.37);
  screen.rotation.x=-.12;
  box(.68,.42,.025,new THREE.MeshStandardMaterial({color:'#7faaa1',emissive:'#243e39',emissiveIntensity:.24}),x,1.79,z-.333).rotation.x=-.12;
  box(.72,.025,.45,mats.cream,x-.72,1.45,z+.08);
  box(.38,.025,.06,mats.trim,x-.72,1.47,z+.34);
  cylinder(.035,.05,.58,mats.trim,x+width*.36,1.72,z-.3);
  sphere(.16,new THREE.MeshStandardMaterial({color:'#e7c98f',emissive:'#a67a3d',emissiveIntensity:.22}),x+width*.36,2.02,z-.3);
}
function makeChair(x,z, color=mats.green) {
  box(.9,.16,.85,color,x,.65,z);
  box(.9,.75,.14,color,x,.98,z+.36);
  for(const dx of [-.34,.34]) for(const dz of [-.28,.28]) box(.09,.65,.09,mats.trim,x+dx,.32,z+dz);
}
function makeTable(x,z,w=3,d=1.5) {
  box(w,.16,d,mats.wood,x,1.15,z);
  for(const dx of [-w*.42,w*.42]) for(const dz of [-d*.35,d*.35]) box(.12,1.12,.12,mats.trim,x+dx,.56,z+dz);
}
function makeArchitecture({wall='#eee5d5',floor='#c7b9a3',windows=true}={}) {
  mats.wall.color.set(wall); mats.floor.color.set(floor);
  box(26,.35,22,mats.floor,0,-.25,0);
  box(26,8,.35,mats.wall,0,3.7,-10.7);
  box(.35,8,22,mats.wall,-13,3.7,0); box(.35,8,22,mats.wall,13,3.7,0);
  box(26,.35,.35,mats.trim,0,7.55,-10.7);
  if(windows) {
    for(const x of [-8,-4,4,8]) {
      box(2.65,3.6,.16,mats.glass,x,4.45,-10.48);
      box(.12,3.9,.22,mats.trim,x-1.38,4.45,-10.35);
      box(.12,3.9,.22,mats.trim,x+1.38,4.45,-10.35);
      box(2.8,.12,.22,mats.trim,x,2.5,-10.35);
      box(2.8,.12,.22,mats.trim,x,6.4,-10.35);
      box(.1,3.6,.25,mats.trim,x,4.45,-10.25);
      box(2.35,.055,.18,mats.cream,x,2.58,-10.12);
    }
  }
  // Architectural finishing: skirting, ceiling beams and warm wall sconces.
  box(25.7,.22,.22,mats.trim,0,.02,-10.42);
  box(.22,.22,21.2,mats.trim,-12.78,.02,0);
  box(.22,.22,21.2,mats.trim,12.78,.02,0);
  for(const x of [-8,0,8]){
    box(.18,.18,20,mats.wood,x,7.35,0);
    const lamp=new THREE.Group(); lamp.position.set(x,5.5,-10.35); interior.add(lamp);
    const back=new THREE.Mesh(new THREE.BoxGeometry(.42,.55,.12),mats.trim); lamp.add(back);
    const glow=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),new THREE.MeshStandardMaterial({color:'#ffe2ae',emissive:'#ffbd70',emissiveIntensity:.7,roughness:.4}));
    glow.position.z=-.1; lamp.add(glow);
    const light=new THREE.PointLight('#ffdfb5',3.5,7); light.position.set(x,5.35,-9.7); interior.add(light);
  }
}
function addWallSign(label) {
  box(4,.95,.18,mats.dark,0,4.9,-10.42);
  // Small warm sign lettering is kept in the interface for accessibility.
}
function buildLobby() {
  makeArchitecture();
  makePlant(-11,-7,1.3); makePlant(11,-7,1.3); makePlant(-11,7,1); makePlant(11,7,1);
  box(5,.65,1.1,mats.green,-8,.45,7.8); box(5,.55,.3,mats.green,-8,.95,8.2);
  box(5,.16,1.2,mats.wood,0,.85,-7.4);
  box(.16,1.7,.16,mats.trim,-2.3,1.65,-7.4); box(.16,1.7,.16,mats.trim,2.3,1.65,-7.4);
  box(2.2,1.25,.16,mats.cream,0,1.6,-7.28);
  makePerson(-5.8,-1.2,'#c77c60','#d7a17e','#493b35',0);
  makePerson(1.7,-1.2,'#6f8f87','#e4b99a','#332d2a',1.4);
  makePerson(6.2,1.5,'#d5a75e','#a96f52','#292626',2.8);
  userAvatar=makePerson(-1.2,6.2,'#8293b4','#f0c8a7','#59443b',4);
}
function buildLibrary() {
  makeArchitecture({wall:'#e7e0d2',floor:'#b7a58d'});
  for(const x of [-8,-2,4,9]) {
    box(1.1,3.1,.55,mats.trim,x,1.55,-9.8);
    for(let y=.55;y<2.8;y+=.65) box(1.02,.06,.48,mats.wood,x,y,-9.45);
    for(let i=0;i<5;i++) box(.13,.45,.12,new THREE.MeshStandardMaterial({color:['#9c6652','#718b7b','#d2b27d','#657b91','#b77e61'][i]}),x-.4+i*.19,.82,-9.4);
  }
  // Individual window seats, quiet desks and shared reading tables.
  for(const [x,z] of [[-8,-3],[-3,-3],[2,-3],[7,-3],[-8,4],[7,4]]) { makeDesk(x,z,2.1); makeChair(x,z+1.15); }
  makeTable(0,1,4.2,1.5);
  for(const x of [-1.25,0,1.25]) makeChair(x,2.2);
  makePlant(-11,7,1.1); makePlant(11,7,1.1);
  makePerson(-7,-1.5,'#b87960','#d7a17e','#493b35',.2);
  makePerson(4,-1.5,'#6f8f87','#e4b99a','#332d2a',1.7);
  makePerson(1,6,'#d5a75e','#a96f52','#292626',2.8);
  userAvatar=makePerson(-10,5,'#8293b4','#f0c8a7','#59443b',4);
}
function buildSolo() {
  makeArchitecture({wall:'#e6dfd3',floor:'#c3b5a3',windows:false});
  for(const x of [-8,-2,4,9]) {
    box(3.2,3.4,.18,mats.trim,x,1.7,-7.8);
    box(2.9,3.1,.12,mats.cream,x,1.65,-7.65);
    box(2.65,.12,.12,mats.wood,x,3.2,-7.5);
    makeDesk(x,-2,2.1); makeChair(x,-.65);
    box(2.7,.08,.15,mats.green,x,2.5,-7.45);
    makePlant(x-1.1,2.4,.5);
  }
  userAvatar=makePerson(-8,5,'#8293b4','#f0c8a7','#59443b',4);
  makePerson(5,5,'#c77c60','#d7a17e','#493b35',1.3);
}
function buildGroup() {
  makeArchitecture({wall:'#e8e1d5',floor:'#c2b49e'});
  for(const x of [-6,5]) {
    makeTable(x,0,5,2);
    for(const dx of [-1.8,0,1.8]) { makeChair(x+dx,1.7); makeChair(x+dx,-1.7); }
    box(1.4,.08,.7,mats.green,x,1.3,0);
  }
  makePlant(-11,7,1); makePlant(11,7,1);
  makePerson(-7,-4,'#c77c60','#d7a17e','#493b35',.2);
  makePerson(5,-4,'#6f8f87','#e4b99a','#332d2a',1.5);
  makePerson(-6,4,'#d5a75e','#a96f52','#292626',2.8);
  userAvatar=makePerson(7,4,'#8293b4','#f0c8a7','#59443b',4);
}
function buildDiscussion() {
  makeArchitecture({wall:'#e7ded1',floor:'#bba993',windows:false});
  cylinder(3.2,3.2,.25,mats.wood,0,.9,0);
  cylinder(3.05,3.05,.12,mats.cream,0,1.08,0);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;makeChair(Math.cos(a)*4,Math.sin(a)*4);}
  box(5,2.6,.18,mats.green,0,3.4,-10.3);
  makePerson(-5,-4,'#c77c60','#d7a17e','#493b35',.2);
  makePerson(5,-4,'#6f8f87','#e4b99a','#332d2a',1.5);
  userAvatar=makePerson(0,6,'#8293b4','#f0c8a7','#59443b',4);
}
function buildPresentation() {
  makeArchitecture({wall:'#dedbd0',floor:'#b8ad9b',windows:false});
  box(8,4,.22,mats.dark,0,3.3,-10.35);
  box(7.7,3.7,.08,new THREE.MeshStandardMaterial({color:'#647e78',emissive:'#233c38'}),0,3.3,-10.18);
  box(5,.25,1.4,mats.wood,0,.25,-7.5);
  for(const x of [-8,-4,0,4,8]) for(const z of [0,5]) { makeChair(x,z); }
  makePerson(-3,-5,'#c77c60','#d7a17e','#493b35',.2);
  userAvatar=makePerson(0,-3,'#8293b4','#f0c8a7','#59443b',4);
}
function buildCafe() {
  makeArchitecture({wall:'#e6d9c9',floor:'#bca58e'});
  box(8,1.2,1.3,mats.wood,0,.8,-7.8);
  box(8,.15,1.35,mats.trim,0,1.45,-7.8);
  box(2.3,1.2,.35,mats.dark,-2,2,-7.7);
  box(1.2,.5,.5,mats.cream,2,1.8,-7.7);
  // Pastry display and complimentary drinks on the counter.
  box(2.2,.85,.8,mats.glass,5,1.8,-7.6);
  for(let i=0;i<4;i++) cylinder(.16,.18,.28,new THREE.MeshStandardMaterial({color:['#b77950','#e2c58c','#8baf9c','#d5a16c'][i]}),-2.5+i*.65,1.65,-7.1);
  for(const [x,z] of [[-7,-1],[0,2],[7,-1]]) { makeTable(x,z,2.4,1.3); makeChair(x,z+1.5); makeChair(x,z-1.5); }
  makePlant(-11,7,1.1); makePlant(11,7,1.1);
  makePerson(-6,-4,'#6f8f87','#e4b99a','#332d2a',1.5);
  userAvatar=makePerson(7,5,'#8293b4','#f0c8a7','#59443b',4);
}
const builders={lobby:buildLobby,library:buildLibrary,solo:buildSolo,group:buildGroup,discussion:buildDiscussion,presentation:buildPresentation,cafe:buildCafe};
const roomInfo={
  lobby:['Main Lobby','A little space to settle in.'],
  library:['Main Library','A quiet corner, surrounded by books.'],
  solo:['Solo Study Rooms','A little privacy for deep focus.'],
  group:['Group Study','Good company, shared momentum.'],
  discussion:['Discussion Room','Talk it through, one idea at a time.'],
  presentation:['Presentation Room','A space to practise and find your voice.'],
  cafe:['Campus Café','Take a break. You have earned it.']
};
function showToast(message) {
  const el=document.querySelector('#toast'); el.textContent=message; el.classList.add('show');
  clearTimeout(showToast.timeout); showToast.timeout=setTimeout(()=>el.classList.remove('show'),2300);
}
let currentRoom='lobby',timeMode='day',weather='clear';
let seated=false;
function setRoom(room) {
  if(!builders[room]) return;
  currentRoom=room; people.length=0; interior.clear(); userAvatar=null; seated=false; builders[room]();
  document.querySelector('#cafe-orders').hidden=room!=='cafe'; updateAmbience();
  document.querySelectorAll('.room-option').forEach(b=>b.classList.toggle('active',b.dataset.room===room));
  document.querySelector('#room-label').textContent=roomInfo[room][0];
  document.querySelector('#scene-title').textContent=roomInfo[room][0]+'.';
  document.querySelector('#scene-subtitle').textContent=roomInfo[room][1];
  camera.position.set(0,7.5,15); targetYaw=0; targetPitch=-.16;
  showToast(roomInfo[room][0]+' — welcome in');
}
document.querySelectorAll('.room-option').forEach(b=>b.addEventListener('click',()=>setRoom(b.dataset.room)));
function setTime(mode) {
  timeMode=mode;
  document.querySelectorAll('[data-time]').forEach(b=>b.classList.toggle('active',b.dataset.time===mode));
  const colors={day:['#b9d1cb','#b9d1cb','#fff0d8'],sunset:['#d89a79','#d89a79','#ffc28c'],night:['#263a52','#263a52','#9db6db']};
  scene.background.set(colors[mode][0]); scene.fog.color.set(colors[mode][1]); sun.color.set(colors[mode][2]);
  sun.intensity=mode==='night'?1.05:3.1; roomLight.intensity=mode==='night'?35:18; updateAmbience();
}
document.querySelectorAll('[data-time]').forEach(b=>b.addEventListener('click',()=>setTime(b.dataset.time)));
document.querySelectorAll('[data-weather]').forEach(b=>b.addEventListener('click',()=>{
  weather=b.dataset.weather;
  document.querySelectorAll('[data-weather]').forEach(x=>x.classList.toggle('active',x===b));
  showToast(weather==='rain'?'Rain ambience selected.':'Clear skies selected.'); updateAmbience();
}));
let targetYaw=0,targetPitch=-.16,dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
renderer.domElement.addEventListener('pointermove',e=>{
  if(!dragging)return;
  targetYaw-=(e.clientX-lastX)*.004;
  targetPitch=THREE.MathUtils.clamp(targetPitch+(e.clientY-lastY)*.003,-.45,.25);
  lastX=e.clientX;lastY=e.clientY;
});
document.querySelector('#reset-view').addEventListener('click',()=>{targetYaw=0;targetPitch=-.16;showToast('View reset');});

const keys={};
const interactionHint=document.createElement('div');interactionHint.className='interaction-hint';document.querySelector('.scene-wrap').appendChild(interactionHint);
const roomSpots={lobby:[[-8,7.8]],library:[[-8,-3],[-3,-3],[2,-3],[7,-3],[-8,4],[7,4]],solo:[[-8,-2],[-2,-2],[4,-2],[9,-2]],group:[[-6,0],[5,0]],discussion:[[0,0]],presentation:[[-8,0],[-4,0],[0,0],[4,0],[8,0]],cafe:[[-7,-1],[0,2],[7,-1]]};
function interact(){
  if(!userAvatar)return;
  if(seated){
    seated=false; userAvatar.seated=false;
    showToast('You got up. Stretch a little!');
    return;
  }
  const p=userAvatar.group.position,spots=roomSpots[currentRoom]||[];
  let nearest=null,dist=Infinity;
  for(const s of spots){const d=Math.hypot(p.x-s[0],p.z-s[1]);if(d<dist){dist=d;nearest=s;}}
  if(dist<2.7){
    seated=true; userAvatar.seated=true;
    userAvatar.group.position.set(nearest[0],0,nearest[1]+.45);
    showToast('Settled in. Press E to get up.');
  } else showToast('Move closer to a seat or study spot.');
}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat)interact();});

addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
function resize(){const w=mount.clientWidth,h=mount.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(mount); resize();

let selectedMinutes=25,remaining=1500,elapsed=0,running=false,stopwatch=false,lastTick=0,sessionElapsed=0;
const HISTORY_KEY='studyroom-pro-sessions-v1';
const readHistory=()=>{try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{return []}};
function renderHistory(){const h=readHistory(),now=new Date(),start=new Date(now);start.setDate(now.getDate()-((now.getDay()+6)%7));start.setHours(0,0,0,0);const today=h.filter(x=>new Date(x.date).toDateString()===now.toDateString()).reduce((a,x)=>a+x.seconds,0),week=h.filter(x=>new Date(x.date)>=start).reduce((a,x)=>a+x.seconds,0),fmt=s=>{const m=Math.round(s/60);return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'};document.querySelector('#today-minutes').textContent=fmt(today);document.querySelector('#week-minutes').textContent=fmt(week);document.querySelector('#session-count').textContent=h.length;document.querySelector('#session-history').innerHTML=h.length?h.slice(0,4).map(x=>'<div><span>'+new Date(x.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})+' · '+x.room+'</span><b>'+fmt(x.seconds)+'</b></div>').join(''):'Your completed sessions will appear here.';}
function saveSession(seconds){if(seconds<60)return;const h=readHistory();h.unshift({date:new Date().toISOString(),seconds,room:currentRoom});localStorage.setItem(HISTORY_KEY,JSON.stringify(h.slice(0,80)));renderHistory();}
renderHistory();
const timerDisplay=document.querySelector('#timer-display');
const timerStatus=document.querySelector('#timer-status');
const startBtn=document.querySelector('#timer-start');
function renderTimer(){const value=stopwatch?elapsed:remaining;timerDisplay.textContent=String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');}
function stopTimer(){if(running)saveSession(sessionElapsed);running=false;sessionElapsed=0;startBtn.textContent='Start focus';timerStatus.textContent='SESSION PAUSED';}
startBtn.addEventListener('click',()=>{if(running){stopTimer();return;}running=true;lastTick=performance.now();sessionElapsed=0;startBtn.textContent='Pause session';timerStatus.textContent='YOU’RE IN THE ZONE';});
document.querySelector('#timer-reset').addEventListener('click',()=>{stopTimer();elapsed=0;remaining=selectedMinutes*60;renderTimer();timerStatus.textContent='READY WHEN YOU ARE';});
document.querySelectorAll('[data-minutes]').forEach(b=>b.addEventListener('click',()=>{
  selectedMinutes=Number(b.dataset.minutes);stopwatch=selectedMinutes===0;remaining=selectedMinutes*60;elapsed=0;stopTimer();
  document.querySelectorAll('[data-minutes]').forEach(x=>x.classList.toggle('active',x===b));renderTimer();timerStatus.textContent='READY WHEN YOU ARE';
}));
function updateClock(){document.querySelector('#campus-clock').textContent=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit'}).format(new Date());}
updateClock();setInterval(updateClock,30000);
let audioContext=null,ambienceGain=null,ambienceSource=null,ambienceOn=false;
function updateAmbience(){if(!ambienceOn||!audioContext)return;if(ambienceSource){try{ambienceSource.stop()}catch{}ambienceSource=null;}const n=audioContext.sampleRate*3,b=audioContext.createBuffer(1,n,audioContext.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(weather==='rain'?0.48:0.1);const s=audioContext.createBufferSource(),f=audioContext.createBiquadFilter();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=weather==='rain'?1500:(currentRoom==='cafe'?420:850);s.connect(f);f.connect(ambienceGain);s.start();ambienceSource=s;}
document.querySelector('#sound-toggle').addEventListener('click',async()=>{if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();await audioContext.resume();ambienceOn=!ambienceOn;if(!ambienceGain){ambienceGain=audioContext.createGain();ambienceGain.gain.value=0.12;ambienceGain.connect(audioContext.destination);}if(ambienceOn){updateAmbience();showToast('Ambient sound on');}else{if(ambienceSource)ambienceSource.stop();ambienceSource=null;showToast('Ambient sound off');}});
document.querySelectorAll('[data-order]').forEach(b=>b.addEventListener('click',()=>{const item=document.querySelector('#carried-item');document.querySelector('#cafe-order-status').textContent='Your '+b.dataset.order.toLowerCase()+' is ready — enjoy!';item.hidden=false;item.textContent='In hand: '+b.dataset.order+' ✓';showToast(b.dataset.order+' added to your tray');}));


setRoom('lobby');
const clock=new THREE.Clock();
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const move=new THREE.Vector3((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),0,(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0));
  if(userAvatar&&move.lengthSq()&&!seated){
    move.normalize().multiplyScalar(3.4*dt);
    const dx=move.x*Math.cos(targetYaw)+move.z*Math.sin(targetYaw);
    const dz=-move.x*Math.sin(targetYaw)+move.z*Math.cos(targetYaw);
    userAvatar.group.position.x=THREE.MathUtils.clamp(userAvatar.group.position.x+dx,-11,11);
    userAvatar.group.position.z=THREE.MathUtils.clamp(userAvatar.group.position.z+dz,-8.5,8.5);
    userAvatar.walk=true; userAvatar.group.rotation.y=Math.atan2(dx,dz);
  } else if(userAvatar) userAvatar.walk=false;
  if(userAvatar){userAvatar.group.scale.y=THREE.MathUtils.lerp(userAvatar.group.scale.y,1,0.12);const near=(roomSpots[currentRoom]||[]).some(s=>Math.hypot(userAvatar.group.position.x-s[0],userAvatar.group.position.z-s[1])<2.7);interactionHint.textContent=seated?'E · Get up':'E · Sit / interact';interactionHint.style.opacity=seated||near?'1':'0';}
  people.forEach((p,i)=>{
    // Background students move naturally between nearby points instead of standing frozen.
    if(p!==userAvatar && !p.stationary){
      p.nextMove-=dt;
      const pos=p.group.position;
      if(p.nextMove<=0 && !p.walk){
        p.target.set(
          THREE.MathUtils.clamp(p.home.x+(Math.sin(p.phase*1.13+i)*4.2),-10,10),
          0,
          THREE.MathUtils.clamp(p.home.z+(Math.cos(p.phase*.87+i*2)*3.1),-7.5,7.5)
        );
        p.nextMove=3.5+Math.abs(Math.sin(p.phase+i))*5;
        p.walk=true;
      }
      if(p.walk){
        const dx=p.target.x-pos.x,dz=p.target.z-pos.z,dist=Math.hypot(dx,dz);
        if(dist<.16){p.walk=false;p.activity=['study','read','chat','idle'][Math.floor(Math.abs(Math.sin(p.phase*3+i)*4))];}
        else{
          const step=Math.min(dist,1.05*dt);
          pos.x+=dx/dist*step;pos.z+=dz/dist*step;
          p.group.rotation.y=Math.atan2(dx,dz);
        }
      }
    }
    p.phase+=dt*(p.walk?9:1.35);
    const breath=Math.sin(p.phase*1.7+i)*.012;
    p.torso.position.y=1.12+breath;
    p.headGroup.rotation.y=Math.sin(p.phase*.55+i*1.7)*.09;
    p.headGroup.rotation.x=(p.activity==='read'?.13:0)+Math.sin(p.phase*.8+i)*.018;
    p.legs.forEach((leg,j)=>{
      const swing=p.walk?Math.sin(p.phase+j*Math.PI)*.62:0;
      leg.hip.rotation.x=p.seated?-.95:swing;
      leg.knee.rotation.x=p.seated?1.12:(p.walk?Math.max(0,Math.sin(p.phase+j*Math.PI))*0.7:0);
    });
    p.arms.forEach((arm,j)=>{
      const wave=Math.sin(p.phase*1.25+i+j)*.035;
      const typing=p.activity==='study'&&!p.walk;
      const chatting=p.activity==='chat'&&!p.walk;
      arm.shoulder.rotation.x=p.seated?(reading?-.92:typing?-.82:chatting?-.58:-.72)+(j*.08):p.walk?Math.sin(p.phase+j*Math.PI)*.38:typing?-.48:chatting?-.18+Math.sin(p.phase*2+j)*.22:wave;
      arm.shoulder.rotation.z=arm.side*(chatting?Math.sin(p.phase*2+j)*.18:(p.seated?.12:.035));
      arm.elbow.rotation.x=p.seated?(reading?-.25:typing?-.95:chatting?-.25:-.65):typing?-.9:chatting?-.35:Math.sin(p.phase*.8+i+j)*.08;
    });
    p.body.rotation.x=p.seated?-.12:0;
  });
  if(running){
    const delta=Math.floor((now-lastTick)/1000);
    if(delta>0){lastTick+=delta*1000;sessionElapsed+=delta;if(stopwatch)elapsed+=delta;else{remaining=Math.max(0,remaining-delta);if(!remaining){saveSession(sessionElapsed);sessionElapsed=0;running=false;startBtn.textContent='Start focus';timerStatus.textContent='SESSION COMPLETE ✦';showToast('Lovely work. Take a little break.');}}renderTimer();}
  }
  const radius=13;
  const focusX=userAvatar?userAvatar.group.position.x:0;
  const focusZ=userAvatar?userAvatar.group.position.z:0;
  camera.position.x=focusX+Math.sin(targetYaw)*radius;
  camera.position.z=focusZ+Math.cos(targetYaw)*radius;
  camera.position.y=7.5+targetPitch*8;
  camera.lookAt(focusX,2.2,focusZ-1);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
