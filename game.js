import * as THREE from 'three';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc2d7);
scene.fog = new THREE.Fog(0x9bc2d7, 24, 72);
const camera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.1, 120);
camera.rotation.order = 'YXZ';
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2.25));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf7ff, 0x52606a, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-8, 15, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat = (color, roughness=0.8) => new THREE.MeshStandardMaterial({color, roughness, metalness:0.025});
const floorMat = mat(0x287e9b,.48), woodMat = mat(0xc99a61), whiteMat = mat(0xf4f5ed), darkMat = mat(0x26323a), netMat = new THREE.MeshStandardMaterial({color:0xe9eef0,roughness:1,wireframe:true});
function box(w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
// Court and markings
box(100,.35,120,floorMat,0,-.2,0);
const courtLine = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8});
function line(x1,z1,x2,z2){const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.BoxGeometry(.055,.012,len),courtLine);m.position.set((x1+x2)/2,-.018,(z1+z2)/2);m.rotation.y=Math.atan2(dx,dz);scene.add(m);}
line(-9,-18,9,-18);line(-9,18,9,18);line(-9,-18,-9,18);line(9,-18,9,18);line(-9,0,9,0);line(-9,-12,9,-12);line(-9,12,9,12);
// Surrounding practice hall
for(let x of [-50,50]) box(.8,22,120,darkMat,x,10.8,0);
box(100,22,.8,darkMat,0,10.8,-60);box(100,22,.8,darkMat,0,10.8,60);
const roof = new THREE.Mesh(new THREE.PlaneGeometry(100,120),mat(0x263744));roof.rotation.x=Math.PI/2;roof.position.y=22;scene.add(roof);
// Championship arena seating tiers and overhead light rigs
const seatMats=[mat(0x173b58),mat(0x245878),mat(0x9b2638),mat(0xc7cbd0)];
const aisleMat=mat(0x354452);
// Large arena stands: continuous stepped terraces with individual seat rows along both sidelines.
for(const side of [-1,1]){
  for(let tier=0;tier<7;tier++){
    const x=side*(17+tier*4.1), y=1.1+tier*1.05;
    box(3.8,.48,100,aisleMat,x,y,0);
    for(let z=-47;z<=47;z+=2.35){
      const seat=box(1.65,.58,1.15,seatMats[(Math.floor((z+47)/2.35)+tier)%seatMats.length],x,y+.42,z);
      seat.rotation.y=side===1?Math.PI/2:-Math.PI/2;
    }
  }
}
for(const x of [-36,-24,-12,0,12,24,36]){
 const rig=box(.22,.22,108,mat(0x4b5b67),x,19,0);
 for(const z of [-48,-32,-16,0,16,32,48]){const lamp=new THREE.PointLight(0xfff4dc,34,26,2);lamp.position.set(x,18.5,z);scene.add(lamp);}
}
// Net, posts, top tape
box(.13,2.45,.13,mat(0xeeeeee),0,1.22,0);
for(const x of [-9.3,9.3]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.55,12),whiteMat);p.position.set(x,1.27,0);scene.add(p);}
const net = new THREE.Mesh(new THREE.PlaneGeometry(18.5,1.05,72,8),netMat);net.position.set(0,1.83,0);scene.add(net);
box(18.65,.09,.08,whiteMat,0,2.36,0);box(18.65,.07,.08,whiteMat,0,1.29,0);
// Ball
const ballGroup = new THREE.Group();scene.add(ballGroup);
// Volleyball with a single UV texture so colored panels and seam lines stay aligned
const ballCanvas=document.createElement('canvas');ballCanvas.width=1024;ballCanvas.height=512;
const bctx=ballCanvas.getContext('2d');
bctx.fillStyle='#f5f3e9';bctx.fillRect(0,0,1024,512);
for(let i=0;i<8;i++){
  const x=i*128;
  bctx.fillStyle=i%2?'#1688b9':'#f3c92d';
  bctx.beginPath();bctx.moveTo(x,0);bctx.bezierCurveTo(x+44,110,x+44,390,x,512);bctx.lineTo(x+128,512);bctx.bezierCurveTo(x+84,390,x+84,110,x+128,0);bctx.closePath();bctx.fill();
}
bctx.strokeStyle='#26343b';bctx.lineWidth=7;
for(let i=0;i<=8;i++){const x=i*128;bctx.beginPath();bctx.moveTo(x,0);bctx.bezierCurveTo(x+44,110,x+44,390,x,512);bctx.stroke();}
const ballTexture=new THREE.CanvasTexture(ballCanvas);ballTexture.colorSpace=THREE.SRGBColorSpace;ballTexture.anisotropy=8;
const ballBase = new THREE.Mesh(new THREE.SphereGeometry(.32,64,48),new THREE.MeshStandardMaterial({map:ballTexture,roughness:.38,metalness:.005}));ballBase.castShadow=true;ballGroup.add(ballBase);
const ballShadow = new THREE.Mesh(new THREE.CircleGeometry(.42,32),new THREE.MeshBasicMaterial({color:0x07131b,transparent:true,opacity:.28,depthWrite:false}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.01;scene.add(ballShadow);
// Landing ring
const landing = new THREE.Mesh(new THREE.RingGeometry(.35,.49,64),new THREE.MeshBasicMaterial({color:0xffdf4d,transparent:true,opacity:1,side:THREE.DoubleSide,depthWrite:false}));landing.rotation.x=-Math.PI/2;landing.position.y=.035;scene.add(landing);
const ring2 = new THREE.Mesh(new THREE.RingGeometry(.52,.58,64),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}));ring2.rotation.x=-Math.PI/2;ring2.position.y=.04;scene.add(ring2);
// Simple visible forearms for block/dive feedback
const arms = new THREE.Group();camera.add(arms);scene.add(camera);
const armMat=mat(0xd7a47e,.62);for(const side of [-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.065,.082,.56,16),armMat);a.position.set(side*.23,-.39,-.55);a.rotation.x=Math.PI/2;a.rotation.z=side*.08;a.castShadow=false;arms.add(a);}arms.scale.setScalar(.78);arms.position.y=-.1;

let network=null, roomCode='', netPlayerId=0, opponentData=null;
const state={pos:new THREE.Vector3(0,0,10),vel:new THREE.Vector3(),yaw:0,pitch:0,grounded:true,jumpHeld:false,charge:0,jumpTime:0,tiltX:0,tiltZ:0,dive:0,ballPos:new THREE.Vector3(0,.32,14),ballVel:new THREE.Vector3(),ballActive:false,lastTouch:0,hitText:'—',mode:'READY',keys:{},mouse:false,spikeWindow:0,blocked:false,armAction:0,actionHeld:false,actionKind:null,actionCharge:0,actionCooldown:0,airActionUsed:false,playerScore:0,botScore:0,scoreReset:0,botCooldown:0,botCombo:0,botSetX:0,botSetZ:-5,gameOver:false,lastTouch:'player',serveSide:'player'};
const clock=new THREE.Clock();
const touchInput={x:0,y:0,lookId:null,lastX:0,lastY:0,jump:false};
let controlMode=localStorage.getItem('volleyballControlMode')||((matchMedia('(pointer:coarse)').matches||innerWidth<800)?'mobile':'pc');

const opponent= new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.15,4,8),mat(0x45c7e8));opponent.visible=false;scene.add(opponent);
const botShadow= new THREE.Mesh(new THREE.CircleGeometry(.48,24),new THREE.MeshBasicMaterial({color:0x06131c,transparent:true,opacity:.25}));botShadow.rotation.x=-Math.PI/2;botShadow.position.y=.015;scene.add(botShadow);
const $=s=>document.querySelector(s);
function updateHud(){ $('#modeText').textContent=state.mode;$('#playerScore').textContent=state.playerScore;$('#botScore').textContent=state.botScore;$('#scoreboard').style.display=state.netMode==='bot'?'flex':'none';const shownCharge=state.actionHeld?state.actionCharge:state.charge;$('#chargeText').textContent=Math.round(shownCharge*100)+'%';$('#chargeFill').style.width=(shownCharge*100)+'%';$('#hitText').textContent=state.hitText; }
function setHint(t){$('#hint').textContent=t;}
function respawnBall(){state.ballPos.set(0,.32,14);state.ballVel.set(0,0,0);state.ballActive=false;state.mode='READY';setHint('Fでサーブ / ボールに近づいて右クリックでトス');}
function resetRally(){state.ballPos.set(0,.32,14);state.ballVel.set(0,0,0);state.ballActive=false;state.mode='READY';state.actionHeld=false;state.actionKind=null;state.actionCharge=0;state.airActionUsed=false;state.scoreReset=1.15;}
function awardPoint(winner){if(state.netMode!=='bot')return; if(state.gameOver)return; if(winner==='player')state.playerScore++;else state.botScore++;const lead=Math.abs(state.playerScore-state.botScore);if(Math.max(state.playerScore,state.botScore)>=13&&lead>=2){state.gameOver=true;state.mode='MATCH OVER';setHint(state.playerScore>state.botScore?'試合終了！あなたの勝利！':'試合終了！BOTの勝利');}else{setHint(`${winner==='player'?'あなた':'BOT'}に1点！ ${state.playerScore} - ${state.botScore}`);state.serveSide=winner;resetRally();}}
function botServe(){state.ballPos.set(opponent.position.x,.32+2.05,opponent.position.z);state.ballVel.set(0,10.5,0);state.ballActive=true;state.lastTouch='bot';state.mode='BOT SERVE';setHint('BOTのサーブ！落下地点を読もう');}
function canStartAction(){return state.actionCooldown<=0&&(state.grounded||!state.airActionUsed);}
function startAction(){if(!canStartAction())return false;state.actionCooldown=.18;if(!state.grounded)state.airActionUsed=true;return true;}
function serve(){const practice=state.netMode==='practice';if(state.gameOver)return;if(state.netMode==='bot'&&(state.ballActive||state.scoreReset>0||state.serveSide==='bot'))return;if(!practice&&(state.ballActive||!state.grounded||!startAction()))return;const f=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw));if(practice){state.ballActive=false;state.ballVel.set(0,0,0);state.charge=0;state.actionHeld=false;state.actionKind=null;state.pos.y=0;state.vel.y=0;state.grounded=true;}state.ballPos.set(state.pos.x+f.x*.8,state.pos.y+2.05,state.pos.z+f.z*.8);state.ballVel.set(0,10.8,0);state.ballActive=true;state.mode='SERVE';state.hitText='SERVE';setHint('サーブトス！真上に上がったボールを打とう');}
function toss(){if(!startAction())return;if(state.ballPos.distanceTo(new THREE.Vector3(state.pos.x,state.pos.y+1.1,state.pos.z))>5.5 && state.ballActive)return;state.ballActive=true;state.ballPos.set(state.pos.x+Math.sin(state.yaw)*.65, state.pos.y+1.35, state.pos.z-Math.cos(state.yaw)*.9);state.ballVel.set(Math.sin(state.yaw)*.72,10.8,-Math.cos(state.yaw)*.72);state.mode='SET';setHint('落下リングを見ながら助走！ 空中で打とう');}
function contactBall(kind,power=1){const player=new THREE.Vector3(state.pos.x,state.pos.y+1.05,state.pos.z);const distance=state.ballPos.distanceTo(player);if(distance>2.8)return false;
 const look=new THREE.Vector3(-Math.sin(state.yaw)*Math.cos(state.pitch),Math.sin(state.pitch),-Math.cos(state.yaw)*Math.cos(state.pitch)).normalize();const forward=look.clone();const right=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw));let dir;
 if(kind==='spike'){
   const timing=1-Math.min(1,Math.abs(state.ballPos.y-(state.pos.y+2.65))/.9);const just=timing>.68;const charge=state.charge;const lowHit=state.ballPos.y<(state.pos.y+1.75);const tiltX=state.keys.KeyA?-1:(state.keys.KeyD?1:0);const tiltZ=state.keys.KeyW?-1:(state.keys.KeyS?1:0);
   if(lowHit){const towardOpponent=state.pos.z>=0?-1:1;const sideAim=Math.sin(state.yaw)*.9;state.ballVel.set(sideAim,8.0,towardOpponent*8.8);state.ballVel.x+=tiltX*.35;state.ballVel.y+=Math.max(0,tiltZ)*.15;}else{const speed=(just?18:12)+charge*7+power*9;dir=forward.clone().addScaledVector(right,tiltX*.18);dir.y+=tiltZ*.12;dir.normalize();state.ballVel.copy(dir.multiplyScalar(speed));state.ballVel.y+=just?1.8:1.0;}state.armAction=0.28;state.hitText=lowHit?'SOFT RETURN':(just?'JUST!':'SPIKE');state.mode=lowHit?'SOFT RETURN':'SPIKE';state.spikeWindow=.24;setHint(lowHit?'低い打点！相手コートへゆっくり返球':'スパイク！');
 }else if(kind==='block'){
   state.ballVel.set(state.ballVel.x*.25,Math.max(5,Math.abs(state.ballVel.y)*.7),Math.sign(state.ballVel.z||1)*-Math.max(5,Math.abs(state.ballVel.z)*.7));state.hitText='BLOCK';state.mode='BLOCK';
 }else if(kind==='set'){
   // Set: almost vertical with a slight forward arc. Charge affects height only.
   const setForward=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw));
   state.ballVel.set(0,0,0);
   // Ceiling is about 14m; full charge peaks at roughly 2/3 of floor-to-ceiling height.
   state.ballVel.y=12.2+Math.min(1,Math.max(0,power))*5.6;
   state.armAction=0.24;state.hitText='SET';state.mode='SET';setHint('高いトス！落下リングに合わせて助走しよう');
 }else{
   // Receive: lift the ball and send it forward toward the net, rather than straight up.
   dir=forward.clone();dir.y=0;dir.normalize();const lift=10.8+power*1.2;const forwardSpeed=3.2+power*1.1;state.ballVel.set(dir.x*forwardSpeed,lift,dir.z*forwardSpeed);state.armAction=0.24;state.hitText='BUMP';state.mode='BUMP';setHint('レシーブ！前方へ高く返そう');
 }
 state.ballActive=true;state.lastTouch='player';state.charge=0;return true;
}
function pointerMove(e){if(!state.mouse)return;state.yaw-=e.movementX*.0022;state.pitch-=e.movementY*.002;state.pitch=Math.max(-1.15,Math.min(1.15,state.pitch));}
renderer.domElement.addEventListener('click',()=>{if(!state.mouse)if(controlMode==='pc')renderer.domElement.requestPointerLock?.();else renderer.domElement.style.touchAction='none';});
document.addEventListener('pointerlockchange',()=>{state.mouse=document.pointerLockElement===renderer.domElement;if(state.mouse)$('#lobbyScreen').classList.add('hidden');});document.addEventListener('mousemove',pointerMove);
document.addEventListener('keydown',e=>{if(['Space','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();state.keys[e.code]=true;if(e.code==='KeyF'&&!e.repeat)serve();if(e.code==='Space'&&!state.jumpHeld){state.jumpHeld=true;state.charge=0;}if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat&&startAction()){if(!state.grounded){state.mode='BLOCK';state.blocking=true;state.armAction=.3;setHint('ブロック姿勢！腕を前に出してボールに合わせよう');}else if(state.dive<=0){const f=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw));state.vel.add(f.multiplyScalar(8));state.dive=.72;state.mode='DIVE';state.armAction=.3;setHint('ダイビングレシーブ！');contactBall('bump',.75);}}});
document.addEventListener('keyup',e=>{state.keys[e.code]=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight'){state.blocking=false;}if(e.code==='Space'){state.jumpHeld=false;if(state.grounded){const fwd=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw));const run=Math.min(1,state.vel.length()/6);state.vel.y=5.8+state.charge*3.1+run*1.15;state.grounded=false;state.jumpTime=0;state.blocked=false;state.mode='JUMP';state.tiltX=0;state.tiltZ=0;}}});
document.addEventListener('mousedown',e=>{if(!state.mouse)return;if(e.button===0&&canStartAction()){state.actionHeld=true;state.actionKind=state.grounded?'bump':'spike';state.actionCharge=0;}if(e.button===2){e.preventDefault();if(!canStartAction())return;const player=new THREE.Vector3(state.pos.x,state.pos.y+1.05,state.pos.z);if(state.ballPos.distanceTo(player)>2.25){toss();return;}state.actionHeld=true;state.actionKind='set';state.actionCharge=0;}});document.addEventListener('mouseup',e=>{if(!state.mouse)return;if(e.button===0||e.button===2){if(state.actionHeld&&state.actionKind){const kind=state.actionKind;const power=Math.min(1,state.actionCharge);const ok=contactBall(kind,power);if(ok)startAction();if(!ok&&kind==='bump')setHint('ボールに近づいてレシーブしよう');}state.actionHeld=false;state.actionKind=null;state.actionCharge=0;}});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(controlMode==='mobile')e.preventDefault();},{passive:false});
function connectOnline(code, create=false){
 roomCode=code;const proto=location.protocol==='https:'?'wss':'ws';network=new WebSocket(`${proto}://${location.host}`);
 network.onopen=()=>network.send(JSON.stringify({type:create?'create':'join',room:code}));
 network.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.type==='joined'){netPlayerId=m.playerId;if(netPlayerId===2){state.pos.set(0,0,-10);state.yaw=Math.PI;}else{state.pos.set(0,0,10);state.yaw=0;}$('#roomStatus').textContent=`接続中 · ROOM ${roomCode} · PLAYER ${netPlayerId}`;$('#matchStart').disabled=false;}
  if(m.type==='peer-joined')$('#roomStatus').textContent=`相手が参加しました · ROOM ${roomCode}`;
  if(m.type==='opponent'){opponentData=m.data;opponent.visible=true;}
  if(m.type==='peer-left'){opponent.visible=false;opponentData=null;$('#roomStatus').textContent='相手が退出しました';}
  if(m.type==='error')$('#roomStatus').textContent=m.message;
 };
 network.onclose=()=>{network=null;};
}
function enterGame(mode){state.netMode=mode;$('#lobbyScreen').classList.add('hidden');$('#hud').style.display='block';$('#mobileControls').classList.toggle('hidden',controlMode!=='mobile');state.playerScore=0;state.botScore=0;state.gameOver=false;state.scoreReset=0;state.serveSide='player';state.pos.set(0,0,10);state.yaw=0;opponent.visible=mode==='bot';if(mode==='bot'){opponent.position.set(0,.85,-10);state.mode='READY';setHint('BOT戦：Fでサーブ。13点先取、12-12以降は2点差で勝利');}else if(mode==='practice'){state.mode='READY';setHint('練習モード：Fでサーブ / 右クリックでトス');}if(controlMode==='pc')renderer.domElement.requestPointerLock?.();else renderer.domElement.style.touchAction='none';}
function update(dt){state.actionCooldown=Math.max(0,state.actionCooldown-dt);const k=state.keys;const forward=(k.KeyW?1:0)-(k.KeyS?1:0)+touchInput.y,strafe=(k.KeyD?1:0)-(k.KeyA?1:0)+touchInput.x;const f=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw)).normalize();const r=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw)).normalize();const airStrafe=state.grounded?strafe:0;const wish=f.multiplyScalar(forward).add(r.multiplyScalar(airStrafe));if(wish.lengthSq()>0)wish.normalize();
 const speed=state.dive>0?8:5.5;state.vel.x=THREE.MathUtils.damp(state.vel.x,wish.x*speed,10,dt);state.vel.z=THREE.MathUtils.damp(state.vel.z,wish.z*speed,10,dt);state.pos.addScaledVector(state.vel,dt);state.pos.x=THREE.MathUtils.clamp(state.pos.x,-46,46);state.pos.z=THREE.MathUtils.clamp(state.pos.z,-56,56);
 // Player-only net collision: the player cannot pass through the net plane; ball physics remains independent.
 {const ownSign=state.netMode==='online'&&netPlayerId===2?-1:1;if(ownSign>0&&state.pos.z<.62){state.pos.z=.62;if(state.vel.z<0)state.vel.z=0;}if(ownSign<0&&state.pos.z>-.62){state.pos.z=-.62;if(state.vel.z>0)state.vel.z=0;}}
 if(state.jumpHeld&&state.grounded)state.charge=Math.min(1,state.charge+dt*.72);if(state.actionHeld)state.actionCharge=Math.min(1,state.actionCharge+dt*.85);
 if(!state.grounded){state.jumpTime+=dt;state.vel.y-=17*dt;state.pos.y+=state.vel.y*dt;if(state.pos.y<=0){state.pos.y=0;state.vel.y=0;state.grounded=true;state.dive=0;state.blocking=false;state.airActionUsed=false;state.mode='READY';arms.rotation.x=0;}state.tiltX=THREE.MathUtils.damp(state.tiltX,airStrafe,7,dt);state.tiltZ=THREE.MathUtils.damp(state.tiltZ,-forward,7,dt);}else{state.tiltX=THREE.MathUtils.damp(state.tiltX,0,8,dt);state.tiltZ=THREE.MathUtils.damp(state.tiltZ,0,8,dt);}
 if(state.dive>0){state.dive=Math.max(0,state.dive-dt);arms.rotation.x=-.8;}
 // Net-front jump block: a timed proximity check, once per jump
 if(!state.grounded && state.blocking && !state.blocked && Math.abs(state.pos.z)<1.8 && state.ballActive){
   const blockPoint=new THREE.Vector3(state.pos.x,state.pos.y+2.25,state.pos.z);
   if(state.ballPos.distanceTo(blockPoint)<1.05 && state.ballPos.y>1.35){
     const away=Math.sign(state.ballPos.z-state.pos.z)||1;
     state.ballVel.set(state.ballVel.x*.35,Math.max(3.8,Math.abs(state.ballVel.y)*.45),away*Math.max(6.5,Math.abs(state.ballVel.z)*.75));
     state.blocked=true;state.hitText='BLOCK';state.mode='BLOCK';arms.rotation.x=-.65;setHint('ブロック！コースを塞いだ！');
   }
 }
 // BOT AI: receive/set, reposition under its own set, then attack with a spike.
 if(state.netMode==='bot'&&!state.gameOver){
   state.botCooldown=Math.max(0,state.botCooldown-dt);
   if(state.scoreReset>0){
     state.scoreReset=Math.max(0,state.scoreReset-dt);
     if(state.scoreReset===0){if(state.serveSide==='bot')botServe();else setHint('Fでサーブして次のラリーへ');}
   }
   if(state.ballActive&&state.scoreReset===0){
     const onBotSide=state.ballPos.z<-.15;
     let targetX=opponent.position.x, targetZ=-10;
     if(onBotSide){
       targetX=THREE.MathUtils.clamp(state.ballPos.x,-8,8);
       if(state.botCombo===0){
         // Move behind the incoming ball so the BOT can control its first touch.
         targetZ=THREE.MathUtils.clamp(state.ballPos.z-1.15,-16,-2.2);
       }else{
         // After setting, move toward the planned attack point.
         targetX=state.botSetX;
         targetZ=state.botSetZ;
       }
     }
     opponent.position.x=THREE.MathUtils.damp(opponent.position.x,targetX,4.8,dt);
     opponent.position.z=THREE.MathUtils.damp(opponent.position.z,targetZ,4.2,dt);
     const dx=state.ballPos.x-opponent.position.x, dz=state.ballPos.z-opponent.position.z;
     const d=Math.hypot(dx,dz);
     const botReachY=state.ballPos.y-(opponent.position.y+.9);
     if(onBotSide&&state.botCooldown<=0&&d<2.0&&state.ballPos.y>.55&&state.ballPos.y<5.4){
       const towardPlayer=1;
       if(state.botCombo===0){
         // First touch: controlled high set, slightly toward the net.
         state.botSetX=THREE.MathUtils.clamp(state.ballPos.x+(state.pos.x-state.ballPos.x)*.12,-7.5,7.5);
         state.botSetZ=THREE.MathUtils.clamp(state.ballPos.z+2.6,-5.8,-2.8);
         state.ballVel.set((state.botSetX-state.ballPos.x)*.55,9.2,3.2);
         state.botCombo=1;
         state.hitText='BOT SET';state.mode='BOT SET';setHint('BOTがトスを上げた！次はスパイクに注意！');
       }else{
         // Second touch: attack down toward the player's half.
         const aimX=THREE.MathUtils.clamp((state.pos.x-state.ballPos.x)*.42,-3.8,3.8);
         state.ballVel.set(aimX,Math.max(-1.5,Math.min(2.8,botReachY*1.1)),towardPlayer*14.5);
         state.botCombo=0;
         state.hitText='BOT SPIKE';state.mode='BOT SPIKE';setHint('BOTのスパイク！レシーブしよう！');
       }
       state.lastTouch='bot';state.botCooldown=.62;
     }
   }
 }
 // Ball physics
 if(state.ballActive){
   const previousZ=state.ballPos.z;
   state.ballVel.y-=9.81*dt;state.ballPos.addScaledVector(state.ballVel,dt);
   // Real volleyball net collision: the ball is deflected when it crosses the net plane inside the net's height and width.
   if(previousZ*state.ballPos.z<=0&&Math.abs(state.ballPos.x)<9.25&&state.ballPos.y>.97&&state.ballPos.y<2.68){
     state.ballPos.z=(previousZ>=0?.34:-.34);
     state.ballVel.z=-state.ballVel.z*.32;state.ballVel.x*=.72;state.ballVel.y*=.58;
     state.hitText='NET';setHint('ネットに当たった！');
   }
   if(state.ballPos.y<.32){state.ballPos.y=.32;const landedOut=Math.abs(state.ballPos.x)>9||Math.abs(state.ballPos.z)>18;if(state.netMode==='bot'){let winner;if(landedOut)winner=state.lastTouch==='player'?'bot':'player';else winner=state.ballPos.z>0?'bot':'player';awardPoint(winner);}else if(landedOut){respawnBall();}else{state.ballVel.y=Math.abs(state.ballVel.y)*.58;state.ballVel.x*=.82;state.ballVel.z*=.82;if(Math.abs(state.ballVel.y)<1.15){state.ballVel.set(0,0,0);state.ballActive=false;state.mode='READY';setHint('ボールが止まった。Fでサーブ、右クリックでトス！');}}}}
 ballGroup.position.copy(state.ballPos);ballGroup.visible=state.ballActive;ballGroup.rotation.x+=state.ballVel.z*dt*.3;ballGroup.rotation.z-=state.ballVel.x*dt*.3;ballShadow.position.set(state.ballPos.x,.012,state.ballPos.z);const sh=THREE.MathUtils.clamp(1-state.ballPos.y/12,.18,.85);ballShadow.scale.setScalar(1+(1-sh)*.8);ballShadow.material.opacity=sh*.35;
 // Approximate landing projection using current vertical speed
 let t=0,py=state.ballPos.y,vy=state.ballVel.y;while(py>.32&&t<3){vy-=9.81*.04;py+=vy*.04;t+=.04;}const landX=state.ballPos.x+state.ballVel.x*t,landZ=state.ballPos.z+state.ballVel.z*t;landing.position.set(landX,.035,landZ);ring2.position.set(landX,.04,landZ);const ringScale=THREE.MathUtils.clamp(.48+state.ballPos.y*.095,.48,1.35);landing.scale.setScalar(ringScale);ring2.scale.setScalar(ringScale);landing.visible=state.ballActive;ring2.visible=state.ballActive;const projected=new THREE.Vector3(landX,.05,landZ).project(camera);const marker=$('#ballMarker');if(state.ballActive&&projected.z<1){marker.style.display='block';marker.style.left=((projected.x*.5+.5)*innerWidth)+'px';marker.style.top=((-projected.y*.5+.5)*innerHeight)+'px';}else marker.style.display='none';
 camera.position.set(state.pos.x,state.pos.y+1.65-(state.dive>0?.9:0),state.pos.z);camera.rotation.set(state.pitch+state.tiltZ*.08,state.yaw,-state.tiltX*.16);state.armAction=Math.max(0,state.armAction-dt);const action=state.armAction>0?state.armAction/.28:0;const blockPose=state.mode==='BLOCK'&&!state.grounded;const divePose=state.dive>0;arms.rotation.x=THREE.MathUtils.damp(arms.rotation.x,blockPose?-.78:(divePose?-.95:-.05),14,dt);arms.rotation.z=THREE.MathUtils.damp(arms.rotation.z,-state.tiltX*.1,10,dt);arms.position.y=THREE.MathUtils.damp(arms.position.y,blockPose?.12:(divePose?-.04:(state.grounded?-.03:-.02)),12,dt);arms.position.z=THREE.MathUtils.damp(arms.position.z,blockPose?-.48:(action?-.2:0),16,dt);arms.rotation.y=THREE.MathUtils.damp(arms.rotation.y,action?.16:0,14,dt);
 if(state.netMode==='bot'){opponent.position.y=.85;opponent.position.z=THREE.MathUtils.damp(opponent.position.z,THREE.MathUtils.clamp(state.ballPos.z,-17,-.8),3.5,dt);botShadow.position.x=opponent.position.x;botShadow.position.z=opponent.position.z;}else if(opponentData){opponent.position.set(opponentData.x,opponentData.y+.85,opponentData.z);opponent.rotation.y=opponentData.yaw||0;}
 if(network&&network.readyState===WebSocket.OPEN){network.send(JSON.stringify({type:'state',room:roomCode,playerId:netPlayerId,data:{x:state.pos.x,y:state.pos.y,z:state.pos.z,yaw:state.yaw,ball:{x:state.ballPos.x,y:state.ballPos.y,z:state.ballPos.z,active:state.ballActive}}}));}
 updateHud();
}
function applyControlMode(mode){
 controlMode=mode;localStorage.setItem('volleyballControlMode',mode);
 $('#mobileControls').classList.toggle('hidden',mode!=='mobile'||$('#hud').style.display==='none');
 if(mode==='mobile')document.exitPointerLock?.();else if($('#hud').style.display!=='none')renderer.domElement.requestPointerLock?.();
 $('#pcMode').classList.toggle('active',mode==='pc');$('#mobileMode').classList.toggle('active',mode==='mobile');
 $('#controlStatus').textContent='現在の操作：'+(mode==='pc'?'PCモード':'スマホモード');
 $('#settingsPanel').classList.add('hidden');
}
function openSettings(){ $('#settingsPanel').classList.remove('hidden');$('#pcMode').classList.toggle('active',controlMode==='pc');$('#mobileMode').classList.toggle('active',controlMode==='mobile');$('#controlStatus').textContent='現在の操作：'+(controlMode==='pc'?'PCモード':'スマホモード');}
$('#settingsOpen').addEventListener('click',openSettings);$('#settingsInGame').addEventListener('click',openSettings);
$('#settingsClose').addEventListener('click',()=>$('#settingsPanel').classList.add('hidden'));
$('#pcMode').addEventListener('click',()=>applyControlMode('pc'));$('#mobileMode').addEventListener('click',()=>applyControlMode('mobile'));
applyControlMode(controlMode);
function mobileJumpStart(){if(state.grounded&&!state.jumpHeld){state.jumpHeld=true;state.charge=0;}}
function mobileJumpEnd(){if(state.jumpHeld){state.jumpHeld=false;if(state.grounded){const run=Math.min(1,state.vel.length()/6);state.vel.y=5.8+state.charge*3.1+run*1.15;state.grounded=false;state.jumpTime=0;state.blocked=false;state.mode='JUMP';state.tiltX=0;state.tiltZ=0;}}}
function mobileActionStart(kind){
 if(kind==='serve'){serve();return;}
 if(kind==='jump'){mobileJumpStart();return;}
 if(kind==='block'){if(startAction()&&!state.grounded){state.mode='BLOCK';state.blocking=true;state.armAction=.3;}return;}
 if(kind==='dive'){if(startAction()&&state.grounded&&state.dive<=0){const f=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw));state.vel.add(f.multiplyScalar(8));state.dive=.72;state.mode='DIVE';contactBall('bump',.75);}return;}
 if(!canStartAction())return;
 if(kind==='set'&&state.ballPos.distanceTo(new THREE.Vector3(state.pos.x,state.pos.y+1.1,state.pos.z))>2.25){toss();return;}
 state.actionHeld=true;state.actionKind=kind==='bump'?(state.grounded?'bump':'spike'):kind;state.actionCharge=0;
}
function mobileActionEnd(kind){
 if(kind==='jump'){mobileJumpEnd();return;}
 if(kind==='block'){state.blocking=false;return;}
 if(state.actionHeld&&state.actionKind){const action=state.actionKind;const power=Math.min(1,state.actionCharge);if(startAction())contactBall(action,power);state.actionHeld=false;state.actionKind=null;state.actionCharge=0;}
}
$('#movePad').addEventListener('pointerdown',e=>{if(controlMode!=='mobile')return;e.preventDefault();$('#movePad').setPointerCapture(e.pointerId);});
$('#movePad').addEventListener('pointermove',e=>{if(controlMode!=='mobile'||!(e.buttons&1))return;const r=$('#movePad').getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width*.38),dy=(e.clientY-cy)/(r.height*.38);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}touchInput.x=dx;touchInput.y=-dy;$('#stickKnob').style.left=(50+dx*34)+'%';$('#stickKnob').style.top=(50+dy*34)+'%';});
function resetStick(){touchInput.x=0;touchInput.y=0;$('#stickKnob').style.left='50%';$('#stickKnob').style.top='50%';}
$('#movePad').addEventListener('pointerup',resetStick);$('#movePad').addEventListener('pointercancel',resetStick);
document.querySelectorAll('.mobile-btn').forEach(btn=>{
 const kind=btn.dataset.action;
 btn.addEventListener('pointerdown',e=>{if(controlMode!=='mobile')return;e.preventDefault();btn.classList.add('pressed');btn.setPointerCapture(e.pointerId);mobileActionStart(kind);});
 const end=e=>{e.preventDefault();btn.classList.remove('pressed');mobileActionEnd(kind);};
 btn.addEventListener('pointerup',end);btn.addEventListener('pointercancel',end);
});
document.addEventListener('pointerdown',e=>{if(controlMode!=='mobile'||e.target.closest('.mobile-controls')||e.target.closest('button')||e.target.closest('.overlay'))return;touchInput.lookId=e.pointerId;touchInput.lastX=e.clientX;touchInput.lastY=e.clientY;});
document.addEventListener('pointermove',e=>{if(controlMode!=='mobile'||touchInput.lookId!==e.pointerId)return;const dx=e.clientX-touchInput.lastX,dy=e.clientY-touchInput.lastY;touchInput.lastX=e.clientX;touchInput.lastY=e.clientY;state.yaw-=dx*.004;state.pitch=Math.max(-1.15,Math.min(1.15,state.pitch-dy*.0035));});
document.addEventListener('pointerup',e=>{if(touchInput.lookId===e.pointerId)touchInput.lookId=null;});
$('#practiceButton').addEventListener('click',()=>enterGame('practice'));$('#botButton').addEventListener('click',()=>enterGame('bot'));
$('#createRoom').addEventListener('click',()=>{const code=Math.random().toString(36).slice(2,8).toUpperCase();$('#roomCode').value=code;$('#roomStatus').textContent='ルームを作成中…';connectOnline(code,true);});
$('#joinRoom').addEventListener('click',()=>{const code=$('#roomCode').value.trim().toUpperCase();if(!code){$('#roomStatus').textContent='ルームコードを入力してください';return;}$('#roomStatus').textContent='ルームに接続中…';connectOnline(code,false);});
$('#matchStart').addEventListener('click',()=>enterGame('online'));
$('#backLobby').addEventListener('click',()=>{document.exitPointerLock?.();$('#mobileControls').classList.add('hidden');$('#hud').style.display='none';$('#lobbyScreen').classList.remove('hidden');});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);update(dt);renderer.render(scene,camera);}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
