const $=id=>document.getElementById(id), criteria=[['스텝과 공 잡기','공을 잡으며 오른발, 왼발 순서로 디딘다.'],['도약과 균형','왼발로 뛰어오르며 오른쪽 무릎을 들어 올린다.'],['슛과 착지','오른손으로 공을 올려 놓고 균형을 잡으며 착지한다.']]
for(const [id,n,label] of [['grade',3,'학년'],['group',20,'반'],['student',40,'번']]) {
 for(let i=1;i<=n;i++)$(id).add(new Option(i+label,i))
 $(id).onchange=loadStudent
}
let scores,db={}
try{db=JSON.parse(localStorage.layupRightV1||'{}')}catch{}
const prefix=()=>$('grade').value+'-'+$('group').value+'-',key=()=>prefix()+$('student').value
function loadStudent(){
 scores=db[key()]?.slice()||[null,null,null]
 $('msg').textContent=db[key()]?'저장된 평가입니다. 수정할 수 있습니다.':'항목별 점수를 선택하세요.'
 $('progress').textContent='이 반에서 '+Object.keys(db).filter(k=>k.startsWith(prefix())).length+'명 평가 완료'
 draw()
}
function draw(){
 $('items').innerHTML=''
 criteria.forEach(([title,desc],i)=>{
 let part=document.createElement('div')
 part.className='rubric'
 part.innerHTML='<b>'+title+'</b><p>'+desc+'</p><div class="row"></div>'
 ;['보완 0','부분 1','충족 2'].forEach((s,j)=>{
 let b=document.createElement('button')
 b.textContent=s
 if(scores[i]===j)b.className='chosen'
 b.onclick=()=>{scores[i]=j;$('msg').textContent='저장 전입니다.';draw()}
 part.lastChild.append(b)
 })
 $('items').append(part)
 })
 $('total').textContent=(scores.includes(null)?'–':scores.reduce((a,b)=>a+b))+' / 6점'
}
loadStudent()
$('save').onclick=()=>{
 if(scores.includes(null))return $('msg').textContent='세 항목을 모두 선택하세요.'
 let next={...db,[key()]:scores},n=+$('student').value
 try{localStorage.layupRightV1=JSON.stringify(next)}catch{return $('msg').textContent='저장 실패 · 브라우저 저장 권한을 확인하세요.'}
 db=next
 $('student').value=Math.min(n+1,40)
 loadStudent()
 $('msg').textContent=n+'번 저장 완료'+(n===40?' · 마지막 번호입니다.':'')
}
$('csv').onclick=()=>{
 let rows=['학년,반,번호,스텝과 공 잡기,도약과 균형,슛과 착지,합계']
 for(let k of Object.keys(db).sort((a,b)=>a.localeCompare(b,'ko',{numeric:true})))rows.push([...k.split('-'),...db[k],db[k].reduce((a,b)=>a+b)].join(','))
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv'}))
 a.download='오른손레이업슛_전체평가.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const T=THREE,c=$('view'),renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(),V=(...a)=>new T.Vector3(...a)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
scene.add(new T.HemisphereLight(0xffffff,0xa1b6dc,1.85))
let light=new T.DirectionalLight(0xfff5ee,2.3)
light.position.set(3,6,4);scene.add(light)
const white=0xe6f0fa,blue=0x203856,mint=0x12caba,gold=0xffb83f
function mesh(g,color){let m=new T.Mesh(g,new T.MeshStandardMaterial({color}));scene.add(m);return m}
function oval(x,y,z,color){let m=mesh(new T.SphereGeometry(1,28,20),color);m.scale.set(x,y,z);return m}
function bone(r,s,color){
 let m=mesh(new T.CylinderGeometry(s,r,1,32),color)
 return (a,b)=>{m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
}
const up=V(0,1,0)
function box(x,y,z,w,h,l,color){
 const m=mesh(new T.BoxGeometry(w,h,l),color);m.position.set(x,y,z);return m
}
function ring(x,y,z,r,width,color){
 const m=mesh(new T.TorusGeometry(r,width,8,64),color)
 m.rotation.x=Math.PI/2;m.position.set(x,y,z);return m
}
box(0,-.05,0,3.4,.09,4.6,0x274660)
for(let d of [-1,1])box(d*1.46,0,0,.018,.008,4.55,white)
box(0,0,1.55,3.4,.008,.02,white)
ring(0,0,1.05,.96,.009,mint)
let board=box(0,3.33,1.5,1.8,1.06,.045,0x91d6ee)
board.material.transparent=true;board.material.opacity=.24;board.material.depthWrite=false
for(let d of [-1,1]){
 box(.89*d,3.33,1.5,.035,1.08,.06,white)
 box(0,3.33+d*.52,1.5,1.8,.035,.06,white)
 box(.29*d,3.29,1.46,.025,.45,.015,white)
 box(0,3.29+d*.215,1.46,.6,.025,.015,white)
}
box(0,3.03,1.37,.14,.05,.23,0xff561c)
ring(0,3.05,1.07,.23,.018,0xff561c)
for(let i=0;i<12;i++){
 const net=(a,y,r)=>V(r*Math.sin(a),y,1.07+r*Math.cos(a))
 let a=i*Math.PI/6
 for(let d of [-1,1])bone(.004,.004,white)(net(a,3.04,.224),net(a+d*.52,2.66,.14))
}
ring(0,2.66,1.07,.14,.005,white)
let ball=oval(.12,.12,.12,0xff670e)
for(let i=0;i<4;i++){
 let seam=mesh(new T.TorusGeometry(1,.022,6,48),0x442015)
 seam.rotation.set(i===0?Math.PI/2:0,(i-1)*Math.PI/3,0);ball.add(seam)
}
let shadow=oval(.27,.009,.33,0x152b41),pelvis=oval(.19,.117,.14,blue),body=bone(.132,.159,mint),chest=oval(.225,.112,.143,mint),head=oval(.111,.145,.117,white),visor=oval(.097,.04,.055,blue),neck=bone(.068,.068,blue)
function joint(a,b,l,dir){
 let u=b.clone().sub(a),len=u.length();u.normalize()
 dir.addScaledVector(u,-dir.dot(u)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(dir,Math.sqrt(Math.max(0,l*l-len*len/4)))
}
const limbs=[-1,1].map(d=>{
 const foot=oval(.079,.065,.16,white),shin=bone(.048,.071,white),thigh=bone(.079,.103,blue),knee=oval(.08,.08,.08,gold),arm=bone(.065,.048,white),fore=bone(.05,.035,white),elbow=oval(.052,.052,.052,blue),hand=oval(.053,.052,.072,white),cap=oval(.08,.08,.08,mint)
 return (hip,shoulder,ankle,wrist)=>{
 let f=hip.clone(),s=shoulder.clone();f.x+=d*.11;s.x+=d*.2
 let k=joint(f,ankle,.446,V(d*.04,0,1)),e=joint(s,wrist,.318,V(d*.53,-1,-.65))
 foot.position.copy(ankle);foot.position.z+=.052;foot.position.y-=.026
 shin(ankle,k);thigh(k,f);knee.position.copy(k);cap.position.copy(s)
 arm(s,e);fore(e,wrist);elbow.position.copy(e);hand.position.copy(wrist)
 }
})
// Normalized time, hip height and travel, right and left ankle heights and travel, torso lean.
const keys=[
 [0,.91,-1.58,.24,-1.55,.092,-1.85,.21],
 [.16,.89,-1.23,.092,-1.03,.19,-1.77,.2],
 [.24,.94,-.97,.092,-1.03,.28,-1.18,.16],
 [.34,.84,-.64,.2,-.99,.092,-.32,.18],
 [.41,.95,-.42,.36,-.67,.092,-.32,.1],
 [.45,1.04,-.31,.53,-.32,.155,-.32,.06],
 [.56,1.34,.005,.93,.34,.51,-.29,.025],
 [.62,1.38,.17,.95,.52,.55,-.09,.015],
 [.72,1.23,.39,.61,.64,.37,.22,.06],
 [.815,.96,.57,.092,.67,.092,.48,.11],
 [.86,.79,.6,.092,.67,.092,.48,.23],
 [.94,.96,.6,.092,.67,.092,.48,.04],
 [1,.96,.6,.092,.67,.092,.48,.04]]
function sample(t,arr){
 let i=1;while(i<arr.length-1&&arr[i][0]<t)i++
 let a=arr[i-1],b=arr[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))
 return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)
}
function pose(t){
 const [y,z,ry,rz,ly,lz,r]=sample(t,keys),hip=V(.21,y,z),axis=V(0,Math.cos(r),Math.sin(r)),s=hip.clone().addScaledVector(axis,.49)
 shadow.position.z=z;shadow.position.x=.21
 pelvis.position.copy(hip);body(hip,s);chest.position.copy(s);chest.rotation.x=r
 let p=s.clone().addScaledVector(axis,.11);neck(s,p);p.y+=.116;p.z+=.025
 head.position.copy(p);visor.position.copy(p).add(V(0,.012,.084))
 let right=s.clone().add(V(...sample(t,[[0,-.19,-.32,.38],[.32,-.18,-.19,.36],[.45,-.23,.04,.42],[.56,-.23,.41,.35],[.62,-.21,.565,.27],[.69,-.2,.58,.22],[.83,-.32,-.14,.39],[.95,-.29,-.55,.1]])))
 let left=s.clone().add(V(...sample(t,[[0,.06,-.28,.44],[.32,.065,-.15,.42],[.45,.035,.09,.46],[.56,.24,.12,.37],[.7,.48,-.19,.06],[.95,.31,-.55,.1]])))
 limbs[0](hip,s,V(.09,ry,rz),right);limbs[1](hip,s,V(.33,ly,lz),left)
 ball.position.copy(right).add(V(.04,.135,.075))
 if(t>.62){
 let u=(t-.62)/.17
 if(u<=1)ball.position.set(.04*(1-u),2.57+.715*u+1.22*u*(1-u),.522+u*.815)
 else {let v=(t-.79)/.21;ball.position.set(0,3.285-.62*v-1.86*v*v,1.337-.84*v)}
 }
 ball.rotation.x=-t*9
}
let yaw=-1.18,pitch=.09,time=0,last=0,playing=true,rate=1
const buttons=[...$('angles').children]
buttons.forEach((b,i)=>b.onclick=()=>{yaw=[0,-1.18,-Math.PI/2,Math.PI][i];pitch=.09;buttons.forEach(x=>x.classList.toggle('active',x===b))})
c.onpointerdown=e=>c.setPointerCapture(e.pointerId)
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.012;pitch=Math.max(0,Math.min(1,pitch+e.movementY*.01));buttons.forEach(x=>x.className='')}}
function toggle(v){playing=v;$('play').textContent=v?'Ⅱ 정지':'▶ 재생'}
$('play').onclick=()=>toggle(!playing)
$('seek').oninput=e=>{toggle(false);time=e.target.value/1000}
$('speed').onclick=()=>{$('speed').textContent=(rate=rate===1?.5:rate===.5?.25:1)+'×'}
new ResizeObserver(()=>{
 let w=c.clientWidth,h=c.clientHeight,y=Math.max(3.04,2.24*h/w),x=y*w/h
 renderer.setSize(w,h,false);Object.assign(camera,{left:-x,right:x,top:y,bottom:-y});camera.updateProjectionMatrix()
}).observe(c)
const steps=[...$('steps').children]
steps.forEach((button,i)=>button.onclick=()=>{toggle(false);time=[.16,.34,.56,.62,.86][i]})
if(location.hash==='#shot')steps[3].click()
function frame(now){
 if(playing)time=(time+Math.min(60,now-last)*rate/5400)%1
 last=now;$('seek').value=time*1000
 let i=time<.25?0:time<.45?1:time<.6?2:time<.815?3:4
 steps.forEach((b,j)=>b.classList.toggle('active',i===j))
 $('phase').textContent=['01 오른발 디디기','02 왼발 디디기','03 오른 무릎 들기','04 오른손 슛','05 착지'][i]
 pose(time)
 camera.position.set(6*Math.sin(yaw)*Math.cos(pitch),1.57+6*Math.sin(pitch),6*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,1.57,0)
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

