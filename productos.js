import {stockLimit,stockText,inStock} from './compra.js?v=reserva42';
import {img} from './catalogo-visual.js?v=reserva43';

export function productDialogs({b,basket,models,modelKey,formatPrice,deli,node,button,modal,foot,saveBasket,updateFooter}){
 function stockControls(content,item,existing,initial,label,action,submit,onQuantity=()=>{}){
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
     onQuantity(quantity);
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
           const available=matching.filter(row=>stockLimit(row)>0);
           chosen=available.find(row=>row.size===chosen.size)||available[0];
           show();
         },'pill');
         control.disabled=matching.every(row=>!stockLimit(row));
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
       },next=>{quantity=next;});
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
 return {openProduct,openClothing};
}
