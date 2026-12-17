import {server} from './client'
export const groups = ['전체', '커피', '라떼', '아이스크림', '티 · 초콜릿', '에이드 · 주스', '프라페'] as const
// Price is the price of one drink in won. Both pictures refer to the official product catalog.
export type Drink = {id:string, name:string, group:number, price:number, hot:number, ice:number, large:number, decaf:boolean, original:boolean, seasonal:boolean, on:boolean}
function menu(id:string,name:string,group:number,price:number,hot:number,ice:number,large=0,decaf=false,original=false,seasonal=false):Drink{
 return {id,name,group,price,hot,ice,large,decaf,original,seasonal,on:price>0}
}
export const catalog=[
 menu("americano","아메리카노",1,4700,9,8,0,true),
 menu("latte","카페 라떼",2,5900,19,20,6700,true),
 menu("ice-cream","아이스크림 카페 라떼",3,7500,0,110,8300,true),
 menu("lungo","룽고",1,5300,7,5,6100),
 menu("vanilla","바닐라빈 카페 라떼",2,6500,27,28,7300,true),
 menu("matcha","제주 말차 라떼",4,6300,78,79,7100),
 menu("cold-brew","콜드브루",1,6000,0,38,6800,false,false,true),
 menu("espresso","에스프레소",1,4400,11,0,0,false,true),
 menu("ristretto","리스트레토",1,4400,10,0,0,false,true),
 menu("macchiato","에스프레소 마키아토",1,4400,12,0,0,false,true),
 menu("con-panna","초콜릿 에스프레소 콘 파나",1,4900,13,0,0,false,true),
 menu("flat-white","플랫 화이트",2,5900,25,26,0,true,true),
 menu("cappuccino","카푸치노",2,5900,37,0,6700,true),
 menu("lactose-free","락토프리 카페 라떼",2,5900,21,22,6700,true),
 menu("oat","카페 오트",2,5900,23,24,6700,true),
 menu("spanish","스페니쉬 카페 라떼 (연유)",2,6300,30,32,7100,true),
 menu("cinnamon","시나몬 카페 라떼",2,6500,29,31,7300,true),
 menu("caramel","카라멜 마키아토",2,6500,33,34,7300,true),
 menu("mocha","카페 모카",2,6500,35,36,7300),
 menu("matcha-coffee","제주 말차 카페 라떼",2,6900,17,18,7700),
 menu("cold-brew-latte","콜드브루 라떼",2,7000,0,39,7800,false,false,true),
 menu("sesame","흑임자 카페 라떼",2,6900,16,15,7700,false,false,true),
 menu("choco-cream","초콜릿 아이스크림 라떼",3,7800,0,109,8600),
 menu("matcha-cream","제주 말차 아이스크림 라떼",3,7900,0,111,8700),
 menu("darjeeling","샤인 다즐링 홍차",4,5500,99,98),
 menu("chamomile","로얄 캐모마일 허브차",4,5500,97,96),
 menu("crimson","크림슨 펀치 과일차",4,5500,95,94),
 menu("mint","쿨 민트 허브차",4,5500,92,91),
 menu("hallabong-tea","제주 한라봉 티",4,5900,93,0),
 menu("milk-chocolate","밀크 초콜릿",4,6300,100,101,7100),
 menu("chocolate","딥 초콜릿 라떼",4,6900,69,70,0,false,true),
 menu("lemon","제주 레몬 에이드",5,6500,0,87),
 menu("hallabong","제주 한라봉 에이드",5,6500,0,90),
 menu("peach","납작 복숭아 에이드",5,6900,0,86),
 menu("kale","샤인머스캣 케일 주스",5,6900,0,83),
 menu("beet","비트 사과 주스",5,6900,0,82),
 menu("frappe-coffee","커피칩 라떼 프라페",6,6900,0,74),
 menu("frappe-choco","더블 초콜릿 프라페",6,6900,0,71),
 menu("frappe-matcha","제주 말차 라떼 프라페",6,6900,0,72),
 menu("frappe-mango","망고 파인애플 프라페",6,6900,0,73),
 menu("berry","설향 딸기 라떼",2,0,0,63,0,false,false,true),
 menu("jasmine","자스민폼 딸기 라떼",2,0,0,62,0,false,false,true),
 menu("berry-ice","설향 딸기 아이스크림 라떼",3,0,0,103,0,false,false,true),
 menu("berry-juice","설향 생딸기 주스",5,0,0,64,0,false,false,true),
 menu("berry-choco","스트로베리 딥 초콜릿 라떼",4,0,68,67,0,false,false,true),
]
export type Changes=Record<string,Pick<Drink,'price'|'large'|'on'>>
export function getMenu(changes:Changes){return catalog.map(d=>({...d,...changes[d.id]}))}
export type Temp='HOT'|'ICE'
export type Choice={id:string, temp:Temp, size:'S'|'G'|'O', decaf:boolean, qty:number, price:number}
export type Order={id:string, name:string, created:number, confirmed:boolean, mine:boolean, items:Choice[]}
export type Page='order'|'review'|'admin'
export type State={role:'admin'|'reviewer'|'customer',open:boolean,round:number,view:number,orders:Order[],changes:Changes}
export const initial:State={role:'customer',open:true,round:1,view:1,orders:[],changes:{}}
export const won=(n:number)=>n.toLocaleString('ko-KR')+'원'
export const total=(items:Choice[])=>items.reduce((v,i)=>v+i.qty*i.price,0)
export const count=(items:Choice[])=>items.reduce((v,i)=>v+i.qty,0)
export function picture(d:Drink,temp?:Temp) {
 const hot=temp==='HOT'||(!temp&&['latte','lungo','flat-white'].includes(d.id))
 return server+'/drinks/'+((hot?d.hot:d.ice)||d.ice||d.hot)+'.webp'
}
export const nameOf=(i:Choice)=>catalog.find(x=>x.id===i.id)!.name
export const keyOf=(i:Choice)=>[i.id,i.temp,i.size,Number(i.decaf),i.price].join('-')
export const options=(i:Choice)=>i.temp+' · '+({S:'스탠다드',G:'그랜드',O:'오리지널'})[i.size]+(i.decaf?' · 디카페인':'')
export const getPrice=(d:Drink,size:Choice['size'],decaf:boolean)=>(size==='G'?d.large:d.price)+(decaf?500:0)
export const normalize=(s:string)=>s.toLowerCase().replace(/\s+/g,'')
export const isCurrent=(i:Choice,menu:Drink[])=>{
 const d=menu.find(d=>d.id===i.id)
 return !!(d?.on&&d.price&&(i.temp==='HOT'?d.hot:i.temp==='ICE'&&d.ice)&&(d.original?i.size==='O':(i.size==='S'||(i.size==='G'&&d.large)))&&typeof i.decaf==='boolean'&&(!i.decaf||d.decaf)&&i.qty===1&&getPrice(d,i.size,i.decaf)===i.price)
}
// Keep readable spacing for the receipt. The server ignores spaces when matching names.
export const cleanName=(value:string)=>value.normalize('NFKC').replace(/\p{Default_Ignorable_Code_Point}/gu,'').trim().replace(/\s+/g,' ')
