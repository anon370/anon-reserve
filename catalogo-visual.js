export const toCents=value=>Math.round(Number(value)*100);
export const depositCents=(base,percent)=>Math.floor((base*percent+50)/100);

export function serviceQuote(price, data){
  const total=toCents(price||0);
  const percent=data.payment_choice==='full'?100:Number(data.quoted_percent||0);
  const due=depositCents(total,percent);
  return {total,percent,due,balance:total-due};
}

export function img(src){if(typeof src!=='string'||!/^\.\/imagenes\/sabor-[0-3]\.webp$/.test(src)&&!(/^(https:\/\/|data:image\/jpeg;base64,)/i).test(src))return null;const n=document.createElement('img');n.alt='';n.loading='lazy';n.referrerPolicy='no-referrer';n.src=src;n.onerror=()=>n.remove();return n;}

export async function loadDemoPhotos(b){
   if(b.category==='ropa'&&b.name==='DEMO · Urban Style Boutique'){
     try{(await import('./fotos-boutique.js?v=reserva38')).demoPhotos(b)}catch{}
   }
}
