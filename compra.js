// Shared by an individual storefront and the cross-store cart.
export const maxUnits=100, maxStores=20, maxLines=100;
export const validUnits=n=>Number.isSafeInteger(n)&&n>0&&n<=maxUnits;
const ordered=field=>(a,b)=>a[field]<b[field]?-1:a[field]>b[field]?1:0;
export async function checkoutProducts(api,country,orders,total,storage=sessionStorage){
 const groups=orders.map(({business_id,quoted,items})=>({
   business_id,quoted,items:items.map(({key,quantity})=>({key,quantity})).sort(ordered('key'))
 })).sort(ordered('business_id'));
 if(!['DO','US'].includes(country)||!groups.length||groups.length>maxStores||
    new Set(groups.map(g=>g.business_id)).size!==groups.length||
    groups.reduce((n,g)=>n+g.items.length,0)>maxLines||
    !Number.isSafeInteger(total)||total!==groups.reduce((n,g)=>n+g.quoted,0)||
    groups.some(g=>!g.business_id||!Number.isSafeInteger(g.quoted)||g.quoted<=0||
       !g.items.length||new Set(g.items.map(i=>i.key)).size!==g.items.length||
       g.items.some(i=>typeof i.key!=='string'||!i.key||!validUnits(i.quantity))))
   throw Error('Revisa tu carrito.');
 const signature=JSON.stringify(groups);
 const token='anon-reserva:confirmacion:'+country;
 const previous=JSON.parse(storage.getItem(token)||'null');
 const request_id=previous?.signature===signature?previous.request_id:crypto.randomUUID();
 const attempt=JSON.stringify({signature,request_id});
 storage.setItem(token,attempt);
 const result=await api('simulated-catalog/cart/checkout/','POST',{country,groups,request_id});
 if(result.simulated!==true||result.country!==country||result.total!==total||
    !Array.isArray(result.orders)||result.orders.length!==groups.length||
    new Set(result.orders.map(o=>o.receipt)).size!==groups.length||
    !groups.every(g=>result.orders.some(o=>o.business_id===g.business_id&&o.total===g.quoted&&o.receipt)))
   throw Error('Falta confirmar el pago.');
 return {...result,finish(){
   if(storage.getItem(token)===attempt)storage.removeItem(token);
 }};
}
