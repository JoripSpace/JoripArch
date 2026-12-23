const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const api='/api/cms/v1/'

function el(tag,props={},...children){
 const node=document.createElement(tag)
 for(const [key,value] of Object.entries(props)){
  if(key in node)node[key]=value
  else node.setAttribute(key,value)
 }
 node.append(...children.filter(child=>child!=null))
 return node
}

async function read(path){
 const res=await fetch(api+path)
 if(!res.ok)throw Error(path+' '+res.status)
 return (await res.json()).data
}

const mediaUrl=key=>'/media/'+key.split('/').map(encodeURIComponent).join('/')

/** 게시판 글을 읽어 그린다. 글이 없으면 구역을 숨기고, 읽지 못하면 안내를 남긴다. */
async function board(key,render){
 const target=$(`[data-board="${key}"]`)
 try{
  const items=await read('boards/'+key+'/posts?pageSize=24')
  if(!items.length){(target.closest('section')||target).hidden=true;return}
  render(items,target)
 }catch(error){
  console.error(error)
  const place=target.dataset.fail?$(target.dataset.fail):target
  place.replaceChildren(el('p',{className:'fail',textContent:'지금은 내용을 불러올 수 없습니다. 잠시 후 새로고침해 주세요.'}))
 }
}

/** 기본 정보 게시판의 첫 글을 전화번호·주소·안내 문구에 반영한다. */
async function info(){
 try{
  const [item]=await read('boards/info/posts?pageSize=1')
  if(!item)return
  const {fields}=item
  if(fields.phone)$$('a[href^="tel:"]').forEach(a=>{a.href='tel:'+fields.phone.replace(/[^\d+]/g,'')})
  $$('[data-info]').forEach(node=>{const value=fields[node.dataset.info];node.textContent=value||'';node.hidden=!value})
  $$('[data-mail]').forEach(a=>{a.textContent=fields.email||'';a.href='mailto:'+(fields.email||'');a.hidden=!fields.email})
  $$('[data-lines]').forEach(list=>list.replaceChildren(...(fields[list.dataset.lines]||'').split('\n').filter(line=>line.trim()).map(line=>el('li',{textContent:line.trim()}))))
 }catch(error){console.error(error)}
}

async function application(){
 const form=$('#form'),notice=$('#notice'),result=$('#result')
 let data
 try{
  data=await read('forms/consultation')
  if(data.state!=='open')throw Error('closed')
 }catch{
  notice.textContent='지금은 온라인 신청을 받지 않습니다. 전화로 문의해 주세요.'
  return
 }
 notice.textContent=data.description
 $('#fields').replaceChildren(...data.fields.map(field=>{
  const input=el(field.type==='select'?'select':field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(field.type==='select'){
   input.add(new Option('선택해 주세요',''))
   field.options.forEach(value=>input.add(new Option(value,value)))
  }else if(input.tagName==='INPUT')input.type=field.type
  else input.rows=4
  return el('label',{className:field.type==='textarea'?'wide':''},el('span',{textContent:field.label+(field.required?'':' (선택)')}),input)
 }))
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const button=$('button',form)
  button.disabled=true
  result.textContent='보내는 중입니다.'
  try{
   const res=await fetch(api+'forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values:Object.fromEntries(new FormData(form))})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   key=crypto.randomUUID()
   result.textContent='신청이 접수되었습니다.'
  }catch(error){
   console.error(error)
   result.textContent='접수 여부를 확인하지 못했습니다. 입력한 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
}

info()
application()

// 관리자에서 대표 이미지를 넣지 않은 초기 작업은 함께 배포한 사진을 쓴다.
const photoOf=item=>item.imageKey?mediaUrl(item.imageKey):/^work-\d+$/.test(item.slug)?'/'+item.slug+'.webp':''
const isPlanUrl=url=>/^(\/(?!\/)|https:\/\/)/.test(url||'')
const small=matchMedia('(max-width:820px)'),calm=matchMedia('(prefers-reduced-motion:reduce)')
const SPEED=[.1,-.06,.16,-.02,.08]
const dialog=$('dialog')
let works=[],frame=0

function drift(){
 frame=0
 if(calm.matches)return
 const y=Math.min(scrollY,$('.wall').offsetHeight)
 $$('.col').forEach((col,i)=>{col.style.transform=`translateY(${-y*SPEED[i]}px)`})
}
function tile(item){
 const {fields}=item,pic=el('span',{className:'pic'+(fields.shape==='세로 사진'?' tall':'')})
 const photo=photoOf(item)
 if(photo)pic.append(el('img',{className:'photo',src:photo,alt:item.imageAlt||''}))
 if(isPlanUrl(fields.plan))pic.append(el('img',{className:'draw',src:fields.plan,alt:''}))
 return el('button',{className:'tile',type:'button',onclick:()=>open(item)},pic,
  el('span',{className:'cap',textContent:item.title+(fields.year?', '+fields.year:'')}))
}
function build(){
 const count=small.matches?3:5
 $('#cols').replaceChildren(...Array.from({length:count},(_,c)=>el('div',{className:'col'},...works.filter((_,k)=>k%count===c).map(tile))))
 drift()
}
function open(item){
 const {fields}=item,photo=photoOf(item)
 const facts=[['위치',fields.place],['용도',fields.use],['연면적',fields.area],['준공',fields.year&&fields.year+'년']].filter(([,value])=>value)
 $('.sheet').replaceChildren(
  ...(photo?[el('div',{className:'im'},el('img',{src:photo,alt:item.title+' 사진'}))]:[]),
  ...(isPlanUrl(fields.plan)?[el('div',{className:'im draw'},el('img',{src:fields.plan,alt:item.title+' 평면도'}))]:[]),
  el('div',{className:'info'},el('h2',{id:'dt',textContent:item.title}),
   el('div',{},item.excerpt?el('p',{textContent:item.excerpt}):null,el('dl',{},...facts.flatMap(([name,value])=>[el('dt',{textContent:name}),el('dd',{textContent:value})]))),
   el('button',{type:'button',textContent:'닫기',onclick:()=>dialog.close()})))
 dialog.showModal()
 dialog.scrollTop=0
}
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})
addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(drift)},{passive:true})
small.addEventListener('change',build)
board('works',items=>{works=items;build()})

$$('.sw button').forEach(button=>button.addEventListener('click',()=>{
 document.body.classList.toggle('plan',button.dataset.mode==='plan')
 $$('.sw button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)))
}))

board('stages',(items,target)=>{
 const rows=items.map(item=>({...item,months:Math.max(1,Math.round(Number(item.fields.months))||1)}))
 const total=rows.reduce((sum,row)=>sum+row.months,0)
 $('#total').textContent=`주택 한 채에 보통 ${total}개월`
 target.style.setProperty('--total',total)
 let start=1
 target.replaceChildren(...rows.map(row=>{
  const end=start+row.months-1,before=end/total>.7
  const node=el('li',{style:`--s:${start};--n:${row.months}`},el('b',{textContent:row.title}),
   el('span',{className:before?'before':'after','data-name':`${row.title}, ${row.months}개월`,textContent:row.excerpt}))
  start=end+1
  return node
 }))
})
board('prepare',(items,target)=>target.replaceChildren(...items.map(item=>el('div',{},el('dt',{textContent:item.title}),el('dd',{textContent:item.excerpt})))))
