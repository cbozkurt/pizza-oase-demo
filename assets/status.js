(function(){
'use strict';
function $(id){return document.getElementById(id);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function eur(c){return (c/100).toFixed(2).replace('.',',')+' €';}
var q=new URLSearchParams(location.search),token=q.get('t'),timer=null;
var ORDER=['neu','angenommen','in_zubereitung','fertig','abgeschlossen'];
if(q.get('demo')){var d=null;try{d=JSON.parse(sessionStorage.getItem('oase-demo-order'));}catch(e){}
 if(!d){$('st-none').hidden=false;$('st-lead').textContent='';return;}
 var seq=['neu','angenommen','in_zubereitung',d.mode==='lieferung'?'unterwegs':'bereit','abgeschlossen'];
 var tick=function(){d.status=seq[Math.min(seq.length-1,Math.floor((Date.now()-d.created)/7000))];show(d);};
 tick();timer=setInterval(tick,1000);return;}
if(!token||!/^[A-Za-z0-9_\-]{10,60}$/.test(token)){$('st-none').hidden=false;$('st-lead').textContent='';return;}
function show(o){$('st-card').hidden=false;var del=o.mode==='lieferung';
 $('st-title').textContent='Bestellung Nr. '+o.number;$('st-no').textContent='Nr. '+o.number;
 $('st-lead').textContent=(del?'Lieferung ':'Abholung ')+(o.time==='asap'?'so schnell wie möglich':'um '+o.time+' Uhr');
 var steps=['Eingegangen','Angenommen','In Zubereitung',del?'Unterwegs':'Abholbereit'],pos=o.status==='bereit'||o.status==='unterwegs'?3:ORDER.indexOf(o.status);
 var ol=$('st-steps');ol.textContent='';steps.forEach(function(s,i){var li=el('li',null,s);if(o.status==='abgeschlossen'||i<pos)li.className='done';else if(i===pos)li.className='now';ol.appendChild(li);});
 var m=$('st-msg');m.className='st-msg';
 var T={neu:'Ihre Bestellung ist bei uns eingegangen. Wir bestätigen sie in Kürze.',angenommen:'Wir haben Ihre Bestellung angenommen.',in_zubereitung:'Ihre Bestellung wird gerade frisch zubereitet.',
  bereit:'Ihre Bestellung ist fertig und wartet auf Sie!',unterwegs:'Ihre Bestellung ist auf dem Weg zu Ihnen.',abgeschlossen:'Vielen Dank und guten Appetit!',
  storniert:'Diese Bestellung wurde storniert. Bei Fragen rufen Sie uns bitte an.',zahlung_offen:'Wir warten auf die Bestätigung Ihrer Zahlung. Das dauert meist nur wenige Sekunden.'};
 if(o.status==='zahlung_offen'&&q.get('abbruch'))T.zahlung_offen='Die Zahlung wurde abgebrochen. Ihre Bestellung wurde noch nicht aufgegeben – bitte bestellen Sie erneut oder rufen Sie uns an.';
 m.textContent=T[o.status]||'';if(o.status==='storniert'||(o.status==='zahlung_offen'&&q.get('abbruch')))m.className='st-msg bad';
 var ul=$('st-lines');ul.textContent='';o.items.forEach(function(l){var li=el('li'),a=el('span');a.appendChild(document.createTextNode(l.qty+' × '+l.name));
  var sub=[];(l.extras||[]).forEach(function(x){sub.push('+ '+x.name);});(l.sauces||[]).forEach(function(s){sub.push(s);});(l.wishes||[]).forEach(function(w){sub.push(w);});
  if(sub.length)a.appendChild(el('small',null,sub.join(' · ')));li.appendChild(a);li.appendChild(el('b',null,eur(l.price*l.qty)));ul.appendChild(li);});
 var dl=$('st-sum');dl.textContent='';function row(a,b,c){dl.appendChild(el('dt',c,a));dl.appendChild(el('dd',c,b));}
 if(del)row('Lieferung',o.deliveryFee?eur(o.deliveryFee):'gratis');row('Gesamt',eur(o.total),'tot');
 row('Zahlung',o.paymentStatus==='bezahlt'?'online bezahlt':(o.payment==='karte'?'mit Karte bei Übergabe':o.payment==='bar'?'bar bei Übergabe':'online – offen'));
 if(o.status==='abgeschlossen'||o.status==='storniert')clearInterval(timer);}
function load(){fetch('/api/orders/'+encodeURIComponent(token),{cache:'no-store'}).then(function(r){if(r.status===404){$('st-none').hidden=false;$('st-card').hidden=true;$('st-lead').textContent='';clearInterval(timer);return null;}return r.json();})
 .then(function(o){if(o&&o.number)show(o);}).catch(function(){$('st-lead').textContent='Keine Verbindung – wir versuchen es gleich noch einmal.';});}
load();timer=setInterval(load,10000);
})();
