'use client'
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react"
import { createPortal } from 'react-dom'
import { Coffee as Cup, ClipboardCheck, Settings, MapPin, X, Plus, Search, UserRound, ShoppingBag, Check, LockKeyhole, ClipboardList, CircleAlert, LoaderCircle, QrCode, Download, ReceiptText } from 'lucide-react'
import { groups, getMenu, type Drink, type Page, type State, type Choice, type Temp, type Order, initial, won, total, count, picture, nameOf, options, getPrice, normalize, isCurrent } from './menu'
import { ReviewLogin, reviewAccess } from './review-login'
import { Admin, Review } from './staff'
import {server,home,qrImage,request} from './client'

export type Action=(data:Record<string,unknown>,message?:string)=>Promise<boolean>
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
function Details({drink:d,add,current}:{drink:Drink,add:(i:Choice)=>void,current:Choice|null}){
 const edit=current?.id===d.id?current:null
 const [temp,T]=useState<Temp>(edit?.temp??(picture(d).endsWith('/'+d.hot+'.webp')?'HOT':'ICE'))
 const [size,S]=useState<Choice['size']>(edit?.size??(d.original?'O':'S'))
 const [decaf,D]=useState(edit?.decaf??false)
 const price=getPrice(d,size,decaf)
 return <div className="details">
  <div className={'detailPic photo p'+d.id}><img src={picture(d,temp)} alt={d.name}/></div>
  <h2>{d.name}</h2>
  <div className="rowOption"><b>온도</b><div>{(['HOT','ICE'] as const).filter(v=>v==='HOT'?d.hot:d.ice).map(v=><button key={v} onClick={()=>T(v)} className={v} aria-pressed={temp===v}>{v}</button>)}</div></div>
  <div className="rowOption"><b>사이즈</b><div>
   <button onClick={()=>S(d.original?'O':'S')} aria-pressed={size!=='G'}>{d.original?'오리지널':'스탠다드'}</button>
   {!!d.large&&<button onClick={()=>S('G')} aria-pressed={size==='G'}>그랜드 <small>+{won(d.large-d.price)}</small></button>}
  </div></div>
  {d.decaf&&<label className="decaf"><input type="checkbox" checked={decaf} onChange={e=>D(e.target.checked)}/>디카페인 변경 <span>+500원</span></label>}
  <div className="flex subtotal"><b>수량 1잔</b><strong>{won(price)}</strong></div>
  <button className="primary wide" onClick={()=>add({id:d.id,temp,size,decaf,qty:1,price})}>{edit?'옵션 변경하기':current?'이 음료로 변경하기':'내 주문에 담기'}</button>
 </div>
}
function EmptyCup(){
 return <svg viewBox="0 0 120 100" width="103" height="88" fill="none" aria-hidden="true">
  <ellipse cx="60" cy="89" rx="43" ry="4" fill="#efedea"/>
  <g stroke="#bfb5a9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <path d="M54 16C48 11 58 8 54 3M65 18C59 13 69 10 65 6" stroke="#d2c7bb"/>
  <path d="M36 32l6 51q1 5 18 5t18-5l6-51" fill="white"/>
  <path d="M36 26l3-5h42l3 5m-51 1h54v7H33z" fill="#eee7de"/>
  <path d="M36 44q24 3 48 0l-3 24q-21 3-42 0z" fill="#f6f0e8"/>
  <path d="M51 53l5 3 4-5 4 5 5-3-2 8H53z" fill="#cb2848" stroke="none"/>
  <g transform="rotate(-28 28 83)"><ellipse cx="28" cy="83" rx="8" ry="5" fill="#e4d6c5"/><path d="M21 83c5 3 9-3 14 0"/></g>
  <path d="M91 72c4-10 15 0 8 7s-11 1-8-7zm2 8c1-5 5-5 5-10" fill="#eee4d7"/>
  <path d="M24 44h-7m10-8-5-5m73 15 6-3m-4 12h7" stroke="#dbcdbd"/>
  </g></svg>
}
function MyOrder({order:o,open,cancel}:{order:Order,open:boolean,cancel:()=>void}){
 return <article className="mine">
  <div className="flex"><b>{o.name} 님</b><span className={'tag '+(o.confirmed?'ok':'')}>{o.confirmed?'확인 완료':'확인 대기'}</span></div>
  {o.items.map((i,index)=><div key={index}><div>{nameOf(i)} · {i.qty}잔</div><small>{options(i)}</small></div>)}
  <div className="flex"><strong>{won(total(o.items))}</strong>{open&&!o.confirmed&&<button className="textBtn" onClick={cancel}>주문 취소</button>}</div>
 </article>
}

function Ordering({data,send,busy,ready,notify}:{data:State,send:Action,busy:boolean,ready:boolean,notify:(m:string)=>void}){
 const menu=getMenu(data.changes)
 const [category,C]=useState(0), [query,F]=useState(''),[name,N]=useState(''),[choice,setChoice]=useState<Choice|null>(null)
 const [selection,V]=useState<Drink|null>(null),[success,U]=useState<Order|null>(null),[cancel,A]=useState<Order|null>(null)
 const [showQR,setQR]=useState(false)
 useEffect(()=>{if(new URLSearchParams(window.location.search).get('qr')==='1')setQR(true)},[])
 const [drawer,W]=useState(false),[missing,M]=useState(false)
 const nameRef=useRef<HTMLInputElement>(null),id=useRef(''),round=useRef(0)
 const shown=menu.filter(d=>d.on&&(!category||category===d.group)&&normalize(d.name).includes(normalize(query)))
 const selected=menu.find(d=>d.id===choice?.id)
 const qty=choice?1:0
 useEffect(()=>{if(ready&&round.current&&round.current!==data.round){setChoice(null);V(null);U(null);id.current='';notify('새 주문 조사가 시작되었습니다.')}if(ready)round.current=data.round},[ready,data.round])
 function replace(next:Choice|null){
  id.current=''
  setChoice(next)
 }
 function add(item:Choice){
  replace(item)
  V(null)
  notify(choice?'선택한 음료를 변경했습니다.':nameOf(item)+' 1잔을 담았습니다.')
 }
 function start(d:Drink){
  if(!data.open)return notify('주문 접수가 마감되었습니다.')
  V(d)
 }
 async function submit(){
  if(!data.open||busy)return
  if(!name.trim()){M(true);nameRef.current?.focus();return}
  if(!choice){W(false);notify('메뉴에서 음료를 먼저 담아 주세요.');return}
  if(!isCurrent(choice,menu))return notify('판매가 변경된 메뉴를 삭제한 뒤 다시 담아 주세요.')
  if(!id.current)id.current=crypto.randomUUID()
  const order={id:id.current,name:name.trim(),items:[choice]}
  if(await send({action:'place',...order})){
   U({...order,created:Date.now(),mine:true,confirmed:false});replace(null);W(false)
  }
 }
 const basket=<>
   <div className="flex cartTitle"><h2><ShoppingBag size={23}/>내 주문</h2></div>
   <label className="name">주문자 이름 <em>*</em><span className={'nameInput'+(missing?' invalid':'')}><UserRound size={20}/><input ref={nameRef} type="text" placeholder="이름을 입력해 주세요" value={name} onChange={e=>{N(e.target.value);M(false);id.current=''}} maxLength={24} autoComplete="name" aria-invalid={missing}/></span></label>
   {missing&&<div className="error">주문자 이름을 입력해 주세요.</div>}
   {!choice||!selected?<div className="empty"><EmptyCup/><p>담은 음료가 없어요</p><span>음료는 한 번에 한 잔만 주문할 수 있어요.</span></div>:
   <div className="cartList"><div className="line">
    <div className="flex"><b>{selected.name}</b><button className="icon" aria-label={selected.name+' 삭제'} onClick={()=>replace(null)}><X size={18}/></button></div>
    {isCurrent(choice,menu)?<div className="opts">{options(choice)}<button className="textBtn" onClick={()=>start(selected)}>옵션 변경</button></div>:<p className="error">판매 정보 변경 · 삭제 후 다시 담아 주세요.</p>}
   </div></div>}
   <div className="flex amount"><b>총 <span>{qty}</span>잔</b><strong>{won(choice?.price??0)}</strong></div>
   <button className="primary wide" onClick={submit} disabled={!ready||busy||!data.open}>{busy?'제출 중…':data.open?'주문 제출하기':'주문 마감'}</button>
   {!!data.orders.length&&<div className="myHistory"><h3><ReceiptText size={19}/>내 제출 내역</h3>{data.orders.map(o=><MyOrder key={o.id} order={o} open={data.open} cancel={()=>A(o)}/>)}</div>}
 </>
 return <>
  <div className="hero"><div className="heroTools"><Status open={data.open}/><button className="shareQR" aria-expanded={showQR} onClick={()=>setQR(!showQR)}><QrCode size={16}/>주문 QR</button></div><h1>하나금융연구소 커피 주문</h1><p>{data.open?'원하는 음료를 선택해 주세요.':'주문 접수가 마감되었습니다. 내 주문에서 제출 내역을 확인하세요.'}</p></div>
  <div className="layout">
   <section className="catalog">
    <div className="flex menuHeading"><h2>메뉴 선택</h2><Find value={query} set={F}/></div>
    <div className="filters">{groups.map((g,i)=><button key={i} aria-pressed={i===category} onClick={()=>C(i)}>{g}</button>)}</div>
    <div className="grid">{shown.map((d,n)=>{
     const added=choice?.id===d.id
     return <button key={d.id} aria-pressed={added} className={'drink'+(added?' chosen':'')} onClick={()=>start(d)}>
      <div className={'photo p'+d.id}>
       <div className="badges">{!!d.hot&&<span className="hot">HOT</span>}{!!d.ice&&<span className="ice">ICE</span>}</div>
       <img src={picture(d)} alt="" loading={n<6?'eager':'lazy'}/>
      </div>
      <div className="info"><div><b>{d.name}</b><span>{won(d.price)}</span></div><span className="plus">{added?<Check size={20}/>:<Plus size={20}/>}</span></div>
     </button>
    })}</div>
    {!shown.length&&<div className="noResults"><Search size={28}/>조건에 맞는 음료가 없습니다.<button className="textBtn" onClick={()=>{F('');C(0)}}>전체 메뉴 보기</button></div>}
   </section>
   <div className="sideOrder">
    {showQR&&<section className="qrCard panel">
     <div className="flex"><h2><QrCode size={20}/>주문 QR</h2><button aria-label="QR 닫기" className="icon" onClick={()=>setQR(false)}><X size={20}/></button></div>
     <img src={qrImage} width={235} height={235} alt="하나금융연구소 커피 주문 QR 코드"/>
     <p>휴대폰 카메라로 스캔해 주세요.</p>
     <a className="outline" href={qrImage} download="하나금융연구소-커피-주문-QR.png"><Download size={17}/>QR 저장</a>
    </section>}
    <aside className="cart">{!drawer&&basket}</aside>
   </div>
  </div>
  <div className="mobilebar"><button className="wide primary" onClick={()=>W(true)}><ShoppingBag size={20}/>내 주문 {qty}잔<span>{won(choice?.price??0)}</span></button></div>
  {drawer&&<Modal label="내 주문" close={()=>W(false)}><div className="drawer">{basket}</div></Modal>}
  {selection&&<Modal label="음료 선택" close={()=>V(null)}>
    <Details drink={selection} current={choice&&isCurrent(choice,menu)?choice:null} add={add}/>
  </Modal>}
  {success&&<Modal label="제출 완료" close={()=>U(null)}><div className="success"><span className="successIcon"><Check size={30}/></span><h2>주문을 제출했어요</h2>
   <p>단체 주문 담당자에게 전달됩니다.</p><MyOrder order={success} open={false} cancel={()=>{}}/><button className="primary wide" onClick={()=>U(null)}>확인</button></div></Modal>}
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
 const send:Action=async(payload,m)=>{
  if(busy)return false
  B(true)
  try{
   const res=await request(page,'?page='+page,{...payload,round:data.round})
   const r=await res.json() as {error:string}
   if(!res.ok){notify(r.error);await refresh();return false}
   if(m)notify(m)
   await refresh()
   return true
  }catch{notify('처리 결과를 확인할 수 없습니다. 제출 내역을 확인해 주세요.');return false}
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
