import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.ts'
import {ASSETS} from '../frontend/generated.ts'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import {memoryD1} from './support/sqlite.ts'

const origin='https://site.example.test'
type Post={title:string,excerpt:string,fields:Record<string,string>}
function setup(){
 const {db,sqlite,close}=memoryD1(true)
 const env={DB:db,SESSION_HASH_SALT:crypto.randomUUID(),DATA_ENCRYPTION_KEY:crypto.randomUUID()}
 const call=(path:string,init:RequestInit={})=>worker.request(origin+path,{...init,headers:{Origin:origin,'CF-Connecting-IP':'198.51.100.4','Content-Type':'application/json',...(init.headers as Record<string,string>??{})}},env)
 const posts=async(board:string)=>(await (await call('/api/cms/v1/boards/'+board+'/posts?pageSize=24')).json()).data as Post[]
 return {sqlite,close,call,posts}
}

test('홈페이지와 화면에 쓰는 파일이 모두 열린다',async()=>{
 const {close,call}=setup()
 try{
  const page=await call('/')
  assert.equal(page.status,200)
  const html=await page.text()
  assert.match(html,/<h1/)
  assert.match(html,/<link rel="canonical" href="https:\/\/site\.example\.test\/">/)
  assert.match(html,/<meta property="og:image" content="https:\/\/site\.example\.test\/work-6\.webp/)
  assert.match(html,/application\/ld\+json/)
  assert.match(html,/주택 한 채에 보통 18개월/)
  assert.match(html,/빛을 모으는 방/)
  assert.match(html,/북쪽 벽에 세로로 긴 틈/)
  assert.match(html,/src="\/canvas\.js\?v=/)
  const sitemap=await call('/sitemap.xml')
  assert.equal(sitemap.status,200)
  assert.match(await sitemap.text(),/https:\/\/site\.example\.test\//)
  const robots=await call('/robots.txt')
  assert.equal(robots.status,200)
  assert.match(await robots.text(),/Sitemap: https:\/\/site\.example\.test\/sitemap\.xml/)
  for(const path of Object.keys(ASSETS)){
   const res=await call(path)
   assert.equal(res.status,200,path)
   assert.equal((await call(path,{headers:{'If-None-Match':res.headers.get('ETag')!}})).status,304,path)
  }
 }finally{close()}
})

test('화면의 각 구역이 읽는 게시판에 글과 입력 항목이 있다',async()=>{
 const {close,posts}=setup()
 try{
  const counts={"info":1,"works":16,"stages":5,"prepare":3}
  for(const [board,count] of Object.entries(counts))assert.equal((await posts(board)).length,count,board)
  const [info]=await posts('info')
  assert.equal(info.fields.phone,'02-000-0000')
  assert.equal((await posts('stages')).reduce((sum,item)=>sum+Number(item.fields.months),0),18)
  for(const item of await posts('works')){
   assert.ok(Object.hasOwn(ASSETS,item.fields.plan),item.title)
   assert.ok(item.excerpt.length>20,item.title)
  }
 }finally{close()}
})

test('신청 내용은 동의한 경우에만 접수되고 암호화되어 저장된다',async()=>{
 const {sqlite,close,call}=setup()
 try{
  const page=await (await call('/')).text() // 화면이 실제로 보내는 양식 버전으로 접수를 확인한다
  const data=JSON.parse(page.match(/<script id="__INITIAL_DATA__" type="application\/json">([\s\S]*?)<\/script>/)![1]).form
  assert.equal(data.state,'open')
  const sample:Record<string,string>={tel:'010-1234-5678'}
  const values=Object.fromEntries(data.fields.map((f:{key:string,type:string,options:string[]})=>[f.key,f.type==='select'?f.options[0]:sample[f.type]??'홍길동']))
  const send=(consent:boolean)=>call('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({version:data.version,consent,values})})
  assert.notEqual((await send(false)).status,201)
  assert.equal((await send(true)).status,201)
  const rows=sqlite.prepare("SELECT payload_cipher FROM form_submissions WHERE form_id='consultation'").all() as {payload_cipher:string}[]
  assert.equal(rows.length,1)
  for(const value of Object.values(values) as string[])assert.ok(!rows[0].payload_cipher.includes(value))
 }finally{close()}
})

test('추가 작업은 처음 상태인 사이트에만 들어가고 고친 글은 바꾸지 않는다',()=>{
 const files=readdirSync('migrations').filter(name=>name.endsWith('.sql')).sort()
 const run=(change:string)=>{
  const sqlite=new DatabaseSync(':memory:')
  for(const name of files){
   if(name==='051_site_works.sql')sqlite.exec(change)
   sqlite.exec(readFileSync('migrations/'+name,'utf8'))
  }
  const rows=sqlite.prepare("SELECT slug,title,excerpt FROM posts WHERE board='works' ORDER BY display_order").all() as {slug:string,title:string,excerpt:string}[]
  sqlite.close()
  return rows
 }
 assert.equal(run('').length,16)
 const edited=run("UPDATE posts SET title='우리 사무소 작업',excerpt='직접 쓴 글' WHERE board='works' AND slug='work-1'")
 assert.equal(edited.length,10)
 assert.deepEqual({...edited[0]},{slug:'work-1',title:'우리 사무소 작업',excerpt:'직접 쓴 글'})
 assert.equal(run("DELETE FROM posts WHERE board='works'").length,0)
})
