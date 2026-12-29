import {toCents,depositCents} from './catalogo-visual.js?v=reserva43';
import {inStock} from './compra.js?v=reserva42';
import {money} from './servicio-visual.js';

export function tableCart({business:b, panel, foot, basket, saveBasket, read, modal, summary, node, button, img, chooseTables, seeProducts}) {
  const format=cents=>money(cents/100,b.country);
  const storage='anon-reserva:mesa:'+b.id;
  const stamp=new Intl.DateTimeFormat('es',{timeZone:b.timezone,hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  const iso=new Intl.DateTimeFormat('en-CA',{timeZone:b.timezone,year:'numeric',month:'2-digit',day:'2-digit'});
  const day=node('input');day.type='date';day.min=iso.format(new Date());day.value=day.min;
  const dayLabel=node('label','Fecha · '+b.city);dayLabel.append(day);
  const time=node('select');time.setAttribute('aria-label','Horario de la mesa');
  const status=node('p','Elige una fecha.','sub'), cards=node('div',null,'service-list');
  panel.append(dayLabel,time,status,cards,button('Ver productos',seeProducts,'more'));
  let seq=0, data, pick, saved={}, display=false, busy=false;
  try{saved=JSON.parse(sessionStorage.getItem(storage)||'{}')||{};}catch{}
  if(saved.day && saved.day>=day.min)day.value=saved.day;
  function remember(){
    Object.assign(saved,{day:day.value,start:time.value,group:pick?.id||''});
    try{sessionStorage.setItem(storage,JSON.stringify(saved));}catch{}
  }
  const hasPrice=item=>item.price!=null && item.price!=="" && Number.isFinite(Number(item.price));
  function sums(){
    const base=toCents(pick?.price||0);
    const percent=b.deposit_percent||0;
    const minimum=depositCents(base,percent);
    const choices=b.allow_full_payment && b.test_checkout && minimum>0 && minimum<base;
    const full=Boolean(choices && saved.full && saved.group===pick.id);
    const deposit=full?base:minimum;
    const products=[...basket].reduce((sum,[item,qty])=>sum+toCents(item.price)*qty,0);
    const priced=[...basket.keys()].every(hasPrice);
    return {minimum,choices,full,priced,base,percent,deposit,products,due:deposit+products};
  }
  function updateFooter(){
    if(!display)return;
    foot.replaceChildren();foot.hidden=false;
    if(!pick){
      if(basket.size)foot.append(node('span',sums().priced?'Productos · '+format(sums().products):'Productos · Precio por consultar','action-label'));
      foot.append(button('Elegir mesa',()=>{chooseTables();day.focus();},'cta'));return;
    }
    const {due,priced}=sums();
    foot.append(node('span',priced?pick.name+' · '+format(due)+' ahora':pick.name+' · Precio por consultar','action-label'),button('Ver carrito',checkout,'cta'));
  }
  function draw(){
    const slot=data?.times.find(t=>t.start===time.value);
    pick=data?.groups.find(g=>g.id===saved.group && slot?.free[g.id]>0);
    cards.replaceChildren();time.hidden=!data?.times.length;
    if(!slot){status.textContent='Sin horarios de reserva para este día.';remember();updateFooter();return;}
    const available=Object.values(slot.free).some(Boolean);
    status.textContent=available?'Duración de mesa: '+data.duration+' min':'Ninguna mesa disponible para este horario.';
    for(const group of data.groups){
      const free=slot.free[group.id],tile=button('',()=>{if(saved.group!==group.id)saved.full=false;saved.group=group.id;draw();},'service-row');
      tile.setAttribute('aria-pressed',String(group.id===pick?.id));tile.disabled=!free;
      const body=node('span',null,'service-copy');
      body.append(node('strong',group.name),node('small',free?free+' disponible'+(free===1?'':'s'):'Mesa no disponible'));
      const photoIndex=group.photo_key?(b.table_photo_keys||[]).indexOf(group.photo_key):-1;
      const photo=img(b.business_photos?.[photoIndex]?.src);
      if(photo){photo.className="service-photo";tile.append(photo);}
      tile.append(body,node('span',money(group.price,b.country),'service-price'));cards.append(tile);
    }
    remember();updateFooter();
  }
  async function load(){
    const n=++seq;pick=null;data=null;time.replaceChildren();cards.replaceChildren();status.textContent='Consultando disponibilidad…';updateFooter();
    try{
      const result=await read('catalog/'+b.id+'/tables/?date='+encodeURIComponent(day.value));
      if(seq!==n)return;
      data=result;
      for(const slot of data.times)time.add(new Option(stamp.format(new Date(slot.start)),slot.start));
      if(data.times.some(t=>t.start===saved.start))time.value=saved.start;
      draw();
    }catch(error){if(seq===n)status.textContent=error.message;}
  }
  function checkout(){
    if(!pick){chooseTables();return;}
    const {base,percent,deposit,due,priced,minimum,choices,full}=sums();
    const lines=[];
    const date=new Date(time.value);
    const local=opts=>new Intl.DateTimeFormat('es-DO',{timeZone:b.timezone,...opts}).format(date);
    const when=local({weekday:'short',day:'numeric',month:'short',year:'numeric'});
    const hour=local({hour:'numeric',minute:'2-digit',hour12:true});
    const table=node('section',null,'order-table');
    table.append(node('strong',pick.name),node('strong',format(base)),
      node('span',when.charAt(0).toUpperCase()+when.slice(1)+' · '+hour),
      button('Cambiar mesa',()=>{document.querySelector('#details').close();chooseTables();},'order-link'));
    lines.push(table);
    if(choices){
      const group=node('fieldset',null,'order-choices');
      group.append(node('legend','¿Cómo quieres pagar la mesa?'));
      for(const complete of [false,true]){
        const row=node('label'),radio=node('input');
        radio.type='radio';radio.name='table-payment';radio.checked=full===complete;
        radio.onchange=()=>{
          if(busy){radio.checked=false;return;}
          saved.full=complete;remember();updateFooter();checkout();
          document.querySelector('#detail-body input:checked')?.focus({preventScroll:true});
        };
        row.append(radio,node('span',complete?'Pago completo':'Anticipo del '+percent+' %'),
          node('strong',format(complete?base:minimum)));
        group.append(row);
      }
      lines.push(group);
    }else lines.push(node('p','Anticipo '+percent+' % · '+format(deposit)));
    if(b.simulated_catalog_payments && basket.size && [...basket.keys()].every(i=>i.simulation_key)){
      lines.push(button('Comprar solo los productos',()=>{
        saved.group='';draw();
        document.querySelector('#details').close();
        seeProducts();
      },'pill'));
    }
    const items=[];
    for(const [item,qty] of basket){
      items.push({key:item.cart_key,qty});
      const row=node('div',null,'order-item'),photo=img(item.photo);
      if(photo)row.append(photo);
      const desc=node('div');
      desc.append(node('strong',qty+' × '+item.name),button('Quitar',()=>{basket.delete(item);saveBasket();checkout();updateFooter();},'order-link'));
      if(!inStock(item,qty))desc.append(node('small',item.available_units?'Cantidad no disponible':'Agotado'));
      row.append(desc,node('strong',hasPrice(item)?money(Number(item.price)*qty,b.country):'Precio por consultar'));
      lines.push(row);
    }
    const totals=node('div',null,'order-totals');
    totals.append(node('span','Pendiente en el local'),node('span',format(base-deposit)),
      node('strong',priced?'Pagas ahora':'Total por confirmar'),node('strong',priced?format(due):''));
    lines.push(totals);
    const message=node('p');message.setAttribute('role','status');
    const confirm=button(due?((choices || b.simulated_catalog_payments)?'Continuar al pago simulado':'Continuar a Stripe de prueba'):'Reservar mesa',async()=>{
      if(busy)return;
      busy=true;confirm.disabled=true;
      const controls=document.querySelectorAll('#detail-body input[name="table-payment"],#detail-body button:not(:disabled)');
      controls.forEach(control=>control.disabled=true);
      let reservationId;
      try{
        const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
        const session=await api('auth/session/');
        if(!session.authenticated){
          location.assign('./citas.html?'+new URLSearchParams({paso:'mesa',negocio:b.id}));return;
        }
        const body={group:pick.id,start:time.value,items,quoted:due,price:base,percent};
        if(full)body.payment_choice="full";
        const fingerprint=JSON.stringify(body);
        if(saved.signature!==fingerprint){saved.signature=fingerprint;saved.attempt=crypto.randomUUID();remember();}
        const booking=await api('catalog/'+b.id+'/table-bookings/','POST',{...body,request_id:saved.attempt});
        reservationId=booking.id;
        if(booking.status==='cancelled'){saved.signature='';remember();throw Object.assign(Error('Esta reserva ha caducado. Elige la mesa de nuevo.'),{status:409});}
        if(due && (choices || b.simulated_catalog_payments)){
          location.assign('./citas.html?pago='+encodeURIComponent(booking.id));return;
        }
        if(due){
          const result=await api('bookings/'+booking.id+'/test-checkout/','POST',{});
          if(result.url){location.assign(result.url);return;}
        }
        location.assign('./citas.html?recibo='+encodeURIComponent(booking.id));
      }catch(error){
        message.textContent=error.message;
        if(reservationId){
          const link=node('a','Ver mi reserva');link.href='./citas.html?recibo='+encodeURIComponent(reservationId);
          message.append(' ',link);
        }
        if(error.status===409){
          saved.signature='';remember();await load();
          message.append(' ',button('Revisar disponibilidad',()=>{document.querySelector('#details').close();chooseTables();},'pill'));
          confirm.hidden=true;
        }
      }
      finally{controls.forEach(control=>control.disabled=false);busy=false;confirm.disabled=false;}
    },'cta');
    if(due && !b.test_checkout){confirm.disabled=true;message.textContent='El pago en línea todavía no está disponible en este negocio.';}
    if(!priced){confirm.disabled=true;message.textContent='Quita los productos con precio por consultar para continuar.';}
    if([...basket].some(([item,qty])=>!inStock(item,qty))){
      confirm.disabled=true;message.textContent='Quita los productos sin disponibilidad para continuar.';
    }
    lines.push(message,confirm);
    const photoIndex=pick.photo_key?(b.table_photo_keys||[]).indexOf(pick.photo_key):-1;
    summary('Tu reserva',lines,b.business_photos?.[photoIndex]?.src);
  }
  day.onchange=()=>{saved.group='';load();};time.onchange=draw;
  load();
  return {setVisible(value){display=value;},updateFooter,checkout,hasTable:()=>!!pick};
}
