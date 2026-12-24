// Keep the existing per-shop format, including clothing variants.
const prefix='anon-reserva:carrito:';
export function productKeys(catalog,clothing){
 const keys=new Map(), occurrences=new Map();
 for(const item of catalog){
   const fields=[item.id||'',item.category||'General',item.name,item.unit||''];
   if(clothing && (item.color || item.size))fields.push(item.color||'',item.size||'');
   const identity=JSON.stringify(fields);
   const ordinal=occurrences.get(identity)||0;
   keys.set(item,JSON.stringify([identity,ordinal]));
   occurrences.set(identity,ordinal+1);
 }
 return keys;
}
export function baskets(){
 const result=[];
 try{
   for(const key of Object.keys(sessionStorage).sort()){
     if(!key.startsWith(prefix))continue;
     try{
       const [type,id]=JSON.parse(key.slice(prefix.length));
       if(type!=='negocio'||!/^[-a-z0-9]+$/i.test(id))continue;
       const rows=new Map(JSON.parse(sessionStorage.getItem(key)));
       if(rows.size)result.push({key,id,rows});
     }catch{}
   }
 }catch{}
 return result;
}
export function badge(){
 const el=document.querySelector('#cart-count');
 if(!el)return;
 let count=0;
 for(const shop of baskets())for(const n of shop.rows.values())if(Number.isSafeInteger(n)&&n>0)count+=n;
 el.textContent=count?(count>99?'99+':String(count)):'';
}
badge();
addEventListener('pageshow',badge);
