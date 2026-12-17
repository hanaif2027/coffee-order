'use client'
import {useState,type FormEvent} from 'react'
import {Eye,EyeOff,LockKeyhole,ClipboardCheck,Settings} from 'lucide-react'
type StaffPage='review'|'admin'
export async function staffAccess(page:StaffPage,action:'login'|'logout',password?:string) {
 const res=await fetch(page==='admin'?'/api/admin':'/api/reviewer',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,password})})
 if(!res.ok){
  const body=await res.json() as {error?:string}
  return body.error||'요청을 처리하지 못했습니다.'
 }
 return ''
}
export function StaffLogin({page,refresh}:{page:StaffPage,refresh:()=>Promise<boolean>}){
 const admin=page==='admin'
 const Icon=admin?Settings:ClipboardCheck
 const [show,setShow]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(busy)return
  const form=event.currentTarget
  const input=form.elements.namedItem('password') as HTMLInputElement
  setBusy(true);setError('')
  try{
   const issue=await staffAccess(page,'login',input.value)
   input.value=''
   setShow(false)
   if(issue){setError(issue);input.focus();return}
   if(!await refresh())setError('로그인을 유지할 수 없습니다. 쿠키 허용 여부를 확인해 주세요.')
  }catch{setError('서버에 연결하지 못했습니다. 다시 시도해 주세요.')}
  finally{setBusy(false)}
 }
 return <section className="reviewEntry">
  <form className="panel reviewLogin" onSubmit={submit} method="post">
   <div className="reviewSymbol"><Icon size={27}/></div>
   <h1>{admin?'관리자 로그인':'주문 확인자 로그인'}</h1>
   <p>{admin?'주문과 메뉴를 관리하려면 관리자 비밀번호를 입력해 주세요.':'주문 내역을 보려면 확인자 비밀번호를 입력해 주세요.'}</p>
   <label htmlFor={page+'-password'}>비밀번호</label>
   <div className={'nameInput'+(error?' invalid':'')}><LockKeyhole size={18}/>
    <input id={page+'-password'} name="password" type={show?'text':'password'} placeholder="비밀번호 입력" autoComplete="current-password" required maxLength={256} aria-invalid={!!error} onChange={()=>setError('')}/>
    <button type="button" aria-label={show?'비밀번호 숨기기':'비밀번호 보기'} onClick={()=>setShow(!show)} className="icon">{show?<EyeOff size={19}/>:<Eye size={19}/>}</button>
   </div>
   {error&&<p role="alert" className="error">{error}</p>}
   <button type="submit" disabled={busy} className="primary wide">{busy?'확인 중…':'로그인'}</button>
  </form>
 </section>
}
