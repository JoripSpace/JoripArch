const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const api='/api/cms/v1/'
const initial=(()=>{try{return JSON.parse($('#__INITIAL_DATA__')?.textContent||'null')}catch{return null}})()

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

async function board(key,render){
 const target=$(`[data-board="${key}"]`)
 if(!target)return
 try{
  const items=initial?.boards?.[key]??await read('boards/'+key+'/posts?pageSize=24')
  if(!items.length){(target.closest('section')||target).hidden=true;return}
  render(items,target)
 }catch(error){
  console.error(error)
  const place=target.dataset.fail?$(target.dataset.fail):target
  place.replaceChildren(el('p',{className:'fail',textContent:'지금은 내용을 불러올 수 없습니다. 잠시 후 새로고침해 주세요.'}))
 }
}

async function info(){
 try{
  const [item]=initial?.boards?.info??await read('boards/info/posts?pageSize=1')
  if(!item)return
  const {fields}=item
  if(fields.phone)$$('a[href^="tel:"]').forEach(a=>{a.href='tel:'+fields.phone.replace(/[^\d+]/g,'')})
  $$('[data-info]').forEach(node=>{const value=fields[node.dataset.info];node.textContent=value||'';node.hidden=!value})
  $$('[data-mail]').forEach(a=>{a.textContent=fields.email||'';a.href='mailto:'+(fields.email||'');a.hidden=!fields.email})
 }catch(error){console.error(error)}
}

async function application(){
 const form=$('#form'),notice=$('#notice'),result=$('#result')
 let data
 try{
  data=initial?.form??await read('forms/consultation')
  if(!data||data.state!=='open')throw Error('closed')
 }catch{
  notice.textContent='지금은 온라인 의뢰를 받지 않습니다. 전화로 문의해 주세요.'
  return
 }
 notice.textContent=data.description
 const selectFields=data.fields.filter(f=>f.type==='select')
 const textFields=data.fields.filter(f=>f.type!=='select')
 const nodes=[]

 selectFields.forEach((field,idx)=>{
  const hiddenInput=el('input',{type:'hidden',name:field.key,value:''})
  const chips=field.options.map(opt=>{
   const btn=el('button',{type:'button',className:'chip','aria-pressed':'false',textContent:opt})
   btn.addEventListener('click',()=>{
    const active=btn.getAttribute('aria-pressed')==='true'
    const next=active?'':opt
    hiddenInput.value=next
    btn.parentElement.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',String(b===btn&&!active)))
    form.dispatchEvent(new Event('input',{bubbles:true}))
   })
   return btn
  })
  nodes.push(el('div',{className:'chip-group'},
   el('div',{className:'flabel'},el('small',{textContent:String(idx+1).padStart(2,'0')}),field.label+(field.required?'':' (선택)')),
   el('div',{className:'chips',role:'group','aria-label':field.label},...chips),
   hiddenInput))
 })

 const textWrap=el('div',{className:'text-grid'})
 textFields.forEach(field=>{
  const input=el(field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(input.tagName==='INPUT')input.type=field.type
  else input.rows=3
  textWrap.append(el('label',{className:field.type==='textarea'?'wide':''},el('span',{textContent:field.label+(field.required?'':' (선택)')}),input))
 })
 nodes.push(textWrap)
 $('#fields').replaceChildren(...nodes)
 $('#consent+span').textContent=data.consentText
 form.hidden=false

 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const values=Object.fromEntries(new FormData(form))
  const missing=selectFields.find(f=>f.required&&!values[f.key])
  if(missing){
   result.textContent=`'${missing.label}' 항목을 선택해 주세요.`
   return
  }
  const button=$('button[type="submit"]',form)
  button.disabled=true
  result.textContent='의뢰서를 보내는 중입니다.'
  try{
   const res=await fetch(api+'forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   $$('.chip',form).forEach(b=>b.setAttribute('aria-pressed','false'))
   $$('input[type="hidden"]',form).forEach(i=>{i.value=''})
   key=crypto.randomUUID()
   result.textContent='설계 의뢰가 접수되었습니다. 사흘 안에 연락드리겠습니다.'
  }catch(error){
   console.error(error)
   result.textContent='접수 여부를 확인하지 못했습니다. 입력한 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
}

info()
application()

board('stages',(items,target)=>{
 const rows=items.map(item=>({...item,months:Math.max(1,Math.round(Number(item.fields.months))||1)}))
 const total=rows.reduce((sum,row)=>sum+row.months,0)
 $('#total').textContent=`주택 한 채에 보통 ${total}개월`
 target.style.setProperty('--total',total)
 let start=1
 target.replaceChildren(...rows.map(row=>{
  const end=start+row.months-1,before=end/total>.7
  const node=el('li',{style:`--s:${start};--n:${row.months}`},el('b',{},row.title,el('i',{textContent:`${row.months}M`})),
   el('span',{className:before?'before':'after','data-name':`${row.title}, ${row.months}개월`,textContent:row.excerpt}))
  start=end+1
  return node
 }))
})
board('prepare',(items,target)=>target.replaceChildren(...items.map((item,i)=>el('div',{className:'prep-card'},el('span',{className:'prep-no',textContent:String(i+1).padStart(2,'0')}),el('dt',{textContent:item.title}),el('dd',{textContent:item.excerpt})))))
