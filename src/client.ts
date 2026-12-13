// Defined only when building the public GitHub Pages client.
declare const COFFEE_SERVER:string
export const server=typeof COFFEE_SERVER==='string'?COFFEE_SERVER:''
export const home=server?'./':'/'
export const qrImage=home+'coffee-qr.png?v=github'
let sessionKey=''
function browserKey(){
 if(sessionKey)return sessionKey
 const name='hanaif-coffee.order-key.v1'
 try{
  const saved=localStorage.getItem(name)
  if(saved&&/^[a-f0-9]{64}$/.test(saved))return sessionKey=saved
 }catch{}
 sessionKey=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
 try{localStorage.setItem(name,sessionKey)}catch{}
 return sessionKey
}
export function request(page:string,params:string,body?:object){
 const headers=new Headers()
 if(page==='order')headers.set('X-Coffee-Key',browserKey())
 if(body)headers.set('Content-Type','application/json')
 return fetch(server+'/api/orders'+params,{
  method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store',headers,
  credentials:server?'omit':'same-origin',referrerPolicy:'no-referrer'
 })
}
