import {money} from './servicio-visual.js';

const buyerApi = () => import('https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js');
const label = item => [item.name, item.color, item.size].filter(Boolean).join(' · ');
const unique = values => [...new Set(values)];
const canAdd = item => item.available == null || item.available > 0;
function link(text, href) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
}

export function clothingShop({b,catalog,indexCart,storePhotos,storeReviews,panel,foot,basket,saveBasket,modal,node,button,img,refresh}) {
  const format = value => money(value,b.country);
  const orderURL = './pedidos-ropa.html?negocio='+encodeURIComponent(b.id);
  const retryKey = 'anon-reserva:pedido-ropa:'+b.id;
  let category = '', busy = false;
  const search = document.createElement('input');
  search.type='search'; search.placeholder='Buscar una prenda'; search.setAttribute('aria-label',search.placeholder);
  const filters = node('div',null,'store-filters');
  const grid = node('div',null,'clothes-grid');
  panel.classList.add('clothes-shop'); panel.replaceChildren(search,filters,grid);

  function render() {
    grid.replaceChildren(); filters.replaceChildren();
    for (const name of ['',...unique(catalog.map(p=>p.category || 'General'))]) {
      const chip=button(name || 'Todos',()=>{category=name;render();},'pill');
      chip.setAttribute('aria-pressed',String(category===name)); filters.append(chip);
    }
    const groups=new Map();
    for(const item of catalog) {
      if(category && category!==(item.category || 'General')) continue;
      if(![item.name,item.color,item.size,item.category,item.brand].join(' ').toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase())) continue;
      const key = item.variant_id ? JSON.stringify([item.name,item.category,item.brand,item.collection]) : item;
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(item);
    }
    for(const rows of groups.values()) {
      const item=rows[0], card=button('',()=>detail(rows),'clothes-tile');
      const picture=img(rows.find(row=>row.photo)?.photo);
      if(picture)card.append(picture);
      const prices=rows.filter(r=>r.price!=null).map(r=>Number(r.price));
      const price=prices.length?format(Math.min(...prices)):'Precio por consultar';
      card.append(node('strong',item.name),node('span',(unique(prices).length>1?'Desde ':'')+price),
        node('small',rows.some(canAdd)?'Ver opciones':'Agotado'));
      grid.append(card);
    }
    if(!groups.size) grid.append(node('p',catalog.length?'No hay prendas que coincidan.':'Todavía no hay productos publicados.'));
  }

  function detail(rows) {
    let color=(rows.find(canAdd)||rows[0]).color || '';
    let selected;
    const body=node('div',null,'clothes-detail');
    function paint() {
      body.replaceChildren();
      const matching=rows.filter(row=>(row.color||'')===color);
      if(matching.length===1 && !matching[0].size) selected=matching[0];
      const item=selected || matching[0];
      const store=node('div',null,'clothes-row');
      store.append(button('Fotos de la tienda',storePhotos,'more'),button('Reseñas',storeReviews,'more'));body.append(store);
      const photo=img(item.photo || matching.find(r=>r.photo)?.photo);
      if(photo){photo.className='clothes-photo';body.append(photo);}
      body.append(node('strong',format(item.price),'clothes-price'));
      if(item.description)body.append(node('p',item.description));
      const colors=unique(rows.map(row=>row.color||''));
      if(colors.some(Boolean)){
        body.append(node('strong','Color · '+(color||'Único')));
        const choices=node('div',null,'store-filters');
        for(const value of colors){const c=button(value||'Único',()=>{color=value;selected=undefined;paint();},'pill');
          c.setAttribute('aria-pressed',String(value===color));choices.append(c);}
        body.append(choices);
      }
      if(matching.some(row=>row.size) || matching.length>1){
        const header=node('div',null,'clothes-row'); header.append(node('strong','Talla'));
        if(b.clothing.size_guide)header.append(button('Guía de tallas',()=>modal('Guía de tallas',[
          node('p',b.clothing.size_guide,'clothes-guide'),button('Volver a la prenda',()=>modal(rows[0].name,[body]),'pill')]),'more'));
        body.append(header);
        const sizes=node('div',null,'store-filters');
        for(const row of matching){
          const choice=button(row.size || 'Única',()=>{selected=row;paint();},'pill');
          choice.disabled=!canAdd(row);choice.setAttribute('aria-pressed',String(selected===row));sizes.append(choice);
        }
        body.append(sizes);
      }
      if(selected && selected.available!=null) body.append(node('small',selected.available
        ? selected.available+(selected.available===1?' disponible':' disponibles')+(selected.size?' en talla '+selected.size:'') : 'Agotado'));
      const area=node('div',null,'clothes-pickup');
      area.append(node('strong','Recogida en tienda'),node('small',[b.address,b.city].filter(Boolean).join(' · ')));
      if(b.clothing.pickup_hours)area.append(node('small',b.clothing.pickup_hours));
      body.append(area);
      const add=button('Agregar al carrito',()=>{
        if(busy)return;
        const qty=(basket.get(selected)||0)+1;
        if(qty>100 || (selected.available!=null && qty>selected.available)){
          paint();body.append(node('p','Ya agregaste todas las unidades disponibles.'));return;
        }
        basket.set(selected,qty);saveBasket();document.querySelector('#details').close();footer();
      },'cta');
      add.disabled=!selected || !canAdd(selected);
      body.append(add);
    }
    paint();modal(rows[0].name,[body]);
  }

  function footer() {
    foot.replaceChildren();foot.hidden=!basket.size;
    if(!basket.size)return;
    const count=[...basket.values()].reduce((sum,qty)=>sum+qty,0);
    foot.append(button('Ver carrito · '+count+(count===1?' unidad':' unidades'),()=>cart(),'cta product-order'));
  }
  function cart(message='') {
    const content=[node('p',b.name)];
    let total=0, payable=true;
    for(const [item,qty] of basket) {
      const line=node('article');
      line.append(node('strong',label(item)),node('p',format(item.price==null?null:Number(item.price)*qty)));
      const step=node('div',null,'store-step');
      const change=delta=>{
        if(busy)return;
        const next=qty+delta;
        if(next===0)basket.delete(item);else basket.set(item,next);
        saveBasket();footer();cart();
      };
      const plus=button('+',()=>change(1));plus.disabled=qty>=100 || (item.available!=null && qty>=item.available);
      step.append(button('−',()=>change(-1)),node('span',String(qty)),plus);
      line.append(step,button('Quitar',()=>change(-qty),'pill'));
      if(item.available!=null && qty>item.available)line.append(node('p','Disponible ahora: '+item.available+'. Ajusta la cantidad.'));
      payable &&= !!item.simulation_key && item.price!=null && (item.available==null || qty<=item.available);
      total+=Number(item.price||0)*qty;content.push(line);
    }
    if(!basket.size){modal('Carrito',[node('p','Tu carrito está vacío.')]);return;}
    content.push(node('p','Recoger en '+[b.name,b.address,b.city].filter(Boolean).join(' · ')));
    if(b.clothing.pickup_hours)content.push(node('p',b.clothing.pickup_hours));
    if([...basket.keys()].every(i=>i.price!=null))content.push(node('strong','Total · '+format(total)));
    if(message)content.push(node('p',message));
    if(b.simulated_catalog_payments){
      content.push(node('small','Pago simulado · Recogida gratis'));
      const confirm=button('Confirmar pedido',async()=>{
        if(busy)return;
        busy=true;confirm.disabled=true;
        try {
          const {api}=await buyerApi();
          const account=await api('auth/session/');
          if(!account.authenticated){
            modal('Iniciar sesión',[node('p','Tu carrito se conserva mientras inicias sesión.'),
              link('Iniciar sesión','./citas.html?'+new URLSearchParams({paso:'ropa',negocio:b.id}))]);return;
          }
          const items=[...basket].map(([p,q])=>({key:p.simulation_key,quantity:q}));
          const signature=JSON.stringify([account.user.email,items]);
          let previous;
          try{previous=JSON.parse(sessionStorage.getItem(retryKey));}catch{}
          const id=previous?.signature===signature?previous.id:crypto.randomUUID();
          sessionStorage.setItem(retryKey,JSON.stringify({signature,id}));
          const result=await api('simulated-catalog/'+b.id+'/checkout/','POST',{items,request_id:id});
          if(!result.simulated || !result.receipt)throw Error('No se pudo verificar la confirmación.');
          for(const [row,qty] of basket)if(row.available!=null)row.available=Math.max(0,row.available-qty);
          basket.clear();saveBasket();sessionStorage.removeItem(retryKey);footer();render();
          modal('Pedido confirmado',[node('strong','Pedido #'+result.receipt),node('p','Pago simulado · '+format(result.total/100)),
            link('Ver mi pedido',orderURL+'&pedido='+result.receipt)]);
        } catch(e) {
          if(e.status===409){
            try{
              const current=await refresh();
              const latest=[...current.products,...(current.listing?.drinks||[])];
              for(const item of basket.keys()){
                const now=latest.find(p=>item.variant_id?p.variant_id===item.variant_id:
                  item.id?p.id===item.id:p.simulation_key===item.simulation_key);
                if(now)Object.assign(item,now);else {item.available=0;item.simulation_key=null;}
              }
              catalog=latest.map(p=>[...basket.keys()].find(i=>p.variant_id?p.variant_id===i.variant_id:
                p.simulation_key&&p.simulation_key===i.simulation_key)||p);indexCart(catalog);render();
            }catch{}
          }
          cart(e.message);
        } finally {busy=false;confirm.disabled=!payable;}
      },'cta');confirm.disabled=!payable;content.push(confirm);
    }else content.push(node('p','El pago simulado todavía no está habilitado para esta tienda.'));
    modal('Revisar pedido',content);
  }
  search.addEventListener('input', render);
  render();
  return {footer,cart,orderURL};
}
