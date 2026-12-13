import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b9d1cb');
scene.fog = new THREE.Fog('#b9d1cb', 18, 48);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 7.5, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight('#e5f3ee', '#82766a', 2.1));
const sun = new THREE.DirectionalLight('#fff0d8', 3.1);
sun.position.set(-7, 13, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const materials = {
  floor: new THREE.MeshStandardMaterial({ color:'#c7b9a3', roughness:0.9 }),
  wall: new THREE.MeshStandardMaterial({ color:'#eee5d5', roughness:0.95 }),
  trim: new THREE.MeshStandardMaterial({ color:'#8c654b', roughness:0.8 }),
  wood: new THREE.MeshStandardMaterial({ color:'#9b7252', roughness:0.82 }),
  green: new THREE.MeshStandardMaterial({ color:'#78927c', roughness:0.9 }),
  glass: new THREE.MeshStandardMaterial({ color:'#9fc8c4', roughness:0.2, metalness:0.05 }),
  dark: new THREE.MeshStandardMaterial({ color:'#354b4a', roughness:0.85 }),
  cream: new THREE.MeshStandardMaterial({ color:'#f4ead8', roughness:0.8 })
};
const box = (w,h,d,mat,x,y,z, parent=scene) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; };
const cylinder = (r1,r2,h,mat,x,y,z,parent=scene) => { const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),mat); m.position.set(x,y,z); m.castShadow=true; parent.add(m); return m; };

const floor = box(26,.35,22,materials.floor,0,-.25,0);
const backWall = box(26,8,.35,materials.wall,0,3.7,-10.7);
box(.35,8,22,materials.wall,-13,3.7,0); box(.35,8,22,materials.wall,13,3.7,0);
box(26,.35,.35,materials.trim,0,7.55,-10.7);
// Tall windows and timber frames
for (const x of [-8,-4,4,8]) { box(2.65,3.6,.16,materials.glass,x,4.45,-10.48); box(.12,3.9,.22,materials.trim,x-1.38,4.45,-10.35); box(.12,3.9,.22,materials.trim,x+1.38,4.45,-10.35); box(2.8,.12,.22,materials.trim,x,2.5,-10.35); box(2.8,.12,.22,materials.trim,x,6.4,-10.35); box(.1,3.6,.25,materials.trim,x,4.45,-10.25); }
box(26,.18,.22,materials.trim,0,.12,-10.4);
for (let x=-10;x<=10;x+=2) { box(.035,.012,20,new THREE.MeshStandardMaterial({color:'#b5a58e'}),x,-.065,0); }
function makePlant(x,z,scale=1) {
  cylinder(.48*scale,.6*scale,.55*scale,materials.trim,x,.2*scale,z);
  for(let i=0;i<5;i++){ const leaf=new THREE.Mesh(new THREE.SphereGeometry(.28*scale,10,8),new THREE.MeshStandardMaterial({color:i%2?'#6f8c70':'#8da17c'})); leaf.position.set(x+(Math.random()-.5)*.5*scale,.75*scale+Math.random()*.55*scale,z+(Math.random()-.5)*.45*scale); leaf.scale.set(.65,1.5,.7); leaf.castShadow=true; scene.add(leaf); }
}
makePlant(-11,-7,1.3); makePlant(11,-7,1.3); makePlant(-11,7,1); makePlant(11,7,1);

function makeDesk(x,z) {
  box(2.5,.16,1.15,materials.wood,x,1.35,z);
  for(const dx of [-1,1]) for(const dz of [-.42,.42]) box(.12,1.35,.12,materials.trim,x+dx, .67,z+dz);
  box(.75,.055,.55,materials.dark,x,1.47,z-.12);
  box(.52,.05,.38,materials.cream,x,1.53,z-.12);
  box(.65,.08,.12,materials.trim,x,1.58,z+.48);
}
for(const [x,z] of [[-7,-3],[-2,-3],[3,-3],[8,-3],[-7,4],[-2,4],[3,4],[8,4]]) makeDesk(x,z);

function makePerson(x,z,shirt,skin,hair,phase=0) {
  const group=new THREE.Group(); group.position.set(x,0,z); scene.add(group);
  const shirtMat=new THREE.MeshStandardMaterial({color:shirt,roughness:.9});
  const skinMat=new THREE.MeshStandardMaterial({color:skin,roughness:.9});
  const hairMat=new THREE.MeshStandardMaterial({color:hair,roughness:1});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,4,8),shirtMat); body.position.y=1.08; body.castShadow=true; group.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),skinMat); head.position.y=1.85; head.castShadow=true; group.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.31,16,8,0,Math.PI*2,0,Math.PI*.56),hairMat); hairCap.position.y=2.02; group.add(hairCap);
  const legs=[];
  for(const dx of [-.16,.16]){ const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,3,6),new THREE.MeshStandardMaterial({color:'#49545a'})); leg.position.set(dx,.42,0); leg.castShadow=true; group.add(leg); legs.push(leg); }
  group.userData={phase,legs,body,head,walk:false,shirt};
  return group;
}
const people=[
  makePerson(-5.8,-1.2,'#c77c60','#d7a17e','#493b35',0),
  makePerson(1.7,-1.2,'#6f8f87','#e4b99a','#332d2a',1.4),
  makePerson(6.2,1.5,'#d5a75e','#a96f52','#292626',2.8),
  makePerson(-1.2,6.2,'#8293b4','#f0c8a7','#59443b',4)
];
// Sofas and reception counter
box(5,.65,1.1,materials.green,-8,.45,7.8); box(5,.55,.3,materials.green,-8,.95,8.2);
box(5,.16,1.2,materials.wood,0,.85,-7.4); box(.16,1.7,.16,materials.trim,-2.3,1.65,-7.4); box(.16,1.7,.16,materials.trim,2.3,1.65,-7.4);
box(2.2,1.25,.16,materials.cream,0,1.6,-7.28);
const ceilingLamp=new THREE.PointLight('#ffdfb5',18,20); ceilingLamp.position.set(0,6,0); scene.add(ceilingLamp);

const keys={}; addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;}); addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
let targetYaw=0, targetPitch=-.16, dragging=false, lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;targetYaw-=(e.clientX-lastX)*.004;targetPitch=Math.max(-.45,Math.min(.25,targetPitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY;});
let currentRoom='lobby', timeMode='day', weather='clear';
const roomInfo={
 lobby:['Main Lobby','A little space to settle in.'],
 library:['Main Library','A quiet corner, surrounded by books.'],
 solo:['Solo Study Rooms','A little privacy for deep focus.'],
 group:['Group Study','Good company, shared momentum.'],
 discussion:['Discussion Room','Talk it through, one idea at a time.'],
 presentation:['Presentation Room','A space to practise and find your voice.'],
 cafe:['Campus Café','Take a break. You have earned it.']
};
function showToast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(showToast.timeout);showToast.timeout=setTimeout(()=>el.classList.remove('show'),2300);}
function setRoom(room){
 currentRoom=room; document.querySelectorAll('.room-option').forEach(b=>b.classList.toggle('active',b.dataset.room===room));
 document.querySelector('#room-label').textContent=roomInfo[room][0]; document.querySelector('#scene-title').textContent=roomInfo[room][0]+'.'; document.querySelector('#scene-subtitle').textContent=roomInfo[room][1];
 // Room changes are presented as a campus-preview transition until individual room scenes are built.
 showToast(room==='cafe'?'The café is getting ready for you ☕':roomInfo[room][0]+' selected');
}
document.querySelectorAll('.room-option').forEach(b=>b.addEventListener('click',()=>setRoom(b.dataset.room)));
function setTime(mode){timeMode=mode;document.querySelectorAll('[data-time]').forEach(b=>b.classList.toggle('active',b.dataset.time===mode));const colors={day:['#b9d1cb','#b9d1cb','#fff0d8'],sunset:['#d89a79','#d89a79','#ffc28c'],night:['#263a52','#263a52','#9db6db']};scene.background.set(colors[mode][0]);scene.fog.color.set(colors[mode][1]);sun.color.set(colors[mode][2]);sun.intensity=mode==='night'?1.05:3.1;ceilingLamp.intensity=mode==='night'?35:18;}
document.querySelectorAll('[data-time]').forEach(b=>b.addEventListener('click',()=>setTime(b.dataset.time)));
document.querySelectorAll('[data-weather]').forEach(b=>b.addEventListener('click',()=>{weather=b.dataset.weather;document.querySelectorAll('[data-weather]').forEach(x=>x.classList.toggle('active',x===b));showToast(weather==='rain'?'Rain ambience selected 🌧 (audio coming soon)':'Clear skies selected ☀');}));
document.querySelector('#reset-view').addEventListener('click',()=>{targetYaw=0;targetPitch=-.16;showToast('View reset');});

let selectedMinutes=25,remaining=1500,elapsed=0,running=false,stopwatch=false,lastTick=0;
const timerDisplay=document.querySelector('#timer-display'),timerStatus=document.querySelector('#timer-status'),startBtn=document.querySelector('#timer-start');
function renderTimer(){const value=stopwatch?elapsed:remaining;timerDisplay.textContent=String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');}
function stopTimer(){running=false;startBtn.textContent='Start focus';timerStatus.textContent='SESSION PAUSED';}
startBtn.addEventListener('click',()=>{if(running){stopTimer();return;}running=true;lastTick=performance.now();startBtn.textContent='Pause session';timerStatus.textContent='YOU’RE IN THE ZONE';});
document.querySelector('#timer-reset').addEventListener('click',()=>{stopTimer();elapsed=0;remaining=selectedMinutes*60;renderTimer();timerStatus.textContent='READY WHEN YOU ARE';});
document.querySelectorAll('[data-minutes]').forEach(b=>b.addEventListener('click',()=>{selectedMinutes=Number(b.dataset.minutes);stopwatch=selectedMinutes===0;remaining=selectedMinutes*60;elapsed=0;stopTimer();document.querySelectorAll('[data-minutes]').forEach(x=>x.classList.toggle('active',x===b));renderTimer();}));
function resize(){const w=mount.clientWidth,h=mount.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(mount);resize();
const clock=new THREE.Clock();
function animate(now){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
  const move=new THREE.Vector3((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),0,(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0));
  if(move.lengthSq()){move.normalize().multiplyScalar(3.4*dt);const angle=targetYaw;const dx=move.x*Math.cos(angle)+move.z*Math.sin(angle);const dz=-move.x*Math.sin(angle)+move.z*Math.cos(angle);people[0].position.x=THREE.MathUtils.clamp(people[0].position.x+dx,-11,11);people[0].position.z=THREE.MathUtils.clamp(people[0].position.z+dz,-8.5,8.5);people[0].userData.walk=true;}else people[0].userData.walk=false;
  people.forEach((p,i)=>{const u=p.userData;u.phase+=dt*(u.walk?11:1.5);u.head.position.y=1.85+Math.sin(u.phase+i)*.025;u.legs.forEach((leg,j)=>leg.rotation.x=u.walk?Math.sin(u.phase+j*Math.PI)*.55:Math.sin(u.phase+j)*.025);});
  if(running){const delta=Math.floor((now-lastTick)/1000);if(delta>0){lastTick+=delta*1000;if(stopwatch)elapsed+=delta;else{remaining=Math.max(0,remaining-delta);if(!remaining){stopTimer();timerStatus.textContent='SESSION COMPLETE ✦';showToast('Lovely work. Take a little break.');}}renderTimer();}}
  const look=new THREE.Vector3(0,2.2,-1);const radius=15;camera.position.x=Math.sin(targetYaw)*radius;camera.position.z=Math.cos(targetYaw)*radius;camera.position.y=7.5+targetPitch*8;camera.lookAt(look);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
function updateClock(){document.querySelector('#campus-clock').textContent=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit'}).format(new Date());}
updateClock();setInterval(updateClock,30000);
document.querySelector('#sound-toggle').addEventListener('click',()=>showToast('Ambient sound controls are coming in the next build.'));
