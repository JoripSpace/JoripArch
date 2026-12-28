// 메인 화면: 작업 사진·도면·글을 사방으로 끝없이 이어지는 판에 흩어 놓고 끌어서 둘러본다.
// 좌표와 크기는 모두 화면 폭을 VIEW로 나눈 단위이며 [가운데 x, 가운데 y, 폭, 높이, 글 위치] 순서다.
const WORLD={w:204,h:144}
const PHOTO_SLOTS=[
 [153.4,13.9,42,28,'b'],
 [81.8,65.5,30,20,'b'],
 [87.9,101.7,36,24,'b'],
 [28.7,81.4,25,16.7,'r'],
 [50.6,106.9,33,22,'b'],
 [147.5,50.8,24,16,'b'],
 [36.4,16.4,28,18.7,'b'],
 [189,78.3,38,25.3,'b'],
 [73.6,10.3,22,14.7,'r'],
 [194.1,39.6,28,42,'r'],
 [18.3,109,22,33,'b'],
 [155,104.2,25,37.5,'r'],
 [195.8,0.9,18,27,'r'],
 [117.9,31.1,23,34.5,'b'],
 [35.3,54.6,20,30,'r'],
 [126.9,99.4,26,39,'b']]
const PLAN_SLOTS=[
 [65.1,26.5,19,12.7],
 [91.9,29.5,23,15.3],
 [88,46.3,16,10.7],
 [152.4,132.2,20,13.3],
 [175.4,134.8,17,11.3],
 [94.5,135.8,25,16.7],
 [157.5,77.8,15,10],
 [65.2,42.5,21,14],
 [117.7,70.9,18,12],
 [121.5,143.8,13,19.5],
 [200.7,116.2,15,22.5],
 [45,139.8,11,16.5],
 [13.7,73.8,14,21],
 [13.8,29.7,12,18],
 [61,0.4,16,24],
 [170.7,51.5,13,19.5]]
const VIEW=128,MIN_WIDTH=1500,START={x:100,y:72},NOTE_SIDE=17,DRAG_FROM=6,INTRO_MS=1500
const calm=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:820px)')
const stage=$('#stage'),field=$('#cols'),index=$('#index'),hint=$('#hint'),dialog=$('dialog')
const wrap=(v,size)=>((v+size/2)%size+size)%size-size/2
const photoOf=item=>item.imageKey?mediaUrl(item.imageKey):/^work-\d+$/.test(item.slug)?'/'+item.slug+'.webp':''
const isPlanUrl=url=>/^(\/(?!\/)|https:\/\/)/.test(url||'')
const isTall=item=>item.fields.shape==='세로 사진'

let works=[],nodes=[],world=WORLD,unit=10,size={w:0,h:0}
let cam={...START},goal={...START},lean={x:0,y:0},leanGoal={x:0,y:0},zoom=1,zoomGoal=1
let speed={x:0,y:0},drag=null,moved=false,frame=0,last=0,born=0,seekTimer=0

// 사진 모양이 맞는 자리에 먼저 넣고, 남은 작업은 빈자리에 비율을 지켜 넣는다.
function place(slots,items){
 const rest=[...items]
 return slots.map(slot=>{
  const at=Math.max(0,rest.findIndex(item=>isTall(item)===slot[3]>slot[2]))
  const [item]=rest.splice(at,1),ratio=isTall(item)?2/3:3/2
  const w=Math.min(slot[2],slot[3]*ratio)
  return {item,x:slot[0],y:slot[1],w,h:w/ratio,side:slot[4]}
 })
}
function shot(item,plan,copy){
 const photo=photoOf(item),draw=isPlanUrl(item.fields.plan)?item.fields.plan:''
 const node=el('button',{type:'button',className:'shot'+(plan?' flip':''),'aria-label':item.title+' 자세히 보기'},
  photo?el('img',{className:'photo',src:photo,alt:'',draggable:false,decoding:'async'}):null,
  draw?el('img',{className:'draw',src:draw,alt:'',draggable:false,decoding:'async'}):null)
 if(copy){node.tabIndex=-1;node.setAttribute('aria-hidden','true')}
 return node
}
function note(item,copy){
 const {place,use,area,year}=item.fields
 const node=el('div',{className:'note'},el('strong',{textContent:item.title}),
  el('span',{textContent:[[place,use].filter(Boolean).join(' '),area,year].filter(Boolean).join(', ')}),
  item.excerpt?el('p',{textContent:item.excerpt}):null)
 if(copy)node.setAttribute('aria-hidden','true')
 return node
}
function build(){
 const count=Math.max(1,Math.ceil(works.length/PHOTO_SLOTS.length)),drawn=works.filter(item=>isPlanUrl(item.fields.plan))
 world={w:WORLD.w*count,h:WORLD.h}
 nodes=[]
 for(let part=0;part<count;part++){
  const take=(list,from)=>PHOTO_SLOTS.map((_,i)=>list[(part*PHOTO_SLOTS.length+i+from)%list.length])
  const add=(spot,node,extra)=>{nodes.push({...spot,...extra,x:spot.x+part*WORLD.w,node,on:true});return node}
  place(PHOTO_SLOTS,take(works,0)).forEach(spot=>{
   const copy=nodes.some(other=>other.item===spot.item),z=(spot.w-14)/60
   add(spot,note(spot.item,copy),{z,note:true})
   add(spot,shot(spot.item,false,copy),{z})
  })
  if(drawn.length)place(PLAN_SLOTS,take(drawn,7)).forEach(spot=>add(spot,shot(spot.item,true,true),{z:1.3}))
 }
 nodes.forEach((n,i)=>{n.node.style.setProperty('--d',(i*37%nodes.length)*12+'ms');n.delay=(i*53%nodes.length)/nodes.length*.45})
 field.replaceChildren(...nodes.map(n=>n.node))
 index.replaceChildren(...works.map(item=>el('button',{type:'button',textContent:item.title,onclick:()=>seek(item)})))
 index.hidden=false
 measure()
}
function measure(){
 size={w:stage.clientWidth,h:stage.clientHeight}
 // 좁은 데스크톱에서는 글이 옆 사진을 침범하지 않도록 판을 더 줄이지 않는다.
 unit=Math.max(size.w,size.h*1.45,small.matches?0:MIN_WIDTH)/VIEW
 nodes.forEach(n=>{
  const {w,h}=n,side=n.side==='r'&&!small.matches
  Object.assign(n,n.note?{left:side?w/2:-w/2,top:h/2}:{left:-w/2,top:-h/2})
  n.node.style.width=(n.note&&side?NOTE_SIDE+1:w)*unit+'px'
  if(n.note)n.node.style.padding=side?`0 0 0 ${unit}px`:`${unit*.8}px ${unit*.8}px ${unit*.6}px 0`
  if(!n.note)n.node.style.height=h*unit+'px'
  // 사진 오른쪽 글은 사진 아랫변에 맞춘다.
  if(n.note&&side)n.top=h/2-n.node.offsetHeight/unit
 })
 wake()
}
function draw(now){
 const trail=calm.matches?{x:0,y:0}:{x:goal.x-cam.x,y:goal.y-cam.y}
 const rise=calm.matches?0:Math.min(scrollY,size.h)/unit*.22
 const skew=Math.max(-5,Math.min(5,trail.x*-.35)),shear=Math.tan(skew*Math.PI/180),cx=size.w/2,cy=size.h/2,age=born?(now-born)/INTRO_MS:1
 nodes.forEach(n=>{
  const dx=wrap(n.x-cam.x-(trail.x*.16+lean.x)*n.z,world.w),dy=wrap(n.y-cam.y-(trail.y*.16+lean.y)*n.z-rise*n.z,world.h)
  const t=Math.min(1,Math.max(0,(age-n.delay)/.55)),open=1-(1-t)**4
  const left=(dx*open+n.left+shear*n.top)*zoom*unit,top=(dy*open+n.top)*zoom*unit
  const reach=n.w*unit+NOTE_SIDE*unit
  const on=Math.abs(left)<cx+reach&&Math.abs(top)<cy+n.h*unit+80
  if(on||n.on)n.node.style.transform=`translate3d(${(cx+left).toFixed(2)}px,${(cy+top).toFixed(2)}px,0) scale(${zoom.toFixed(4)}) skewX(${skew.toFixed(2)}deg)`
  if(on!==n.on||age<1.1){n.node.style.visibility=on?'':'hidden';n.node.style.opacity=t?'':'0'}
  n.on=on
 })
}
function tick(now){
 frame=0
 const step=Math.min(100,now-last||16);last=now
 const ease=ms=>calm.matches?1:1-Math.exp(-step/ms)
 const follow=ease(drag?55:190)
 cam={x:cam.x+(goal.x-cam.x)*follow,y:cam.y+(goal.y-cam.y)*follow}
 lean={x:lean.x+(leanGoal.x-lean.x)*ease(260),y:lean.y+(leanGoal.y-lean.y)*ease(260)}
 zoom+=(zoomGoal-zoom)*ease(140)
 if(born&&now-born>INTRO_MS*1.15)born=0
 draw(now)
 const rest=Math.abs(goal.x-cam.x)+Math.abs(goal.y-cam.y)+Math.abs(leanGoal.x-lean.x)+Math.abs(leanGoal.y-lean.y)+Math.abs(zoomGoal-zoom)*20
 if(rest>.02||born)wake()
}
function wake(){if(!frame)frame=requestAnimationFrame(tick)}
function used(){hint.classList.add('gone')}

function seek(item){
 const n=nodes.find(other=>other.item===item&&!other.note)
 if(!n)return
 used()
 goal={x:cam.x+wrap(n.x-cam.x,world.w),y:cam.y+wrap(n.y+4-cam.y,world.h)}
 nodes.forEach(other=>other.node.classList.toggle('found',other.item===item&&!!other.note||other===n))
 stage.classList.add('seek')
 clearTimeout(seekTimer)
 seekTimer=setTimeout(()=>stage.classList.remove('seek'),2200)
 wake()
}
function show(item){
 const {fields}=item,photo=photoOf(item)
 const facts=[['위치',fields.place],['용도',fields.use],['연면적',fields.area],['준공',fields.year&&fields.year+'년']].filter(([,value])=>value)
 $('.sheet').replaceChildren(
  ...(photo?[el('div',{className:'im'},el('img',{src:photo,alt:item.imageAlt||item.title+' 사진'}))]:[]),
  ...(isPlanUrl(fields.plan)?[el('div',{className:'im draw'},el('img',{src:fields.plan,alt:item.title+' 평면도'}))]:[]),
  el('div',{className:'info'},el('h2',{id:'dt',textContent:item.title}),
   el('div',{},item.excerpt?el('p',{textContent:item.excerpt}):null,el('dl',{},...facts.flatMap(([name,value])=>[el('dt',{textContent:name}),el('dd',{textContent:value})]))),
   el('button',{type:'button',textContent:'닫기',onclick:()=>dialog.close()})))
 dialog.showModal()
 dialog.scrollTop=0
}
// 누른 사진이 상세 화면의 사진 자리로 커지며 이어진다.
function open(n){
 const from=$('img.photo',n.node)
 if(!document.startViewTransition||calm.matches||!from){show(n.item);return}
 from.style.viewTransitionName='work'
 let to
 document.startViewTransition(()=>{
  from.style.viewTransitionName=''
  show(n.item)
  to=$('.sheet .im img')
  if(to)to.style.viewTransitionName='work'
 }).finished.finally(()=>{if(to)to.style.viewTransitionName=''})
}

stage.addEventListener('pointerdown',event=>{
 moved=false
 if(event.button||!event.isPrimary)return
 drag={x:event.clientX,y:event.clientY,at:event.timeStamp}
 speed={x:0,y:0}
})
stage.addEventListener('pointermove',event=>{
 if(!drag){
  if(event.pointerType==='mouse'&&!calm.matches){leanGoal={x:(event.clientX/size.w-.5)*2,y:(event.clientY/size.h-.5)*1.6};wake()}
  return
 }
 const dx=event.clientX-drag.x,dy=event.clientY-drag.y
 if(!moved){
  if(Math.hypot(dx,dy)<DRAG_FROM)return
  moved=true
  used()
  goal={...cam}
  stage.setPointerCapture(event.pointerId)
  stage.classList.remove('seek')
  stage.classList.add('held')
  zoomGoal=calm.matches?1:.93
 }
 const px=unit*zoom,ms=Math.max(1,event.timeStamp-drag.at)
 goal={x:goal.x-dx/px,y:goal.y-dy/px}
 speed={x:speed.x*.7-dx/px/ms*.3,y:speed.y*.7-dy/px/ms*.3}
 drag={x:event.clientX,y:event.clientY,at:event.timeStamp}
 wake()
})
function release(event){
 if(!drag)return
 if(moved&&!calm.matches&&event.timeStamp-drag.at<80)goal={x:goal.x+speed.x*320,y:goal.y+speed.y*320}
 drag=null
 zoomGoal=1
 stage.classList.remove('held')
 wake()
}
stage.addEventListener('pointerup',release)
stage.addEventListener('pointercancel',release)
stage.addEventListener('pointerleave',()=>{if(!drag){leanGoal={x:0,y:0};wake()}})
stage.addEventListener('click',event=>{
 if(moved&&event.detail)return
 const n=nodes.find(other=>other.node.contains(event.target))
 if(n)open(n.note?nodes.find(other=>other.item===n.item&&other.x===n.x&&!other.note):n)
})
// 가로로 미는 휠·트랙패드만 받고 세로 휠은 페이지 스크롤에 남긴다.
stage.addEventListener('wheel',event=>{
 if(event.ctrlKey||Math.abs(event.deltaX)<=Math.abs(event.deltaY))return
 event.preventDefault()
 used()
 goal={...goal,x:goal.x+event.deltaX/unit}
 wake()
},{passive:false})
stage.addEventListener('focusin',event=>{
 const n=nodes.find(other=>other.node===event.target)
 if(n&&event.target.matches(':focus-visible'))seek(n.item)
})
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})
addEventListener('scroll',()=>{if(scrollY<=size.h)wake()},{passive:true})
new ResizeObserver(()=>{if(nodes.length)measure()}).observe(stage)
small.addEventListener('change',()=>{if(nodes.length)measure()})

board('works',items=>{
 works=items
 build()
 if(calm.matches)return
 cam={x:START.x-26,y:START.y-16}
 born=performance.now()
 wake()
 document.fonts?.ready.then(measure)
})

$$('.sw button').forEach(button=>button.addEventListener('click',()=>{
 document.body.classList.toggle('plan',button.dataset.mode==='plan')
 $$('.sw button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)))
}))
