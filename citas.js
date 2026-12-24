import {configurarAvisos, reanudarAvisos} from './avisos-cliente.js?v=reserva23';
import {bookingRatingForm} from './valoraciones.js?v=resenas-negocios';
import {categoryPhoto, money} from './servicio-visual.js?v=reserva20';
import {api, el, identity, localDay, notice, options, node, listen, bookingList, loadNotices} from 'https://octopus-app-wmb69.ondigitalocean.app/api/plataforma/ui/mercado.js';

const route = new URLSearchParams(location.search);
const bookingMode = route.get('paso') === 'horario' && route.has('negocio');
const businessId = route.get('negocio');
const tableLogin = route.get('paso')==='mesa' && !!businessId;
const reviewMode = route.get('paso') === 'resena' && !!businessId;
const profileURL = './citas.html?vista=perfil';
const dayInput = el('fecha');
const dateFormat = fields => new Intl.DateTimeFormat('es-DO', {timeZone: 'UTC', ...fields});
const weekday = dateFormat({weekday: 'short'});
const fullDay = dateFormat({dateStyle: 'full'});
const month = dateFormat({month: 'long', year: 'numeric'});
let activeCustomer;
let business, openingDay, firstVisibleDay, slots = [], chosenStart = '';
let slotRequest = 0, expanded = false, saving = false, retry = null;

function businessURL() {
  const params = new URLSearchParams({negocio: businessId});
  const service = el('servicio').value || route.get('servicio');
  if (service) params.set('servicio', service);
  return './ficha.html?' + params;
}
if (businessId && !bookingMode && !reviewMode && !tableLogin) location.replace(businessURL());
if (bookingMode || reviewMode) {
  el('atras').href = businessURL();
  el('atras').setAttribute('aria-label', 'Volver a la ficha del negocio');
}

function view(name, title) {
  document.body.dataset.view = name;
  document.title = title + ' · ANON Reserva';
  el('page-title').hidden = name === 'access';
  el('page-title').textContent = title;
  el('perfil-enlace').hidden = name !== 'booking' && name !== 'receipt';
  el('booking-section').hidden = name !== 'booking';
  el('customer-profile').hidden = name !== 'profile';
  el('history').hidden = name !== 'profile';
  el('receipt').hidden = name !== 'receipt';
}

function showBookings(target) {
  el('all-bookings').open = true;
  target.tabIndex = -1;
  target.focus();
  target.scrollIntoView({block: 'center'});
}

el('show-bookings').onclick = () => showBookings(el('all-bookings').querySelector('summary'));

function renderUpcoming(bookings) {
  const box = el('next-booking');
  const index = bookings.findIndex(b => ['pending', 'confirmed'].includes(b.status) && Date.parse(b.start) >= Date.now());
  if (index < 0) {
    box.textContent = 'No tienes próximas citas.';
    return;
  }
  const b = bookings[index];
  const format = options => new Intl.DateTimeFormat('es', {timeZone: b.timezone, ...options}).format(new Date(b.start));
  const date = node('div');
  date.className = 'profile-date';
  date.append(node('small', format({month: 'short'})), node('strong', format({day: 'numeric'})));
  const info = node('div');
  info.append(node('strong', b.service), node('div', b.business),
    node('div', format({hour: 'numeric', minute: '2-digit', hour12: true}) + ' · ' + b.resource));
  const status = node('span', b.status === 'pending' ? 'Pendiente' : 'Confirmada');
  status.className = 'profile-status';
  const details = node('button', 'Ver detalles →');
  details.type = 'button';
  details.onclick = () => showBookings(el('citas').children[index]);
  box.replaceChildren(date, info, status, details);
}

async function appointments() {
  const {bookings} = await api('bookings/?scope=client');
  bookingList(el('citas'), bookings, false, appointments);
  for(const [index,booking] of bookings.entries()){
    if(booking.receipt_available && el('citas').children[index]){
      const link=node('a','Ver recibo');link.href='./citas.html?recibo='+encodeURIComponent(booking.id);
      el('citas').children[index].append(link);
    }
  }
  renderUpcoming(bookings);
  const reviews = el('valoraciones');
  reviews.replaceChildren();
  const businesses = new Set();
  for (const booking of bookings) {
    if (!booking.can_rate || businesses.has(booking.business_id)) continue;
    businesses.add(booking.business_id);
    reviews.append(node('h3', 'Valorar mi visita a ' + booking.business),
      bookingRatingForm(booking, api));
  }
  await loadNotices('scope=client');
}
listen(el('actualizar'), 'click', appointments);

function profile(session) {
  view('profile', 'Mi perfil');
  configurarAvisos(api);
  el('profile-name').textContent = session.user.name;
  el('profile-initial').textContent = [...session.user.name.trim()][0]?.toUpperCase() || '';
  el('profile-logout').append(el('salir'));
  new MutationObserver(() => {
    const count = parseInt(el('avisos').firstElementChild?.textContent, 10);
    el('unread-count').textContent = count > 0 ? String(count) : '';
  }).observe(el('avisos'), {childList: true});
  el('profile-email').textContent = session.user.email;
  el('profile-phone').textContent = session.user.phone || '';
  const actions = el('manage-profiles');
  actions.replaceChildren();
  function link(text, href) {
    const a = node('a', text);
    a.className = 'profile-row';
    a.href = href;
    actions.append(a);
  }
  const owned = (session.workspaces || []).filter(w => w.role === 'owner');
  if (session.independent || owned.length) {
    const suffix = session.independent ? '' : encodeURIComponent(owned[0].id) + '/';
    api('storefront/settings/' + suffix).then(() => {
      if (session.independent) link('Editar mi ficha de independiente', './editar-ficha.html');
      for (const item of owned) link('Editar ficha · ' + item.name, './editar-ficha.html?negocio=' + encodeURIComponent(item.id));
    }).catch(() => {});
  }
  api('barber-finance/direct/mine/').then(({invoices})=>{
    for (const invoice of invoices) link('Factura simulada · '+invoice.business+' · '+invoice.service,
      './citas.html?facturaDirecta='+encodeURIComponent(invoice.id));
  }).catch(error=>{ if(error.status!==404) console.warn('No se pudieron consultar las facturas simuladas'); });
  const purchaseBox = el('profile-purchases');
  api('purchases/').then(({purchases})=>{
    purchaseBox.append(node('p','Sin pagos realizados en la plataforma.'));
    for(const p of purchases)purchaseBox.append(node('p',p.business__name+' · '+p.name+' · '+p.currency+' '+p.amount+' · Pendiente de pago'));
  }).catch(error=>purchaseBox.append(node('p',error.message)));
  return appointments();
}

const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1);
const utcDay = s => new Date(s + 'T12:00:00Z');
function offsetDay(s, offset) {
  const date = utcDay(s);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}
function timeLabel(start, timeZone = business.timezone) {
  return new Intl.DateTimeFormat('es-DO', {timeZone, hour: 'numeric', minute: '2-digit', hour12: true})
    .format(new Date(start)).replace(/\ba\.?\s*m\.?/i, 'a. m.').replace(/\bp\.?\s*m\.?/i, 'p. m.');
}
// Una sola forma de mostrar fechas: «vie, 11 dic 2026 · 7:00 a. m.».
function dayLabel(start, timeZone = business.timezone) {
  return new Intl.DateTimeFormat('es-DO', {timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'})
    .format(new Date(start)).replace(/\./g, '');
}
const whenLabel = (start, timeZone) => dayLabel(start, timeZone) + ' · ' + timeLabel(start, timeZone);
function mark(group, value) {
  for (const button of group.children) button.setAttribute('aria-pressed', String(button.value === value));
}
function drawDays() {
  const value = dayInput.value;
  if (!firstVisibleDay || value < firstVisibleDay || value > offsetDay(firstVisibleDay, 4)) {
    firstVisibleDay = offsetDay(value, 4) > dayInput.max ? offsetDay(dayInput.max, -4) : value;
  }
  el('month').textContent = capitalize(month.format(utcDay(value)).replace(' de ', ' '));
  const buttons = [];
  for (let i = 0; i < 5; i++) {
    const day = offsetDay(firstVisibleDay, i), date = utcDay(day);
    const button = node('button');
    button.type = 'button';
    button.value = day;
    button.setAttribute('aria-label', fullDay.format(date));
    button.append(node('span', capitalize(weekday.format(date).replace('.', ''))), node('strong', String(date.getUTCDate())));
    buttons.push(button);
  }
  el('dias').replaceChildren(...buttons);
  mark(el('dias'), value);
}

function drawSlots() {
  const group = el('horarios');
  group.replaceChildren();
  const visible = expanded ? slots : slots.filter((slot, index) => index < 4 || slot.start === chosenStart);
  for (const slot of visible) {
    const button = node('button', timeLabel(slot.start));
    button.type = 'button';
    button.value = slot.start;
    group.append(button);
  }
  mark(group, chosenStart);
  const more = el('mas-horas');
  more.hidden = slots.length <= 4;
  more.textContent = expanded ? 'Ver menos horarios' : 'Ver más horarios';
  more.setAttribute('aria-expanded', String(expanded));
  updatePaymentAvailability();
}

function updatePaymentAvailability() {
  const person = business?.resources?.find(row => row.id === el('recurso').value);
  const blocked = business?.barber_finance && person && !(person.can_accept_simulated_deposit ?? person.finance_linked);
  const message = el('payment-availability');
  if (message) {
    let description = '';
    if (blocked) description = 'El cobro simulado todavía no está habilitado para esta reserva.';
    else if (person?.payment_recipient === 'business') description = 'El establecimiento recibe el pago simulado.';
    else if (person?.payment_recipient === 'professional') description = 'El pago simulado lo recibe ' + person.name + '.';
    message.textContent = description;
    message.hidden = !description;
  }
  el('confirmar').disabled = Boolean(saving || !chosenStart || blocked || (Number(getService()?.price)>0 && business?.deposit_percent>0 && !business.test_checkout));
}

function getService() { return business?.services.find(s => s.id === el('servicio').value); }

function payingFull() {
  return !el('payment-choice').hidden && el('choose-full').checked;
}

function paymentSummary() {
  const service = getService();
  const total = Math.round(Number(service?.price || 0)*100);
  const percent = Number(business.deposit_percent ?? 100);
  const deposit = Math.floor((total*percent+50)/100);
  const format = cents => money(cents/100, business.country);
  const choices = business.allow_full_payment && business.test_checkout && deposit > 0 && deposit < total;
  el('payment-choice').hidden = !choices;
  if (!choices) el('choose-deposit').checked = true;
  el('payment-terms').textContent = payingFull()
    ? 'Si falto, el importe completo queda registrado como pagado en la simulación. No hay cargos reales.'
    : 'Si falto a la cita, el beneficiario conserva el anticipo simulado y queda sin cobrar el resto.';
  if (!choices) return;
  el('deposit-label').textContent = 'Anticipo del '+percent+' %';
  el('deposit-now').textContent = format(deposit);
  el('deposit-balance').textContent = 'En el local · '+format(total-deposit);
  el('full-now').textContent = format(total);
  el('full-balance').textContent = 'En el local · '+format(0);
  const due = payingFull() ? total : deposit;
  el('total').replaceChildren(node('span','Total '+format(total)), node('small','Saldo '+format(total-due)));
  el('confirmar').textContent = isSalon() ? 'Continuar' : 'Pagar '+format(due)+' (prueba)';
}

el('payment-choice').onchange = () => {
  el('accept-simulated-terms').checked = false;
  paymentSummary();
};

function fillCard() {
  const service = getService();
  el('service-photo').replaceChildren();
  el('local').textContent = [business.name, business.city].filter(Boolean).join(' · ');
  el('service-terms').textContent = '';
  el('total').textContent = '';
  el('atras').href = businessURL();
  el('confirmar').textContent='Reservar cita';
  if (!service) { paymentSummary(); return; }
  const fallback = categoryPhoto(service.name, service.category || business.category);
  const src = service.photo;
  if (typeof src === 'string' && /^(https:\/\/|data:image\/jpeg;base64,)/i.test(src)) {
    const image = node('img');
    image.alt = '';
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => image.replaceWith(fallback);
    image.src = src;
    el('service-photo').append(image);
  } else {
    el('service-photo').append(fallback);
  }
  const price = money(service.price, business.country);
  el('total').textContent = price;
  if ((business.deposit_percent || (business.deposit_percent==null && business.test_checkout && business.id===pilotBusiness)) && Number(service.price)>0) {
    const total=Math.round(Number(service.price)*100);
    const percent=business.deposit_percent ?? 100;
    const due=Math.floor((total*percent+50)/100);
    el('total').textContent='Total '+price+' · Pendiente en el local '+money((total-due)/100,business.country);
    el('confirmar').textContent='Pagar '+percent+' % · '+money(due/100,business.country)+(business.test_checkout?' (prueba)':' · pago pendiente de habilitar');
  }
  if(isSalon()){
    el('confirmar').textContent='Continuar';
    const person=business.resources.find(row=>row.id===el('recurso').value);
    if(person)el('local').textContent=service.name+' con '+person.name;
  }
  el('service-terms').textContent = [price, service.minutes && service.minutes + ' min'].filter(Boolean).join(' · ');
  paymentSummary();
}

async function loadSlots() {
  const request = ++slotRequest;
  chosenStart = '';
  slots = [];
  expanded = false;
  drawSlots();
  const service = getService();
  if (!service || !el('recurso').value) {
    el('slot-status').textContent = service ? 'Este servicio todavía no tiene un profesional o una mesa disponible.' : 'Elige un servicio disponible.';
    return;
  }
  if (!dayInput.validity.valid || !dayInput.value || dayInput.value < openingDay || dayInput.value > dayInput.max) {
    el('slot-status').textContent = 'Elige una fecha dentro del período de reserva.';
    return;
  }
  el('slot-status').textContent = 'Buscando horarios…';
  const q = new URLSearchParams({service: service.id, resource: el('recurso').value, date: dayInput.value});
  try {
    const result = await api('catalog/' + encodeURIComponent(business.id) + '/slots/?' + q);
    if (request !== slotRequest) return;
    slots = result.slots;
    chosenStart = slots[0]?.start || '';
    el('slot-status').textContent = slots.length ? '' : 'No quedan horas disponibles para este día. Prueba con otra fecha.';
    drawSlots();
  } catch (err) {
    if (request !== slotRequest) return;
    el('slot-status').textContent = err.message;
    const again = node('button', 'Volver a buscar');
    again.type = 'button';
    again.className = 'text-button';
    again.onclick = loadSlots;
    el('slot-status').append(' ', again);
  }
}

el('dias').onclick = event => {
  const button = event.target.closest('button');
  if (!button || saving || !business) return;
  dayInput.value = button.value;
  mark(el('dias'), dayInput.value);
  el('month').textContent = capitalize(month.format(utcDay(dayInput.value)).replace(' de ', ' '));
  loadSlots();
};
dayInput.onchange = () => {
  if (dayInput.value && dayInput.validity.valid) drawDays();
  loadSlots();
};
dayInput.onclick = () => { if (dayInput.showPicker) { try { dayInput.showPicker(); } catch {} } };
el('mas-horas').onclick = () => {
  expanded = !expanded;
  drawSlots();
};
el('horarios').onclick = event => {
  const button = event.target.closest('button');
  if (!button || saving) return;
  chosenStart = button.value;
  mark(el('horarios'), chosenStart);
};
el('recurso').onchange = loadSlots;
el('servicio').onchange = () => {
  el('choose-deposit').checked = true;
  el('accept-simulated-terms').checked = false;
  fillCard(); loadSlots();
};

function showBarbers(resources, barberia) {
  const select = el('recurso');
  select.closest('.resource-row').hidden = true;
  let group = el('barber-choice');
  if (!group) {
    group = document.createElement('fieldset');
    group.id = 'barber-choice';
    select.parentElement.after(group);
  }
  group.replaceChildren(node('legend',barberia?'Elige tu barbero':'Elige quién te atenderá'));
  for (const person of resources) {
    const label = node('label');
    const input = node('input');
    input.type = 'radio';
    input.name = 'barbero';
    input.value = person.id;
    input.checked = select.value === person.id;
    const face = node('span',person.name.trim().split(/\s+/u).map(word => word[0]).slice(0,2).join('').toUpperCase());
    face.className = 'barber-portrait';
    if (person.photo) {
      const photo = node('img');
      photo.alt = '';
      photo.src = person.photo;
      photo.onerror = () => photo.remove();
      face.append(photo);
    }
    label.append(input, face, node('span',person.name));
    input.onchange = () => {
      if (saving) return;
      select.value = person.id;
      if(isSalon())fillCard();
      loadSlots();
    };
    group.append(label);
  }
}

async function openBooking() {
  view('booking', 'Reservar una cita');
  el('booking-section').hidden = true;
  business = await api('catalog/' + encodeURIComponent(businessId) + '/');
  if (!['DO','US'].includes(business.country)) throw Error('Este negocio está fuera de los países disponibles.');
  if(isSalon()){view('booking','Elige tu horario');document.body.classList.add('salon-booking');}
  const serviceSelect = el('servicio');
  options(serviceSelect, business.services);
  const requested = route.get('servicio');
  if (requested) serviceSelect.value = requested;
  if (requested && !serviceSelect.value) {
    notice('El servicio elegido ya no está disponible. Puedes seleccionar otro.');
    serviceSelect.prepend(new Option('Elegir servicio', '', true, true));
  }
  serviceSelect.disabled = serviceSelect.options.length === 1 && !!serviceSelect.value;
  options(el('recurso'), business.resources);
  const requestedPerson=route.get('recurso');
  if(isSalon() && business.resources.some(p=>p.id===requestedPerson))el('recurso').value=requestedPerson;
  el('simulated-terms').hidden = !business.barber_finance;
  el('accept-simulated-terms').required = Boolean(business.barber_finance);
  if (['bar', 'bar_restaurante', 'restaurante', 'cafeteria'].includes(business.category)) el('resource-label').textContent = 'Mesa';
  if (business.resources.length && (['barberia','salon','mixto'].includes(business.category) || business.resources.some(person=>person.photo))) showBarbers(business.resources,business.category === 'barberia');
  openingDay = localDay(business.timezone);
  dayInput.min = openingDay;
  dayInput.max = localDay(business.timezone, 365);
  dayInput.value = openingDay;
  el('zona').textContent = business.city ? 'Hora de ' + business.city : 'Hora local del negocio';
  fillCard();
  drawDays();
  el('booking-section').hidden = false;
  await loadSlots();
}

function isSalon(){
  return ['salon','mixto'].includes(business?.category);
}

function businessReview(data){
  const dialog=el('business-review'),service=getService();
  const person=business.resources.find(r=>r.id===data.resource_id);
  const price=Math.round(Number(service.price||0)*100);
  const percent=data.payment_choice==='full'?100:Number(data.quoted_percent||0);
  const due=Math.floor((price*percent+50)/100);
  const format=n=>money(n/100,business.country);
  const hero=el('business-cover');
  hero.replaceChildren();
  const src=business.profile_photo||business.business_photos?.[0]?.src||business.photo||service.photo;
  if(src && /^(https:\/\/|data:image\/jpeg;base64,)/i.test(src)){
    const photo=document.createElement('img');photo.alt='';photo.onerror=()=>photo.remove();photo.src=src;hero.append(photo);
  }
  hero.append(node('strong',business.name));
  el('business-service').textContent=[service.name,person?.name].filter(Boolean).join(' · ');
  el('business-time').textContent=whenLabel(data.start);
  el('business-price').textContent=format(price);
  el('business-now').textContent=format(due);
  el('business-balance').textContent=format(price-due);
  el('business-change').onclick=()=>dialog.close();
  el('business-close').onclick=()=>dialog.close();
  el('business-confirm').textContent=due?'Continuar al pago de prueba':'Confirmar reserva';
  el('business-confirm').onclick=()=>{dialog.close();submitBooking(data);};
  dialog.showModal();
}

function salonReview(data){
  const service=getService();
  const person=business.resources.find(row=>row.id===data.resource_id);
  const total=Math.round(Number(service.price)*100);
  const percent=data.payment_choice === 'full' ? 100 : Number(data.quoted_percent||0);
  const due=Math.round(total*percent/100);
  const format=cents=>money(cents/100,business.country);
  const date=dayLabel(data.start);
  const end=slots.find(slot=>slot.start===data.start)?.end;
  const lines=el('review-lines');
  lines.replaceChildren(node('strong',business.name),node('p',service.name+' con '+person.name),
    node('p',date),node('p',timeLabel(data.start)+(end?' – '+timeLabel(end):'')),
    node('p','Total del servicio · '+format(total)),node('p',(percent===100?'Pago completo':'Anticipo ('+percent+' %)')+' · '+format(due)),
    node('strong','Saldo en el salón · '+format(total-due)));
  const cover=business.profile_photo||business.business_photos?.[0]?.src;
  if(cover){const image=node('img');image.alt='';image.src=cover;lines.prepend(image);}
  const dialog=el('salon-review');
  el('review-back').onclick=()=>dialog.close();
  el('review-submit').textContent=due?'Continuar al pago de '+format(due):'Confirmar cita';
  el('review-submit').onclick=()=>{dialog.close();submitBooking(data);};
  dialog.showModal();
}

el('reservar').addEventListener('submit', async event => {
  event.preventDefault();
  if (saving || !chosenStart || !business || !slots.some(s => s.start === chosenStart)) return;
  const data = {business_id: business.id, resource_id: el('recurso').value, service_id: el('servicio').value, start: chosenStart};
  if ((business.deposit_percent || (business.deposit_percent==null && business.test_checkout && business.id===pilotBusiness)) && Number(getService().price)>0) {
    data.quoted_percent=business.deposit_percent ?? 100;
    data.quoted_price=String(getService().price);
    if (payingFull()) data.payment_choice='full';
  }
  if (business.barber_finance) {
    if (!el('accept-simulated-terms').checked) {notice('Acepta las condiciones de la reserva simulada.');return;}
    const person = business.resources.find(row=>row.id===data.resource_id);
    if (!(person?.can_accept_simulated_deposit ?? person?.finance_linked)) {notice('Este profesional todavía debe vincular su cuenta para recibir anticipos.');return;}
    data.pilot_terms = business.barber_finance.terms;
    if (person.payment_recipient) data.quoted_recipient = person.payment_recipient;
  }
  if(isSalon()){salonReview(data);return;}
  if(business.category!=='barberia'){businessReview(data);return;}
  await submitBooking(data);
});

async function submitBooking(data){
  if(saving)return;
  const signature = JSON.stringify(data);
  if (retry?.signature !== signature) retry = {signature, id: crypto.randomUUID()};
  const serviceName = getService().name;
  saving = true;
  el('reservar').inert = true;
  el('confirmar').disabled = true;
  notice('Registrando tu cita…');
  try {
    const booking = await api('bookings/', 'POST', {...data, request_id: retry.id});
    if ((data.payment_choice==='full' || data.quoted_percent===100) && Number(booking.due_cents)!==Math.round(Number(data.quoted_price)*100)) {
      throw Error('El importe no coincide con el pago completo. Revisa la cita en Mis reservas antes de pagar.');
    }
    retry = null;
    const awaitingPayment = Number(booking.due_cents)>0 && !booking.paid_test;
    view('receipt', awaitingPayment ? 'Completa el pago para reservar' : 'Cita registrada');
    notice('');
    const status = {pending:'Pendiente de confirmación del negocio.', confirmed:'Confirmada por el negocio.', cancelled:'Cancelada.'};
    el('receipt-detail').textContent = [serviceName, business.name, whenLabel(data.start), awaitingPayment ? "Pendiente de pago." : status[booking.status]].filter(Boolean).join(' · ');
    el('booking-payment').replaceChildren();
    if(awaitingPayment && business.test_checkout) {
      await showPayment(booking.id, null);
    }
    el('page-title').tabIndex = -1;
    el('page-title').focus();
  } catch (error) {
    notice(error.message);
    if (/ocupado|durante ese horario|fuera del horario/.test(error.message)) await loadSlots();
  } finally {
    saving = false;
    el('reservar').inert = false;
    updatePaymentAvailability();
  }
}

const pilotBusiness = '50cbca94-edf9-4588-92c5-e56490313e27';
function renderInvoiceActions(box,invoice,format,refresh) {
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

async function showDirectInvoice(id) {
  const invoice = await api('barber-finance/invoices/'+encodeURIComponent(id)+'/');
  view('receipt','Factura simulada');
  const format = amount=>money(amount/100,invoice.currency==='USD'?'US':'DO');
  el('receipt-detail').textContent='Factura '+id;
  const box=el('booking-payment');
  box.replaceChildren(node('p','Total · '+format(invoice.total)),node('p','Pagado en prueba · '+format(invoice.paid)),
    node('p','Saldo restante · '+format(invoice.due)));
  renderInvoiceActions(box,invoice,format,()=>showDirectInvoice(id));
}

async function showReceipt(id){
  view('receipt','Recibo de reserva');
  const data=await api('bookings/'+encodeURIComponent(id)+'/receipt/');
  const box=el('booking-payment');
  const format=cents=>money(cents/100,data.currency==='USD'?'US':'DO');
  el('receipt-detail').replaceChildren();
  const card=node('div');card.className='receipt-card';
  const title=node('div');title.className='receipt-title';
  title.append(node('strong',data.service||data.business),node('small',[data.service?data.business:'',data.resource].filter(Boolean).join(' · ')),
    node('small',whenLabel(data.start,data.timezone)));
  const state=node('span',{pending:'Pendiente',confirmed:'Confirmada',cancelled:'Cancelada',completed:'Completada',no_show:'No se presentó'}[data.status]||data.status);
  state.className='receipt-status';
  card.append(title,state);
  box.replaceChildren(card);
  if(data.qr){const image=node('img');image.className='receipt-qr';image.alt='Código QR de la reserva';image.width=168;image.src=data.qr;box.append(image);}
  const breakdown=node('dl');breakdown.className='payment-breakdown';
  const rows=data.items.map(i=>[i.qty+' × '+i.name,i.qty*i.unit]);
  rows.push(['Pagado en prueba',data.paid],[data.finance?'Saldo restante':'Pendiente en el local',data.remaining]);
  for(const [label,value] of rows){const line=node('div');line.append(node('dt',label),node('dd',format(value)));breakdown.append(line);}
  box.append(breakdown);
  if (data.finance && !data.manager) {
    const invoice = await api('barber-finance/invoices/'+encodeURIComponent(data.finance.id)+'/');
    renderInvoiceActions(box,invoice,format,()=>showReceipt(id));
  }
  if(data.items.length)box.append(node('p',data.delivered?'Pedido entregado':'Pedido por entregar'));
  if(data.manager && !data.delivered && data.items.length && data.paid && data.status!=='cancelled'){
    const mark=node('button','Marcar entregado');box.append(mark);
    mark.onclick=async()=>{mark.disabled=true;try{await api('bookings/'+id+'/receipt/','POST',{});await showReceipt(id);}catch(error){notice(error.message);mark.disabled=false;}};
  }
  if(data.status!=='cancelled' && !data.manager && data.due_cents && !data.paid){
    const retry=node('button','Continuar pago de prueba');box.append(retry);retry.onclick=()=>showPayment(id,null,true);
  }
  if(data.paid || !data.due_cents){
    // Clear only the cart that submitted this reservation.
    const key='anon-reserva:mesa:'+data.business_id;
    try{const saved=JSON.parse(sessionStorage.getItem(key)||'{}');
      if(saved.attempt===data.request_id){
        sessionStorage.removeItem(key);
        sessionStorage.removeItem('anon-reserva:carrito:'+JSON.stringify(['negocio',data.business_id]));
      }
    }catch{}
  }
}
async function showPayment(id, sessionId) {
  const box = el('booking-payment');
  box.replaceChildren();
  const path = 'bookings/' + encodeURIComponent(id) + '/test-checkout/';
  try {
    const quote = await api(path + (sessionId ? '?session=' + encodeURIComponent(sessionId) : ''));
    const simulation = quote.method === 'simulation';
    const country = quote.currency === 'DOP' ? 'DO' : 'US';
    const format = cents => money(cents / 100, country);
    const amount = format(quote.cents);
    if(quote.paid){await showReceipt(id);return;}
    if(quote.expired){box.append(node('p','El pago de prueba ha caducado.'));return;}
    if (sessionId) {
      box.append(node('p', quote.paid ? 'Pago de prueba confirmado · ' + amount : 'Pago de prueba pendiente.'));
      return;
    }
    const summary = quote.summary;
    if (summary?.service) {
      view('receipt', 'Resumen de tu cita');
      el('receipt-detail').textContent = simulation ? 'Pago simulado · Sin cargo real' : 'Pago de prueba · EE. UU.';
      const card = node('div'); card.className = 'payment-service';
      const photo = el('service-photo').firstElementChild?.cloneNode(true) || categoryPhoto(summary.service, summary.category);
      const name = node('div');
      name.append(node('strong', summary.service), node('small', summary.minutes + ' min'));
      card.append(photo, name, node('strong', format(summary.price)));
      const breakdown = node('dl'); breakdown.className = 'payment-breakdown';
      const rows = [['Precio del servicio', summary.price], [summary.percent===100 ? 'Pago completo' : 'Anticipo · ' + summary.percent + ' %', quote.cents],
        [summary.category === 'barberia' ? 'Pendiente en la barbería' : 'Pendiente en el negocio', summary.price - quote.cents]];
      for (const [label, value] of rows) {
        const line = node('div'); line.append(node('dt', label), node('dd', format(value))); breakdown.append(line);
      }
      const total = node('p'); total.className = 'payment-now';
      total.append(node('strong', 'Total de prueba ahora'), node('strong', format(quote.cents)));
      box.append(card, breakdown, total);
    }
    if (simulation) {
      history.replaceState(null, '', './citas.html?pago=' + encodeURIComponent(id));
      const method = node('p', 'Tarjeta de prueba ANON · No necesitas introducir datos de tarjeta.');
      const status = node('p');
      status.setAttribute('role', 'status');
      const pay = node('button', 'Simular pago de ' + amount);
      const decline = node('button', 'Probar rechazo');
      decline.className = 'sec';
      async function submit(decision) {
        pay.disabled = decline.disabled = true;
        status.textContent = '';
        try {
          const result = await api(path, 'POST', {simulation: decision});
          if (result.paid) {
            location.replace('./citas.html?recibo=' + encodeURIComponent(id));
          } else if (result.expired) {
            box.replaceChildren(node('p', 'La cita caducó. Elige otro horario para volver a probar.'));
          } else {
            status.textContent = 'Pago de prueba rechazado. Puedes volver a intentarlo.';
          }
        } catch (error) { status.textContent = error.message; }
        finally { pay.disabled = decline.disabled = false; }
      }
      pay.onclick = () => submit('approve');
      decline.onclick = () => submit('decline');
      box.append(method, pay, decline, status);
      return;
    }
    const button = node('button', 'Continuar a Stripe de prueba');
    button.type = 'button';
    button.onclick = async () => {
      button.disabled = true;
      try {
        const result = await api(path, 'POST', {});
        if(result.paid)await showReceipt(id);else if(result.expired)box.textContent='El pago de prueba ha caducado.';else location.assign(result.url);
      } catch (error) { notice(error.message); button.disabled = false; }
    };
    box.append(button);
    box.append(node('small', 'Simulación sin cargo'));
  } catch (error) { box.append(node('p', error.message)); }
}

const account = identity(async session => {
  activeCustomer = session.user?.id || session.user?.email;
  if (activeCustomer) void reanudarAvisos(api);
  if(route.get('vista')==='pedidos'){
    view('receipt','Mis pedidos');el('receipt-detail').textContent='';
    const target=el('booking-payment'),labels={new:'Pedido recibido en el negocio',preparing:'En preparación',ready:'Listo para retirar',delivered:'Entregado'};
    let working=false;
    async function update(){
      if(working||document.hidden)return;working=true;
      try{
        const {orders}=await api('dining/mine/');
        const focus=route.get('pedido');
        if(focus)orders.sort((a,b)=>Number(b.id===focus)-Number(a.id===focus));
        const cards=orders.map(o=>{
          const card=node('article');card.append(node('h3','AN-'+o.id+' · '+o.business),node('strong',o.pickup && o.status==='delivered'?'Pedido recogido':o.pickup && o.status==='ready'?'Listo para recoger':o.mode==='delivery'&&o.status==='ready'?'Listo para entregar a domicilio':labels[o.status]),
            ...o.lines.map(l=>node('p',l.quantity+' × '+l.name)),node('p',new Intl.NumberFormat('es-DO',{style:'currency',currency:o.currency}).format(o.total/100)));
          if(o.mode==='delivery')card.append(node('p','Entrega a domicilio · '+o.destination));
          if(o.pickup){
            card.append(node('p','Pagado · Recoger en '+(o.destination||o.pickup)));
            const directions=node('a','Cómo llegar');
            directions.href='https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',destination:o.destination||o.pickup});
            if(o.status!=='delivered')card.append(directions);
            if(o.status==='delivered' && o.business_id){
              const review=node('a','Dejar una reseña');
              review.href='./ficha.html?'+new URLSearchParams({negocio:o.business_id,pedido:o.id})+'#escribir-resena';
              card.append(review);
            }
            if(o.status==='ready'){
              card.append(node('strong','Código de recogida: '+o.code));
              if(o.arrived)card.append(node('p','La tienda recibió tu aviso de llegada.'));
              else{
                const arrival=node('button','Ya llegué');
                arrival.onclick=async()=>{arrival.disabled=true;try{await api('dining/pickup/'+encodeURIComponent(o.id)+'/arrival/','POST',{});await update();}catch(e){notice(e.message);arrival.disabled=false;}};
                card.append(arrival);
              }
            }
          }
          return card;
        });
        target.replaceChildren(...(cards.length?cards:[node('p','Todavía no tienes pedidos.')]));
      }catch(error){notice(error.message);}finally{working=false;}
    }
    await update();setInterval(update,8000);document.addEventListener('visibilitychange',update);return;
  }
  if(tableLogin){location.replace(businessURL()+'#mesas');return;}
  if(route.has('facturaDirecta')) {await showDirectInvoice(route.get('facturaDirecta'));return;}
  if(route.has('facturaSimulada')){
    const invoice=encodeURIComponent(route.get('facturaSimulada'));
    const resolved=await api('barber-finance/invoices/'+invoice+'/receipt/');
    await showReceipt(resolved.booking);return;
  }
  const receipt=route.get('recibo') || route.get('validar');
  if(receipt){await showReceipt(receipt);return;}
  if(route.has('pago')) {
    view('receipt','Pago de la cita');
    await showPayment(route.get('pago'), route.get('session'));
    return;
  }
  if (reviewMode) { location.replace(businessURL() + '#escribir-resena'); return; }
  if (route.get('volver') === 'catalogo' && !businessId) { location.replace('./?vista=catalogo'); return; }
  if (bookingMode) await openBooking();
  else await profile(session);
});
const access = el('acceso');
const heading = node('h1');
access.querySelector('h2').replaceWith(heading);
const intro = node('p', 'Accede a tus reservas y a tu perfil.');
intro.className = 'access-intro';
heading.after(intro);
const email = access.elements.email;
email.parentElement.firstChild.textContent = 'Correo electrónico';
email.placeholder = 'tu@correo.com';
const password = access.elements.password;
const label = password.parentElement;
label.htmlFor = password.id = 'clave';
const wrapper = node('div');
wrapper.className = 'password-field';
label.after(wrapper);
password.classList.add('with-eye');
wrapper.append(password, el('ver-clave').content.cloneNode(true));
const eye = wrapper.querySelector('button');
eye.onclick = () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  eye.setAttribute('aria-pressed', String(visible));
  eye.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
};
el('recuperar').textContent = 'Olvidé mi contraseña';
access.querySelector('[type=submit]').before(el('recuperar'));
function accessTitle() {
  const register = !el('etiqueta-nombre').hidden;
  heading.textContent = register ? 'Crear una cuenta' : 'Iniciar sesión';
  intro.textContent = reviewMode ? 'Accede con la cuenta de tu reserva para escribir tu reseña.'
    : register ? 'Crea tu cuenta de ANON Reserva.' : 'Accede a tus reservas y a tu perfil.';
  el('alternar').textContent = register ? 'Ya tengo una cuenta' : 'Crear una cuenta';
  password.type = 'password';
  eye.setAttribute('aria-pressed','false');
  eye.setAttribute('aria-label','Mostrar contraseña');
  if (document.body.dataset.view === 'access') view('access', heading.textContent);
}
el('alternar').addEventListener('click', accessTitle);
if (route.get('acceso') === 'registro') el('alternar').click();
accessTitle();
account.catch(error => notice(error.message)).finally(() => {
  if (document.body.dataset.view === 'loading') view('access', heading.textContent);
});
