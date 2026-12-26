const KEY='control-cocina-movements-v1';
let movements=[];
let kind='Entrada';
const $=id=>document.getElementById(id);
try{movements=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(movements))movements=[]}catch(e){movements=[]}
function save(){localStorage.setItem(KEY,JSON.stringify(movements));render()}
function setKind(k){kind=k;$('entryBtn').classList.toggle('selected',k==='Entrada');$('exitBtn').classList.toggle('selected',k==='Salida');$('movementForm').querySelector('button[type=submit]').textContent='Guardar '+k.toLowerCase()}
$('entryBtn').addEventListener('click',()=>setKind('Entrada'));
$('exitBtn').addEventListener('click',()=>setKind('Salida'));
document.querySelectorAll('nav button').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b===btn));
 ['movement','stock','history'].forEach(id=>$(id).classList.toggle('hidden',id!==btn.dataset.tab));
}));
function balance(name,unit){return movements.filter(m=>m.product.toLowerCase()===name.toLowerCase()&&m.unit===unit).reduce((s,m)=>s+(m.kind==='Entrada'?m.quantity:-m.quantity),0)}
$('movementForm').addEventListener('submit',e=>{
 e.preventDefault();
 const product=$('product').value.trim(), quantity=Number($('quantity').value), unit=$('unit').value;
 if(!product||!Number.isFinite(quantity)||quantity<=0){alert('Revisa el producto y la cantidad.');return}
 const current=balance(product,unit);
 if(kind==='Salida'&&quantity>current+1e-9){alert(`Existencia insuficiente. Disponible: ${current} ${unit}.`);return}
 movements.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),kind,product,quantity,unit,area:$('area').value,responsible:$('responsible').value.trim(),notes:$('notes').value.trim(),createdAt:new Date().toISOString()});
 save();e.target.reset();$('unit').value=unit;setKind('Entrada');alert('Movimiento guardado en este teléfono.');
});
function render(){
 const products=new Map();
 movements.forEach(m=>{const key=m.product.toLowerCase()+'|'+m.unit;if(!products.has(key))products.set(key,{name:m.product,unit:m.unit,stock:0});products.get(key).stock+=m.kind==='Entrada'?m.quantity:-m.quantity});
 $('productCount').textContent=products.size;
 $('entryCount').textContent=movements.filter(m=>m.kind==='Entrada').length;
 $('exitCount').textContent=movements.filter(m=>m.kind==='Salida').length;
 const list=[...products.values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
 $('stockList').className=list.length?'':'empty';
 $('stockList').innerHTML=list.length?list.map(p=>`<div class="item"><div><b>${escapeHtml(p.name)}</b><small>Existencia disponible</small></div><div class="qty">${fmt(p.stock)} ${escapeHtml(p.unit)}</div></div>`).join(''):'Todavía no hay productos. Registra una entrada para comenzar.';
 const recent=[...movements].reverse();
 $('historyList').className=recent.length?'':'empty';
 $('historyList').innerHTML=recent.length?recent.map(m=>`<div class="item"><div><b>${escapeHtml(m.product)} <span class="pill">${m.kind}</span></b><small>${escapeHtml(m.area)}${m.responsible?' · '+escapeHtml(m.responsible):''}<br>${new Date(m.createdAt).toLocaleString('es-CO')}${m.notes?' · '+escapeHtml(m.notes):''}</small></div><div class="qty ${m.kind==='Entrada'?'positive':'negative'}">${m.kind==='Entrada'?'+':'−'}${fmt(m.quantity)} ${escapeHtml(m.unit)}</div></div>`).join(''):'Todavía no hay movimientos registrados.';
}
function fmt(n){return Number(n.toFixed(3)).toLocaleString('es-CO')}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function connection(){const online=navigator.onLine;$('dot').classList.toggle('off',!online);$('connection').textContent=online?'Con conexión':'Sin internet · modo local activo'}
window.addEventListener('online',connection);window.addEventListener('offline',connection);
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
connection();render();