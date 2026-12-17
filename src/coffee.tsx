'use client'
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react"
import { createPortal } from 'react-dom'
import { Coffee as Cup, ClipboardCheck, Settings, MapPin, X, Plus, Search, UserRound, Check, LockKeyhole, ClipboardList, CircleAlert, LoaderCircle, QrCode, Download } from 'lucide-react'
import { catalog, cleanName, groups, getMenu, type Drink, type Page, type State, type Choice, type Temp, type Order, initial, won, total, count, picture, nameOf, options, getPrice, normalize, isCurrent } from './menu'
import { ReviewLogin, reviewAccess } from './review-login'
import { Admin, Review } from './staff'
import {server,home,qrImage,request} from './client'

export type Action=(data:Record<string,unknown>,message?:string,onError?:(msg:string)=>void)=>Promise<boolean>
export type StaffProps={data:State,send:Action,busy:boolean,refresh:()=>void}
function Header({page}:{page:Page}){
 return <header><div className="wrap top">
  <a className="brand" href={home} aria-label="폴 바셋 청라HQ점 홈"><img src={server+"/brand.png"} alt="Paul Bassett"/><span><MapPin size={17}/>청라HQ점</span></a>
  <nav>{([['order','주문하기',Cup],['review','주문 확인',ClipboardCheck],['admin','관리자',Settings]] as const).map(([id,name,Icon])=>
   <a href={id==='order'?home:server+'/'+id} key={id} aria-current={page===id?'page':undefined}><Icon size={19}/>{name}</a>)}</nav>
 </div></header>
}
export function Modal({children,close,label}:{children:ReactNode,close:()=>void,label:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  const prev=document.body.style.overflow
  document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=prev}
 },[])
 return <dialog aria-label={label} ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
  <section className="dialogBody"><button className="close icon" onClick={close} aria-label="닫기"><X size={22}/></button>{children}</section>
 </dialog>
}
export function Status({open}:{open:boolean}){return <span className={'status'+(open?'':' closed')}><i/>{open?'주문 접수 중':'주문 마감'}</span>}
export function Find({value,set,placeholder='메뉴 검색'}:{value:string,set:(v:string)=>void,placeholder?:string}){
 return <div className="search"><Search size={19}/><input aria-label={placeholder} value={value} placeholder={placeholder} onChange={e=>set(e.target.value)}/>
 {value&&<button className="icon" onClick={()=>set('')} aria-label="검색어 지우기"><X size={17}/></button>}</div>
}
type OrderProps={data:State,send:Action,busy:boolean,ready:boolean,notify:(m:string)=>void}
function Details({drink:d,send,busy,ready,data}:Omit<OrderProps,'notify'>&{drink:Drink}){
 const [temp,T]=useState<Temp>(picture(d).endsWith('/'+d.hot+'.webp')?'HOT':'ICE')
 const [size,S]=useState<Choice['size']>(d.original?'O':'S')
 const [decaf,D]=useState(false)
 const [name,setName]=useState('')
 const [error,setError]=useState('')
 const nameRef=useRef<HTMLInputElement>(null)
 const attempt=useRef({key:'',id:''})
 const price=getPrice(d,size,decaf)
 const choice:Choice={id:d.id,temp,size,decaf,qty:1,price}
 const current=isCurrent(choice,getMenu(data.changes))
 const available=ready&&data.open&&!data.orders.length&&current
 async function submit(){
  if(!available||busy)return
  const customer=cleanName(name)
  if(!customer){
   setError('주문자 이름을 입력해 주세요.')
   nameRef.current?.focus()
   return
  }
  const order={name:customer,items:[choice]}
  const key=JSON.stringify(order)
  if(key!==attempt.current.key)attempt.current={key,id:crypto.randomUUID()}
  setError('')
  await send({action:'place',id:attempt.current.id,...order},undefined,setError)
 }
 return <div className="details">
  <div className={'detailPic photo p'+d.id}><img src={picture(d,temp)} alt=""/></div>
  <div className="flex drinkTitle"><h2>{d.name}</h2><strong>{won(price)}</strong></div>
  <div className="rowOption"><b>온도</b><div>{(['HOT','ICE'] as const).filter(v=>v==='HOT'?d.hot:d.ice).map(v=><button disabled={busy} key={v} onClick={()=>T(v)} className={v} aria-pressed={temp===v}>{v}</button>)}</div></div>
  <div className="rowOption"><b>사이즈</b><div>
   <button disabled={busy} onClick={()=>S(d.original?'O':'S')} aria-pressed={size!=='G'}>{d.original?'오리지널':'스탠다드'}</button>
   {!!d.large&&<button disabled={busy} onClick={()=>S('G')} aria-pressed={size==='G'}>그랜드 <small>+{won(d.large-d.price)}</small></button>}
  </div></div>
  {d.decaf&&<label className="decaf"><input type="checkbox" disabled={busy} checked={decaf} onChange={e=>D(e.target.checked)}/>디카페인 변경 <span>+500원</span></label>}
  <form noValidate onSubmit={e=>{e.preventDefault();submit()}}>
   <label className="name">
    <span className="flex">주문자 이름<small>1인 1잔</small></span>
    <span className={'nameInput'+(error?' invalid':'')}><UserRound size={20}/><input ref={nameRef} type="text" name="name" aria-label="주문자 이름" required placeholder="이름을 입력해 주세요" value={name} onChange={e=>{setName(e.target.value);setError('')}} disabled={busy} maxLength={24} autoComplete="name" enterKeyHint="done" aria-invalid={!!error} aria-describedby={error?'orderError':undefined}/></span>
   </label>
   {(!current||error)&&<div id="orderError" className="error" role="alert">{!current?'메뉴가 변경되었습니다. 창을 닫고 음료를 다시 선택해 주세요.':error}</div>}
   <button type="submit" className="primary wide" disabled={!available||busy}>{busy?'접수 중…':!data.open?'주문 마감':'주문 완료하기'}</button>
  </form>
 </div>
}
function MyOrder({order:o,open,cancel}:{order:Order,open:boolean,cancel:()=>void}){
 return <article className="mine">
  <div className="flex"><b>{o.name} 님</b><span className={'tag '+(o.confirmed?'ok':'')}>{o.confirmed?'확인 완료':'확인 대기'}</span></div>
  {o.items.map((i,index)=>{
   const drink=catalog.find(d=>d.id===i.id)
   return <div key={index} className="orderedDrink">
    {drink&&<div className="photo"><img src={picture(drink,i.temp)} alt=""/></div>}
    <div><b>{nameOf(i)} · {i.qty}잔</b><small>{options(i)}</small></div>
   </div>
  })}
  <div className="flex"><strong>{won(total(o.items))}</strong>{open&&!o.confirmed&&<button className="textBtn" onClick={cancel}>주문 취소</button>}</div>
 </article>
}

function Ordering({data,send,busy,ready,notify}:OrderProps){
 const menu=getMenu(data.changes)
 const [category,C]=useState(0), [query,F]=useState('')
 const [selection,select]=useState<Drink|null>(null),[cancel,A]=useState<Order|null>(null)
 const [showQR,setQR]=useState(false)
 const round=useRef(0)
 const ordered=data.orders.length>0
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('qr')==='1')setQR(true)},[])
 useEffect(()=>{
  if(ready&&round.current&&round.current!==data.round){
   select(null);A(null);F('');C(0);notify('새 주문 조사가 시작되었습니다.')
  }
  if(ready)round.current=data.round
 },[ready,data.round])
 useEffect(()=>{
  if(ordered||!data.open)select(null)
  if(!data.open||!data.orders.some(o=>o.id===cancel?.id&&!o.confirmed))A(null)
 },[data,ordered,cancel])
 const shown=menu.filter(d=>d.on&&(!category||category===d.group)&&normalize(d.name).includes(normalize(query)))
 return <>
  <div className="hero">
   <div className="heroTools"><Status open={data.open}/><button className="shareQR" aria-expanded={showQR} onClick={()=>setQR(true)}><QrCode size={16}/>주문 QR</button></div>
   <h1>하나금융연구소 커피 주문</h1>
   <p>{!data.open?'주문 접수가 마감되었습니다.':ordered?'주문 내역을 확인해 주세요.':'원하는 음료를 선택해 주세요.'}</p>
  </div>
  {ordered?<section className="success panel" aria-live="polite">
   <span className="successIcon"><Check size={30}/></span>
   <h2>주문이 완료됐어요</h2>
   <p>이번 주문은 1인 1잔입니다.</p>
   {data.orders.map(o=><MyOrder key={o.id} order={o} open={data.open} cancel={()=>A(o)}/>)}
   {data.open&&data.orders.some(o=>!o.confirmed)&&<small>담당자 확인 전까지 취소 후 다시 주문할 수 있어요.</small>}
  </section>:<section className="catalog">
   <div className="flex menuHeading"><h2>메뉴 선택 <span className="limit">1인 1잔</span></h2><Find value={query} set={F}/></div>
   <div className="filters">{groups.map((g,i)=><button key={i} aria-pressed={i===category} onClick={()=>C(i)}>{g}</button>)}</div>
   <div className="grid">{shown.map((d,n)=>
    <button key={d.id} className="drink" aria-haspopup="dialog" onClick={()=>data.open?select(d):notify('주문 접수가 마감되었습니다.')}>
     <div className={'photo p'+d.id}>
      <div className="badges">{!!d.hot&&<span className="hot">HOT</span>}{!!d.ice&&<span className="ice">ICE</span>}</div>
      <img src={picture(d)} alt="" loading={n<8?'eager':'lazy'}/>
     </div>
     <div className="info"><div><b>{d.name}</b><span>{won(d.price)}</span></div><span className="plus"><Plus size={20}/></span></div>
    </button>
   )}</div>
   {!shown.length&&<div className="noResults"><Search size={28}/>조건에 맞는 음료가 없습니다.<button className="textBtn" onClick={()=>{F('');C(0)}}>전체 메뉴 보기</button></div>}
  </section>}
  {showQR&&<Modal label="주문 QR" close={()=>setQR(false)}>
   <section className="qrCard">
    <h2><QrCode size={20}/>주문 QR</h2>
    <img src={qrImage} width={235} height={235} alt="하나금융연구소 커피 주문 QR 코드"/>
    <p>휴대폰 카메라로 스캔해 주세요.</p>
    <a className="outline" href={qrImage} download="하나금융연구소-커피-주문-QR.png"><Download size={17}/>QR 저장</a>
   </section>
  </Modal>}
  {selection&&!ordered&&data.open&&<Modal label="음료 주문" close={()=>{if(!busy)select(null)}}>
   <Details drink={selection} data={data} send={send} busy={busy} ready={ready}/>
  </Modal>}
  {cancel&&<Modal label="주문 취소" close={()=>A(null)}><h2>주문을 취소할까요?</h2><p>{cancel.name} 님의 음료 {count(cancel.items)}잔이 주문 목록에서 삭제됩니다.</p><button className="primary wide" disabled={busy} onClick={async()=>{if(await send({action:'cancel',id:cancel.id},'주문을 취소했습니다.'))A(null)}}>주문 취소하기</button></Modal>}
 </>
}

function Notification({message}:{message:string}){
 const [target,set]=useState<Element|null>(null)
 useEffect(()=>{
  const update=()=>set(document.querySelector("dialog[open]:last-of-type .dialogBody")||document.body)
  update()
  const obs=new MutationObserver(update)
  obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
  return ()=>obs.disconnect()
 },[])
 if(!target)return null
 return createPortal(<div className="toast" role="status"><ClipboardList size={18}/>{message}</div>,target)
}
export default function Coffee({page}:{page:Page}){
 const [data,setData]=useState<State>(initial),[ready,R]=useState(false),[busy,B]=useState(false),[error,E]=useState(''),[message,toast]=useState('')
 const [view,setView]=useState(0)
 const [auth,setAuth]=useState(0)
 const version=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 function notify(m:string){toast(m);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>toast(''),2900)}
 const refresh=useCallback(async()=>{
  const n=++version.current
  try{
   const res=await request(page,'?page='+page+'&round='+view)
   const s=await res.json() as State & {error:string}
   if(n!==version.current)return false
   if(page!=='order'&&(res.status===401||res.status===403)){
    setData(initial);setAuth(res.status);R(true);E('');return false
   }
   if(!res.ok){E(s.error);return false}
   setAuth(0)
   setData(s);R(true);E('');return true
  }catch{if(n===version.current)E('주문 정보를 불러오지 못했습니다.');return false}
 },[view,page])
 useEffect(()=>{refresh();const f=()=>{if(!document.hidden)refresh()};const t=setInterval(f,15000);window.addEventListener('focus',f);return()=>{clearInterval(t);window.removeEventListener('focus',f);version.current++}},[refresh])
 const send:Action=async(payload,m,onError=notify)=>{
  if(busy)return false
  B(true)
  try{
   const res=await request(page,'?page='+page,{...payload,round:data.round})
   const r=await res.json() as {error:string}
   if(!res.ok){onError(r.error);await refresh();return false}
   if(page==='order'&&payload.action==='place'){
    const order:Order={id:payload.id as string,name:payload.name as string,items:payload.items as Choice[],mine:true,created:Date.now(),confirmed:false}
    setData(prev=>prev.round===data.round&&!prev.orders.length?{...prev,orders:[order]}:prev)
   }
   if(m)notify(m)
   await refresh()
   return true
  }catch{onError('처리 결과를 확인할 수 없습니다. 주문 내역을 확인해 주세요.');await refresh();return false}
  finally{B(false)}
 }
 async function logout(){
  if(busy)return
  B(true)
  try{
   const issue=await reviewAccess('logout')
   if(issue){notify(issue);return}
   version.current++
   setView(0);setData(initial);setAuth(401);E('')
   notify('로그아웃했습니다.')
  }catch{notify('로그아웃에 실패했습니다. 다시 시도해 주세요.')}
  finally{B(false)}
 }
 const allowed=data.role==='admin'||(page==='review'&&data.role==='reviewer')
 const props={data,busy,refresh,send}
 return <>
  <Header page={page}/>
  <main className="wrap">
   {error&&<div className="bannerError" role="alert"><CircleAlert size={18}/>{error}<button onClick={refresh}>다시 시도</button>{server&&<a href={server+"/"}>주문 페이지 열기</a>}</div>}
   {page==='order'?<Ordering {...props} ready={ready} notify={notify}/>:!ready?<div className="noResults">{!error&&<LoaderCircle className="spin" size={25}/>}</div>:
    page==='review'&&!allowed?<ReviewLogin refresh={refresh}/>:
    auth===401?<div className="noResults denied"><LockKeyhole size={36}/><h2>관리자 로그인</h2>
     <p>권한이 있는 계정으로 로그인해 주세요.</p>
     <a className="primary" href={'/signin-with-chatgpt?return_to='+encodeURIComponent('/'+page)} target="_top">ChatGPT로 로그인</a></div>:
    !allowed?<div className="noResults denied"><LockKeyhole size={36}/><h2>관리자 전용 페이지입니다</h2>
     <p>사이트 소유자 계정으로 이용해 주세요.</p><a href="/" className="primary">주문하기</a></div>:
    page==='review'?<Review {...props} selectRound={setView} logout={logout}/>:<Admin {...props}/>}
  </main>
  <footer className="wrap">폴 바셋 하나금융그룹HQ점 · 단체 주문 조사<span>실제 매장 주문과 결제는 담당자가 별도로 진행합니다.</span></footer>
  {message&&<Notification message={message}/>}
 </>
}
