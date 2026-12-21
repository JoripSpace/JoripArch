import type {Hono} from 'hono'
import type {AppEnv} from '../src/types.ts'
import {PAGE,ASSETS} from './generated.ts'

// 자산은 요청마다 base64를 다시 풀지 않도록 한 번만 디코딩해 둔다.
const decoded=new Map<string,Uint8Array<ArrayBuffer>>()
function bytesOf(path:string){
 let bytes=decoded.get(path)
 if(!bytes){bytes=Uint8Array.from(atob(ASSETS[path].data),ch=>ch.charCodeAt(0));decoded.set(path,bytes)}
 return bytes
}

// "bytes=시작-끝" 한 구간만 지원한다. 사파리는 오디오를 구간 요청으로만 재생한다.
export function parseRange(header:string|undefined,size:number):[number,number]|null|'invalid'{
 if(!header)return null
 const m=/^bytes=(\d*)-(\d*)$/.exec(header.trim())
 if(!m||(!m[1]&&!m[2]))return 'invalid'
 let start:number,end:number
 if(!m[1]){const suffix=Number(m[2]);if(!suffix)return 'invalid';start=Math.max(size-suffix,0);end=size-1}
 else{start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),size-1):size-1}
 return start>end||start>=size?'invalid':[start,end]
}

export function registerFrontend(app:Hono<AppEnv>){
app.get('/',c=>c.html(PAGE,200,{'Cache-Control':'max-age=0, must-revalidate'}))
app.get('*',(c,next)=>{
 if(!Object.hasOwn(ASSETS,c.req.path))return next()
 const a=ASSETS[c.req.path]
 const etag='"'+a.version+'"'
 c.header('Cache-Control',c.req.query('v')===a.version?'public, max-age=31536000, immutable':'no-cache')
 c.header('ETag',etag)
 c.header('Accept-Ranges','bytes')
 if(c.req.header('If-None-Match')===etag)return c.body(null,304)
 c.header('Content-Type',a.type)
 const bytes=bytesOf(c.req.path)
 const range=parseRange(c.req.header('Range'),bytes.length)
 if(range==='invalid'){c.header('Content-Range','bytes */'+bytes.length);return c.body(null,416)}
 if(!range)return c.body(bytes)
 const [start,end]=range
 c.header('Content-Range',`bytes ${start}-${end}/${bytes.length}`)
 return c.body(bytes.slice(start,end+1),206)
})
}
