import test from 'node:test';
import assert from 'node:assert/strict';
import {depositCents,toCents,serviceQuote} from '../catalogo-visual.js';
globalThis.document={querySelector:()=>null};
globalThis.addEventListener=()=>{};
const {productKeys}=await import('../cesta.js');
delete globalThis.document;
delete globalThis.addEventListener;

test('Cada variante conserva su clave aunque cambie el orden del catálogo',()=>{
 const blue={name:'Camisa',size:'M',color:'Azul'}, red={...blue,color:'Rojo'}, large={...blue,size:'L'};
 const keys=productKeys([blue,red,large],true);
 assert.equal(new Set(keys.values()).size,3);
 assert.deepEqual(keys,productKeys([red,large,blue],true));
});

test('Centavos y redondeo del anticipo',()=>{
 assert.equal(toCents('19.99'),1999);
 assert.equal(depositCents(1999,20),400);
 assert.equal(depositCents(105,10),11);
 assert.equal(depositCents(105,100),105);
});

test('El resumen respeta anticipo, pago completo y servicio sin anticipo',()=>{
 assert.deepEqual(serviceQuote('19.99',{quoted_percent:20}),{total:1999,percent:20,due:400,balance:1599});
 assert.deepEqual(serviceQuote('19.99',{quoted_percent:20,payment_choice:'full'}),{total:1999,percent:100,due:1999,balance:0});
 assert.deepEqual(serviceQuote('19.99',{}),{total:1999,percent:0,due:0,balance:1999});
});
