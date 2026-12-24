export function rentalSection({b, q, node, button, modal, img, read, money}) {
  const area=node('section',null,'rental-section'), form=node('form'), results=node('div');
  area.append(node('h2','Alquiler de vehículos'),form,results);
  const cash=n=>money(n/100,b.country);
  const tomorrow=new Date(Date.now()+86400000);
  const localDay=date=>new Intl.DateTimeFormat('sv-SE',{timeZone:b.timezone||'America/Santo_Domingo'}).format(date);
  function dateInput(label,key,date){
    const wrap=node('label',label),input=node('input');
    input.type='datetime-local';input.required=true;input.value=q.get(key)||localDay(date)+'T10:00';
    wrap.append(input);form.append(wrap);return input;
  }
  const start=dateInput('Recogida','start',tomorrow);
  const end=dateInput('Devolución','end',new Date(+tomorrow+86400000));
  const tabs=node('div'),status=node('p');status.setAttribute('role','status');
  let onlyOffers=q.get('ofertas')==='1',sequence=0;
  function select(value){onlyOffers=value;load();}
  const all=button('Vehículos',()=>select(false)),offers=button('Ofertas',()=>select(true));
  tabs.append(all,offers);form.append(tabs,status);
  async function load(){
    const seq=++sequence;
    results.replaceChildren();all.setAttribute('aria-pressed',String(!onlyOffers));offers.setAttribute('aria-pressed',String(onlyOffers));
    if(!start.value||!end.value||end.value<=start.value){status.textContent='Elige una devolución posterior a la recogida.';return;}
    const dates={start:start.value,end:end.value};
    status.textContent='Consultando disponibilidad…';
    try{
      const data=await read('rentals/'+b.id+'/?'+new URLSearchParams(dates));
      if(seq!==sequence)return;
      const cars=data.vehicles.filter(c=>!onlyOffers||c.discount>0);
      status.textContent=cars.length?'':onlyOffers?'Sin ofertas disponibles para estas fechas.':'Sin vehículos disponibles para estas fechas.';
      for(const car of cars){
        const card=node('article'),picture=img(car.photo);
        if(picture)card.append(picture);
        card.append(node('h3',car.name));
        if(car.discount){
          const price=node('p');price.append(node('s',cash(car.rate)), ' ',node('strong',cash(Math.round(car.total/car.days))+' por día'));card.append(price);
        }else card.append(node('p',cash(car.rate)+' por día'));
        if(car.discount)card.append(node('p',car.percent+' % de descuento desde '+car.minDays+' días · Ahorras '+cash(car.discount)));
        card.append(button(cash(car.total)+' por '+car.days+' día(s) · Ver resumen',()=>summary(car,dates,data.simulation),'cta'));
        results.append(card);
      }
    }catch(error){if(seq===sequence)status.textContent=error.status===404?'La disponibilidad en línea aún no está habilitada. Consulta las fechas con la agencia.':'No se pudo consultar la flota. Vuelve a intentar.';}
  }
  // Hora local del formulario, mostrada igual que en las citas: «vie, 11 dic 2026 · 7:00 a. m.».
  const when=value=>{const d=new Date(value+'Z');if(isNaN(d))return value.replace('T',' ');
    const f=o=>new Intl.DateTimeFormat('es-DO',{timeZone:'UTC',...o}).format(d);
    return f({weekday:'short',day:'numeric',month:'short',year:'numeric'}).replace(/\./g,'')+' · '+f({hour:'numeric',minute:'2-digit',hour12:true}).replace(/\ba\.?\s*m\.?/i,'a. m.').replace(/\bp\.?\s*m\.?/i,'p. m.');};
  function summary(car,dates,enabled){
    const quote=Object.fromEntries(['original','discount','total','advance','balance','guarantee'].map(k=>[k,car[k]]));
    const key=crypto.randomUUID(),message=node('p');
    const confirm=button('Reservar · Pago completo simulado '+cash(car.advance),async()=>{
      confirm.disabled=true;
      try{
        const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
        if(!(await api('auth/session/')).authenticated){
          const link=node('a','Iniciar sesión');link.href='./citas.html?vista=perfil';message.replaceChildren(link);return;
        }
        const receipt=await api('rentals/'+b.id+'/reserve/','POST',{...dates,vehicle:car.id,quote,requestId:key});
        modal('Alquiler confirmado',[node('strong',car.name),node('p',b.address),node('p','Recogida · '+when(dates.start)),node('p','Pagado en simulación · '+cash(receipt.advance)),node('p','Garantía al recoger · '+cash(receipt.guarantee)),node('p','Referencia · '+receipt.reference)]);load();
      }catch(e){message.textContent=e.message;confirm.disabled=false;}
    },'cta');
    confirm.disabled=!enabled || car.advance!==car.total || car.balance!==0;
    if(enabled && confirm.disabled)message.textContent='El pago completo todavía no está disponible. Actualiza la ficha.';
    if(!enabled)message.textContent='La reserva simulada está desactivada para esta agencia.';
    const lines=[node('h3',car.name),node('p',when(dates.start)+' — '+when(dates.end))];
    for(const [label,n] of [['Precio regular',car.original],['Descuento',car.discount],['Total del alquiler',car.total],['Pago completo simulado',car.advance],['Saldo al recoger',car.balance],['Garantía reembolsable',car.guarantee],['Total al recoger',car.balance+car.guarantee]]){
      const row=node('div',null,label==='Pago completo simulado'?'order-totals':'order-row');
      row.append(node('strong',label),node('strong',cash(n)));lines.push(row);
    }
    modal('Resumen de alquiler',[...lines,confirm,message],car.photo);
  }
  form.onchange=load;form.onsubmit=e=>{e.preventDefault();load();};load();return area;
}
