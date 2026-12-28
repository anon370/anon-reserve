import {checkoutProducts,inStock,stockLimit,stockText,hasPending} from './compra.js?v=reserva42';
import {productKeys,baskets,badge} from './cesta.js?v=reserva36';
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
import {rentalSection} from './alquileres.js?v=reserva35';
import {tableCart} from './mesas.js?v=reserva42';
import {categoryPhoto, money} from "./servicio-visual.js?v=reserva20";
import {bookingRatingForm, ratingForm} from './valoraciones.js?v=resenas-negocios';
const base='https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/';
const q=new URLSearchParams(location.search), pro=q.get('profesional'), id=pro||q.get('negocio');
const root=document.querySelector('#profile'), foot=document.querySelector('#action');
const list=x=>Array.isArray(x)?x:[];
const days=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
function node(tag,text,cl){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cl)n.className=cl;return n;}
function button(text,action,cl){const n=node('button',text,cl);n.type='button';n.onclick=action;return n;}
function img(src){if(typeof src!=='string'||!/^\.\/imagenes\/sabor-[0-3]\.webp$/.test(src)&&!(/^(https:\/\/|data:image\/jpeg;base64,)/i).test(src))return null;const n=node('img');n.alt='';n.loading='lazy';n.referrerPolicy='no-referrer';n.src=src;n.onerror=()=>n.remove();return n;}
async function read(path){const r=await fetch(base+path,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Object.assign(Error('No se pudo abrir esta ficha.'),{status:r.status});return r.json();}
function modal(title,content,order=false){
 document.querySelector('#details').classList.toggle('order-dialog',order);
 document.querySelector('#dialog-title').textContent=title;document.querySelector('#detail-body').replaceChildren(...content);if(!document.querySelector('#details').open)document.querySelector('#details').showModal();}
document.querySelector('#dismiss').onclick=()=>document.querySelector('#details').close();
function itemList(rows,country){const format=country==='US'?value=>'US$'+Number(value).toLocaleString('es-US',{maximumFractionDigits:2}):money;return rows.map(row=>{const a=node('article',null,'catalog-item');a.append(node('strong',row.name||row.title));for(const t of [row.price!=null?format(row.price):'',row.description,row.validity,row.end?'Hasta '+row.end:'',row.uses?row.uses+' visitas':'',...(row.services||[]),...(row.extras||[]),(row.original??row.regular)!=null?'Valor regular '+format(row.original??row.regular):'',row.discount!=null?'Ahorras '+format(row.discount):row.original!=null?'Ahorras '+format(Math.max(0,row.original-row.price)):''])if(t)a.append(node('p',t));return a;});}
function exampleProfile(electric){
 const services=electric ? [
   ['Revisión eléctrica',800,'Revisión de tomacorrientes y luminarias.'],
   ['Instalación de lámparas',1200,'Montaje y prueba de iluminación.']
 ] : [
   ['Detección de fugas',700,'Localización de fugas en baños y cocinas.'],
   ['Instalación de grifo',1200,'Instalación y prueba del grifo.']
 ];
 return {demo:true, country:'DO',city:'Santiago',name:electric?'Laura Pérez':'Carlos Díaz',
   title:electric?'Electricidad residencial':'Plomería',experience:electric?'6 años':'8 años',
   description:electric?'Instalo y reviso la iluminación de tu hogar.':'Reparo fugas e instalo grifos a domicilio.',
   phone:electric?'809-555-0104':'809-555-0112',rating_count:2,rating_average:4.5,
   review_comments:[{stars:5,comment:'Llegó a tiempo y explicó el trabajo.'},{stars:4,comment:'Buen servicio.'}],
   services:services.map(([title,price,description],i)=>({title,price,description,id:String(i),category:electric?'elec':'plom',unit:i?'servicio':'visita'}))};
}
async function load(){
 if(pro==='ejemplo-laura'||pro==='ejemplo-carlos')return exampleProfile(pro==='ejemplo-laura');
 if(!id)throw Error('Elige una ficha desde el directorio.');
 if(!pro){
   const b=await read('catalog/'+encodeURIComponent(id)+'/');
   if(b.category==='ropa'&&b.name==='DEMO · Urban Style Boutique'){
     try{(await import('./fotos-boutique.js?v=reserva38')).demoPhotos(b)}catch{}
   }
   if(!['DO','US'].includes(b.country))throw Error('Esta ficha está fuera de los países disponibles.');
   if(!b.listing){const all=await read('catalog/?country='+b.country);Object.assign(b,all.businesses.find(x=>x.id===b.id)||{});}
   return b;
 }
 try{return await read('independents/'+encodeURIComponent(pro)+'/profile/');}catch(error){
   if(error.status!==404)throw error;
   let offset=0;
   while(offset!=null){const page=await read('independents/?country='+(q.get('country')==='US'?'US':'DO')+'&offset='+offset);const o=page.offers.find(x=>x.id===pro);if(o)return {id:o.id,name:o.public_name,country:o.country,city:o.city,phone:o.phone,description:o.description,title:page.categories[o.category],services:[o],rating_count:o.rating_count,rating_average:o.rating_average};offset=page.next;}
   throw Error('Este profesional ya no está publicado.');
 }
}
const labels={ferreteria:'Ferretería',bebidas:"Tienda de bebidas",barberia:'Barbería',salon:'Salón',mixto:'Barbería y salón',cafeteria:'Cafetería',bar_restaurante:'Negocio',bar:'Bar',restaurante:'Restaurante',negocio_movil:'Negocio móvil',rent_car:'Rent Car — Alquiler de vehículos',suplidora:'Suplidora',tienda:'Tienda',colmado:'Colmado',deli:'Deli',supermercado:'Supermercado',banco:'Banco',prestamista:'Prestamista',tecnologia:'Tecnología',abogacia:'Abogados',consultoria:'Consultoría',contabilidad:'Contabilidad e impuestos',floristeria:'Floristería',ropa:'Tienda de ropa y accesorios',fotografia:'Fotografía y video',eventos:'Eventos y decoración',automotriz:'Servicios automotrices',hogar:'Servicios del hogar',mascotas:'Servicios para mascotas',tintoreria:'Tintorería y planchado',zapateria:'Tienda de zapatos',joyeria:'Joyería y relojería',gomeria:'Gomería',imprenta:'Imprenta, copiado y estampados',sastreria:'Sastrería y costura',cerrajeria:'Cerrajería',car_wash:'Car wash / lavado de autos',tapiceria:'Tapicería',repuestos:'Repuestos de vehículos y motores',
  gimnasio: "Gimnasio",
  crossfit: "Centro de CrossFit",
  academia_baile: "Academia de baile",
  cancha_futbol: "Cancha de fútbol",
  letreros: "Fabricante de letreros",
  smoothie_shop: "Smoothie Shop",
  vape_shop: "Vape Shop",
  pizzeria: "Pizzería",
  panaderia: "Panadería",
  reposteria: "Repostería",
  heladeria: "Heladería",
  carniceria: "Carnicería",
  pescaderia: "Pescadería",
  fruteria: "Frutería",
  jugueteria: "Juguetería",
  spa: "Spa",
  farmacia: "Farmacia",
  laboratorio_clinico: "Laboratorio clínico",
  clinica_dental: "Clínica dental",
  accesorios_vehiculos: "Tienda de accesorios para vehículos",
  cabana: "Cabaña",
  agencia_viajes: "Agencia de viajes",
  colegio: "Colegio",
  academia_idiomas: "Academia de idiomas",
  escuela_conduccion: "Escuela de conducción",
  agencia_marketing: "Agencia de marketing",
  courier: "Courier",
  transporte_privado: "Empresa de transporte privado",
  mudanza: "Empresa de mudanzas",
  estudio_grabacion: "Estudio de grabación",
  salon_eventos: "Salón de eventos",
  servicios_migratorios: "Oficina de servicios migratorios",
  agencia_seguros: "Agencia de seguros",
  ciberseguridad: "Empresa de ciberseguridad",
otro:'Negocio'};
function barberPhoto(service,name){
 const hint=(name||'').toLowerCase();
 const style=/ceja|brow/.test(hint)?'cejas':/barba|beard/.test(hint)?'barba':/corte|cabello|pelo|fade|haircut/.test(hint)?'corte':null;
 function illustration(){
  const photo=categoryPhoto('', 'barberia');
  if(style)photo.src='./imagenes/servicio-'+style+'.webp';
  photo.alt='';
  return photo;
 }
 const photo=img(service.photo);
 if(!photo)return illustration();
 photo.onerror=()=>photo.replaceWith(illustration());
 return photo;
}
function symbol(kind){
 const paths={
  heart:'M12 21 3 12C-3 5 6-2 12 5 18-2 27 5 21 12Z',
  share:'M12 15V2m-5 5 5-5 5 5M6 10H3v12h18V10h-3',
  phone:'M6 2 2 5c0 8 9 17 17 17l3-4-5-4-3 2a14 14 0 0 1-6-6l2-3Z',
  pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
 };
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',paths[kind]);svg.append(path);svg.classList.add('profile-symbol');return svg;
}
function profileHeader(b,send){
 const bar=document.querySelector('.mast');
 bar.classList.add('professional-header');
 const brand=bar.querySelector('.brand');
 brand.querySelector('small').textContent='Reserva';
 const key='anon-reserva:favorito:'+pro;
 const save=button('',()=>{
   try{
     const active=localStorage.getItem(key)!=='1';
     if(active)localStorage.setItem(key,'1');else localStorage.removeItem(key);
     save.setAttribute('aria-pressed',String(active));
   }catch{modal('Favoritos',[node('p','No se pudo guardar en este dispositivo.')]);}
 });
 save.append(symbol('heart'));save.setAttribute('aria-label','Favorito en este dispositivo');
 try{save.setAttribute('aria-pressed',String(localStorage.getItem(key)==='1'));}catch{save.disabled=true;}
 const share=button('',()=>{
   const url=new URL('./ficha.html',location.href);
   url.search=new URLSearchParams({profesional:pro,country:b.country});
   const link=button('Compartir perfil',async()=>{
     if(navigator.share){
       try{await navigator.share({title:b.name,url:url.href});return;}
       catch(e){if(e.name==='AbortError')return;}
     }
     try{await navigator.clipboard.writeText(url.href);link.textContent='Enlace copiado';}
     catch{modal('Enlace al perfil',[node('p',url.href,'profile-url')]);}
   },'cta');
   modal('Compartir',send?[link,send]:[link]);
 });
 share.append(symbol('share'));share.setAttribute('aria-label','Compartir');
 bar.append(save,share);
}
function contactPanel(b,currentService){

 const area=node('div',null,'pro-contact');
 const call=node('a','Llamar'),phone=(b.phone||'').replace(/[^+0-9]/g,'');
 if(phone&&!b.demo){call.prepend(symbol('phone'));call.href='tel:'+phone;area.append(call);}
 const raw=(b.whatsapp||'').replace(/\D/g,'');
 const number=raw.length===10?'1'+raw:raw;
 const chat=()=>'https://wa.me/'+number+'?text='+encodeURIComponent('Hola, vi tu perfil en ANON Reserva. Me interesa '+(currentService()?.title||'tu servicio')+'.');
 const hasChat=/^[1-9]\d{7,14}$/.test(number);
 if(hasChat){
   const wa=node('a','WhatsApp','wa-link');
   wa.href=chat();area.addEventListener('servicechange',()=>{wa.href=chat();});wa.target='_blank';wa.rel='noopener noreferrer';
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
   const path=document.createElementNS(icon.namespaceURI,'path');
   path.setAttribute('d','M3 21l1.4-5a9.4 9.4 0 1 1 3.8 3.7L3 21z M8 7l2 3-1 1q1 3 4.5 4l1.5-1.5 2.5 1.3q.1 3-3 2.3Q7 15 6.8 9Q7 7 8 7Z');
   icon.append(path);wa.prepend(icon);area.prepend(wa);
 }
 const send=button('Enviar foto',()=>{
   const file=node('input');file.type='file';file.accept='image/*';file.setAttribute('aria-label','Seleccionar una foto');
   const hint=node('p','Elige la foto y luego la aplicación y el destinatario. ANON no guarda la imagen.');
   const status=node('p');status.setAttribute('role','status');
   const share=button('Compartir foto',async()=>{
     const image=file.files[0];
     if(!image)return;
     try{await navigator.share({files:[image]});}
     catch(err){if(err.name!=='AbortError')status.textContent='No se pudo compartir. Adjunta la foto desde tu aplicación de mensajes.';}
   },'cta');
   share.disabled=true;
   file.onchange=()=>{
     const image=file.files[0];share.disabled=true;status.textContent='';
     if(!image)return;
     if(!image.type.startsWith('image/')){status.textContent='Elige una imagen.';return;}
     if(!navigator.canShare?.({files:[image]})){status.textContent='El navegador no permite compartir esta foto. Adjúntala desde el chat.';return;}
     share.disabled=false;
   };
   const lines=[node('strong',b.name+' · '+(b.whatsapp||b.phone)),hint];
   if(navigator.share&&navigator.canShare)lines.push(file,share,status);
   else lines.push(node('p','Abre el chat y usa el botón de adjuntar para elegir una foto.'));
   if(hasChat){const open=node('a','Abrir WhatsApp y adjuntar allí','cta');open.href=chat();open.target='_blank';open.rel='noopener noreferrer';lines.push(open);}
   else if(phone){const sms=node('a','Abrir Mensajes','cta');sms.href='sms:'+phone;lines.push(sms);}
   modal('Enviar foto',lines);
 });
 if(b.demo){
   for(const label of ['WhatsApp','Llamar']){
     const preview=button(label,()=>{},label==='WhatsApp'?'wa-link':'');
     preview.disabled=true;area.append(preview);
   }
 }
 profileHeader(b,!b.demo&&(hasChat||phone)?send:null);
 return area;
}

function render(b){
 const salonBooking = !pro && ['salon','mixto'].includes(b.category);
 root.classList.toggle('salon-profile', salonBooking);root.classList.toggle('pro-page',Boolean(pro));
 const people = list(b.resources);
 let professional = people[0];
 const deli = !pro && b.category === 'deli';
 const clothing = !pro && b.category === 'ropa';
 const pickupStore = !pro && ['bebidas','ferreteria'].includes(b.category);
 const shop = deli || clothing || pickupStore;
 document.body.classList.toggle('deli-store', deli);
 document.body.classList.toggle('clothing-store', clothing);
 const formatPrice = value => money(value, b.country);
 document.title=b.name+' · ANON Reserva';root.replaceChildren();if(pro)document.querySelector('#back').href='./independientes.html?country='+b.country;
 if(!pro && b.country==='US'){
   const back=new URLSearchParams({vista:'catalogo',country:'US'});
   if(['FL','NY'].includes(q.get('state')))back.set('state',q.get('state'));
   if(q.get('city'))back.set('city',q.get('city'));
   document.querySelector('#back').href='./?'+back;
 }
 const offers=list(pro?b.offers:b.listing?.offers),plans=list(pro?b.plans:b.listing?.plans);
 const drinks=list(b.listing?.drinks),products=list(b.products),services=list(b.services);
 let selected=services.find(s=>s.id===q.get('servicio'))||services[0];
 const phone=pro?b.phone:b.listing?.phone;
 const title=node('div',null,'identity'),desc=node('div');const portrait=b.demo?node('img'):img(b.profile_photo||b.photo);
 if(b.demo){portrait.src=pro==='ejemplo-laura'?'./egresados-laura.jpg':'./egresados-carlos.jpg';portrait.alt='';}
 if(portrait){portrait.className='store-cover';}title.classList.add('store-identity');
 if(clothing && portrait)desc.append(portrait);desc.append(node('h1',b.name));if(!clothing && portrait)desc.append(portrait);const compactExperience=pro && b.experience?.length<=42 && b.experience;
 if(pro){
   const detail=/^\d+ (años?|meses?)$/i.test(compactExperience)?compactExperience+' de experiencia':compactExperience;
   desc.append(node('p',[b.title||'Profesional independiente',detail].filter(Boolean).join(' · '),'profession'));
 }else desc.append(node('p',[clothing?'Tienda de ropa':deli?'Deli Market':labels[b.category]||b.category,b.city].filter(Boolean).join(' · ')));
 const ratingLabel = row => row.rating_count
   ? '★ '+Number(row.rating_average).toFixed(1)+' · '+row.rating_count+(row.rating_count===1?' reseña':' reseñas')
   : 'Sin reseñas todavía';
 const ratingText=pro?button(ratingLabel(b),()=>openReviews(),'pro-review'):node(pickupStore?'span':'p',ratingLabel(b),'rating');
 const region=b.country==='US' ? [b.state_code || b.listing?.state_code,b.listing?.postal].filter(Boolean).join(' ') : '';
 const fullAddress=[b.address,region].filter(Boolean).join(', ');
 if(!pro && fullAddress && (!shop || pickupStore)) desc.append(node('p',fullAddress));
 const directions=window.businessDirections({...b,address:fullAddress});
 if(directions&&!pro) desc.append(directions);
 if(pro){
   desc.append(ratingText);
   const place=[fullAddress,b.city].filter(Boolean).join(', ');
   if(place){
     const line=node('div',null,'profile-meta');
     line.append(symbol('pin'));
     if(directions?.tagName==='A'){directions.textContent=place;directions.title='Cómo llegar';line.append(directions);}
     else line.append(node('span',place));
     const km=window.businessDirections.kilometers(b);
     if(Number.isFinite(km))line.append(node('span','· '+km.toFixed(1)+' km'));
     desc.append(line);
   }
   if(b.demo)desc.append(node('p','Perfil de ejemplo · Datos ficticios. Contacto y solicitudes desactivados.','sample-note'));
 }
 if(phone && !shop && !b.demo){
   const line=node('p'),call=node('a',phone);
   call.href='tel:'+phone.replace(/[^0-9+]/g,'');
   if(pro){line.className='profile-meta';line.append(symbol('phone'));}
   line.append(call);desc.append(line);
 }
 if(pickupStore){
   const ratings=button('',()=>openReviews(),'pill');
   ratings.append(ratingText);
   desc.append(ratings);
   if(b.description)desc.append(node('h2','Sobre nosotros'), node('p',b.description));
 }else if(!shop&&!pro)desc.append(ratingText);
 if(pro){
   if(portrait)desc.prepend(portrait);
   else desc.prepend(node('span',b.name.split(/\s+/).slice(0,2).map(x=>x[0]).join(''),'monogram'));
   if(b.demo)desc.append(node('p',phone));
   if(b.whatsapp && b.whatsapp.replace(/\D/g,'')!==String(phone||'').replace(/\D/g,''))desc.append(node('p','WhatsApp · '+b.whatsapp));
   const work=services.find(item=>item.photo);
   const cover=img(work?.photo)||categoryPhoto(b.title||'',services[0]?.category);
   cover.className='pro-cover';cover.loading='eager';desc.prepend(cover);
   desc.append(contactPanel(b,()=>selected));
   const bio=node('div',null,'pro-bio');
   for(const [label,value] of [['Sobre mí',b.description],['Experiencia',compactExperience?'':b.experience],['Atención',b.mode]]){
     if(value)bio.append(node('h2',label),node('p',value));
   }
   desc.append(bio);
 }
 title.append(desc);root.append(title);
 if(!pro && b.category==='rent_car')root.append(rentalSection({b,q,node,button,modal:orderSummary,img,read,money}));
 const photos=list(b.business_photos);
 if(photos.length>1){
   const group=node('div',null,'store-gallery');group.setAttribute('aria-label','Fotos del negocio');
   for(const [i,photo] of photos.entries()){
     const thumb=img(photo.src);
     if(!thumb)continue;
     const label=photo.label || 'Foto '+(i+1);
     const show=button('',()=>{const full=img(photo.src);full.alt=label;full.className='gallery-full';modal(label,[full]);});
     show.setAttribute('aria-label','Ampliar '+label);show.append(thumb);group.append(show);
   }
   desc.append(group);
 }
 const head=node('div',null,'section-head');

 root.append(head);
 const barber=!pro && b.category==='barberia';
 const serviceGrid=node('div',null,(barber||salonBooking)?'service-list':'grid');const servicePanel=node('section');servicePanel.append(serviceGrid);root.append(servicePanel);
 function orderSummary(title,lines,source){
   const hero=node('div',null,'order-cover');
   const picture=img(source||b.profile_photo||b.business_photos?.[0]?.src||b.photo);
   if(picture){picture.loading='eager';hero.append(picture);}
   const copy=node('div');
   if(b.city)copy.append(node('span',b.city));
   copy.append(node('strong',b.name));hero.append(copy);
   modal(title,[hero,...lines],true);
 }
 function orderAmount(label,value){
   const amount=node('div',null,'order-totals');
   amount.append(node('strong',label),node('strong',value));
   return amount;
 }
 function checkout(lines, total, actions=[], payment=null, source=null) {
   const content=[node('p',b.name),...lines,node('strong',total)];
   if(payment){
     content.push(node('p','Pago simulado · Sin cargo real.'),payment);
   }else{
     const pay=node('button','Pagar','cta');
     pay.type='button';
     pay.disabled=true;
     content.push(node('p','Los pagos están deshabilitados por el momento.'),pay);
   }
   if(barber||salonBooking||pro)modal('Resumen de compra',[...content,...actions]);
   else {
     const parts=total.split(' · ');
     orderSummary('Resumen de compra',[...lines,orderAmount(parts[0],parts.slice(1).join(' · ')),...content.slice(lines.length+2),...actions],source);
   }
 }
 function showAction(){
  if(pro && b.demo){
    const preview=button('Solicitar servicio · Ejemplo',()=>{},'cta');
    preview.disabled=true;foot.hidden=false;foot.replaceChildren(preview);return;
  }
  foot.replaceChildren();foot.hidden=!selected;if(!selected)return;
  const name=selected.name||selected.title;if(!pro)foot.append(node('span',name+' · '+formatPrice(selected.price),'action-label'));
  if(!pro && !people.length){
    foot.hidden=true;
    return;
  }
  const link=node('a',pro?'Solicitar servicio':'Ver horarios','cta');
  link.href=pro?'./independientes.html?'+new URLSearchParams({solicitar:selected.id,profesional:pro,country:b.country}):'./citas.html?'+new URLSearchParams({negocio:b.id,servicio:selected.id,paso:'horario'});
  if(salonBooking && !professional){foot.replaceChildren(node('span','Todavía no hay profesionales disponibles.'));return;}
  if(salonBooking)link.href+='&recurso='+encodeURIComponent(professional.id);
  if(pro)link.setAttribute('aria-label','Solicitar servicio · '+name);
  foot.append(link);
 }
 let expanded=services.indexOf(selected)>3;
 function cards(){
  serviceGrid.replaceChildren();for(const s of expanded?services:services.slice(0,4)){
   const name=s.name||s.title;
   const tile=button('',()=>{selected=s;if(pro)serviceGrid.classList.add('picked');if(pro)desc.querySelector('.pro-contact').dispatchEvent(new Event('servicechange'));for(const n of serviceGrid.children)n.setAttribute('aria-pressed',String(n===tile));showAction();},(barber||salonBooking)?'service-row':'tile');
   tile.setAttribute('aria-pressed',String(s===selected));
   if(pro){
    tile.className='service-row';
    const body=node('span',null,'service-copy');
    body.append(node('strong',name),node('small',[formatPrice(s.price),s.unit?'por '+s.unit:'',s.minutes?s.minutes+' min':''].filter(Boolean).join(' · ')));
    if(s.description && s.description!==b.description){
      const details=node('small',s.description,'service-description');
      body.append(details);
      tile.addEventListener('click',()=>{
        for(const row of serviceGrid.children)if(row!==tile)row.classList.remove('show-description');
        tile.classList.toggle('show-description');
      });
    }
    tile.append(img(s.photo)||categoryPhoto(name,s.category),body,node('span','›','pro-arrow'));
    serviceGrid.append(tile);continue;
   }
   if(!barber && !salonBooking){
    const picture=img(s.photo), fallback=()=>categoryPhoto(name,s.category||b.category);
    if(picture)picture.onerror=()=>picture.replaceWith(fallback());
    tile.append(picture||fallback(),node('span','✓','check'));
    const body=node('span',null,'tile-text');
    body.append(node('strong',name),node('small',[formatPrice(s.price),s.minutes?s.minutes+' min':s.unit?'por '+s.unit:''].filter(Boolean).join(' · ')));
    tile.append(body);serviceGrid.append(tile);continue;
   }
   const indicator=node('span','✓','service-choice');
   indicator.setAttribute('aria-hidden','true');
   tile.append(indicator);
   tile.append(salonBooking ? img(s.photo)||categoryPhoto(name,b.category) : barberPhoto(s,name));
   const body=node('span',null,'service-copy');
   body.append(node('strong',name));
   const duration=s.minutes?s.minutes+' min':s.unit?'por '+s.unit:'';
   if(duration)body.append(node('small',duration));
   tile.append(body,node('span',formatPrice(s.price),'service-price'));
   serviceGrid.append(tile);
  }
 }
 cards();if(!services.length && (b.table_booking || (!products.length && !drinks.length)))servicePanel.append(node('p','Este perfil todavía no tiene servicios disponibles.','sub'));
 if(services.length>4){const more=button(expanded?'Mostrar menos':'Ver todos los servicios',()=>{expanded=!expanded;cards();more.textContent=expanded?'Mostrar menos':'Ver todos los servicios';},'more');servicePanel.append(more);}
 if(salonBooking && services.length){
   const choices=node('div',null,'salon-people');
   for(const person of people){
     const face=node('span',person.name.trim().slice(0,1),'salon-face');
     const photo=img(person.photo);
     if(photo)face.append(photo);
     const choice=button('',()=>{
       professional=person;
       for(const item of choices.children)item.setAttribute('aria-pressed',String(item===choice));
       showAction();
     });
     choice.append(face,node('span',person.name));
     choice.setAttribute('aria-pressed',String(person===professional));
     choices.append(choice);
   }
   if(people.length)servicePanel.append(node('h2','Elige tu profesional'),choices);
 } else if(services.length && !pro && !barber) {
   servicePanel.append(button('Comprar servicio',()=>{
     const service=selected;
     const details=[node('p',service.name||service.title)];
     if(service.minutes)details.push(node('p',service.minutes+' min'));
     if(service.unit)details.push(node('p','Por '+service.unit));
     if(people.length){
       const next=node('a','Elegir horario y continuar','cta');
       next.href='./citas.html?'+new URLSearchParams({negocio:b.id,servicio:service.id,paso:'horario'});
       orderSummary('Reservar servicio',[...details,orderAmount('Precio',formatPrice(service.price)),next],service.photo);
       return;
     }
     if(!service.simulation_key){
       orderSummary('Servicio',[...details,node('p',Number(service.price)>0?'Consulta la disponibilidad con el negocio.':'Precio por consultar')],service.photo);
       return;
     }
     checkout(details,'Pago completo · '+formatPrice(service.price),[],
       simulatedPurchase([{key:service.simulation_key,quantity:1}]),service.photo);
   },'more'));
 }
 const dining = !pro && ['restaurante','bar','bar_restaurante'].includes(b.category);
 const catalog=[...products,...drinks];
 // Sample images belong exclusively to the Miami demo. Merchant photos always win.
 if(b.id==='4b88e955-a5a7-4245-82de-db49fe791b1f' && b.name.startsWith('DEMO ·')){
   const samples=['Pollo a la plancha','Mofongo de camarones','Tostones','Jugo de chinola'];
   for(const item of catalog){
     const i=samples.indexOf(item.name);
     if(i>=0 && !item.photo)item.photo='./imagenes/sabor-'+i+'.webp';
   }
 }
 const productPanel=node('section');
 root.append(productPanel);
 let productMode=shop || !services.length && (!pro || catalog.length>0);
 const basket=new Map();
 const categoryOf=item=>{
   const label = item.category?.trim() || 'General';
   return dining && /^plato del d[ií]a$/iu.test(label) ? 'Plato del día' : label;
 };
 const categoryKey=label=>clothing?label.toLocaleLowerCase('es'):label;
 const modelKey=item=>JSON.stringify([categoryKey(categoryOf(item)),item.name]);
 const models=new Map();
 if(clothing){
   for(const item of catalog){
     const key=modelKey(item);
     if(!models.has(key))models.set(key,[]);
     models.get(key).push(item);
   }
 }
 const cartKey='anon-reserva:carrito:'+JSON.stringify([pro?'profesional':'negocio',id]);
 const keys=productKeys(catalog,clothing);
 try{
   const saved=new Map(JSON.parse(sessionStorage.getItem(cartKey)||'[]'));
   for(const item of catalog){
     const quantity=saved.get(keys.get(item));
     if(Number.isSafeInteger(quantity)&&quantity>0)basket.set(item,quantity);
   }
 }catch{}
 function saveBasket(){
   try{if(!basket.size)sessionStorage.removeItem(cartKey);else sessionStorage.setItem(cartKey,JSON.stringify(Array.from(basket,([item,count])=>[keys.get(item),count])));badge();}catch{modal('Carrito',[node('p','No se pudo guardar el carrito en este dispositivo.')]);}
 }
 const tabs=node('div',null,'store-tabs');
 head.prepend(tabs);
 let tableMode=false, tables=null;
 const tablesPanel=node('section');tablesPanel.hidden=true;root.append(tablesPanel);
 const needsTable=()=>tables?.hasTable() || (basket.size>0 && (!b.simulated_catalog_payments || [...basket.keys()].some(i=>!i.simulation_key)));
 function switchMode(value){
   tableMode=value==='tables';
   tablesPanel.hidden=!tableMode;
   tables?.setVisible(tableMode || (value===true && needsTable()));
   if(tableMode){
     productPanel.hidden=true;servicePanel.hidden=true;
     for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.mode==='tables'));
     tables.updateFooter();return;
   }
   productMode=value;
   productPanel.hidden=!value;
   servicePanel.hidden=!!value;
   for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.mode===(value?'products':'services')));
   updateFooter();
 }
 function simulatedPurchase(items, fromCart=false, quoted) {
   const shared=fromCart&&!barber&&!salonBooking&&!pro;
   const attemptKey='anon-reserva:pago:'+b.id;
   let requestId;
   const pay=button(b.category==='bebidas'?'Confirmar compra de bebidas (pago simulado)':'Confirmar pago simulado',async()=>{
     pay.disabled=true;
     try {
       const delivery=pickupStore?{fulfillment:'pickup',address:''}:{};
       if(!shared){
         const signature=JSON.stringify([items,delivery]);
         const prior=JSON.parse(sessionStorage.getItem(attemptKey)||'null');
         requestId = prior?.signature===signature ? prior.id : crypto.randomUUID();
         sessionStorage.setItem(attemptKey,JSON.stringify({signature,id:requestId}));
       }
       const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
       const session=await api('auth/session/');
       if(!session.authenticated){
         const login=node('a','Iniciar sesión');
         login.href='./citas.html?vista=perfil';
         modal('Inicia sesión para pagar',[node('p','Accede a tu cuenta de ANON Reserva para completar la compra simulada.'),login]);
         return;
       }
       const result=shared?await checkoutProducts(api,b.country,[{business_id:b.id,quoted,items}],quoted):null;
       const receipt=result?result.orders[0]:await api('simulated-catalog/'+b.id+'/checkout/','POST',{items,request_id:requestId,...delivery});
       if(!receipt.simulated)throw Error('Revisa la confirmación del pago.');
       if(!shared)sessionStorage.removeItem(attemptKey);
       if(fromCart){
         for(const [item,qty] of basket)if(Number.isSafeInteger(item.available_units))
           item.available_units=Math.max(0,item.available_units-qty);
         basket.clear();saveBasket();updateFooter();result?.finish();drawProducts(currentCategory);
       }
       const receiptLines=[node('strong','Pedido AN-'+receipt.receipt),node('p',b.name),node('p','Pago registrado · '+formatPrice(receipt.total/100))];
       if(['bar','restaurante','bar_restaurante','bebidas','ferreteria'].includes(b.category)){
         const tracking=node('a','Seguir mi pedido','cta');tracking.href='./citas.html?vista=pedidos&pedido='+encodeURIComponent(receipt.receipt);receiptLines.push(tracking);
       }
       if(barber||salonBooking||pro)modal('Recibo simulado',receiptLines);
       else orderSummary('Recibo simulado',[receiptLines[0],orderAmount('Pago registrado',formatPrice(receipt.total/100)),...receiptLines.slice(3)]);
     } catch(error){
       if(shared){
         pay.after(node('p',error.message),button('Revisar pago y existencias',()=>location.assign('./carrito.html'),'pill'));
       }else{pay.after(node('p',error.message));pay.disabled=false;}
     }
   },'cta');
   if(pickupStore){const form=node('div');form.append(node('strong','Recoger en tienda'),node('p',fullAddress||b.name),pay);return form;}
   return pay;
 }
 function updateFooter(){
   if(tables && (tableMode || (productMode && needsTable()))){
     tables.setVisible(true);tables.updateFooter();return;
   }
   tables?.setVisible(false);
   if(!productMode){showAction();return;}
   foot.replaceChildren();foot.hidden=!basket.size;
   if(!basket.size)return;
   let totalCents=0;
   let allPriced=true;
   const lines=[];
   for(const [item,quantity] of basket){
     const priced=item.price!=null && item.price!=='' && Number.isFinite(Number(item.price));
     const cents=priced?Math.round(Number(item.price)*100)*quantity:0;
     if(priced)totalCents+=cents;
     else allPriced=false;
     const line=node('article');
     line.append(node('strong',quantity+' × '+item.name),node('p',priced?formatPrice(cents/100):"Precio por consultar"));
     if(!inStock(item,quantity))line.append(node('strong',stockLimit(item)?'Solo quedan '+stockLimit(item):'Agotado'));
     if(clothing){
       const label=[item.color,item.size && 'Talla '+item.size].filter(Boolean).join(' · ');
       if(label)line.append(node('p',label));
       line.append(button('Editar selección',()=>openClothing(item,true),'pill'));
     }
     line.append(button('Quitar',()=>{basket.delete(item);saveBasket();updateFooter();document.querySelector('#details').close();},'pill'));
     if(shop || (!barber && !salonBooking && !pro)){
       const photo=img(item.photo);
       if(photo)line.prepend(photo);
       line.className='deli-cart-item';
     }
     lines.push(line);
   }
   const total=allPriced?formatPrice(totalCents/100):'Total por confirmar';
   const totalLabel=allPriced?'Total · '+total:'Total por confirmar';

   const classic=barber||salonBooking||pro;
   if(classic)lines.push(node('strong',totalLabel));
   else lines.push(orderAmount(allPriced?'Total':'Total por confirmar',allPriced?total:''));
   if([...basket].every(([item,q])=>inStock(item,q)) && b.simulated_catalog_payments && allPriced && [...basket.keys()].every(i=>i.simulation_key))
     lines.push(simulatedPurchase([...basket].map(([item,quantity])=>({key:item.simulation_key,quantity})),true,totalCents));
   else if(pickupStore)lines.push(node('p','Recoger en tienda · '+(b.address || b.name)));
   if(!classic)lines.push(button('Seguir comprando',()=>document.querySelector('#details').close(),'more'));
   if(!classic && hasPending(b.country,b.id)){
     foot.append(button('Revisar pago pendiente',()=>location.assign('./carrito.html'),'cta product-order'));
     return;
   }
   if(!classic && baskets().length>1){
     foot.append(button('Ver carrito de todos los negocios',()=>location.assign('./carrito.html'),'cta product-order'));
     return;
   }
   foot.append(button('Ver carrito · '+total,()=>classic?modal('Carrito · '+b.name,lines):orderSummary('Tu carrito',lines),'cta product-order'));
 }
 function addTab(label,mode){
   const tab=button(label,()=>switchMode(mode==='products'));
   tab.dataset.mode=mode;tabs.append(tab);
 }
 if(!pro && !shop && b.description?.trim())tabs.append(button('Nosotros',()=>modal('Nosotros',[node('p',b.description)]),'pill'));
 if(services.length || b.table_booking)addTab('Servicios','services');
 if(pro){
   const gallery=services.filter(s=>s.photo && /^(https:\/\/|data:image\/jpeg;base64,)/i.test(s.photo));
   tabs.append(button('Trabajos',()=>{
     const photos=[];
     for(const item of gallery){
       const picture=img(item.photo);picture.className='product-detail-photo';picture.alt=item.title;
       photos.push(node('h2',item.title),picture);
     }
     modal('Trabajos',photos.length?photos:[node('p','Todavía no hay fotos de trabajos publicados.')]);
   },'pill'));
 }
 if(!pro || catalog.length)addTab(shop?'Tienda':'Productos','products');
 if(b.table_booking){
   tables=tableCart({business:b,panel:tablesPanel,foot,basket,saveBasket,read,modal,summary:orderSummary,node,button,img,
     chooseTables:()=>switchMode('tables'),seeProducts:()=>switchMode(true)});
   const tab=button('Mesas',()=>switchMode('tables'));tab.dataset.mode='tables';tabs.append(tab);
 }
 const filters=node('div',null,'store-filters'),grid=node('div',null,'grid');
 const search=node('input',null,'deli-search');
 let currentCategory='';
 if(shop && (catalog.length || (clothing && b.product_categories?.length))){
   search.type='search';
   search.placeholder='Buscar en esta tienda';
   search.setAttribute('aria-label',search.placeholder);
   search.oninput=()=>drawProducts(currentCategory);
   productPanel.append(search);
 }
 productPanel.append(filters,grid);
 function stockControls(content,item,existing,initial,label,action,submit){
   const room=()=>Math.max(0,stockLimit(item)-existing());
   let pack=1,quantity=Math.max(1,Math.min(initial,room()));
   const count=node('span'),step=node('div',null,'store-step');
   const minus=button('−',()=>{quantity--;sync();});
   const plus=button('+',()=>{quantity++;sync();});
   step.append(node('span',label),minus,count,plus);
   const hint=node('p');
   hint.setAttribute('role','status');
   const save=button(action,()=>{
     const units=existing()+quantity*pack;
     if(!inStock(item,units)){sync();return;}
     submit(units);
   },'cta');
   function sync(){
     const limit=Math.floor(room()/pack);
     quantity=Math.max(1,Math.min(quantity,limit));
     count.textContent=quantity;
     minus.disabled=quantity<=1;
     plus.disabled=quantity>=limit;
     save.disabled=!limit;
     hint.textContent=!stockLimit(item)?'Agotado':!room()?'Ya tienes el máximo en el carrito.':stockText(item);
     hint.hidden=!hint.textContent;
   }
   if(b.category==='bebidas'){
     const presentation=node('label','Presentación '),selector=node('select');
     for(const [size,text] of [[1,'Unidad'],[6,'Paquete de 6'],[24,'Caja de 24']]){
       const option=new Option(text,size);option.disabled=size>room();selector.add(option);
     }
     selector.onchange=()=>{pack=Number(selector.value);content.find(e=>e.tagName==='STRONG').textContent=formatPrice(item.price*pack);sync();};
     presentation.append(selector);content.push(presentation);
   }
   sync();content.push(hint,step,save);
 }
 function openClothing(original, editing=false){
   const variants=models.get(modelKey(original));
   let chosen=original, quantity=editing?basket.get(original):1;
   function show(){
     const content=[], picture=img(chosen.photo);
     if(picture){picture.className='product-detail-photo';content.push(picture);}
     content.push(node('strong',formatPrice(chosen.price)));
     if(chosen.description)content.push(node('p',chosen.description));
     function choices(field,title,rows){
       if(!rows.some(row=>row[field]))return;
       const group=node('fieldset',null,'clothing-options');
       group.append(node('legend',title));
       for(const value of new Set(rows.map(row=>row[field]||''))){
         const matching=rows.filter(row=>(row[field]||'')===value);
         const control=button(value || 'Sin especificar',()=>{
           chosen=matching.find(row=>row.size===chosen.size)||matching[0];
           show();
         },'pill');
         control.setAttribute('aria-pressed',String(value===(chosen[field]||'')));
         group.append(control);
       }
       content.push(group);
     }
     choices('color','Color',variants);
     choices('size','Talla',variants.filter(row=>row.color===chosen.color));
     if(chosen.sizeGuide){
       const guide=node('details');
       guide.append(node('summary','Guía de tallas'),node('p',chosen.sizeGuide));
       content.push(guide);
     }
     stockControls(content,chosen,()=>editing&&chosen===original?0:basket.get(chosen)||0,quantity,
       'Cantidad',editing?'Guardar selección':'Agregar al carrito',units=>{
         if(editing)basket.delete(original);
         basket.set(chosen,units);
         saveBasket();updateFooter();
         if(editing)foot.querySelector('.product-order').click();
         else document.querySelector('#details').close();
       });
     modal(chosen.name,content);
   }
   show();
 }
 function openProduct(item){
   const content=[],photo=img(item.photo);
   if(photo){photo.className='product-detail-photo';photo.alt=item.name;content.push(photo);}
   content.push(node('strong',formatPrice(item.price)+((deli || b.category==='ferreteria') && item.unit?' / '+item.unit:'')));

   if(item.description)content.push(node('p',item.description));
   const label=(deli || b.category==='ferreteria') && item.unit?'Cantidad ('+item.unit+')':'Cantidad';
   stockControls(content,item,()=>basket.get(item)||0,1,label,'Comprar · agregar al carrito',units=>{
     basket.set(item,units);saveBasket();document.querySelector('#details').close();updateFooter();
   });
   modal(item.name,content);
 }
 function drawProducts(category){
   currentCategory=category;
   grid.replaceChildren();
   for(const control of filters.children)control.setAttribute('aria-pressed',String(control.dataset.category===category));
   const visible=clothing?Array.from(models.values(),variants=>variants.find(v=>stockLimit(v)>0)||variants[0]):catalog;
   for(const item of visible){
     if(category && categoryKey(categoryOf(item))!==categoryKey(category))continue;
     if(shop && !item.name.toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()))continue;
     const tile=node('article',null,'tile product-card');
     const detail=button('',()=>clothing?openClothing(item):openProduct(item),'product-preview');
     const photo=img(item.photo);
     if(photo){photo.alt=item.name;photo.decoding='async';detail.append(photo);}
     const body=node('span',null,'tile-text');
     body.append(node('strong',item.name),node('small',formatPrice(item.price)+(!clothing && item.unit?' / '+item.unit:'')));
     if(stockText(item))body.append(node('strong',stockText(item),'stock-state'));
     detail.disabled=stockLimit(item)===0;
     if(dining && categoryOf(item)==='Plato del día' && item.description)
       body.append(node('small',item.description));
     detail.append(body);
     const add=button(deli?'+':'Comprar',()=>{
       if(pickupStore){openProduct(item);return;}
       if(!inStock(item,(basket.get(item)||0)+1)){modal('Carrito',[node('p','Ya tienes el máximo disponible en el carrito.')]);return;}
       basket.set(item,(basket.get(item)||0)+1);saveBasket();
       updateFooter();
     },'product-add');
     add.disabled=stockLimit(item)===0;
     if(add.disabled)add.textContent='Agotado';
     add.setAttribute('aria-label',add.disabled?item.name+' agotado':'Agregar '+item.name+' al carrito');
     tile.append(detail);if(!clothing)tile.append(add);grid.append(tile);
   }
   if(shop && !grid.childElementCount)grid.append(node('p','No hay productos que coincidan con tu búsqueda.'));
 }
 if(catalog.length || clothing){
   const labels=[...(shop?['']:[]),...(clothing?list(b.product_categories):[]),...catalog.map(categoryOf)];
   if(dining && labels.includes('Plato del día'))labels.unshift('Plato del día');
   const categories=new Map();
   for(const name of labels)if(!categories.has(categoryKey(name)))categories.set(categoryKey(name),name);
   for(const label of categories.values()){
     const control=button(label||'Todos',()=>drawProducts(label),'pill');control.dataset.category=label;filters.append(control);
   }
   filters.hidden=categories.size===1 && categories.has('General');drawProducts(categories.values().next().value);
 }
 if(!catalog.length && !pro && !clothing){
   filters.hidden=true;
   productPanel.append(node('p','Todavía no hay productos publicados.','sub'));
 }
 switchMode(tables && (!services.length || location.hash==='#mesas')?'tables':productMode);
 const sections=node('div',null,'catalog-sections');
 const hairProfile=!pro && ['barberia','salon','mixto'].includes(b.category);
 if(hairProfile){
   if(portrait)desc.prepend(portrait);
   sections.classList.add('booking-actions');
   if(services.length)sections.append(button('Reservar',()=>{
     switchMode(false);
     servicePanel.scrollIntoView({block:'start'});
     serviceGrid.querySelector('button')?.focus({preventScroll:true});
   },'cta booking-start'));
 }
 function section(label,items,empty,icon){
   if(!items.length && !hairProfile && !pickupStore)return;
   const row=button('',()=>{
     const cards=itemList(items,b.country);
     cards.forEach((card,i)=>{
       const item=items[i],kind=icon==='offer-tag'?'offers':'plans';
       card.append(button(kind==='offers'?'Comprar oferta':'Comprar membresía',()=>{
         const total=item.price==null?'Precio por consultar':'Total · '+formatPrice(item.price);
         const actions=[];
         const lines=[node('p',item.name||item.title)];
         const regular=item.original??item.regular;
         if(regular!=null)lines.push(node('p','Valor regular · '+formatPrice(regular)));
         const saving=item.discount??(regular!=null && item.price!=null?Math.max(0,Number(regular)-Number(item.price)):null);
         if(saving!=null && saving>0)lines.push(node('p','Ahorras · '+formatPrice(saving)));
         if(item.uses)lines.push(node('p',item.uses+' visitas'));
         let payment=null;
         if(!pro && item.purchase_key && item.price!=null){
           const save=button('Guardar como pendiente',async()=>{
             save.disabled=true;
             try{
               const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
               const session=await api('auth/session/');
               if(!session.authenticated){const sign=node('a','Iniciar sesión');sign.href='./citas.html?vista=perfil';save.after(sign);return;}
               await api('purchases/','POST',{business:b.id,kind,key:item.purchase_key});
               save.textContent='Guardada en Mi perfil';
             }catch(error){save.after(node('p',error.message));save.disabled=false;}
           });
           actions.push(save);
           if(b.simulated_catalog_payments && item.simulation_key)payment=simulatedPurchase([{key:item.simulation_key,quantity:1}]);
         }
         checkout(lines,total,actions,payment,item.photo);
       }));
     });
     modal(label,cards.length?cards:[node('p',empty)]);
   },'catalog-row');
   const mark=node('span',null,'catalog-icon '+icon);
   mark.setAttribute('aria-hidden','true');
   const copy=node('span',null,'catalog-copy');
   copy.append(node('strong',label),node('small',items[0]?.name || items[0]?.title || empty));
   const arrow=node('span','›','catalog-arrow');
   arrow.setAttribute('aria-hidden','true');
   if(hairProfile)row.append(mark,node('strong',label));
   else row.append(mark,copy,arrow);
   if(pickupStore)tabs.append(button(label,()=>row.click(),'pill'));
   else sections.append(row);
 }
 section('Ofertas',offers,'Aún no hay ofertas','offer-tag');
 section('Membresías',plans,'Aún no hay membresías','member-card');
 if(hairProfile)head.before(sections);
 else if(sections.childElementCount)root.append(sections);
 const facts=node('div',null,'facts');
 const reviewTotal=node('small',ratingLabel(b)), feedback=node('div');
 function displayRatings(row){
   ratingText.textContent=reviewTotal.textContent=ratingLabel(row);
   if(pro && row.rating_count)ratingText.replaceChildren(node('strong','★ '+Number(row.rating_average).toFixed(1)),node('span',' ('+row.rating_count+(row.rating_count===1?' reseña)':' reseñas)')));
   const lines=[node('p',reviewTotal.textContent)];
   for(let i=5;i>=1;i--)if(row.review_stars?.[i])lines.push(node('p',i+' ★ · '+row.review_stars[i]));
   for(const review of row.review_comments||[])lines.push(node('p',review.stars+' ★ · '+review.comment));
   feedback.replaceChildren(...lines);
 }
 displayRatings(b);
 async function editReview(editor){
   const status=node('p','Buscando tu reserva…');
   status.setAttribute('role','status');
   editor.replaceChildren(status);
   try{
     const {api}=await import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
     const session=await api('auth/session/');
     if(!session.authenticated){
       const login=node('a','Iniciar sesión','cta');
       login.href='./citas.html?'+new URLSearchParams({paso:'resena',negocio:b.id});
       editor.replaceChildren(node('p','Inicia sesión con la cuenta de tu reserva para escribir una reseña.'),login);
       return;
     }
     if(session.workspaces?.some(workspace=>workspace.id===b.id)){
       status.textContent='Las reseñas de este negocio las escriben sus clientes.';
       return;
     }
     if(pickupStore){
       let receipt=q.get('pedido');
       if(!receipt){
         const {orders}=await api('dining/mine/');
         receipt=orders.find(o=>o.business_id===b.id && o.pickup && o.status==='delivered')?.id;
       }
       if(!receipt){
         status.textContent='Podrás dejar una reseña después de recoger tu pedido.';
         return;
       }
       const path='dining/pickup/'+encodeURIComponent(receipt)+'/rating/';
       const {rating}=await api(path);
       const form=ratingForm(rating?.stars,async(stars,comment)=>{
         await api(path,'POST',{stars,comment});
         displayRatings(await read('catalog/'+encodeURIComponent(b.id)+'/'));
       },rating?.comment);
       form.querySelector('button').className='cta';
       editor.replaceChildren(form);
       return;
     }
     const {bookings}=await api('bookings/?scope=client');
     const visit=bookings.find(booking=>booking.business_id===b.id && booking.can_rate);
     if(!visit){
       status.textContent='Podrás escribir una reseña cuando termine una cita confirmada con este negocio.';
       return;
     }
     const form=bookingRatingForm(visit,api,async ()=>{
       try{
         displayRatings(await read('catalog/'+encodeURIComponent(b.id)+'/'));
         status.remove();
       }catch{
         status.textContent='Recarga la ficha para actualizar el promedio y los comentarios.';
         form.after(status);
       }
     });
     form.querySelector('button').className='cta';
     editor.replaceChildren(form);
   }catch{
     status.textContent='No se pudo consultar tu reserva.';
     editor.append(button('Volver a intentar',()=>editReview(editor),'more'));
   }
 }
 function openReviews(edit=false){
   const content=[];
   if(!pro){
     const editor=node('div');
     editor.append(button('Escribir una reseña',()=>editReview(editor),'cta'));
     content.push(editor);
     if(edit)editReview(editor);
   }
   if(pro && !b.demo){
     const link=node('a','Valorar desde Mis solicitudes','cta');
     link.href='./independientes.html?vista=solicitudes&country='+b.country;
     content.push(node('p','Puedes valorar una solicitud cuando figure como atendida.'),link);
   }
   modal('Reseñas',[...content,feedback]);
 }
 const reviews=button('',()=>openReviews());
 reviews.append(node('strong','Reseñas'),reviewTotal);
 let distance='';const summary=node('small',b.address||b.mode||b.city);
 const info=button('',()=>{
  const entries=[b.description,b.mode,b.address,b.city].filter(Boolean).map(s=>node('p',s));
  if(phone){const a=node('a',phone);a.href='tel:'+phone.replace(/[^0-9+]/g,'');entries.push(a);}
  for(const [idx,time] of Object.entries(b.hours||{}))entries.push(node('p',days[idx]+' · '+time.join(' – ')));
  if(b.latitude!=null&&b.longitude!=null){
   const msg=node('p',distance);const locate=button('Calcular mi distancia',()=>{if(!navigator.geolocation){msg.textContent='La ubicación no está disponible en este navegador.';return;}msg.textContent='Buscando tu ubicación…';navigator.geolocation.getCurrentPosition(({coords})=>{const rad=n=>n*Math.PI/180;const h=Math.sin(rad(b.latitude-coords.latitude)/2)**2+Math.cos(rad(coords.latitude))*Math.cos(rad(b.latitude))*Math.sin(rad(b.longitude-coords.longitude)/2)**2;const km=12742*Math.asin(Math.min(1,Math.sqrt(h)));distance='A '+km.toLocaleString('es-DO',{maximumFractionDigits:1})+' km en línea recta';msg.textContent=distance;summary.textContent=[b.address||b.city,distance].filter(Boolean).join(' · ');},()=>{msg.textContent='Puedes consultar la dirección y reservar aunque no compartas tu ubicación.';},{timeout:12000,maximumAge:60000});},'more');entries.push(locate,msg);
  }
  modal('Información',entries);
 });if(shop)tabs.append(button('Información',()=>info.click(),'pill'));
 tabs.append(button('Reseñas',()=>reviews.click(),'pill'));info.append(node('strong','Información'),summary);if(phone)info.append(node('small',phone));facts.append(reviews,info);if(!shop&&!pro)root.append(facts);updateFooter();
 if(!pro && location.hash==='#escribir-resena')openReviews(true);
}
async function offerOwnerEditor(b){
 if(pro)return;
 try{
  const response=await fetch(base+'auth/session/',{credentials:'include',cache:'no-store'});
  if(!response.ok)return;
  const session=await response.json();
  if(session.workspaces?.some(w=>w.id===b.id && w.role==='owner')){
   const link=node('a','Editar mi catálogo','profile-link');link.href='./editar-ficha.html?negocio='+encodeURIComponent(b.id);root.append(link);
  }
 }catch{}
}
load().then(b=>{render(b);offerOwnerEditor(b);}).catch(e=>{root.replaceChildren(node('p',e.message),button('Volver a intentar',()=>location.reload(),'more'));});
