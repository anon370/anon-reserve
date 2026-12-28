// Shared by an individual storefront and the cross-store cart.
export const maxUnits=100, maxStores=20, maxLines=100;
export const validUnits=n=>Number.isSafeInteger(n)&&n>0&&n<=maxUnits;
const ordered=field=>(a,b)=>a[field]<b[field]?-1:a[field]>b[field]?1:0;
export const stockLimit=item=>Number.isSafeInteger(item?.available_units)
 ? Math.max(0,Math.min(maxUnits,item.available_units)) : maxUnits;
export const inStock=(item,quantity)=>validUnits(quantity)&&quantity<=stockLimit(item);
export function stockText(item){
 const n=item?.available_units;
 if(!Number.isSafeInteger(n))return '';
 return n<=0?'Agotado':n===1?'Última unidad':n<=3?'Últimas '+n+' unidades':'Disponible';
}

function normalize(orders){
 return orders.map(({business_id,quoted,items})=>({
   business_id,quoted,items:items.map(({key,quantity})=>({key,quantity})).sort(ordered('key'))
 })).sort(ordered('business_id'));
}

// Version 41 stored a single pending attempt per country. Keep it on upgrade.
const key=country=>'anon-reserva:confirmacion:'+country;
function pending(country,storage){
 const saved=JSON.parse(storage.getItem(key(country))||'[]');
 if(Array.isArray(saved))return saved;
 if(saved?.signature&&saved.request_id)return [saved];
 throw Error('Revisa la confirmación pendiente.');
}
function forget(country,id,storage){
 const remaining=pending(country,storage).filter(p=>p.request_id!==id);
 if(remaining.length)storage.setItem(key(country),JSON.stringify(remaining));
 else storage.removeItem(key(country));
}
export function hasPending(country,bid,storage=sessionStorage){
 return pending(country,storage).some(p=>JSON.parse(p.signature).some(g=>g.business_id===bid));
}
function confirmation(result,country,groups,total,request_id,storage){
 if(result.simulated!==true||result.country!==country||result.total!==total||
    !Array.isArray(result.orders)||result.orders.length!==groups.length||
    new Set(result.orders.map(o=>o.receipt)).size!==groups.length||
    !groups.every(g=>result.orders.some(o=>o.business_id===g.business_id&&o.total===g.quoted&&o.receipt)))
   throw Error('Falta confirmar el pago.');
 return {...result,finish:()=>forget(country,request_id,storage)};
}

// Read-only reconciliation also works when the last unit has already sold.
export async function recoverPayments(api,country,storage=sessionStorage){
 const confirmed=[];
 for(const {signature,request_id} of pending(country,storage)){
   const groups=JSON.parse(signature);
   const result=await api('simulated-catalog/cart/status/','POST',{country,groups,request_id});
   if(result.confirmed===false)continue;
   const total=groups.reduce((n,g)=>n+g.quoted,0);
   confirmed.push({...confirmation(result,country,groups,total,request_id,storage),groups});
 }
 return confirmed;
}
export const sameGroup=(a,b)=>JSON.stringify(normalize([a]))===JSON.stringify(normalize([b]));

export async function checkoutProducts(api,country,orders,total,storage=sessionStorage){
 const groups=normalize(orders);
 if(!['DO','US'].includes(country)||!groups.length||groups.length>maxStores||
    new Set(groups.map(g=>g.business_id)).size!==groups.length||
    groups.reduce((n,g)=>n+g.items.length,0)>maxLines||
    !Number.isSafeInteger(total)||total!==groups.reduce((n,g)=>n+g.quoted,0)||
    groups.some(g=>!g.business_id||!Number.isSafeInteger(g.quoted)||g.quoted<=0||
       !g.items.length||new Set(g.items.map(i=>i.key)).size!==g.items.length||
       g.items.some(i=>typeof i.key!=='string'||!i.key||!validUnits(i.quantity))))
   throw Error('Revisa tu carrito.');
 const signature=JSON.stringify(groups);
 const attempts=pending(country,storage);
 const prior=attempts.find(p=>p.signature===signature);
 const request_id=prior?.request_id??crypto.randomUUID();
 if(!prior){
   attempts.push({signature,request_id});
   storage.setItem(key(country),JSON.stringify(attempts));
 }
 const result=await api('simulated-catalog/cart/checkout/','POST',{country,groups,request_id});
 return confirmation(result,country,groups,total,request_id,storage);
}
