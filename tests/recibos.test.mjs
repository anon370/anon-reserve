import test from 'node:test';
import assert from 'node:assert/strict';
import {bindReceipts} from '../recibos.js';
import {renderInvoiceActions} from '../factura-acciones.js';
test('Cerrar recibos descarta una respuesta tardía',async()=>{
 globalThis.window=globalThis.document=new EventTarget();
 const output={replaceChildren(){this.textContent=''}};
 const panel={open:true,querySelector:()=>output};
 let resolve;
 bindReceipts(panel,()=>new Promise(r=>resolve=r));
 const pending=panel.ontoggle();
 panel.open=false;await panel.ontoggle();
 resolve({simulated:true,receipts:[]});await pending;
 assert.equal(output.textContent,'');
});
test('Factura saldada no ofrece pagar otra vez',()=>{
 let calls=0;
 renderInvoiceActions({append(){calls++}},{extras:[],invoice:true,due:0},String,()=>{},{});
 assert.equal(calls,0);
});
