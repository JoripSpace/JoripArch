const $=s=>document.querySelector(s)
const api='/api/cms/v1/'
const DAY=86400000,KST=32400000
const weekdays=['일','월','화','수','목','금','토']
const enWeekdays=['SUN','MON','TUE','WED','THU','FRI','SAT']
function node(tag,text,cls){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(cls)el.className=cls
 return el
}
const media=key=>'/media/'+key.split('/').map(encodeURIComponent).join('/')
async function get(path){
 const res=await fetch(api+path)
 if(!res.ok)throw Error(path)
 return res.json()
}
async function copy(text,button,done){
 const label=button.textContent
 try{await navigator.clipboard.writeText(text);button.textContent=done}
 catch{button.textContent='복사하지 못했습니다'}
 setTimeout(()=>{button.textContent=label},1800)
}
const given=name=>name.length>2?name.slice(1):name
const wa=word=>{const c=word.charCodeAt(word.length-1)-0xac00;return word+(c>=0&&c<11172&&c%28?'과':'와')}
const safeUrl=value=>{try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}}

function renderCalendar(year,month,day){
 const table=$('#calendar')
 const head=node('thead'),row=node('tr')
 weekdays.forEach((w,i)=>{const th=node('th',w);th.scope='col';if(i===0)th.className='sun';row.append(th)})
 head.append(row)
 const body=node('tbody')
 const first=new Date(Date.UTC(year,month-1,1)).getUTCDay()
 const last=new Date(Date.UTC(year,month,0)).getUTCDate()
 let tr=node('tr')
 for(let i=0;i<first;i++)tr.append(node('td'))
 for(let d=1;d<=last;d++){
  const td=node('td',String(d))
  const w=(first+d-1)%7
  if(w===0)td.classList.add('sun')
  if(d===day){td.classList.add('on');td.setAttribute('aria-label',d+'일 예식일')}
  tr.append(td)
  if(w===6){body.append(tr);tr=node('tr')}
 }
 if(tr.childElementCount)body.append(tr)
 table.querySelectorAll('thead,tbody').forEach(el=>el.remove())
 const caption=table.querySelector('caption')
 caption.textContent=year+'년 '+month+'월 달력'
 table.append(head,body)
}
function renderDay(date,time,groom,bride){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date||'')
 if(!m)return
 const [y,mo,d]=[+m[1],+m[2],+m[3]]
 const w=new Date(Date.UTC(y,mo-1,d)).getUTCDay()
 $('#cover-date').textContent=`${y}. ${String(mo).padStart(2,'0')}. ${String(d).padStart(2,'0')} ${enWeekdays[w]}`
 $('#when').textContent=`${y}년 ${mo}월 ${d}일 ${weekdays[w]}요일 ${time}`.trim()
 renderCalendar(y,mo,d)
 const today=Math.floor((Date.now()+KST)/DAY)
 const left=Date.UTC(y,mo-1,d)/DAY-today
 const names=`${wa(given(groom))} ${given(bride)}의 결혼식`
 const dday=$('#dday')
 dday.replaceChildren()
 if(left>0)dday.append(names+'이 ',node('strong',left+'일'),' 남았습니다.')
 else if(left===0)dday.append(names+'이 ',node('strong','오늘'),'입니다.')
 else dday.append('예식을 마쳤습니다. 축하해 주셔서 감사합니다.')
}

get('boards/wedding/posts?pageSize=1').then(({data:[item]})=>{
 if(!item)return
 const f=item.fields||{}
 const groom=f.groom||$('#groom-name').textContent,bride=f.bride||$('#bride-name').textContent
 $('#groom-name').textContent=groom
 $('#bride-name').textContent=bride
 $('#groom-short').textContent=given(groom)
 $('#bride-short').textContent=given(bride)
 $('#footer-names').textContent=given(groom)+' · '+given(bride)
 $('#groom-parents').textContent=f.groom_parents||''
 $('#bride-parents').textContent=f.bride_parents||''
 document.title=`${groom} ♥ ${bride} 결혼합니다`
 const place=[f.venue,f.hall].filter(Boolean).join(' ')
 $('#cover-place').textContent=[f.time,place].filter(Boolean).join(' · ')
 $('#venue').textContent=place
 $('#address').textContent=f.address||''
 for(const [id,key] of [['#naver-map','naver_map'],['#kakao-map','kakao_map']]){
  const url=safeUrl(f[key]);$(id).hidden=!url;if(url)$(id).href=url
 }
 const phone=(f.phone||'').replace(/[^0-9+]/g,'')
 $('#call').hidden=!phone
 if(phone)$('#call').href='tel:'+phone
 $('#transport').replaceChildren(...(f.transport||'').split('\n').filter(Boolean).map(line=>node('p',line)))
 if(item.imageKey){$('#hero').src=media(item.imageKey);$('#hero').alt=item.imageAlt||wa(groom)+' '+bride}
 renderDay(f.date,f.time||'',groom,bride)
 get('boards/wedding/posts/'+encodeURIComponent(item.slug)).then(({data})=>{
  const doc=new DOMParser().parseFromString(data.bodyHtml,'text/html')
  const lines=[...doc.body.querySelectorAll('p')].map(p=>{const el=node('p');p.innerHTML.split(/<br\s*\/?>/i).forEach((part,i)=>{if(i)el.append(node('br'));el.append(new DOMParser().parseFromString(part,'text/html').body.textContent)});return el}).filter(p=>p.textContent.trim())
  if(lines.length)$('#message').replaceChildren(...lines)
 }).catch(()=>{})
}).catch(()=>renderDay('2027-05-15','오후 2시','김도윤','이서아'))
$('#copy-address').onclick=e=>copy($('#address').textContent,e.currentTarget,'주소를 복사했습니다')
$('#share').onclick=e=>copy(location.origin+location.pathname,e.currentTarget,'주소를 복사했습니다')

let photos=[],current=0
const viewer=$('#viewer')
function show(index){
 current=(index+photos.length)%photos.length
 const img=viewer.querySelector('img')
 img.src=photos[current].src
 img.alt=photos[current].alt
 viewer.querySelector('.nav span').textContent=(current+1)+' / '+photos.length
}
viewer.querySelector('.close').onclick=()=>viewer.close()
viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.step)))
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)})
get('boards/gallery/posts?pageSize=24').then(({data})=>{
 const list=$('#gallery ul')
 photos=data.map((item,i)=>({src:item.imageKey?media(item.imageKey):'/g'+(i%6)+'.webp',alt:item.imageAlt||item.title}))
 photos.forEach((photo,i)=>{
  const li=node('li'),button=node('button'),img=node('img')
  button.type='button'
  button.setAttribute('aria-label',photo.alt+' 크게 보기')
  img.src=photo.src;img.alt='';img.loading='lazy'
  button.append(img)
  button.onclick=()=>{show(i);viewer.showModal()}
  li.append(button)
  list.append(li)
 })
 $('#gallery').hidden=!photos.length
}).catch(()=>{$('#gallery').hidden=true})

get('boards/accounts/posts?pageSize=20').then(({data})=>{
 const sides=new Map()
 for(const item of data){
  const f=item.fields||{}
  if(!f.number)continue
  const key=item.category||'마음 전하실 곳'
  if(!sides.has(key))sides.set(key,[])
  sides.get(key).push({name:item.title,bank:f.bank||'',number:f.number})
 }
 const box=$('#accounts .sides')
 for(const [side,list] of sides){
  const details=node('details'),summary=node('summary',side+' 계좌번호'),ul=node('ul')
  for(const account of list){
   const li=node('li'),info=node('div'),button=node('button','복사')
   info.append(node('strong',account.name),node('span',account.bank+' '+account.number))
   button.type='button'
   button.setAttribute('aria-label',account.name+' 계좌번호 복사')
   button.onclick=()=>copy(account.bank+' '+account.number,button,'복사했습니다')
   li.append(info,button)
   ul.append(li)
  }
  details.append(summary,ul)
  box.append(details)
 }
 $('#accounts').hidden=!sides.size
}).catch(()=>{})

get('forms/rsvp').then(({data})=>{
 if(data.state!=='open')return
 const form=$('#rsvp form')
 $('#rsvp-notice').textContent=data.description
 for(const field of data.fields){
  const label=node('label',field.label)
  const el=node(field.type==='select'?'select':field.type==='textarea'?'textarea':'input')
  if(field.type==='select'){
   el.add(new Option('선택해 주세요',''))
   field.options.forEach(value=>el.add(new Option(value,value)))
  }else if(el.tagName==='INPUT')el.type=field.type
  el.name=field.key
  el.required=field.required
  label.append(el)
  $('#rsvp-fields').append(label)
 }
 $('#rsvp-consent+span').textContent=data.consentText
 $('#rsvp').hidden=false
 let key=crypto.randomUUID()
 form.oninput=()=>{key=crypto.randomUUID();$('#rsvp-result').textContent=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!form.checkValidity()){$('#rsvp-result').textContent='모든 항목을 입력하고 안내에 동의해 주세요.';return}
  const button=form.querySelector('button')
  button.disabled=true
  $('#rsvp-result').textContent='보내는 중입니다.'
  try{
   const res=await fetch(api+'forms/rsvp/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#rsvp-consent').checked,values:Object.fromEntries(new FormData(form))})})
   if(!res.ok||!(await res.json()).ok)throw Error()
   form.reset()
   key=crypto.randomUUID()
   $('#rsvp-result').textContent='참석 여부를 전달했습니다. 고맙습니다.'
  }catch{$('#rsvp-result').textContent='전달 여부를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'}
  finally{button.disabled=false}
 }
}).catch(()=>{})

const fmt=time=>{const d=new Date(time+KST);return `${d.getUTCFullYear()}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${String(d.getUTCDate()).padStart(2,'0')}`}
let page=1
async function loadMessages(reset){
 if(reset){page=1;$('#messages').replaceChildren()}
 try{
  const {data,meta}=await get('boards/guestbook/posts?pageSize=10&page='+page)
  for(const item of data){
   const li=node('li')
   const head=node('p','','meta')
   head.append(node('strong',item.title),node('time',fmt(item.publishedAt)))
   li.append(head,node('p',item.excerpt))
   $('#messages').append(li)
  }
  if(!$('#messages').childElementCount)$('#messages').append(node('li','첫 번째 축하 메시지를 남겨 주세요.','empty'))
  $('#more').hidden=page>=meta.totalPages
 }catch{$('#messages').replaceChildren(node('li','지금은 방명록을 불러올 수 없습니다.','empty'))}
}
$('#more').onclick=()=>{page++;loadMessages(false)}
loadMessages(true)

let captcha=null
async function loadCaptcha(){
 try{
  const res=await fetch('/api/boards/guestbook/captcha')
  if(!res.ok)throw Error()
  captcha=await res.json()
  $('#captcha-question').textContent='자동 입력 방지: '+captcha.question
 }catch{captcha=null;$('#captcha-question').textContent='자동 입력 방지 문제를 불러오지 못했습니다. 새로고침해 주세요.'}
}
loadCaptcha()
$('#guest-form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.currentTarget,result=$('#guest-result'),values=Object.fromEntries(new FormData(form))
 const name=String(values.name).trim(),message=String(values.message).trim()
 if(name.length<2||message.length<2||!/^\d{1,3}$/.test(String(values.answer).trim())){result.textContent='이름(2자 이상), 메시지, 자동 입력 방지 답을 입력해 주세요.';return}
 if(!captcha){result.textContent='자동 입력 방지 문제를 불러온 뒤 다시 시도해 주세요.';return}
 const button=form.querySelector('button')
 button.disabled=true
 result.textContent='남기는 중입니다.'
 try{
  const res=await fetch('/boards/guestbook/write',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:name,guest_name:name,body:message,excerpt:message,password:crypto.randomUUID(),captcha_token:captcha.token,captcha_answer:String(values.answer).trim()})})
  const data=await res.json().catch(()=>({}))
  if(!res.ok)throw Error(data.error||'failed')
  form.reset()
  result.textContent=data.pending?'메시지를 남겼습니다. 확인 후 게시됩니다.':'축하 메시지를 남겼습니다.'
  loadMessages(true)
 }catch(error){
  result.textContent=error.message==='captcha_failed'?'자동 입력 방지 답이 맞지 않습니다. 새 문제로 다시 시도해 주세요.':error.message==='too_many_requests'?'잠시 후 다시 시도해 주세요.':'메시지를 남기지 못했습니다. 잠시 후 다시 시도해 주세요.'
 }finally{button.disabled=false;loadCaptcha()}
}
