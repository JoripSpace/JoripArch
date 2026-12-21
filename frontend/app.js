const $=s=>document.querySelector(s)
const api='/api/cms/v1/'
const DAY=86400000,KST=32400000
const weekdays=['일','월','화','수','목','금','토']
const enWeekdays=['SUN','MON','TUE','WED','THU','FRI','SAT']
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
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
let toastTimer
function toast(text){
 const el=$('#toast')
 el.textContent=text
 el.classList.add('show')
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>el.classList.remove('show'),2200)
}
async function copy(text,done){
 try{await navigator.clipboard.writeText(text);toast(done)}
 catch{toast('복사하지 못했습니다. 길게 눌러 직접 복사해 주세요.')}
}
const given=name=>name.length>2?name.slice(1):name
const wa=word=>{const c=word.charCodeAt(word.length-1)-0xac00;return word+(c>=0&&c<11172&&c%28?'과':'와')}
const safeUrl=value=>{try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}}
const digits=value=>(value||'').replace(/[^0-9+]/g,'')
const SVG='http://www.w3.org/2000/svg'
function icon(d){
 const svg=document.createElementNS(SVG,'svg'),path=document.createElementNS(SVG,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 path.setAttribute('d',d);svg.append(path)
 return svg
}
const PHONE='M21 16.5v3a2 2 0 0 1-2.2 2A18 18 0 0 1 2.5 5.2 2 2 0 0 1 4.5 3h3a2 2 0 0 1 2 1.7l.5 2.6a2 2 0 0 1-.6 1.8L8 10.5a15 15 0 0 0 5.5 5.5l1.4-1.4a2 2 0 0 1 1.8-.6l2.6.5a2 2 0 0 1 1.7 2z'
const SMS='M4 5h16v11H8l-4 4zM8 10h8M8 13h5'

// 대화상자: 바깥을 누르거나 닫기 버튼으로 닫는다.
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close')?.addEventListener('click',()=>dialog.close())
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
})

// 배경 음악: 처음 화면을 누를 때 재생하고, 버튼으로 언제든 끄고 켤 수 있다.
const audio=$('#audio'),bgm=$('#bgm')
let userPaused=sessionStorage.getItem('bgm')==='off'
function syncBgm(){
 const on=!audio.paused
 bgm.setAttribute('aria-pressed',String(on))
 bgm.setAttribute('aria-label',on?'배경 음악 끄기':'배경 음악 켜기')
 bgm.classList.toggle('on',on)
}
async function play(){
 audio.volume=.6
 try{await audio.play()}catch{}
 syncBgm()
}
audio.addEventListener('play',syncBgm)
audio.addEventListener('pause',syncBgm)
bgm.onclick=()=>{
 if(audio.paused){userPaused=false;sessionStorage.removeItem('bgm');play()}
 else{userPaused=true;sessionStorage.setItem('bgm','off');audio.pause()}
}
function firstTouch(e){
 removeEventListener('pointerdown',firstTouch,true)
 removeEventListener('keydown',firstTouch,true)
 if(!userPaused&&!bgm.contains(e.target))play()
}
addEventListener('pointerdown',firstTouch,true)
addEventListener('keydown',firstTouch,true)

// 화면에 들어오는 구역을 부드럽게 보여 준다.
if(!reduceMotion&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in');io.unobserve(entry.target)}}),{rootMargin:'0px 0px -10% 0px'})
 document.querySelectorAll('main>section').forEach(el=>{el.classList.add('reveal');io.observe(el)})
}

function parentsLine(value,fallback){
 const m=/^(.*?)\s*의\s*(\S+)$/.exec(value||'')
 const el=$(fallback)
 el.replaceChildren()
 if(!value){el.closest('div').hidden=true;return}
 if(m){el.append(m[1]);el.append(node('small','의 '+m[2]))}else el.append(value)
}
function parseTime(value){
 const m=/(오전|오후)?\s*(\d{1,2})\s*(?:시|:)\s*(\d{1,2})?/.exec(value||'')
 if(!m)return [12,0]
 let h=+m[2]
 if(m[1]==='오후'&&h<12)h+=12
 if(m[1]==='오전'&&h===12)h=0
 return [h,+(m[3]||0)]
}
function renderCalendar(year,month,day){
 const table=$('#calendar')
 const head=node('thead'),row=node('tr')
 weekdays.forEach((w,i)=>{const th=node('th',w);th.scope='col';if(i===0)th.className='sun';if(i===6)th.className='sat';row.append(th)})
 head.append(row)
 const body=node('tbody')
 const first=new Date(Date.UTC(year,month-1,1)).getUTCDay()
 const last=new Date(Date.UTC(year,month,0)).getUTCDate()
 let tr=node('tr')
 for(let i=0;i<first;i++)tr.append(node('td'))
 for(let d=1;d<=last;d++){
  const td=node('td'),w=(first+d-1)%7
  td.append(node('span',String(d)))
  if(w===0)td.classList.add('sun')
  if(w===6)td.classList.add('sat')
  if(d===day){td.classList.add('on');td.setAttribute('aria-label',d+'일 예식일')}
  tr.append(td)
  if(w===6){body.append(tr);tr=node('tr')}
 }
 if(tr.childElementCount)body.append(tr)
 table.querySelectorAll('thead,tbody').forEach(el=>el.remove())
 table.querySelector('caption').textContent=year+'년 '+month+'월 달력'
 table.append(head,body)
}
let countdownTimer
function renderDay(date,time,groom,bride){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date||'')
 if(!m)return
 const [y,mo,d]=[+m[1],+m[2],+m[3]]
 const w=new Date(Date.UTC(y,mo-1,d)).getUTCDay()
 const [h,min]=parseTime(time)
 const clock=`${h<12?'AM':'PM'} ${h%12||12}:${String(min).padStart(2,'0')}`
 $('#cover-date').textContent=`${y}. ${String(mo).padStart(2,'0')}. ${String(d).padStart(2,'0')} ${enWeekdays[w]} · ${clock}`
 $('#when').textContent=`${y}년 ${mo}월 ${d}일 ${weekdays[w]}요일 ${time}`.trim()
 renderCalendar(y,mo,d)
 const target=Date.UTC(y,mo-1,d,h,min)-KST
 const names=`${wa(given(groom))} ${given(bride)}의 결혼식`
 const dday=$('#dday')
 const today=Math.floor((Date.now()+KST)/DAY)
 const left=Date.UTC(y,mo-1,d)/DAY-today
 dday.replaceChildren()
 if(left>0)dday.append(names+'이 ',node('strong',left+'일'),' 남았습니다.')
 else if(left===0)dday.append(names+'이 ',node('strong','오늘'),'입니다.')
 else dday.append('예식을 마쳤습니다. 축하해 주셔서 감사합니다.')
 const units=[...$('#countdown').querySelectorAll('b')]
 const tick=()=>{
  const ms=Math.max(target-Date.now(),0)
  const values=[Math.floor(ms/DAY),Math.floor(ms/3600000)%24,Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
  units.forEach((el,i)=>{el.textContent=i?String(values[i]).padStart(2,'0'):String(values[i])})
 }
 tick()
 clearInterval(countdownTimer)
 $('#countdown').hidden=target<=Date.now()
 if(target>Date.now())countdownTimer=setInterval(tick,1000)
}
function renderContacts(f){
 const groups=[
  ['신랑측',[['신랑',f.groom,f.groom_phone],['신랑 아버지','',f.groom_father_phone],['신랑 어머니','',f.groom_mother_phone]]],
  ['신부측',[['신부',f.bride,f.bride_phone],['신부 아버지','',f.bride_father_phone],['신부 어머니','',f.bride_mother_phone]]],
 ]
 const box=$('#contact-list')
 box.replaceChildren()
 for(const [title,rows] of groups){
  const list=node('ul')
  for(const [role,name,phone] of rows){
   const number=digits(phone)
   if(!number)continue
   const li=node('li'),who=node('p')
   who.append(node('span',role));if(name)who.append(node('strong',name))
   const call=node('a'),sms=node('a')
   call.href='tel:'+number;call.setAttribute('aria-label',role+'에게 전화하기');call.append(icon(PHONE))
   sms.href='sms:'+number;sms.setAttribute('aria-label',role+'에게 문자 보내기');sms.append(icon(SMS))
   li.append(who,call,sms)
   list.append(li)
  }
  if(list.childElementCount){const group=node('section');group.append(node('h3',title),list);box.append(group)}
 }
 $('#contact-open').hidden=!box.childElementCount
}
$('#contact-open').onclick=()=>$('#contact').showModal()

function renderTransport(text){
 const box=$('#transport')
 box.replaceChildren()
 const kinds=[['버스',/버스/],['지하철',/지하철|호선|역/],['주차',/주차|자가용|자동차/]]
 for(const line of (text||'').split('\n').map(s=>s.trim()).filter(Boolean)){
  const kind=kinds.find(([,re])=>re.test(line))?.[0]||'안내'
  const row=node('div')
  row.append(node('dt',kind),node('dd',line))
  box.append(row)
 }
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
 parentsLine(f.groom_parents,'#groom-parents')
 parentsLine(f.bride_parents,'#bride-parents')
 document.title=`${groom} ♥ ${bride} 결혼합니다`
 const place=[f.venue,f.hall].filter(Boolean).join(' ')
 $('#cover-place').textContent=place
 $('#venue').textContent=place
 $('#address').textContent=f.address||''
 for(const [id,key] of [['#naver-map','naver_map'],['#kakao-map','kakao_map']]){
  const url=safeUrl(f[key]);$(id).hidden=!url;if(url)$(id).href=url
 }
 const phone=digits(f.phone)
 $('#call').hidden=!phone
 if(phone){$('#call').href='tel:'+phone;$('#call').textContent='Tel. '+f.phone}
 renderTransport(f.transport)
 renderContacts(f)
 if(item.imageKey){$('#hero').src=media(item.imageKey);$('#hero').alt=item.imageAlt||wa(groom)+' '+bride}
 renderDay(f.date,f.time||'',groom,bride)
 get('boards/wedding/posts/'+encodeURIComponent(item.slug)).then(({data})=>{
  const doc=new DOMParser().parseFromString(data.bodyHtml,'text/html')
  const lines=[...doc.body.querySelectorAll('p')].map(p=>{const el=node('p');p.innerHTML.split(/<br\s*\/?>/i).forEach((part,i)=>{if(i)el.append(node('br'));el.append(new DOMParser().parseFromString(part,'text/html').body.textContent)});return el}).filter(p=>p.textContent.trim())
  if(lines.length)$('#message').replaceChildren(...lines)
 }).catch(()=>{})
}).catch(()=>renderDay('2027-05-15','오후 2시','김도윤','이서아'))
$('#copy-address').onclick=()=>copy($('#address').textContent,'주소를 복사했어요.')
$('#copy-link').onclick=()=>copy(location.origin+location.pathname,'청첩장 링크를 복사했어요.')
$('#share').onclick=async()=>{
 const data={title:document.title,text:$('#when').textContent+' '+$('#venue').textContent,url:location.origin+location.pathname}
 if(!navigator.share)return copy(data.url,'공유 기능이 없어 링크를 복사했어요.')
 try{await navigator.share(data)}catch(error){if(error.name!=='AbortError')copy(data.url,'링크를 복사했어요.')}
}

// 갤러리와 크게 보기(좌우로 밀어 넘김)
let photos=[],current=0
const viewer=$('#viewer'),viewerImg=viewer.querySelector('img')
function show(index){
 current=(index+photos.length)%photos.length
 viewerImg.src=photos[current].src
 viewerImg.alt=photos[current].alt
 viewer.querySelector('.nav span').textContent=(current+1)+' / '+photos.length
}
viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.step)))
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)})
let touchX=null
viewerImg.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX},{passive:true})
viewerImg.addEventListener('touchend',e=>{
 if(touchX===null)return
 const dx=e.changedTouches[0].clientX-touchX
 touchX=null
 if(Math.abs(dx)>40)show(current+(dx<0?1:-1))
})
get('boards/gallery/posts?pageSize=24').then(({data})=>{
 const list=$('#gallery ul')
 photos=data.map((item,i)=>({src:item.imageKey?media(item.imageKey):'/g'+(i%6)+'.webp',alt:item.imageAlt||item.title}))
 photos.forEach((photo,i)=>{
  const li=node('li'),button=node('button'),img=node('img')
  button.type='button'
  button.setAttribute('aria-label',photo.alt+' 크게 보기')
  img.src=photo.src;img.alt='';img.loading='lazy';img.width=480;img.height=480
  button.append(img)
  button.onclick=()=>{show(i);viewer.showModal()}
  li.append(button)
  list.append(li)
 })
 if(photos.length)$('#ending-photo').src=photos[photos.length-1].src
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
  const details=node('details'),summary=node('summary'),ul=node('ul')
  summary.append(node('span',side+' 계좌번호'),icon('m6 9 6 6 6-6'))
  for(const account of list){
   const li=node('li'),info=node('div'),button=node('button','복사')
   info.append(node('strong',account.name),node('span',account.bank+' '+account.number))
   button.type='button'
   button.setAttribute('aria-label',account.name+' 계좌번호 복사')
   button.onclick=()=>copy(account.bank+' '+account.number,account.name+' 계좌번호를 복사했어요.')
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
 const form=$('#rsvp-form')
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
 $('#rsvp-open').onclick=()=>{$('#rsvp-result').textContent='';$('#rsvp-dialog').showModal()}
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
   $('#rsvp-dialog').close()
   toast('참석 여부를 전달했습니다. 고맙습니다.')
  }catch{$('#rsvp-result').textContent='전달 여부를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.'}
  finally{button.disabled=false}
 }
}).catch(()=>{})

const fmt=time=>{const d=new Date(time+KST);return `${d.getUTCFullYear()}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${String(d.getUTCDate()).padStart(2,'0')}`}
let page=1
async function loadMessages(reset){
 if(reset){page=1;$('#messages').replaceChildren()}
 try{
  const {data,meta}=await get('boards/guestbook/posts?pageSize=5&page='+page)
  for(const item of data){
   const li=node('li')
   const head=node('p','','meta')
   head.append(node('strong',item.title),node('time',fmt(item.publishedAt)))
   li.append(head,node('p',item.excerpt))
   $('#messages').append(li)
  }
  if(!$('#messages').childElementCount)$('#messages').append(node('li','첫 번째 축하 메시지를 남겨 주세요.','empty'))
  $('#more').hidden=page>=meta.totalPages
 }catch{$('#messages').replaceChildren(node('li','지금은 축하 메시지를 불러올 수 없습니다.','empty'))}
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
 }catch{captcha=null;$('#captcha-question').textContent='자동 입력 방지 문제를 불러오지 못했습니다. 창을 닫았다가 다시 열어 주세요.'}
}
$('#guest-open').onclick=()=>{$('#guest-result').textContent='';loadCaptcha();$('#guest-dialog').showModal()}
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
  $('#guest-dialog').close()
  toast(data.pending?'메시지를 남겼습니다. 확인 후 게시됩니다.':'축하 메시지를 남겼습니다.')
  loadMessages(true)
 }catch(error){
  result.textContent=error.message==='captcha_failed'?'자동 입력 방지 답이 맞지 않습니다. 새 문제로 다시 시도해 주세요.':error.message==='too_many_requests'?'잠시 후 다시 시도해 주세요.':'메시지를 남기지 못했습니다. 잠시 후 다시 시도해 주세요.'
  loadCaptcha()
 }finally{button.disabled=false}
}
