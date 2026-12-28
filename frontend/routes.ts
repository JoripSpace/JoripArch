import type {Hono} from 'hono'
import type {AppEnv} from '../src/types.ts'
import {PAGE,ASSETS} from './generated.ts'

type BoardItem={slug:string;title:string;excerpt:string;imageKey:string|null;imageAlt:string|null;fields:Record<string,string>}
type FormField={key:string;label:string;type:string;required:boolean;options?:string[]}
type FormData={id:string;version:string;title:string;description:string;consentText:string;state:string;fields:FormField[]}
type SiteData={boards:Record<string,BoardItem[]>;form:FormData|null}

const BOARD_SLUGS=['info','works','stages','prepare'] as const

const esc=(v:string)=>String(v||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const safeJson=(v:unknown)=>JSON.stringify(v).replace(/</g,'\\u003c')

async function loadSiteData(db:D1Database):Promise<SiteData>{
 const boards:Record<string,BoardItem[]>={}
 const allIds:number[]=[]
 const byId=new Map<number,BoardItem>()
 for(const slug of BOARD_SLUGS){
  const rows=await db.prepare(
   `SELECT id,slug,title,excerpt,image_key,image_alt FROM posts
    WHERE board=? AND deleted_at IS NULL AND approval_status='approved' AND visibility='public'
    ORDER BY display_order ASC,id ASC LIMIT 24`
  ).bind(slug).all<{id:number;slug:string;title:string;excerpt:string|null;image_key:string|null;image_alt:string|null}>()
  boards[slug]=rows.results.map(r=>{
   const item:BoardItem={slug:r.slug,title:r.title,excerpt:r.excerpt||'',imageKey:r.image_key,imageAlt:r.image_alt,fields:{}}
   allIds.push(r.id)
   byId.set(r.id,item)
   return item
  })
 }
 if(allIds.length){
  const ph=allIds.map(()=>'?').join(',')
  const fv=await db.prepare(
   `SELECT v.post_id,f.field_key,v.value_text FROM post_field_values v
    JOIN board_fields f ON f.id=v.field_id
    WHERE v.post_id IN (${ph}) AND f.enabled=1 AND f.show_public=1`
  ).bind(...allIds).all<{post_id:number;field_key:string;value_text:string|null}>()
  for(const row of fv.results){
   const item=byId.get(row.post_id)
   if(item&&row.value_text!=null)item.fields[row.field_key]=row.value_text
  }
 }
 const formRow=await db.prepare(
  `SELECT id,title,description,fields_json,consent_text,enabled,updated_at FROM forms WHERE id='consultation' LIMIT 1`
 ).first<{id:string;title:string;description:string|null;fields_json:string;consent_text:string|null;enabled:number;updated_at:number}>()
 let form:FormData|null=null
 if(formRow&&formRow.enabled){
  let fields:FormField[]=[]
  try{fields=JSON.parse(formRow.fields_json||'[]')}catch{}
  form={id:formRow.id,version:String(formRow.updated_at||1),title:formRow.title,description:formRow.description||'',consentText:formRow.consent_text||'',state:'open',fields}
 }
 return {boards,form}
}

function renderSsrHtml(origin:string,data:SiteData):string{
 const info=data.boards.info?.[0]
 const f=info?.fields||{}
 const name=info?.title||'조립건축사사무소'
 const phone=f.phone||'02-000-0000'
 const tel=phone.replace(/[^\d+]/g,'')
 const address=f.address||''
 const email=f.email||''
 const hours=f.hours||''
 const business=f.business||''
 const works=data.boards.works||[]
 const stages=data.boards.stages||[]
 const prepare=data.boards.prepare||[]
 const totalMonths=stages.reduce((s,r)=>s+Math.max(1,Math.round(Number(r.fields.months))||1),0)
 const ogAsset=ASSETS['/work-6.webp']
 const ogImage=`${origin}/work-6.webp${ogAsset?'?v='+ogAsset.version:''}`
 const canonical=`${origin}/`

 const jsonLd={
  '@context':'https://schema.org',
  '@type':'ProfessionalService',
  name,
  url:canonical,
  image:ogImage,
  description:'단독주택과 작은 공공건축을 설계합니다. 작업을 사진과 도면으로 보고, 설계를 의뢰해 보세요.',
  telephone:phone,
  ...(email?{email}:{}),
  ...(address?{address:{'@type':'PostalAddress',streetAddress:address,addressCountry:'KR'}}:{}),
  ...(hours?{openingHours:hours}:{}),
 }

 const seoTags=[
  `<link rel="canonical" href="${esc(canonical)}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:site_name" content="${esc(name)}">`,
  `<meta property="og:locale" content="ko_KR">`,
  `<meta property="og:url" content="${esc(canonical)}">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<script type="application/ld+json">${safeJson(jsonLd)}</script>`,
 ].join('\n')

 let html=PAGE
  .replace(/<meta property="og:image" content="[^"]*">/,`<meta property="og:image" content="${esc(ogImage)}">`)
  .replace('</head>',`${seoTags}\n</head>`)

 // SSR fallback content inside semantic containers so crawlers without JS read full copy.
 const worksSsr=works.map(w=>`<article class="ssr-item"><h3>${esc(w.title)}${w.fields.year?`, ${esc(w.fields.year)}`:''}</h3><p>${esc([w.fields.place,w.fields.use,w.fields.area].filter(Boolean).join(' · '))}</p>${w.excerpt?`<p>${esc(w.excerpt)}</p>`:''}</article>`).join('')
 const stagesSsr=stages.map((r,i)=>{
  const m=Math.max(1,Math.round(Number(r.fields.months))||1)
  return `<li><span class="st-idx">${String(i+1).padStart(2,'0')}</span><b>${esc(r.title)}</b><em>${m}개월</em><p>${esc(r.excerpt)}</p></li>`
 }).join('')
 const prepareSsr=prepare.map((p,i)=>`<div class="prep-card"><span class="prep-no">${String(i+1).padStart(2,'0')}</span><dt>${esc(p.title)}</dt><dd>${esc(p.excerpt)}</dd></div>`).join('')

 html=html
  .replace('<!--SSR_WORKS-->',worksSsr)
  .replace('<!--SSR_TOTAL-->',totalMonths?`주택 한 채에 보통 ${totalMonths}개월`:'설계 일정')
  .replace('<!--SSR_STAGES-->',stagesSsr)
  .replace('<!--SSR_PREPARE-->',prepareSsr)
  .replace('<!--SSR_NOTICE-->',esc(data.form?.description||''))
  .replace('<!--SSR_PHONE-->',esc(phone))
  .replace('<!--SSR_TEL-->',esc(tel))
  .replace('<!--SSR_ADDRESS-->',esc(address))
  .replace('<!--SSR_EMAIL-->',esc(email))
  .replace('<!--SSR_HOURS-->',esc(hours))
  .replace('<!--SSR_BUSINESS-->',esc(business))
  .replace('<!--SSR_WORK_COUNT-->',String(works.length||10))
  .replace('<!--SSR_MONTH_COUNT-->',String(totalMonths||18))
  .replace('</body>',`<script id="__INITIAL_DATA__" type="application/json">${safeJson(data)}</script>\n</body>`)

 return html
}

export function registerFrontend(app:Hono<AppEnv>){
 app.get('/',async c=>{
  const origin=new URL(c.req.url).origin
  let data:SiteData={boards:{},form:null}
  try{data=await loadSiteData(c.env.DB)}catch{}
  return c.html(renderSsrHtml(origin,data),200,{'Cache-Control':'max-age=0, must-revalidate'})
 })
 app.get('/sitemap.xml',c=>{
  const origin=new URL(c.req.url).origin
  const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n <url><loc>${esc(origin)}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n`
  return c.body(xml,200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'})
 })
 app.get('/robots.txt',c=>{
  const origin=new URL(c.req.url).origin
  const txt=`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`
  return c.text(txt,200,{'Cache-Control':'public, max-age=3600'})
 })
 app.get('*',(c,next)=>{
  if(!Object.hasOwn(ASSETS,c.req.path))return next()
  const asset=ASSETS[c.req.path]
  const etag='"'+asset.version+'"'
  c.header('Cache-Control',c.req.query('v')===asset.version?'public, max-age=31536000, immutable':'no-cache')
  c.header('ETag',etag)
  if(c.req.header('If-None-Match')===etag)return c.body(null,304)
  c.header('Content-Type',asset.type)
  return c.body(Uint8Array.from(atob(asset.data),ch=>ch.charCodeAt(0)))
 })
}
