import {api,identity,node,notice} from 'https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js';
import {money} from './servicio-visual.js';

const params=new URLSearchParams(location.search), shop=params.get('negocio'), focus=params.get('pedido');
const box=document.querySelector('#orders');
const stages={confirmed:'Confirmado',preparing:'En preparación',ready:'Listo para recoger',collected:'Recogido'};
if(shop)document.querySelector('.mast a').href='./ficha.html?negocio='+encodeURIComponent(shop);
async function show(before) {
  const query=new URLSearchParams();
  if(shop)query.set('business',shop);
  if(before)query.set('before',before);
  const data=await api('clothing/orders/?'+query);
  if(!before)box.replaceChildren();
  for(const order of data.orders){
    const card=node('article'); card.className='pickup-order';
    card.append(node('h2','Pedido #'+order.id),node('strong',order.location.name),node('strong',stages[order.stage]));
    for(const i of order.items)card.append(node('p',[i.name,i.color,i.size,i.quantity+' × '+money(i.unit/100,order.location.country)].filter(Boolean).join(' · ')));
    card.append(node('strong','Total · '+money(order.total/100,order.location.country)),node('small','Pago simulado'));
    const history=node('details');history.append(node('summary','Seguimiento del pedido'));
    const list=node('ol');for(const [key,title] of Object.entries(stages)){const state=node('li',title);if(key===order.stage)state.setAttribute('aria-current','step');list.append(state);}
    history.append(list);card.append(history);
    card.append(node('p',[order.location.address,order.location.city,order.location.hours].filter(Boolean).join(' · ')));
    const map=window.businessDirections(order.location);if(map)card.append(map);
    if(order.code){const code=node('strong',order.code);code.className='pickup-code';card.append(node('small','Código de recogida'),code);}
    box.append(card);
    if(String(order.id)===focus){card.tabIndex=-1;card.focus();}
  }
  if(!data.orders.length && !before)box.append(node('p','Todavía no tienes pedidos de ropa.'));
  if(data.next){const more=node('button','Ver anteriores');more.onclick=async()=>{more.disabled=true;try{await show(data.next);more.remove();}catch(e){notice(e.message);more.disabled=false;}};box.append(more);}
}
const reload=document.querySelector('#reload-orders');
reload.onclick=async()=>{reload.disabled=true;try{await show();notice('Pedidos actualizados.');}catch(e){notice(e.message);}finally{reload.disabled=false;}};
identity(()=>show()).catch(e=>notice(e.message));
