import {useState} from 'react'
import {Check, Download, RefreshCw, ChevronDown, Pencil, X, Plus, ClipboardList, Users, Settings2, Coffee, ReceiptText} from 'lucide-react'
import {type Drink, type Choice, type Order, count, total, getMenu, picture, groups, nameOf, keyOf, options, won, normalize} from './menu'
import {Find, Status, Modal, type StaffProps} from './coffee'
function time(t:number){return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(t))}
function download(list:Order[],round:number){
 const rows=[['주문자','메뉴','옵션','수량','단가','금액','확인 상태','신청 일시 (한국)'],...list.flatMap(o=>o.items.map(i=>[o.name,nameOf(i),options(i),i.qty,i.price,i.price*i.qty,o.confirmed?'확인 완료':'확인 대기',time(o.created)]))]
 const csv=rows.map(row=>row.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}))
 const a=document.createElement('a');a.href=url;a.download='청라HQ점-'+round+'차-주문.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function Stats({orders}:{orders:Order[]}){
 const items=orders.flatMap(o=>o.items)
 return <div className="stats">
  <div><Users/><span>제출 건수</span><b>{orders.length}건</b></div><div><Coffee/><span>총 음료</span><b>{count(items)}잔</b></div>
  <div><ReceiptText/><span>예상 금액</span><b>{won(total(items))}</b></div><div><ClipboardList/><span>확인 대기</span><b>{orders.filter(o=>!o.confirmed).length}건</b></div>
 </div>
}
export function Review({data,send,busy,refresh,selectRound}:StaffProps&{selectRound:(n:number)=>void}){
 const [query,Q]=useState(''),[byDrink,G]=useState(false),[pending,P]=useState(false),[loading,L]=useState(false)
 const list=data.orders.filter(o=>(!pending||!o.confirmed)&&normalize([o.name,...o.items.map(i=>nameOf(i)+' '+options(i))].join(' ')).includes(normalize(query)))
 const summary=new Map<string,Choice>()
 list.flatMap(o=>o.items).forEach(i=>{const k=keyOf(i);summary.set(k,{...i,qty:(summary.get(k)?.qty||0)+i.qty})})
 const active=data.round===data.view
 return <section className="staff">
  <div className="staffHeader"><h1>주문 확인</h1><Status open={active&&data.open}/><div className="push">
   <div className="select"><select aria-label="조사 회차" value={active?0:data.view} onChange={e=>selectRound(+e.target.value)}>
    <option value={0}>{data.round}차 조사</option>{Array.from({length:data.round-1},(_,j)=><option key={j} value={data.round-j-1}>{data.round-j-1}차 조사</option>)}</select><ChevronDown size={16}/></div>
   <button className="outline" onClick={async()=>{L(true);await refresh();setTimeout(()=>L(false),420)}} aria-label="새로고침"><RefreshCw size={18} className={loading?'spin':''}/></button>
   <button className="dark" onClick={()=>download(list,data.view)} disabled={!list.length}><Download size={17}/>CSV 저장</button></div></div>
  <Stats orders={data.orders}/>
  <div className="panel">
   <div className="toolbar"><div className="tabs"><button aria-pressed={!byDrink} onClick={()=>G(false)}>주문자별</button><button aria-pressed={byDrink} onClick={()=>G(true)}>메뉴별 집계</button></div>
    <label className="checkbox"><input type="checkbox" checked={pending} onChange={e=>P(e.target.checked)}/>확인 대기만</label>
    <Find value={query} set={Q} placeholder="이름 또는 메뉴 검색"/>
   </div>
   {!list.length?<div className="noResults"><ClipboardList size={35}/>{data.orders.length?'조건에 맞는 주문이 없습니다.':'아직 제출된 주문이 없습니다.'}</div>:
    byDrink?<><div className="summaryHead flex"><b>음료와 옵션</b><b>총 {count([...summary.values()])}잔</b></div>{[...summary].sort((a,b)=>b[1].qty-a[1].qty).map(([k,i])=>
    <div className="reviewLine" key={k}><div className="grow"><b>{nameOf(i)}</b><small>{options(i)}</small></div><b>{i.qty}잔</b><strong>{won(i.qty*i.price)}</strong></div>)}</>:
    list.map(o=><article key={o.id} className="reviewOrder"><div><b>{o.name}</b><small>{time(o.created)}</small></div>
     <div>{o.items.map((i,n)=><div className="reviewItem" key={n}><div>{nameOf(i)}<small>{options(i)}</small></div><b>{i.qty}잔</b></div>)}</div>
     <strong>{won(total(o.items))}</strong>
     <button disabled={!active||busy} onClick={()=>send({action:'confirm',id:o.id,value:!o.confirmed},o.confirmed?'확인을 취소했습니다.':'주문을 확인했습니다.')} className={'confirm'+(o.confirmed?' done':'')} title={o.confirmed?'확인 취소':'주문 확인'}>{o.confirmed&&<Check size={15}/>}{o.confirmed?'확인 완료':'확인하기'}</button>
    </article>)}
  </div>
 </section>
}
export function Admin({data,busy,send}:StaffProps){
 const [query,Q]=useState(''),[email,E]=useState(''),[edit,V]=useState<Drink|null>(null),[confirm,C]=useState<'new'|'close'|null>(null)
 const reviewers=data.reviewers||[]
 const menu=getMenu(data.changes)
 const shown=menu.filter(d=>normalize(d.name+groups[d.group]).includes(normalize(query)))
 function save(d:Drink){return send({action:'menu',id:d.id,on:d.on,price:d.price,large:d.large},'메뉴 설정을 저장했습니다.')}
 return <section className="staff">
  <div className="staffHeader"><h1>관리자</h1><Status open={data.open}/></div>
  <div className="adminLayout">
   <div className="adminSide">
    <div className="panel"><h2><ClipboardList size={21}/>{data.round}차 주문 조사</h2>
    <p>제출 {data.orders.length}건 · 총 {count(data.orders.flatMap(o=>o.items))}잔</p>
    {data.open?<button className="dark wide" onClick={()=>C('close')}>주문 마감하기</button>:
      <><button className="outline wide" disabled={busy} onClick={()=>send({action:'open',value:true},'주문 접수를 다시 열었습니다.')}>접수 다시 열기</button>
      <button className="primary wide" onClick={()=>C('new')}>새 조사 시작</button></>}</div>
    <div className="panel"><h2><Users size={21}/>주문 확인자</h2><p>확인자의 ChatGPT 로그인 이메일을 등록하면 해당 계정으로 전체 주문을 확인할 수 있습니다.</p>
     <form className="email" onSubmit={async e=>{e.preventDefault();if(await send({action:'reviewers',emails:[...reviewers,email.trim()]},'확인자 권한을 저장했습니다.'))E('')}}>
      <input type="email" aria-label="확인자 이메일" required value={email} placeholder="이메일 주소" onChange={e=>E(e.target.value)}/><button className="dark" aria-label="확인자 추가" disabled={busy}><Plus size={19}/></button></form>
     {reviewers.map(r=><div className="emailRow flex" key={r}>{r}<button className="icon" disabled={busy} aria-label="확인자 삭제" onClick={()=>send({action:'reviewers',emails:reviewers.filter(e=>e!==r)},'확인자 권한을 해제했습니다.')}><X size={17}/></button></div>)}
    </div>
    <div className="reference"><b>메뉴 기준</b><p><a href="https://blog.naver.com/vkistv/224497409356" target="_blank" rel="noreferrer">청라HQ점 메뉴판</a>과 <a href="https://blog.naver.com/wowskyung/224490664502" target="_blank" rel="noreferrer">시즌 안내판</a>을 참고했습니다. 시즌 음료는 판매 여부와 가격을 확인해 주세요.</p></div>
   </div>
   <div className="panel manage">
    <div className="toolbar"><h2><Settings2 size={21}/>메뉴 관리 <small>{menu.filter(d=>d.on).length}종 판매 중</small></h2><Find value={query} set={Q}/></div>
    {!shown.length&&<div className="noResults">검색된 메뉴가 없습니다.</div>}
    {shown.map(d=><div className="manageRow" key={d.id}>
     <div className="thumb"><img src={picture(d)} alt=""/></div><div className="grow"><b>{d.name}</b><small>{groups[d.group]}{d.seasonal?' · 시즌':''}</small></div>
     <button className="priceEdit" onClick={()=>V(d)}>{d.price?won(d.price):'가격 등록'}<Pencil size={15}/></button>
     <button className="switch" aria-label={d.name+' 판매'} role="switch" aria-checked={d.on} disabled={busy} onClick={()=>d.price?save({...d,on:!d.on}):V(d)}><i/></button>
    </div>)}
   </div>
  </div>
  {confirm&&<Modal label="조사 설정" close={()=>C(null)}><h2>{confirm==='new'?'새 조사를 시작할까요?':'이번 주문을 마감할까요?'}</h2><p>{confirm==='new'?'기존 내역은 주문 확인에서 회차별로 조회할 수 있습니다. 메뉴 설정과 확인자 권한은 유지됩니다.':'마감 후에는 주문을 새로 제출하거나 취소할 수 없습니다. 관리자가 접수를 다시 열 수 있습니다.'}</p>
   <button className="primary wide" disabled={busy} onClick={async()=>{if(await send({action:confirm==='new'?'new':'open',value:false},'조사 상태를 변경했습니다.'))C(null)}}>{confirm==='new'?'새 조사 시작':'마감하기'}</button></Modal>}
  {edit&&<Modal label="가격 설정" close={()=>V(null)}><h2>{edit.name}</h2><p>변경 사항은 새 주문부터 적용됩니다.</p>
   <form className="priceForm" onSubmit={async e=>{e.preventDefault();if(await save({...edit,on:edit.on||!menu.find(d=>d.id===edit.id)?.price}))V(null)}}>
    <label>기본 가격 (원)<input type="number" required min="1" max="99999" value={edit.price||''} onChange={e=>V({...edit,price:+e.target.value})}/></label>
    {!edit.original&&<label>그랜드 가격 (원)<input type="number" min={edit.price||1} max="99999" placeholder="미입력 시 기본 사이즈만 판매" value={edit.large||''} onChange={e=>V({...edit,large:+e.target.value})}/></label>}
    <button className="primary wide" disabled={busy}>{menu.find(d=>d.id===edit.id)?.price?'가격 저장':'가격 등록 및 판매 시작'}</button></form>
  </Modal>}
 </section>
}
