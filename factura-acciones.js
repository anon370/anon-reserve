export function renderInvoiceActions(box,invoice,format,refresh,{api,node,activeCustomer}) {
  for (const extra of invoice.extras || []) {
    const row = node('p',extra.service__name+' · '+format(extra.price));
    if (extra.accepted) row.append(node('span',' · Aceptado'));
    else if (['present','started'].includes(invoice.stage)) {
      const accept=node('button','Aceptar adicional');
      const feedback=node('span');
      const key=crypto.randomUUID();
      accept.onclick=async()=>{
        accept.disabled=true;
        try {
          await api('barber-finance/invoices/'+invoice.id+'/extras/','POST',{action:'accept',extra:extra.id,request_id:key});
          await refresh();
        } catch(error){feedback.textContent=error.message;accept.disabled=false;}
      };
      row.append(accept,feedback);
    }
    box.append(row);
  }
  if(invoice.invoice && invoice.due>0){
    const total = node('strong','Saldo pendiente de la factura · '+format(invoice.due));
    const feedback = node('p'); feedback.setAttribute('role','status');
    const method = node('select');
    method.setAttribute('aria-label','Tarjeta ficticia');
    method.append(new Option('Tarjeta ficticia de prueba A','card'),new Option('Tarjeta ficticia de prueba B','card_b'),new Option('Tarjeta ficticia rechazada','decline_card'));
    const preferenceKey = 'anon:simulated-card:'+activeCustomer;
    if (activeCustomer) {
      try {
        const saved = localStorage.getItem(preferenceKey);
        if (saved === 'card' || saved === 'card_b') {
          method.value = saved;
          method.selectedOptions[0].text = 'Mi tarjeta ficticia guardada';
        }
      } catch {}
    }
    const remember=node('label');
    const check=node('input');check.type='checkbox';
    remember.append(check,document.createTextNode(' Recordar esta tarjeta ficticia en este dispositivo'));
    const buttons = [];
    for(const [code,label] of [['card','Pagar el resto con tarjeta ficticia'],['select_cash','Elegir efectivo']]){
      const button=node('button',label); button.type='button'; buttons.push(button);
      const attemptKeys=new Map();
      button.onclick=async()=>{
        buttons.forEach(b=>b.disabled=true);
        try {
          const action=code==='card' && method.value==='decline_card' ? 'decline_card' : code;
          if (!attemptKeys.has(action)) attemptKeys.set(action,crypto.randomUUID());
          await api('barber-finance/invoices/'+encodeURIComponent(invoice.id)+'/','POST',{
            action,request_id:attemptKeys.get(action),...(action==='card'?{amount:invoice.due}:{})
          });
          if(code==='card' && method.value!=='decline_card') {
            if(check.checked && activeCustomer) {try {localStorage.setItem(preferenceKey,method.value);} catch {}}
            await refresh();
          }
          else if(code==='card') feedback.textContent='La tarjeta ficticia fue rechazada. Puedes elegir otra.';
          else feedback.textContent='Entrega '+format(invoice.due)+' al profesional para que confirme el efectivo.';
        } catch(error){feedback.textContent=error.message;}
        finally{buttons.forEach(b=>b.disabled=false);}
      };
    }
    box.append(total,method,remember,...buttons,feedback);
  }
}
