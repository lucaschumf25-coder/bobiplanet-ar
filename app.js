const $=s=>document.querySelector(s);
const camera=$('#camera'),stage=$('#stage'),start=$('#start'),sprite=$('#sprite'),character=$('#character'),bubble=$('#bubble');
const frames={idle:16,wave:12,heart:12,jump:16,photo:8};
let current='idle',timer=null,index=1,stream=null;
let pos={x:innerWidth/2,y:innerHeight*.52,scale:1},drag=null,pinch=null;

function framePath(name,i){return `assets/animations/${name}/${String(i).padStart(3,'0')}.png`}
function play(name,loop=true){
  current=name;index=1;clearInterval(timer);
  sprite.src=framePath(name,index);
  const fps=name==='idle'?10:14;
  timer=setInterval(()=>{
    index++;
    if(index>frames[name]){
      if(loop)index=1;
      else {clearInterval(timer);setTimeout(()=>play('idle',true),250);return}
    }
    sprite.src=framePath(name,index);
  },1000/fps);
}
async function startCamera(){
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    camera.srcObject=stream;await camera.play();
  }catch(e){}
  start.classList.add('hidden');stage.classList.remove('hidden');play('idle',true);
}
$('#startBtn').onclick=startCamera;
$('#demoBtn').onclick=()=>{start.classList.add('hidden');stage.classList.remove('hidden');play('idle',true)};

document.querySelectorAll('nav button').forEach(b=>b.onclick=async()=>{
  const a=b.dataset.act;
  if(a==='idle'){bubble.textContent='嗨！歡迎來到啵比星球！';play('idle',true)}
  if(a==='wave'){bubble.textContent='嗨～一起拍照吧！';play('wave',false)}
  if(a==='heart'){bubble.textContent='送你一個大愛心 ❤️';play('heart',false)}
  if(a==='jump'){bubble.textContent='出發探險囉！';play('jump',false)}
  if(a==='photo'){bubble.textContent='準備拍照！';play('photo',true);await takePhoto()}
});

function apply(){character.style.left=pos.x+'px';character.style.top=pos.y+'px';character.style.width=Math.min(innerWidth*.78,310*pos.scale)+'px'}
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('#character'))return;drag={x:e.clientX,y:e.clientY,px:pos.x,py:pos.y};stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;pos.x=drag.px+e.clientX-drag.x;pos.y=drag.py+e.clientY-drag.y;apply()});
stage.addEventListener('pointerup',()=>drag=null);
stage.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),s:pos.scale}}},{passive:true});
stage.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);pos.scale=Math.max(.5,Math.min(2.2,pinch.s*d/pinch.d));apply()}},{passive:true});
stage.addEventListener('touchend',()=>pinch=null,{passive:true});

async function takePhoto(){
  const cd=$('#countdown');cd.classList.remove('hidden');
  for(const n of ['3','2','1']){cd.textContent=n;await new Promise(r=>setTimeout(r,650))}
  cd.textContent='📸';await new Promise(r=>setTimeout(r,250));cd.classList.add('hidden');capture()
}
function capture(){
  const canvas=$('#capture'),ctx=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;ctx.scale(dpr,dpr);
  if(camera.videoWidth){
    const vw=camera.videoWidth,vh=camera.videoHeight,sr=innerWidth/innerHeight,vr=vw/vh;
    let sx=0,sy=0,sw=vw,sh=vh;if(vr>sr){sw=vh*sr;sx=(vw-sw)/2}else{sh=vw/sr;sy=(vh-sh)/2}
    ctx.drawImage(camera,sx,sy,sw,sh,0,0,innerWidth,innerHeight);
  }else{const g=ctx.createLinearGradient(0,0,0,innerHeight);g.addColorStop(0,'#416b7a');g.addColorStop(1,'#14222a');ctx.fillStyle=g;ctx.fillRect(0,0,innerWidth,innerHeight)}
  const r=sprite.getBoundingClientRect();ctx.drawImage(sprite,r.left,r.top,r.width,r.height);
  ctx.strokeStyle='#ef7622';ctx.lineWidth=12;ctx.strokeRect(0,0,innerWidth,innerHeight);
  ctx.fillStyle='rgba(0,0,0,.48)';ctx.fillRect(0,innerHeight-76,innerWidth,76);ctx.fillStyle='#fff';ctx.font='800 22px system-ui';ctx.fillText('啵比星球 2D AR 合照',18,innerHeight-42);ctx.font='14px system-ui';ctx.fillText(new Date().toLocaleDateString('zh-TW'),18,innerHeight-17);
  const data=canvas.toDataURL('image/png');$('#photoResult').src=data;$('#downloadBtn').href=data;stage.classList.add('hidden');$('#result').classList.remove('hidden')
}
$('#againBtn').onclick=()=>{$('#result').classList.add('hidden');stage.classList.remove('hidden');play('idle',true)};
