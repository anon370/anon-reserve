import test from 'node:test';
import assert from 'node:assert/strict';
import {checkoutProducts,validUnits} from '../compra.js';
const group=(id,n=1)=>({business_id:id,quoted:100*n,items:[{key:id,quantity:n}]});
function fixture(){
 const storage=new Map(), calls=[];
 const api=async(path,method,body)=>{
   assert.equal(path,'simulated-catalog/cart/checkout/');
   assert.equal(method,'POST');
   calls.push(body.request_id);
   return {simulated:true,country:body.country,total:body.groups.reduce((s,g)=>s+g.quoted,0),
     orders:body.groups.map(g=>({business_id:g.business_id,total:g.quoted,receipt:'ref-'+g.business_id,simulated:true}))};
 };
 return {calls,api,storage,pay:(fn,groups,total)=>checkoutProducts(fn,'DO',groups,total,{
   getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)})};
}
test('Una respuesta perdida conserva la operación aunque se reordenen los negocios',async()=>{
 const {api,pay,calls,storage}=fixture();
 const groups=[group('b'),group('a')];
 await assert.rejects(pay(async(...args)=>{await api(...args);throw Error('offline')},groups,200));
 const result=await pay(api,groups.reverse(),200);
 assert.equal(calls[0],calls[1]);
 result.finish();
 assert.equal(storage.size,0);
 await pay(api,groups,200);
 assert.notEqual(calls[2],calls[1]);
});
test('Una confirmación incompleta, repetida o de otra moneda no vacía el carrito',async()=>{
 const {api,pay,calls,storage}=fixture();
 for(const change of [r=>r.country='US',r=>r.orders.pop(),r=>r.orders[0].receipt=r.orders[1].receipt,
   r=>r.orders[0].total++,r=>r.simulated=false]){
   await assert.rejects(pay(async(...args)=>{const r=await api(...args);change(r);return r},[group('a'),group('b')],200));
   assert.equal(storage.size,1);
 }
 assert.equal(new Set(calls).size,1);
});
test('Se rechazan cantidades, totales y negocios duplicados antes del pago',async()=>{
 const {api,pay,calls}=fixture();
 assert.ok(validUnits(100));
 for(const n of [0,-1,101,1.5])await assert.rejects(pay(api,[group('a',n)],100*n));
 await assert.rejects(pay(api,[group('a'),group('a')],200));
 await assert.rejects(pay(api,[group('a')],999));
 assert.equal(calls.length,0);
});
