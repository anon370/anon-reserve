// Read only. Never resubmit a payment or clear another device's basket.
export function bindReceipts(panel, load){
 const output=panel.querySelector('div');
 let generation=0;
 function clear(){
   generation++;
   output.replaceChildren();
 }
 panel.ontoggle=async()=>{
   clear();
   if(!panel.open)return;
   const id=generation;
   output.textContent='Buscando tus recibos…';
   try{
     const data=await load();
     if(id!==generation)return;
     if(data.simulated!==true||!Array.isArray(data.receipts))throw Error();
     const fragment=document.createDocumentFragment();
     const label=document.createElement('p');
     label.textContent=data.receipts.length?'Últimos 25 recibos simulados por negocio. Importes originales, antes de posibles reembolsos.':'No encontramos recibos simulados en esta cuenta.';
     fragment.append(label);
     for(const r of data.receipts){
       if(!['USD','DOP'].includes(r.currency)||!Number.isSafeInteger(r.total))throw Error();
       const box=document.createElement('article'),info=document.createElement('small');
       box.textContent=r.merchant+' · '+new Intl.NumberFormat('es-DO',{style:'currency',currency:r.currency,currencyDisplay:'code'}).format(r.total/100);
       info.textContent='Recibo #'+r.receipt+' · '+new Date(r.created).toLocaleString('es-DO');
       box.append(info);fragment.append(box);
     }
     output.replaceChildren(fragment);
   }catch(e){
     if(id!==generation)return;
     output.textContent='No se pudo consultar el historial. Comprueba tu sesión antes de volver a pagar.';
     if(e.status===401){
       const link=document.createElement('a');
       link.href='./citas.html?vista=perfil';link.textContent=' Iniciar sesión';output.append(link);
     }
   }
 };
 const reset=()=>{clear();panel.open=false;};
 window.addEventListener('pagehide',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
}
