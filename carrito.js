import {money} from './servicio-visual.js?v=reserva20';
import {img,loadDemoPhotos,toCents} from './catalogo-visual.js?v=reserva43';
import {checkoutProducts,validUnits,maxStores,maxLines,inStock,stockText,stockLimit,hasPending,recoverPayments,sameGroup} from './compra.js?v=reserva42';
import {baskets,productKeys} from './cesta.js?v=reserva36';

const base='https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/';
const shops=document.querySelector('#shops'),footer=document.querySelector('footer');
const status=document.querySelector('#status'),pay=document.querySelector('#pay');
const receipts=document.querySelector('#receipts');
import {bindReceipts} from './recibos.js?v=reserva46';
bindReceipts(document.querySelector('#history'),async()=>{
 const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
 return api('simulated-catalog/cart/receipts/');
});
const carts=baskets();
const price=(country,cents)=>money(cents/100,country);
const subtotal=c=>c.lines.reduce((sum,l)=>sum+l.unit*l.quantity,0);
function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!=null)n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function link(text,url){
 const a=el('a',text);a.href=url;return a;
}
function button(text,action,cls){
 const b=el('button',text,cls);b.onclick=action;return b;
}
async function load(c){
 try{
   const res=await fetch(base+'catalog/'+encodeURIComponent(c.id)+'/',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
   if(!res.ok)throw Error();
   const b=await res.json();
   await loadDemoPhotos(b);
   if(b.id!==c.id||!['US','DO'].includes(b.country))throw Error();
   c.name=b.name;c.country=b.country;c.category=b.category;
   if(['barberia','salon','mixto'].includes(b.category)||!b.simulated_catalog_payments||
     JSON.parse(sessionStorage.getItem('anon-reserva:mesa:'+c.id)||'{}')?.group){
     c.separate=true;return;
   }
   const menu=new Map();
   for(const [item,key] of productKeys([...(b.products||[]),...(b.listing?.drinks||[])],b.category==='ropa'))menu.set(key,item);
   c.lines=Array.from(c.rows,([key,quantity])=>{
     const item=menu.get(key),unit=toCents(item?.price);
     const valid=item?.simulation_key&&Number.isSafeInteger(unit)&&unit>0&&validUnits(quantity);
     return {key,quantity,item,unit,valid};
   });
 }catch{c.error=true}
}
function finishReview(c){
 for(const result of c.recovered||[]){
   if(!carts.some(shop=>shop.review&&shop.recovered?.includes(result)))result.finish();
 }
}
function change(c,key,n){
 const rows=new Map(c.rows);
 if(key===null)rows.clear();
 else if(n)rows.set(key,n);
 else rows.delete(key);
 try{
   if(rows.size)sessionStorage.setItem(c.key,JSON.stringify([...rows]));
   else sessionStorage.removeItem(c.key);
 }catch{status.textContent='No se pudo guardar el cambio.';return}
 c.rows=rows;
 if(!rows.size){c.review=false;finishReview(c);}
 if(c.lines)c.lines=c.lines.filter(l=>rows.has(l.key)).map(l=>({...l,quantity:rows.get(l.key)}));
 render();
}
function card(c){
 const box=el('article');
 const title=el('h2');
 title.append(link(c.name||'Ver negocio','./ficha.html?negocio='+encodeURIComponent(c.id)));
 box.append(title);
 if(c.separate){box.append(el('p','Este pedido se confirma por separado en la ficha del negocio.'));return box}
 if(c.error){
   box.append(el('p','No pudimos consultar este catálogo.'),button('Reintentar',()=>location.reload()),button('Quitar pedido',()=>change(c,null,0),'remove'));
   return box;
 }
 if(['bebidas','ferreteria'].includes(c.category))box.append(el('small','Recogida en tienda'));
 for(const l of c.lines){
   const row=el('div',null,'row'),info=el('div',null,'info');
   const {item,quantity:q,key}=l;
   const photo=img(item?.photo);
   if(photo)row.append(photo);
   info.append(el('strong',item?.name||'Producto no disponible'));
   if(stockText(item))info.append(el('small',stockText(item)));
   if(l.valid&&!inStock(item,q)&&stockLimit(item))info.append(el('strong','Reduce la cantidad a '+stockLimit(item)+' o menos.'));
   const controls=el('div',null,'controls');
   if(l.valid){
     info.append(el('small',[item.color,item.size,price(c.country,l.unit)+' c/u'].filter(Boolean).join(' · ')));
     for(const [sign,delta,label] of [['−',-1,'Restar'],['+',1,'Sumar']]){
       const b=button(sign,()=>change(c,key,q+delta));
       b.setAttribute('aria-label',label+' una unidad de '+item.name);
       b.disabled=delta>0?!inStock(item,q+delta):q<=1||!stockLimit(item);
       controls.append(b);
       if(delta===-1)controls.append(el('span',q));
     }
   }else info.append(el('small','Quita este artículo y revisa el catálogo.'));
   controls.append(button('Quitar',()=>change(c,key,0),'remove'));
   info.append(controls);row.append(info);
   if(l.valid&&inStock(item,q))row.append(el('b',price(c.country,q*l.unit)));
   box.append(row);
 }
 if(c.lines.every(l=>l.valid&&inStock(l.item,l.quantity))){
   const sum=el('div','Subtotal','sum');sum.append(el('strong',price(c.country,subtotal(c))));box.append(sum);
 }
 return box;
}
function render(){
 shops.replaceChildren();pay.replaceChildren();status.replaceChildren();footer.hidden=true;
 const active=carts.filter(c=>c.rows.size);
 if(!active.length){
   if(!receipts.children.length)shops.append(el('p','Tu carrito está vacío. Agrega productos de distintos negocios para pagarlos juntos.'));
   shops.append(link('Explorar negocios','./?vista=catalogo'));return;
 }
 const orders=active.filter(c=>!c.separate);
 const countries=[...new Set(orders.map(c=>c.country))];
 if(countries.length>1&&!orders.some(c=>c.error))shops.append(el('p','Los pesos y los dólares se pagan por separado.'));
 for(const c of active)shops.append(card(c));
 if(!orders.length)return;
 if(orders.some(c=>c.review)){
   for(const c of orders.filter(c=>c.review)){
     const row=el('p','Ya hay un pago confirmado en '+c.name+'. ');
     row.append(button('Confirmo que este es otro pedido',()=>{c.review=false;finishReview(c);render()}),
       button('Quitar pedido',()=>change(c,null,0),'remove'));
     status.append(row);
   }
   footer.hidden=false;
   return;
 }
 footer.hidden=false;
 if(orders.some(c=>c.error||c.lines.some(l=>!l.valid||!inStock(l.item,l.quantity)))){status.textContent='Revisa los artículos pendientes antes de pagar.';return}
 for(const country of countries){
   const group=orders.filter(c=>c.country===country);
   const total=group.reduce((sum,c)=>sum+subtotal(c),0);
   if(group.length>maxStores||group.reduce((n,c)=>n+c.lines.length,0)>maxLines){
     status.textContent='Por moneda se admiten hasta 20 negocios y 100 productos distintos.';continue;
   }
   pay.append(button('Pagar '+price(country,total)+' · Simulado',()=>confirmCart(country,group,total),'primary'));
 }
}
function toGroup(c){
 return {business_id:c.id,quoted:subtotal(c),items:c.lines.map(l=>({key:l.item.simulation_key,quantity:l.quantity}))};
}
async function reconcile(){
 const countries=[...new Set(carts.filter(c=>c.country&&hasPending(c.country,c.id)).map(c=>c.country))];
 if(!countries.length)return;
 const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
 if(!(await api('auth/session/')).authenticated)throw Error();
 for(const country of countries){
   for(const result of await recoverPayments(api,country)){
     const box=el('article');
     box.append(el('h2','Pago simulado ya confirmado'),el('p','Total pagado · '+price(country,result.total)));
     for(const g of result.groups){
       const c=carts.find(c=>c.id===g.business_id);
       const order=result.orders.find(o=>o.business_id===g.business_id);
       box.append(el('p',(c?.name||'Pedido')+' · '+price(country,order.total)+' · Recibo #'+order.receipt));
       if(!c?.rows.size)continue;
       if(c.lines?.every(l=>l.valid)&&sameGroup(g,toGroup(c))){
         sessionStorage.removeItem(c.key);c.rows.clear();
       }else{
         c.review=true;
         box.append(el('strong','Este carrito cambió. Revisa lo que ya pagaste antes de hacer otra compra.'));
       }
     }
     receipts.append(box);
     if(!result.groups.some(g=>carts.some(c=>c.id===g.business_id&&c.review)))result.finish();
     else {
       for(const g of result.groups){
         const c=carts.find(c=>c.id===g.business_id&&c.review);
         if(c)(c.recovered??=[]).push(result);
       }
     }
   }
 }
}
async function confirmCart(country,group,total){
 if(footer.inert)return;
 footer.inert=shops.inert=true;
 status.textContent='Confirmando tu compra…';
 try{
   const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
   if(!(await api('auth/session/')).authenticated){
     status.replaceChildren(link('Inicia sesión y vuelve al carrito','./citas.html?vista=perfil'));return;
   }
   const groups=group.map(toGroup);
   const result=await checkoutProducts(api,country,groups,total);
   const box=el('article');
   box.append(el('h2','Pago simulado confirmado'),el('p','Total pagado · '+price(country,total)));
   for(const c of group){
     const order=result.orders.find(o=>o.business_id===c.id);
     box.append(el('p',c.name+' · '+price(country,order.total)),el('small','Recibo #'+order.receipt));
     sessionStorage.removeItem(c.key);c.rows.clear();
   }
   result.finish();
   receipts.append(box);render();scrollTo(0,0);
 }catch{
   pay.replaceChildren();
   status.replaceChildren('Conservamos tu carrito. ',link('Revisar pago y existencias','./carrito.html'));
 }finally{footer.inert=shops.inert=false}
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
Promise.all(carts.map(load)).then(reconcile).then(render).catch(()=>{
 shops.replaceChildren(el('p','Hay un pago pendiente de verificar. Conservamos tu carrito.'),
   link('Iniciar sesión','./citas.html?vista=perfil'),button('Volver a comprobar',()=>location.reload()));
});
