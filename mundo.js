// ANON Reserva · Portada interactiva. Usa los controles del catálogo público.
(() => {
'use strict'
const welcome=document.getElementById('bienvenida')
if(!welcome.open)return
const lifecycle=new AbortController()
function listenWindow(type,fn){window.addEventListener(type,fn,{signal:lifecycle.signal})}
welcome.addEventListener('close',()=>lifecycle.abort(),{once:true})
const host=document.createElement('div')
host.id='mundo'
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>*{box-sizing:border-box}:host{display:block;margin:0;color:white;background:black;font:16px Arial,sans-serif}button,input{font:inherit;color:inherit}button{cursor:pointer;background:none;border:1px solid #888;border-radius:99px;padding:12px 16px;font-weight:600;font-size:15px;transition:background .2s,transform .2s}button:active{transform:scale(.96)}button:hover{background:#242424}button:focus-visible,canvas:focus-visible{outline:2px solid #ffe1bf}main{margin:auto;min-height:100svh;max-width:min(100vw, max(370px,55svh));display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding:max(14px,env(safe-area-inset-top)) 0 max(15px,env(safe-area-inset-bottom));gap:6px;overflow:hidden}
header{text-align:center;width:100%}header svg{width:54%;display:block;margin:auto}#brand{font-size:clamp(12px,1.95svh,20px);letter-spacing:.55em;padding-left:.55em;margin-top:5px}
#sphere{width:100%;position:relative;aspect-ratio:1;isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;container-type:inline-size}
canvas,#pins{position:absolute;inset:0;width:100%;height:100%}canvas{cursor:grab}canvas:active{cursor:grabbing}#pins{pointer-events:none}
#pins button{pointer-events:auto;position:absolute;transform:translate(-50%,-50%);background:#060606;border:1.4px solid white;border-radius:100%;width:10%;aspect-ratio:1;display:grid;place-items:center;padding:2%;box-shadow:0 0 11px #0009}
#pins svg{width:100%;height:100%;overflow:visible}#pins .city{width:auto;border:0;border-radius:4px;background:#000b;padding:1% 1.5%;font-size:4cqw;white-space:nowrap;letter-spacing:-.03em;aspect-ratio:auto;box-shadow:none}
#pins button:hover{background:#38332c}h1{font-size:clamp(28px,min(8.8vw,4.7svh),52px);letter-spacing:-.045em;margin:0;text-align:center}p{font-size:clamp(15px,2.15svh,21px);color:#bababa;margin:0;text-align:center;line-height:1.4}
footer{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:91%}.primary{color:#080808;background:white;border-color:white;font-size:17px;grid-column:1/-1;padding:16px}.primary:hover{background:#eee}
@media(max-height:720px){#sphere{max-width:49svh}footer{gap:8px}button{padding:11px 9px}header svg{width:42%}.primary{padding:13px}}
#pins .city{background:#03080ce0;border-radius:20px;padding:1.2% 2.4%;font-size:3.35cqw;box-shadow:0 2px 9px #0004}
#pins .city[aria-pressed=true]{color:#ffe4a9;box-shadow:inset 0 0 0 1px #efc781}
#pins button{background:radial-gradient(circle at 30% 10%,#393a3e,#09090bf5 70%);border:1px solid #ffffffad;box-shadow:0 3px 12px #0008,inset 0 1px 2px #fff3}
#pins button:hover,#pins button:focus-visible{border-color:#ffdb95;box-shadow:0 0 16px #ffc67880}
#sphere{animation:rise 1.35s ease-out both}
@keyframes rise{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes drift{to{transform:translate(1.8%,1.3%) scale(1.03)}}
@keyframes blink{50%{box-shadow:0 0 24px #ffb451b0;border-color:#ffe1ac}}
#pins button{min-width:36px;transition:opacity .25s,box-shadow .3s}
#pins .lit{border-color:#ffd891;box-shadow:0 0 16px #ffb54899}
#pins .fresh{animation:blink 1.2s 4}
#pins .fresh:after{content:'Nuevo';position:absolute;top:96%;font-size:11px;padding:3px 8px;color:#241804;background:#ffda96;border-radius:20px}
#pop,#note,#reset{position:absolute;left:50%;transform:translateX(-50%);background:#101013f5;box-shadow:0 10px 28px #000a;border:1px solid #ffffff38;z-index:3}
#pop{bottom:3%;width:91%;padding:10px;border-radius:21px;display:flex;gap:12px;align-items:center;backdrop-filter:blur(12px)}
[hidden]{display:none!important}
#pop img{width:28%;height:106px;border-radius:13px;object-fit:cover}
#pop strong{font-size:clamp(15px,4.1cqw,21px);display:block;margin-right:17px;letter-spacing:-.03em}
#pop p{font-size:13px;text-align:left;margin:5px 0 10px}#pop span{color:#ffda96}
#pop button{font-size:13px;padding:8px 16px}
#pop .x{position:absolute;right:1px;top:0;border:0;font-size:20px;padding:7px 10px}
#note{bottom:2%;padding:9px 14px;white-space:nowrap;border-radius:30px;font-size:13px;color:#ffdb9e;pointer-events:none}
#reset{top:0%;font-size:13px;padding:10px 18px;white-space:nowrap}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
#pins button{min-width:46px;min-height:46px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#pins svg,#pins path{pointer-events:none}
#sphere{touch-action:none;-webkit-touch-callout:none}
#pop button,#reset{min-height:44px;touch-action:manipulation}
#sphere canvas,#sphere #pins button{touch-action:none;-webkit-user-drag:none}
#note{bottom:13%}
#pins button{transition:opacity .28s,scale .32s,box-shadow .3s;transform-origin:center}
#note{bottom:4%;font-size:clamp(11px,3.1cqw,14px);max-width:96%}
main{position:relative;z-index:1}#firmamento{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}
#firmamento i{position:absolute;width:var(--size);height:var(--size);background:radial-gradient(closest-side,#fff 0%,var(--tone) 12%,transparent 100%);animation:brillar var(--time) ease-in-out infinite alternate;animation-delay:var(--delay)}
#firmamento i:before{content:'';position:absolute;inset:8%;background:white;clip-path:polygon(50% 0,55% 44%,100% 50%,55% 56%,50% 100%,45% 56%,0 50%,45% 44%)}
@keyframes brillar{from{opacity:.23;transform:translate(-2px,1px) scale(.58)}to{opacity:.94;transform:translate(2px,-3px) scale(1.12)}}
header svg,header #brand,h1{filter:drop-shadow(0 0 5px #000)}
@media(prefers-reduced-motion:reduce){#firmamento i{opacity:.62}}
header{position:relative}#pop{text-align:left}#pop svg{width:22%;padding:10px}</style><main><header><svg viewBox="0 0 245 60" aria-label="ANON" fill="none" stroke="white" stroke-width="8"><path d="M5 51 30 9 55 51M68 53V9L112 50V5M193 53V9L238 50V5"/><circle cx="153" cy="29" r="23"/><path d="M121 60 175 0 184 0Z" stroke="black" stroke-width="4" fill="white"/><path d="M119 60 174 2 185 0Z" stroke="none" fill="white"/></svg><div id="brand">RESERVA</div></header>
<div id="sphere"><canvas width="1080" height="1080" tabindex="0" aria-label="Gira el globo y selecciona una categoría"></canvas><div id="pins"></div><button id="reset" hidden>← Ver mundo</button><div id="note" role="status" hidden></div><div id="pop" aria-live="polite" hidden></div></div>
<section><h1>Tu mundo en ANON</h1></section>
<footer><button class="primary">Explorar negocios</button><button>Crear cuenta</button><button>Iniciar sesión</button></footer></main>
`
const $=x=>root.querySelector(x),canvas=$('canvas'),c=canvas.getContext('2d')
const control=id=>document.getElementById(id)
const cities=['Miami','Santiago, RD','Nueva York']
let region=1
function choose(i){region=i;$('#brand').textContent=[0,2].includes(i)?'BOOKING':'RESERVA'}
const continents=[
'-168,65 -166,71 -150,71 -140,69 -130,70 -122,69 -114,68 -108,69 -101,67 -94,69 -87,68 -82,64 -90,63 -94,59 -94,56 -89,56 -84,55 -82,51 -79,52 -78,56 -76,59 -78,62 -72,62 -67,58 -64,60 -59,55 -56,52 -61,50 -66,50 -70,47 -64,49 -64,46 -60,46 -65,43 -67,45 -70,43 -70,41 -74,40 -75,38 -76,35 -81.4,30.8 -81,29.3 -80.55,28.45 -80.42,27.7 -80.02,26.8 -80.06,26.2 -80.12,25.78 -80.28,25.4 -80.45,25.18 -80.9,25.12 -81.18,25.22 -81.16,25.57 -81.7,25.96 -81.88,26.44 -82.16,26.83 -82.7,27.58 -82.4,27.9 -82.84,27.84 -83,28.9 -85,30 -89,30 -90,29 -94,30 -97,26 -98,22 -96,19 -91,18 -90,21 -87,22 -88,18 -87,16 -83,15 -83,11 -81,9 -78,9 -77,8 -80,7 -84,9 -88,13 -93,15 -96,16 -101,17 -105,20 -106,23 -111,27 -114,32 -114,29 -109,23 -111,23 -115,28 -118,33 -121,35 -124,40 -124,48 -128,51 -133,55 -138,59 -148,61 -154,59 -164,54 -157,59 -165,61 -161,64',
'-80,8 -76,9 -72,12 -71,10 -69,12 -63,10 -60,8 -57,6 -51,4 -50,0 -44,-2 -40,-3 -35,-6 -35,-9 -39,-15 -40,-20 -43,-23 -48,-25 -49,-29 -53,-33 -58,-35 -56,-37 -58,-39 -63,-40 -64,-43 -67,-47 -69,-51 -65,-55 -72,-54 -75,-49 -74,-43 -73,-39 -71,-31 -70,-23 -70,-18 -76,-14 -81,-6 -80,-2 -77,4',
'-85,22 -82,23.5 -78,22 -74,20 -78,20 -81,22','-74.49,18.61 -73.65,18.56 -72.69,18.54 -72.85,18.98 -72.7,19.34 -73.44,19.66 -73.33,19.87 -72.8,19.94 -72.21,19.73 -71.77,19.72 -71.65,19.9 -71.19,19.88 -70.7,19.79 -70.35,19.77 -69.93,19.64 -69.9,19.42 -69.19,19.33 -69.25,19.19 -69.61,19.21 -69.61,19.04 -68.94,19.04 -68.33,18.75 -68.36,18.46 -68.66,18.2 -69.03,18.43 -69.53,18.39 -69.9,18.48 -70.56,18.23 -70.74,18.41 -71.08,18.28 -71.52,17.58 -71.79,18.04 -72.56,18.19 -73.68,18.03 -74.46,18.26','-78,18.5 -76,18.5 -76,17.8 -78,17.8','-67,18.6 -65,18.6 -65,18 -67,18','-60,47 -56,51 -53,47','-72,63 -81,70 -91,73 -77,74 -65,69 -62,64','-55,60 -62,70 -74,78 -55,83 -21,82 -18,74 -26,69 -42,60','-25,64 -20,67 -13,65 -18,63',
'-17,15 -16,23 -10,29 -6,36 11,37 12,33 20,31 30,31 35,23 43,12 51,12 49,6 42,-2 39,-8 41,-15 35,-20 32,-27 25,-34 18,-35 12,-23 13,-15 9,-4 10,4 3,6 -7,4 -15,10','44,-25 43,-18 50,-12 49,-22',
'-9,36 -9,43 -2,44 -5,49 2,51 8,54 12,57 7,58 5,61 15,68 26,71 35,69 42,66 55,68 68,72 78,72 99,77 112,73 124,73 147,71 159,69 175,69 179,65 165,60 157,51 157,60 141,54 139,47 130,42 129,35 125,39 121,37 122,29 118,24 108,21 109,12 105,9 100,13 103,2 97,10 93,20 87,22 81,16 77,7 73,14 68,24 60,25 55,27 57,22 52,16 44,13 39,21 35,31 33,36 26,36 22,40 23,36 18,42 13,45 17,39 15,38 9,44 4,43 0,38',
'-6,50 -5,58 -2,58 1,52','-10,51 -10,55 -6,55 -6,52','112,-22 114,-35 123,-34 133,-32 141,-38 149,-37 154,-28 149,-20 143,-11 141,-17 132,-12 128,-15 122,-17','130,32 139,37 142,45 145,42 140,34','96,5 105,-5 115,-8 107,-8','109,1 118,7 119,-3 112,-4','131,-2 142,-2 151,-10 135,-5','166,-46 178,-37 175,-42 170,-47','120,18 126,9 123,7 119,15','-79,26.7 -78.2,26.73 -78,26.52 -78.9,26.48','-78.4,25.16 -78.04,25.1 -77.76,24.62 -77.97,24.25 -78.37,24.67','-77.5,25.1 -77.28,25.1 -77.31,24.99 -77.5,25']
const mask=document.createElement('canvas');mask.width=1440;mask.height=720;const m=mask.getContext('2d')
for(const poly of continents){m.beginPath();for(const pair of poly.split(' ')){const [x,y]=pair.split(',').map(Number);m.lineTo((x+180)*4,(90-y)*4)}m.fill()}
const pixels=m.getImageData(0,0,1440,720).data,rad=Math.PI/180,points=[]
for(let y=-56;y<84;y+=.84)for(let x=-180;x<180;x+=.84/Math.cos(y*rad)){
if(pixels[4*(Math.floor((90-y)*4)*1440+Math.floor((x+180)*4))+3]>80)points.push([Math.sin(x*rad)*Math.cos(y*rad),Math.cos(x*rad)*Math.cos(y*rad),Math.sin(y*rad),Math.random()*.38+.58])}
const icons=[
'M3 10V21H21V10M2 8L5 3H19L22 8Q22 14 17 10Q14 14 12 10Q9 14 7 10Q2 14 2 8H22M9 21V15H15V21',
'M8 15L21 2M8 9L21 22M9 6A3.5 3.5 0 1 1 2 6A3.5 3.5 0 1 1 9 6M9 18A3.5 3.5 0 1 1 2 18A3.5 3.5 0 1 1 9 18',
'M3 2V9Q6 13 9 9V2M6 2V22M19 2Q13 4 14 14H19V2V22',
'M2 9V15M5 5V19H8V5ZM8 12H16M16 5V19H19V5ZM22 9V15',
'M4 7H20L22 22H2ZM8 9V5A4 4 0 0 1 16 5V9']
icons.push('M3 5H17V13A6 6 0 0 1 11 19H9A6 6 0 0 1 3 13ZM17 7H20A3 3 0 0 1 20 13H17M2 22H21')
icons.push('M3 6L9 3Q12 8 15 3L21 6L23 11L18 13V21H6V13L1 11Z','M12 21Q2 18 2 9Q11 10 12 21Q13 10 22 9Q22 18 12 21ZM8 10Q8 6 12 2Q16 6 16 10',icons[5],icons[2],icons[3],icons[0])

const keys=['ropa','barberia','restaurante','gimnasio','salon','cafeteria','tienda','spa']
const titles=['Tiendas de ropa','Barberías','Restaurantes','Gimnasios','Salones de belleza','Cafeterías','Tiendas y comercios','Spas']
// Los enlaces son accesos por categoría, no establecimientos ficticios.
const cityOf=[0,1,1,0,1,0,2,2,2]
const groups=[[0],[1,8],[2],[3],[4],[5],[6],[7]]
function members(g){return groups[g].filter(k=>zone<0||cityOf[k]===zone)}
function directory(g){
 if(Number.isInteger(g)){
  if(zone>=0){
   const country=zone===1?'DO':'US'
   function set(id,v){const el=control(id);if(el.value!==v){el.value=v;el.dispatchEvent(new Event('change'))}}
   set('country',country)
   set('us-state',['FL','','NY'][zone])
   set('city',['Miami','Santiago de los Caballeros','New York'][zone])
  }
  control('all-categories').value=keys[g]
  control('all-categories').dispatchEvent(new Event('change'))
 }
 control('guest-entry').click()
}
function openGroup(g){
 const ids=members(g)
 if(!ids.length)return
 active=ids[0];fly=0;velocity=0
 pop.innerHTML=pins[g].innerHTML+'<div><strong></strong><p></p><button class="primary">Ver negocios →</button></div><button class="x" aria-label="Cerrar ficha">×</button>'
 pop.querySelector('strong').textContent=titles[g]
 pop.querySelector('p').textContent=zone<0?control('country').selectedOptions[0].textContent:cities[zone]
 pop.querySelector('.primary').onclick=()=>directory(g)
 pop.querySelector('.x').onclick=dismiss
 pop.hidden=false
}
const pins=groups.map((ids,g)=>{
 const b=document.createElement('button')
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[ids[0]]+'"/></svg>'
 b.onclick=e=>{if(!e.detail||performance.now()>blockClick)openGroup(g)}
 $('#pins').append(b);return b
})
let lon=-74,lat=6,drag=null,last=0,until=0,velocity=0,goal=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let zone=-1,zoom=0,active=-1,started=performance.now(),anchors=[]
const pop=$('#pop'),note=$('#note'),reset=$('#reset')
function dismiss(){active=-1;pop.hidden=true;note.hidden=true}
function world(){scaleTarget=1;fly=0;dismiss();zone=-1;reset.hidden=true;home()}
function focusArea(j){scaleTarget=1;fly=0;
 spinX=spinY=vx=vy=0;dismiss();choose(j);zone=j;velocity=0;goal=null;reset.hidden=false
 reset.textContent='← Ver mundo  ·  '+cities[j]
}
function tap(e){
 if(active>=0)return dismiss()
 if(zone>=0)return world()
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1080/r.width,y=(e.clientY-r.top)*1080/r.height
 const nearest=anchors.map(([a,b,z])=>z>0?Math.hypot(a-x,b-y):Infinity)
 if(Math.min(...nearest)<48)return focusArea(nearest.indexOf(Math.min(...nearest)))
 const near=pins.findIndex(b=>{const rect=b.getBoundingClientRect();return rect.width&&Math.hypot(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2)<34})
 if(near>=0)return openGroup(near)
 const ds=anchors.map(([a,b,z])=>z>0?Math.hypot(a-x,b-y):Infinity)
 if(Math.min(...ds)<78)focusArea(ds.indexOf(Math.min(...ds)));else if(scaleTarget>1)adjustZoom(1);else velocity=x<540?-.065:.065
}
canvas.onkeydown=e=>{
 if(e.key==='Enter'){zone>=0?world():focusArea(region);return}
 const v={ArrowLeft:[18,0],ArrowRight:[-18,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[e.key]
 if(v){e.preventDefault();turn(...v)}
}
function line(a,b,h=0){c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-h,...b);c.stroke()}
function dot(x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function paintSky(){
 const sky=document.createElement('canvas')
 sky.setAttribute('aria-hidden','true')
 sky.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'
 root.prepend(sky)
 const ctx=sky.getContext('2d')
 const field=document.createElement('div')
 field.id='firmamento';field.setAttribute('aria-hidden','true');sky.after(field)
 function resize(){
  const w=innerWidth,h=innerHeight,scale=Math.min(devicePixelRatio||1,2)
  sky.width=w*scale;sky.height=h*scale;ctx.scale(scale,scale)
  let seed=2747
  const next=()=>((seed=seed*16807%2147483647)/2147483647)
  const halo=ctx.createRadialGradient(w*.5,h*.44,0,w*.5,h*.44,Math.min(w*.88,h*.55))
  halo.addColorStop(0,'#202128');halo.addColorStop(.58,'#0b0c10');halo.addColorStop(1,'#000')
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h)
  for(let i=0;i<Math.min(2400,w*h/660);i++){
   const x=w*next(),y=h*next(),size=.29+1.03*next()**4
   const fade=.95
   ctx.globalAlpha=fade*(.24+.65*next())
   ctx.fillStyle=i%11?'#f4f5ff':'#ffe5c0'
   ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1
  field.replaceChildren()
  const fixed=[[8,5],[87,8],[18,15],[93,18],[3,34],[97,51],[8,68],[90,74],[28,81],[5,91],[81,96],[44,98]]
  function glint(x,y,size){
   const p=document.createElement('i')
   p.style.cssText='left:calc('+x+'% - '+size/2+'px);top:calc('+y+'% - '+size/2+'px);--size:'+size+'px;--tone:'+(next()>.78?'#ffd6949a':'#e1e9ff9a')+';--time:'+(1.7+next()*3.3)+'s;--delay:-'+next()*9+'s'
   field.append(p)
  }
  for(const [x,y] of fixed)glint(x,y,11+next()*11)
  for(let j=0;j<Math.min(84,w*h/13400);j++)glint(next()*100,next()*100,5+next()*10)
  if(w>590)for(const [x,y] of fixed)glint(50+(x-50)*535/w,y,10+next()*10)
 }
 resize();listenWindow('resize',resize)
}
paintSky()
function star(x,y,size,tone){
 c.save();c.translate(x,y);pulse(0,0,size*2.1,tone);c.fillStyle='#fff';c.beginPath()
 for(let j=0;j<8;j++){let r=j%2?size*.18:size;c.lineTo(r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4))}
 c.closePath();c.fill();c.restore()
}
function orbit(front){
 c.save();c.translate(540,540);c.rotate(-Math.atan2(60,55))
 const begin=front?0:Math.PI,alpha=c.globalAlpha
 c.strokeStyle='#fff';c.shadowColor='#e3ecff';c.shadowBlur=11;c.lineWidth=2.5
 c.beginPath();c.ellipse(0,0,657,181,0,begin,begin+Math.PI);c.stroke();c.shadowBlur=0
 for(let i=0;i<4;i++){
 const a=((reduced?0:last*.00036)+i*Math.PI/2+.26)%(2*Math.PI)
 for(let j=36;j>0;j--){
 const q=(a-j*.014+2*Math.PI)%(2*Math.PI)
 if(q<begin||q>begin+Math.PI)continue
 c.globalAlpha=alpha*(1-j/37)*.75;c.fillStyle=i%2?'#fff':'#ffd49a';dot(657*Math.cos(q),181*Math.sin(q),3.5-j*.081)
 }
 c.globalAlpha=alpha
 if(a>=begin&&a<=begin+Math.PI)star(657*Math.cos(a),181*Math.sin(a),i%2?15:20,i%2?'#deeaff':'#ffba59')
 }
 c.restore()
}
function pulse(x,y,r,color){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,color+'ef');glow.addColorStop(.3,color+'75');glow.addColorStop(1,color+'00')
  c.fillStyle=glow;dot(x,y,r)
}
function connection(start,end,i,t){
  c.save()
  c.strokeStyle='#fff0daa8'; c.lineWidth=2.4;line(start,end,65)
  if(!reduced){
    const p=(t/4200+i*.39)%1
    const x=start[0]+(end[0]-start[0])*p,y=start[1]+(end[1]-start[1])*p-130*p*(1-p)
    pulse(x,y,23,'#ffa84b');c.fillStyle='#fff9db';dot(x,y,4.7)
  }
  pulse(...end,32,'#ffac48');c.fillStyle='#fff2cb';dot(...end,7)
  c.restore()
}
// Bake a continuous map once. Terrain and shallow water rotate with the dots.
const N=192, surface=document.createElement('canvas')
surface.width=surface.height=N
const ctx=surface.getContext('2d'), frame=ctx.createImageData(N,N), out=frame.data
const atlas=new Uint8ClampedArray(1440*720*3)
const coast=document.createElement('canvas');coast.width=1440;coast.height=720
const coastCtx=coast.getContext('2d')
coastCtx.filter='blur(8px)';coastCtx.drawImage(mask,0,0)
const depth=coastCtx.getImageData(0,0,1440,720).data
const field=new Float32Array(65536)
let seed=351
for(let i=0;i<field.length;i++){seed=(1664525*seed+1013904223)>>>0;field[i]=seed/4294967296}
function noise(x,y){
 const X=Math.floor(x),Y=Math.floor(y),i=(X+Y*251)&65535
 let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (field[i]*(1-u)+field[(i+1)&65535]*u)*(1-v)+(field[(i+251)&65535]*(1-u)+field[(i+252)&65535]*u)*v
}
for(let y=0;y<720;y++)for(let x=0;x<1440;x++){
 const i=y*1440+x,j=3*i,lat=Math.abs(y-360)/4
 const n=noise(x/49,y/37)*.44+noise(x/19,y/16)*.29+noise(x/7,y/6)*.17+noise(x/3,y/3)*.10
 const shore=depth[4*i+3]/255, fine=noise(x/1.9,y/2.1)
 if(pixels[4*i+3]/255+(fine-.5)*.28>.48){
   const ridge=Math.max(0,(n-.42)*2.5)+Math.max(0,1-Math.abs(lat-30)/15)*.19
   const snow=Math.max(0,Math.min(1,(lat-56+n*12)/22))
   atlas[j]=34+ridge*87+fine*14+snow*99
   atlas[j+1]=72+ridge*80+fine*23+snow*60
   atlas[j+2]=54+fine*17+n*21+snow*99
 }else{
   const shelf=shore*1.52
   atlas[j]=3+n*10+shelf*6
   atlas[j+1]=20+n*48+shelf*98
   atlas[j+2]=56+n*78+shelf*78
 }
}
const uv=new Int32Array(N*N),meridian=new Float32Array(N*N);let cachedTilt=NaN
const rows=[],Z=new Float32Array(N*N),light=new Float32Array(N*N),air=new Float32Array(N*N)
for(let j=0;j<N;j++){
 const y=1-(j+.5)*2/N,r=Math.sqrt(1-y*y),start=Math.ceil((1-r)*N/2-.5)
 rows.push([y,start])
 for(let i=start;i<N-start;i++){
   const x=(i+.5)*2/N-1,k=j*N+i,z=Z[k]=Math.sqrt(Math.max(0,1-x*x-y*y))
   light[k]=.43+.74*Math.max(0,.31*x+.55*y+.78*z)
   air[k]=Math.pow(1-z,3)*(.55+.45*y+.16*x)
   out[4*k+3]=255
 }
}
function ocean(a,sb,cb,R){
 const refresh=cachedTilt!==sb,offset=2160+(a*720/Math.PI)%1440;cachedTilt=sb
 for(let j=0;j<N;j++){
   const [y,start]=rows[j]
   for(let i=start;i<N-start;i++){
     const k=j*N+i, z=Z[k],x=(i+.5)*2/N-1
     if(refresh){meridian[k]=Math.atan2(x,z*cb-y*sb)*720/Math.PI
     const v=Math.min(719,360-Math.asin(Math.max(-1,Math.min(1,y*cb+z*sb)))*720/Math.PI)
     uv[k]=(v|0)*1440}
     const p=3*(uv[k]+(((offset+meridian[k]+1440)%1440)|0)),l=light[k],h=air[k],o=4*k
     const tone=(atlas[p]*.5+atlas[p+1]*.5)*l*.68+180*h
     out[o]=tone*.94;out[o+1]=tone*.98;out[o+2]=tone*1.055
   }
 }
 ctx.putImageData(frame,0,0)
 c.drawImage(surface,540-R,540-R,2*R,2*R)
}
const cloud=new Float32Array(points.flat())
const bins=Array.from({length:12},()=>[]),tau=2*Math.PI
const land='#eef2fc'
const coords=[[-80.1918,25.7617],[-70.697,19.4517],[-74.006,40.7128],[-66.106,18.466],[-74.072,4.711],[-99.133,19.433],[-3.704,40.417]]
let count=3,originCity=1,magnify=1,scaleTarget=1,pinch=null,fly=0,nextWave=0
let slots=[0,1,2,3,4,5],swap=0,cycle=0
const clampZoom=x=>Math.max(1,Math.min(3.5,x))
function begin(j){
 clearTouch();pinch=null;dismiss();reset.hidden=true;zone=-1;active=-1;fly=0
 originCity=j;choose(j);goal=null;velocity=roll=spinX=spinY=zoom=0;magnify=scaleTarget=1
 ;[lon,lat]=coords[j];started=performance.now();until=started+3800
 slots=[0,1,2,3,4,5];cycle=swap=0;nextWave=started+8900
}
function updateGlobe(t){
 if(fly&&t>=fly){fly=0;directory();return}
 if(t>=nextWave&&active<0&&!drag&&!pinch&&zone<0&&!reduced){
  const order=[0,3,2,4,5,1],idx=order[cycle%6],unused=groups.map((_,i)=>i).filter(g=>!slots.includes(g))
  slots[idx]=unused[cycle%unused.length];cycle++;swap=t;nextWave=t+4200
 }
}
function adjustZoom(n){
 if(zone>=0){world();goal=null}
 scaleTarget=clampZoom(n);until=performance.now()+4000
}
function explore(){
 if(fly)return
 scaleTarget=1;focusArea(region);fly=performance.now()+(reduced?1:950)
}
function dist(e){const [a,b]=e.touches;return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
sphereInit()
function sphereInit(){
 const globe=$('#sphere')
 globe.addEventListener('dblclick',e=>{if(e.target===canvas){e.preventDefault();adjustZoom(scaleTarget>1?1:2.2)}})
}

function clearTouch(){vx=vy=0;drag=null;velocity=0}
listenWindow('blur',clearTouch)
const sphere=$('#sphere')
let blockClick=0,source=null,buttonIndex=-1
function home(){spinX=spinY=vx=vy=0;velocity=0;goal=-74+360*Math.round((lon+74)/360);until=performance.now()+850}
let roll=0,spinX=0,spinY=0,vx=0,vy=0
function rotateView(dx,dy){
 const length=Math.hypot(dx,dy)
 if(length<1e-7)return
 const u=dy/length,v=dx/length,c=Math.cos(length*rad),s=Math.sin(length*rad)
 const a=lon*rad,b=lat*rad,r=roll*rad
 const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cr=Math.cos(r),sr=Math.sin(r)
 function apply(x,y,z){
  const X=cr*x-sr*y,Y=sr*x+cr*y,k=(u*X+v*Y)*(1-c)
  return [c*X+s*v*z+k*u,c*Y-s*u*z+k*v,c*z+s*(u*Y-v*X)]
 }
 const north=apply(0,cb,sb),east=apply(ca,-sa*sb,sa*cb),zero=apply(-sa,-ca*sb,ca*cb)
 const cosTilt=Math.hypot(north[0],north[1])
 lat=Math.atan2(north[2],cosTilt)/rad
 if(cosTilt>1e-7){
  lon=Math.atan2(east[2],zero[2])/rad
  roll=Math.atan2(-north[0],north[1])/rad
 }else roll=(Math.atan2(east[1],east[0])/rad+Math.sign(lat)*lon+540)%360-180
}
function turn(amount,vertical=0){
 if(zone>=0)world()
 clearTouch();goal=null;spinX-=amount;spinY+=vertical;until=performance.now()+1800
}
function startMove(p,id,target){if(fly)return false;
 if(drag||target.closest('#pop,#reset'))return false
 buttonIndex=pins.indexOf(target.closest('button'))
 spinX=spinY=vx=vy=0;source=id;velocity=0;goal=null
 drag=[p.clientX,p.clientY,p.clientX,p.clientY,performance.now(),0,canvas.getBoundingClientRect().width]
 return true
}
function slide(p,id){
 if(!drag||source!==id)return
 const dx=p.clientX-drag[0],dy=p.clientY-drag[1],old=lon
 drag[5]=Math.max(drag[5],Math.hypot(dx,dy))
 if(drag[5]<5)return
 if(zone>=0){world();goal=null}
 const scale=140/(magnify*drag[6])
 const ax=(p.clientX-drag[2])*scale,ay=(p.clientY-drag[3])*scale
 if(!ax&&!ay)return
 const now=performance.now(),elapsed=Math.max(7,now-drag[4]),gain=1-Math.exp(-elapsed/35)
 const speed=Math.max(elapsed,Math.hypot(ax,ay)/.32)
 vx+=(ax/speed-vx)*gain;vy+=(ay/speed-vy)*gain
 rotateView(ax,ay)
 drag[2]=p.clientX;drag[3]=p.clientY;drag[4]=now
}
function releaseMove(p,id){
 if(!drag||source!==id)return
 slide(p,id)
 const isTap=drag[5]<5
 if(isTap||performance.now()-drag[4]>80||reduced)vx=vy=velocity=0
 drag=null;source=null;until=performance.now()+180;blockClick=performance.now()+650
 if(isTap){if(buttonIndex>=0)openGroup(buttonIndex);else tap(p)}
}
const nativeTouch='ontouchstart' in window
sphere.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||(nativeTouch&&e.pointerType==='touch'))return
 if(startMove(e,e.pointerId,e.target)){
 try{sphere.setPointerCapture(e.pointerId)}catch{}
 }
})
listenWindow('pointermove',e=>slide(e,e.pointerId))
listenWindow('pointerup',e=>releaseMove(e,e.pointerId))
listenWindow('pointercancel',e=>{if(source===e.pointerId)clearTouch()})
if(nativeTouch){
 const listen=(type,fn)=>sphere.addEventListener(type,fn,{passive:false})
 listen('touchstart',e=>{
 if(e.touches.length===2&&!e.target.closest('#pop,#reset')){
  if(e.cancelable)e.preventDefault()
  clearTouch();fly=0;pinch=[dist(e),zone>=0?2.6:magnify];goal=null;return
 }

 if(e.touches.length===1&&startMove(e.touches[0],'touch',e.target)&&e.cancelable)e.preventDefault()
 })
 listen('touchmove',e=>{
 if(pinch&&e.touches.length>=2){if(e.cancelable)e.preventDefault();adjustZoom(pinch[1]*dist(e)/pinch[0]);return}

 if(!drag||source!=='touch')return
 if(e.cancelable)e.preventDefault()
 slide(e.touches[0],'touch')
 })
 listen('touchend',e=>{
 if(pinch){if(e.cancelable)e.preventDefault();if(e.touches.length<2)pinch=null;blockClick=performance.now()+700;return}

 if(!drag||source!=='touch')return
 if(e.cancelable)e.preventDefault()
 releaseMove(e.changedTouches[0],'touch')
 })
 listen('touchcancel',()=>{pinch=null;clearTouch()})
}
sphere.addEventListener('wheel',e=>{
 if(e.ctrlKey){e.preventDefault();adjustZoom(scaleTarget*Math.exp(-e.deltaY*.01));return}
 if(e.target.closest('#pop,#reset'))return
 e.preventDefault()
 if(zone>=0)world()
 goal=null;velocity=0;spinX=spinY=0
 const k=e.deltaMode?4:.19,limit=x=>Math.max(-35,Math.min(35,x*k))
 rotateView(-limit(e.deltaX),-limit(e.deltaY));until=performance.now()+180
},{passive:false})
function draw(t){
if(!welcome.open)return;requestAnimationFrame(draw);if(document.hidden)return;let dt=Math.min(80,t-last);last=t
updateGlobe(t)
magnify+=(scaleTarget-magnify)*(reduced?1:1-Math.exp(-dt/95))
const age=t-started
zoom+=((zone>=0?1:0)-zoom)*(reduced?1:1-Math.exp(-dt/210))
if(zone>=0){
 const [u,v]=coords[zone],f=reduced?1:1-Math.exp(-dt/205)
 lon+=(u+360*Math.round((lon-u)/360)-lon)*f;lat+=(v-lat)*f;roll*=1-f
}else if(!drag&&!pinch){if(goal!==null){const f=1-Math.exp(-dt/170);lon+=(goal-lon)*f;lat+=(6-lat)*f;roll*=1-f;if(Math.abs(goal-lon)+Math.abs(lat-6)+Math.abs(roll)<.1){goal=null;roll=0}}
else if(Math.hypot(spinX,spinY)>.001){
 const f=reduced?1:1-Math.exp(-dt/105)
 rotateView(spinX*f,spinY*f);spinX*=1-f;spinY*=1-f
}
else if(!reduced){
 const ms=Math.min(dt,72)
 const dec=Math.exp(-ms/320)
 if(Math.abs(vx)+Math.abs(vy)>.0001){rotateView(vx*320*(1-dec),vy*320*(1-dec));vx*=dec;vy*=dec}
 else vx=vy=0
 lon+=velocity*ms;velocity*=Math.exp(-ms/260)
 if(active<0&&t>until&&magnify<1.02){const blend=Math.min(1,(t-until)/680);lon+=ms*.0065*blend}
}}
const a=lon*rad,b=lat*rad,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b),R=513*(magnify*(1-zoom)+2.6*zoom)
function project(x,y){
 x=x*rad-a;y*=rad
 const u=Math.cos(y)*Math.sin(x),v=Math.sin(y)*cb-Math.cos(y)*Math.cos(x)*sb,z=Math.sin(y)*sb+Math.cos(y)*Math.cos(x)*cb
 const cr=Math.cos(roll*rad),sr=Math.sin(roll*rad)
 return [540+R*(cr*u-sr*v),540-R*(sr*u+cr*v),z]
}
c.clearRect(0,0,1080,1080);c.save();c.globalAlpha=1-zoom;orbit(false);c.restore();c.save();c.beginPath();c.arc(540,540,515,0,7);c.clip()
c.fillStyle='#4c4f55';c.shadowColor='#cad6ec80';c.shadowBlur=30;dot(540,540,R);c.shadowBlur=0
c.translate(540,540);c.rotate(-roll*rad);c.translate(-540,-540);ocean(a,sb,cb,R)
c.save();c.beginPath();c.arc(540,540,R,0,7);c.clip()
c.globalAlpha=.22;pulse(790,65,393,'#ffffff');c.restore()
c.fillStyle=land
for(const batch of bins)batch.length=0
for(let i=0;i<cloud.length;i+=4){
 const x=cloud[i],y=cloud[i+1],z=cloud[i+2],q=x*sa+y*ca,f=q*cb+z*sb
 if(f<=0)continue
 const l=Math.min(11,Math.floor(cloud[i+3]*(.42+.56*f)*12))
 bins[l].push(540+R*(x*ca-y*sa),540-R*(z*cb-q*sb),.95+1.24*f)
}
for(let i=0;i<bins.length;i++){
 const batch=bins[i];c.globalAlpha=(i+.5)/12
 for(let k=0;k<batch.length;k+=300){
  c.beginPath()
  for(let j=k;j<Math.min(k+300,batch.length);j+=3){
   const x=batch[j],y=batch[j+1],r=batch[j+2];c.moveTo(x+r,y);c.arc(x,y,r,0,tau)
  }
  c.fill()
 }
}
c.restore()
if(R<545){
 const rim=c.createRadialGradient(540,540,487,540,540,514)
 rim.addColorStop(0,'#84889200');rim.addColorStop(.75,'#81869058');rim.addColorStop(.91,'#a7acb4f0');rim.addColorStop(1,'#e3e6eaff')
 c.globalAlpha=Math.min(1,(545-R)/25);c.fillStyle=rim;dot(540,540,513)
}
c.globalAlpha=1-zoom;orbit(true);c.globalAlpha=1
c.strokeStyle='#ffffff70';c.lineWidth=2;c.beginPath();c.arc(540,540,513,0,7);c.stroke()
// Surface dots and business locations share the exact same camera.
const all=coords.slice(0,count).map(v=>{
 const pt=project(...v)
 if(Math.hypot(pt[0]-540,pt[1]-540)>513)pt[2]=-1
 return pt
})
anchors=all
const showZone=j=>zone===-1||zone===j
if(zone<0){
 c.save()
 c.beginPath();c.arc(540,540,513,0,7);c.clip()
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
 if(j>=3&&i!==[0,0,0,1,3,0,2][j])continue;const A=all[i],B=all[j]
 if(A[2]<=0||B[2]<=0)continue
 const at=p=>{
 const x=A[0]*(1-p)+B[0]*p-540,y=A[1]*(1-p)+B[1]*p-540,z=R*(A[2]*(1-p)+B[2]*p)
 const k=R/Math.hypot(x,y,z)
 return [540+x*k,540+y*k]
 }
 c.globalAlpha=Math.min(1,Math.min(A[2],B[2])*9)
 c.beginPath();c.moveTo(...A);for(let n=1;n<=20;n++)c.lineTo(...at(n/20))
 c.strokeStyle='#ffe9b3';c.lineWidth=2.7;c.stroke()
 const p=((reduced?.27:t/3100)+i*.39+j*.16)%1
 const pt=at(p)
 pulse(...pt,18,'#ffae45');c.fillStyle='#fffae0';dot(...pt,4.5)
 }
 c.restore()
}
const layout=[[225,229],[881,294],[216,628],[387,835],[825,757],[535,122]]
const local=[[-265,-82],[0,-285],[265,-82],[-280,125],[280,125]]
const localGroups=zone>=0?groups.map((_,g)=>g).filter(g=>members(g).length):[]
pins.forEach((el,g)=>{
 const slot=zone<0?slots.indexOf(g):localGroups.indexOf(g)
 const ids=members(g)
 const i=ids.reduce((best,k)=>best<0||all[cityOf[k]][2]>all[cityOf[best]][2]?k:best,-1)
 if(i<0||slot<0){el.style.display='none';return}
 const label=titles[g]
 if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label)
 const j=cityOf[i],base=all[j]
 const xy=local[slot]||[0,-270]
 let X=layout[slot][0]*(1-zoom)+(540+xy[0])*zoom
 let Y=layout[slot][1]*(1-zoom)+(540+xy[1])*zoom
 if(zone<0)for(const [px,py,z] of all){
 if(z<=0)continue
 const d=Math.hypot(X-px,Y-py)
 if(d<98){const a=Math.atan2(Y-py,X-px);X=px+98*Math.cos(a);Y=py+98*Math.sin(a)}
 }
 const dx=X-base[0],dy=Y-base[1]
 const op=reduced?1:Math.max(0,Math.min(1,(age-570-slot*225)/480))
 const depth=zone>=0?1:.86+.22*Math.max(0,base[2])
 el.style.transform='translate(-50%,-50%) scale('+depth+')'
 if(el.dataset.groupSlot!==String(slot)){
  if(!reduced&&swap&&zone<0)el.animate([{opacity:0},{opacity:1}],{duration:580})
  el.dataset.groupSlot=slot
 }
 const visible=showZone(j)&&base[2]>0&&X>59&&X<1021&&Y>58&&Y<1020
 el.style.display=visible?'grid':'none';if(!visible)return
 el.classList.toggle('lit',active===i);
 el.style.opacity=op*Math.min(1,base[2]*8);el.style.left=X/10.8+'%';el.style.top=Y/10.8+'%'
 const len=Math.hypot(dx,dy)||1
 let end=[X-49*dx/len,Y-49*dy/len]
 for(const city of new Set(ids.map(k=>cityOf[k]))){
  if(city===j||all[city][2]<=0)continue
  const pt=all[city],d=Math.hypot(X-pt[0],Y-pt[1])
  if(d<=58)continue
  c.save();c.beginPath();c.arc(540,540,513,0,7);c.clip();c.globalAlpha=op*Math.min(1,pt[2]*4)
  connection(pt,[X-49*(X-pt[0])/d,Y-49*(Y-pt[1])/d],city,t);c.restore()
 }
 c.save();c.beginPath();c.arc(540,540,513,0,7);c.clip();c.globalAlpha=op*Math.min(1,Math.max(0,base[2]*4));if(len>58)connection(base,end,i,t)
 if(!reduced){
 const spark=Math.pow(.5+.5*Math.sin(t/570+i*1.75),6)
 pulse(...end,10+spark*41,'#ffbc58')
 }
 c.restore()
})
all.forEach(([x,y,z],j)=>{
 if(z<=0||!showZone(j)||Math.hypot(x-540,y-540)>515)return
 if(!reduced){
 const period=5600,phase=(t+j*1643)%period,elapsed=phase
 if(elapsed<1150){
 const f=elapsed/1150
 c.save();c.strokeStyle='#ffd999';c.lineWidth=3;c.globalAlpha=.9*(1-f);c.beginPath();c.arc(x,y,13+f*70,0,Math.PI*2);c.stroke();c.restore()
 }}

 pulse(x,y,reduced?43:46+9*Math.sin(t/650+x*.02),'#ffc175');c.fillStyle='#ffc147';c.shadowColor='#ffc158';c.shadowBlur=22;dot(x,y,11);c.fillStyle='#fff6ce';dot(x,y,7);c.shadowBlur=0
})
}

host.addEventListener('click',e=>e.stopPropagation())
reset.onclick=world
const actions=root.querySelectorAll('footer button')
actions[0].onclick=explore
actions[1].onclick=()=>welcome.querySelector('a[href*="registro"]').click()
actions[2].onclick=()=>welcome.querySelector('a[href*="login"]').click()
begin(control('country').value==='US'?(control('us-state').value==='NY'?2:0):1)
welcome.prepend(host)
welcome.querySelector('.entrada').style.display='none'
welcome.style.background='#000'
welcome.style.borderRadius='0'
welcome.addEventListener('close',()=>{host.remove()},{once:true})
requestAnimationFrame(draw)
})()
