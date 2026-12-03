(function(){
'use strict';
var raw=document.getElementById('shop-data');if(!raw)return;
var D=JSON.parse(raw.textContent),ITEMS=D.items,OPTS=D.opts,PIECES=D.pieces,SIZES=D.sizes;
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches,cfg=null,offline=false,demo=false;
function eur(c){return (c/100).toFixed(2).replace('.',',')+' €';}
function cents(s){return Math.round(parseFloat(String(s).replace('.','').replace(',','.'))*100);}
function loadCart(){try{var c=JSON.parse(localStorage.getItem('oase-cart')||'null');if(c&&Array.isArray(c.lines)){c.lines=c.lines.filter(function(l){return ITEMS[l.id]&&l.qty>0;});return c;}}catch(e){}return {lines:[],mode:'abholung',plz:''};}
var cart=loadCart();
function save(){try{localStorage.setItem('oase-cart',JSON.stringify(cart));}catch(e){}}
function optsOf(id){return OPTS[ITEMS[id].c]||null;}
function extraOf(id,name){var o=optsOf(id);return o&&o.extras?o.extras.filter(function(x){return x[0]===name;})[0]:null;}
function unit(l){var u=ITEMS[l.id].p;(l.extras||[]).forEach(function(n){var x=extraOf(l.id,n);if(x)u+=cents(x[1]);});return u;}
function keyOf(l){return [l.id,(l.extras||[]).slice().sort().join(','),l.sauce1||'',l.sauce2||'',(l.wishes||[]).slice().sort().join(',')].join('|');}
function totals(){var sub=0,n=0;cart.lines.forEach(function(l){sub+=unit(l)*l.qty;n+=l.qty;});var fee=0,min=0,zone=null;
 if(cart.mode==='lieferung'&&cfg){zone=cfg.zones[cart.plz]||null;if(zone){min=zone.min;fee=(cfg.freeFrom!=null&&sub>=cfg.freeFrom)?0:zone.fee;}}
 return {sub:sub,n:n,fee:fee,min:min,zone:zone,total:sub+fee};}
function addLine(l){var k=keyOf(l),ex=cart.lines.filter(function(x){return keyOf(x)===k;})[0];if(ex)ex.qty=Math.min(20,ex.qty+l.qty);else cart.lines.push(l);save();render();}

/* ---------- fly to cart ---------- */
function fly(img){if(reduce||!img||!img.animate)return;var target=window.matchMedia('(max-width:1020px)').matches?$('#cart-fab'):$('#cart .cart-head');
 var a=img.getBoundingClientRect(),b=target.getBoundingClientRect(),c=img.cloneNode(true);c.className='flyer';
 c.style.left=a.left+'px';c.style.top=a.top+'px';c.style.width=a.width+'px';c.style.height=a.height+'px';document.body.appendChild(c);
 var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 c.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-80)+'px) scale(.6) rotate(140deg)',opacity:1,offset:.55},
  {transform:'translate('+dx+'px,'+dy+'px) scale(.12) rotate(320deg)',opacity:.3}],{duration:700,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=function(){c.remove();
  var f=$('#cart-fab');f.classList.remove('bump');void f.offsetWidth;f.classList.add('bump');};}

/* ---------- cart ---------- */
function lineSub(l){var s=[];(l.extras||[]).forEach(function(n){s.push('+ '+n);});if(l.sauce1)s.push(l.sauce1);if(l.sauce2&&l.sauce2!=='ohne weitere Sauce')s.push(l.sauce2);(l.wishes||[]).forEach(function(w){s.push(w);});return s.join(' · ');}
function render(){var ul=$('#cart-lines');ul.textContent='';
 cart.lines.forEach(function(l,i){var it=ITEMS[l.id],li=el('li'),im=el('img');im.src=it.img;im.alt='';im.width=48;im.height=48;li.appendChild(im);
  li.appendChild(el('span','cl-name',it.n));li.appendChild(el('span','cl-price',eur(unit(l)*l.qty)));
  var sub=lineSub(l);if(sub)li.appendChild(el('span','cl-sub',sub));
  var q=el('div','cl-qty'),box=el('div','qty'),m=el('button',null,'−'),p=el('button',null,'+'),del=el('button','cl-del','Entfernen');
  m.type=p.type=del.type='button';m.setAttribute('aria-label','Weniger '+it.n);p.setAttribute('aria-label','Mehr '+it.n);
  m.onclick=function(){l.qty--;if(l.qty<1)cart.lines.splice(i,1);save();render();};
  p.onclick=function(){l.qty=Math.min(20,l.qty+1);save();render();};
  del.onclick=function(){cart.lines.splice(i,1);save();render();};
  box.appendChild(m);box.appendChild(el('b',null,String(l.qty)));box.appendChild(p);q.appendChild(box);q.appendChild(del);li.appendChild(q);ul.appendChild(li);});
 var t=totals(),has=cart.lines.length>0;
 $('#cart-empty').hidden=has;$('#cart-sum').hidden=!has;
 $('#sum-sub').textContent=eur(t.sub);$('#sum-total').textContent=eur(t.total);
 $$('.cart-sum .fee').forEach(function(e){e.hidden=cart.mode!=='lieferung';});
 $('#sum-fee').textContent=!t.zone?'–':(t.fee?eur(t.fee):'gratis');
 $('#fab-n').textContent=t.n;$('#fab-total').textContent=eur(t.total);
 $$('#mode-seg button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-mode')===cart.mode);});
 $('#plz-row').hidden=cart.mode!=='lieferung';
 var mb=$('#minbar'),short=t.zone&&t.sub<t.min;
 mb.hidden=!(cart.mode==='lieferung'&&t.zone&&has);
 if(!mb.hidden){$('#minbar-fill').style.width=Math.min(100,t.sub/Math.max(1,t.min)*100)+'%';
  $('#minbar-text').textContent=short?'Noch '+eur(t.min-t.sub)+' bis zum Mindestbestellwert ('+eur(t.min)+').':(t.fee?(cfg.freeFrom!=null?'Gratis-Lieferung ab '+eur(cfg.freeFrom)+'.':''):'Mindestbestellwert erreicht – Lieferung gratis.');}
 var why='';
 if(offline)why='Online-Bestellung ist gerade nicht erreichbar. Bitte rufen Sie uns an: '+D.phone;
 else if(cfg&&!cfg.accepting)why='Im Moment nehmen wir keine Online-Bestellungen an.';
 else if(cfg&&!cfg.open)why='Bestellen ist während der Öffnungszeiten möglich.';
 else if(cart.mode==='lieferung'&&!t.zone)why='Bitte wählen Sie Ihre Postleitzahl.';
 else if(short)why='Der Mindestbestellwert ist noch nicht erreicht.';
 $('#cart-go').disabled=!cfg||!!why;$('#cart-hint').textContent=why;
 var counts={};cart.lines.forEach(function(l){counts[l.id]=(counts[l.id]||0)+l.qty;});
 $$('.pcard').forEach(function(c){var n=counts[c.getAttribute('data-id')]||0,b=$('.pcount',c);c.classList.toggle('in-cart',n>0);
  if(n&&!b){b=el('span','pcount');c.appendChild(b);}if(b){if(n)b.textContent=n+'×';else b.remove();}});
}

/* ---------- builder (pizza toppings, burger sauces) ---------- */
var B={id:null,qty:1,extras:[],wishes:[],sauce1:null,sauce2:null,placed:{}};
function bTotal(){$('#b-total').textContent=eur(unit({id:B.id,extras:B.extras})*B.qty);$('#b-n').textContent=B.qty;}
function dropPieces(x,from){var key=x[2],n=x[3]||6;if(!key||!PIECES[key])return;var layer=$('#b-layer'),box=layer.getBoundingClientRect(),src=from?from.getBoundingClientRect():null,list=[];
 for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,r=Math.sqrt(.04+Math.random()*.96)*36;if(key==='egg'){a=i*Math.PI+.7;r=17;}
  var px=50+Math.cos(a)*r,py=50+Math.sin(a)*r,rot=Math.round(Math.random()*360),p=el('span','piece');
  p.style.left=px+'%';p.style.top=py+'%';p.style.width=(SIZES[key]||9)+'%';
  p.innerHTML='<svg viewBox="-50 -50 100 100" aria-hidden="true">'+PIECES[key]+'</svg>';
  var end='translate(-50%,-50%) rotate('+rot+'deg)';p.style.transform=end;layer.appendChild(p);list.push(p);
  if(!reduce&&p.animate){var dx=src?(src.left+src.width/2)-(box.left+box.width*px/100):(Math.random()-.5)*80,dy=src?src.top-(box.top+box.height*py/100):-box.height*.9;
   p.animate([{transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) rotate('+(rot-240)+'deg) scale(2)',opacity:0},
    {transform:'translate(-50%,-50%) translate('+dx*.35+'px,'+(dy*.35-40)+'px) rotate('+(rot-120)+'deg) scale(1.7)',opacity:1,offset:.4},
    {transform:end+' scale(1.25)',opacity:1,offset:.8},{transform:end+' scale(.92)',offset:.9},{transform:end+' scale(1)'}],
    {duration:680+Math.random()*240,delay:i*60,easing:'cubic-bezier(.3,.6,.4,1)',fill:'backwards'});}}
 B.placed[x[0]]=list;
 var st=$('#b-img');if(!reduce&&st.animate)st.animate([{transform:'scale(1)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:320,delay:560,easing:'ease-out'});}
function liftPieces(name){(B.placed[name]||[]).forEach(function(p,i){if(!reduce&&p.animate){p.animate([{opacity:1},{transform:p.style.transform+' translateY(-40px) scale(.3)',opacity:0}],{duration:280,delay:i*18,fill:'forwards',easing:'ease-in'}).onfinish=function(){p.remove();};}else p.remove();});delete B.placed[name];}
function chip(label,price,key){var b=el('button','chip'+(key?'':' plain'));b.type='button';b.setAttribute('aria-pressed','false');
 if(key&&PIECES[key]){var i=el('i');i.innerHTML='<svg viewBox="-50 -50 100 100" aria-hidden="true">'+PIECES[key]+'</svg>';b.appendChild(i);}
 b.appendChild(el('span',null,label));if(price)b.appendChild(el('small',null,'+ '+price+' €'));return b;}
function group(title){var o=$('#b-opts');o.appendChild(el('h3',null,title));var d=el('div','chips');o.appendChild(d);return d;}
function openBuilder(id){var it=ITEMS[id],o=optsOf(id);B={id:id,qty:1,extras:[],wishes:[],sauce1:null,sauce2:null,placed:{}};
 $('#b-title').textContent=it.n;$('#b-text').textContent=it.t;$('#b-img').src=it.img;$('#b-layer').textContent='';$('#b-opts').textContent='';
 ['sauce1','sauce2'].forEach(function(k,idx){if(!o[k])return;var g=group(idx?'Zweite Sauce':'Erste Sauce');B[k]=o[k][idx?0:0];
  o[k].forEach(function(s,j){var c=chip(s);if(j===0){c.classList.add('on');c.setAttribute('aria-pressed','true');}
   c.onclick=function(){B[k]=s;$$('.chip',g).forEach(function(x){var on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});};g.appendChild(c);});});
 if(o.extras){var g2=group(o.extras[0].length>2?'Extra-Zutaten – tippen und auf die Pizza werfen':'Extras');
  o.extras.forEach(function(x){var c=chip(x[0],x[1],x[2]);c.onclick=function(){var k=B.extras.indexOf(x[0]);
   if(k<0){B.extras.push(x[0]);c.classList.add('on');c.setAttribute('aria-pressed','true');dropPieces(x,c);}else{B.extras.splice(k,1);c.classList.remove('on');c.setAttribute('aria-pressed','false');liftPieces(x[0]);}bTotal();};g2.appendChild(c);});}
 if(o.wuensche){var g3=group('Sonderwünsche');o.wuensche.forEach(function(wn){var c=chip(wn);c.onclick=function(){var k=B.wishes.indexOf(wn);if(k<0)B.wishes.push(wn);else B.wishes.splice(k,1);c.classList.toggle('on',k<0);c.setAttribute('aria-pressed',k<0?'true':'false');};g3.appendChild(c);});}
 bTotal();$('#builder').showModal();}
$$('#b-qty button').forEach(function(b){b.onclick=function(){B.qty=Math.max(1,Math.min(20,B.qty+parseInt(b.getAttribute('data-d'),10)));bTotal();};});
$('#b-add').onclick=function(){var l={id:B.id,qty:B.qty};if(B.extras.length)l.extras=B.extras.slice();if(B.wishes.length)l.wishes=B.wishes.slice();if(B.sauce1)l.sauce1=B.sauce1;if(B.sauce2)l.sauce2=B.sauce2;
 var img=$('#b-img');fly(img);$('#builder').close();addLine(l);};

/* ---------- product cards ---------- */
$$('.pcard').forEach(function(c){var id=c.getAttribute('data-id');function go(){if(c.classList.contains('off'))return;if(optsOf(id))openBuilder(id);else{fly($('.pimg img',c));addLine({id:id,qty:1});}}
 $('.padd',c).addEventListener('click',go);$('.pimg',c).addEventListener('click',go);});
$$('#mode-seg button').forEach(function(b){b.onclick=function(){cart.mode=b.getAttribute('data-mode');save();render();};});
$('#cart-plz').onchange=function(){cart.plz=this.value;save();render();};
$('#cart-fab').onclick=function(){$('#cart').classList.add('open');};
$('#cart-close').onclick=function(){$('#cart').classList.remove('open');};
$$('[data-close]').forEach(function(b){b.onclick=function(){b.closest('dialog').close();};});
$$('dialog.dlg').forEach(function(d){d.addEventListener('click',function(ev){if(ev.target===d)d.close();});});

/* ---------- checkout ---------- */
var PAYLABEL={bar:'Bar bei Übergabe',karte:'Mit Karte bei Übergabe',online:'Jetzt online mit Karte zahlen'};
function openCheckout(){var t=totals(),del=cart.mode==='lieferung';
 $('#co-mode').textContent=del?'Lieferung nach '+cart.plz+' '+(t.zone?t.zone.ort:''):'Abholung in der Pizza Oase';
 $('#co-addr').hidden=!del;$('#co-plz').value=del?cart.plz:'';if(del&&!$('#co-city').value&&t.zone)$('#co-city').value=t.zone.ort;
 var sel=$('#co-time');sel.textContent='';var lead=cfg.lead[cart.mode],o=el('option',null,'So schnell wie möglich (ca. '+lead+' Min)');o.value='asap';sel.appendChild(o);
 (cfg.slots[cart.mode]||[]).forEach(function(s){var x=el('option',null,s+' Uhr');x.value=s;sel.appendChild(x);});
 var pay=$('#co-pay');pay.textContent='';cfg.payments.forEach(function(p,i){var l=el('label'),r=el('input');r.type='radio';r.name='payment';r.value=p;if(i===0)r.checked=true;l.appendChild(r);l.appendChild(el('span',null,PAYLABEL[p]));pay.appendChild(l);});
 var s=$('#co-sum');s.textContent='';function row(a,b,c){var d=el('div',c);d.appendChild(el('span',null,a));d.appendChild(el('span',null,b));s.appendChild(d);}
 cart.lines.forEach(function(l){row(l.qty+' × '+ITEMS[l.id].n,eur(unit(l)*l.qty));});
 if(del)row('Lieferung',t.fee?eur(t.fee):'gratis');row('Gesamt (inkl. MwSt.)',eur(t.total),'tot');
 $('#co-submit').textContent='Zahlungspflichtig bestellen · '+eur(t.total).replace(' ',' ');
 clearErrors();$('#cart').classList.remove('open');$('#checkout').showModal();}
function clearErrors(){$$('#checkout .ferr').forEach(function(e){e.textContent='';});$$('#checkout .field').forEach(function(f){f.classList.remove('bad');});}
function showError(field,msg){var e=field&&$('#checkout .ferr[data-for="'+field+'"]');if(e){e.textContent=msg;var f=e.closest('.field');if(f){f.classList.add('bad');var inp=$('input,select',f);if(inp)inp.focus();}else e.scrollIntoView({block:'center'});}
 else{$('#co-err').textContent=msg;$('#co-err').scrollIntoView({block:'center'});}}
$('#cart-go').onclick=openCheckout;
$('#co-form').addEventListener('submit',function(ev){ev.preventDefault();clearErrors();var del=cart.mode==='lieferung';
 function v(id){return $('#'+id).value.trim();}
 if(v('co-name').length<2)return showError('name','Bitte geben Sie Ihren Namen an.');
 if(!/^[0-9+ ()\/\-]{6,25}$/.test(v('co-phone')))return showError('phone','Bitte geben Sie eine gültige Telefonnummer an.');
 if(del&&v('co-street').length<3)return showError('street','Bitte geben Sie Ihre Adresse an.');
 if(!$('#co-agb').checked)return showError('agb','Bitte bestätigen Sie die AGB und die Datenschutzerklärung.');
 var pay=$('#co-pay input:checked'),btn=$('#co-submit');
 if(demo){var dt=totals(),o={number:1000+Math.floor(Math.random()*9000),status:'neu',mode:cart.mode,time:$('#co-time').value,created:Date.now(),
  items:cart.lines.map(function(l){return {name:ITEMS[l.id].n,qty:l.qty,price:unit(l),extras:(l.extras||[]).map(function(n){return {name:n};}),sauces:[l.sauce1,l.sauce2].filter(Boolean),wishes:l.wishes||[]};}),
  subtotal:dt.sub,deliveryFee:dt.fee,total:dt.total,payment:pay?pay.value:'bar',paymentStatus:'bei_uebergabe'};
  try{sessionStorage.setItem('oase-demo-order',JSON.stringify(o));}catch(e){}cart.lines=[];save();window.location.href='bestellung.html?demo=1';return;}
 btn.disabled=true;
 fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:cart.mode,items:cart.lines,time:$('#co-time').value,payment:pay?pay.value:null,agb:true,
  customer:{name:v('co-name'),phone:v('co-phone'),email:v('co-email'),street:v('co-street'),plz:cart.plz,city:v('co-city'),note:v('co-note')}})})
 .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})
 .then(function(x){if(!x.ok){btn.disabled=false;showError(x.j.field,x.j.error||'Die Bestellung konnte nicht gesendet werden.');return;}
  cart.lines=[];save();window.location.href=x.j.payUrl||('bestellung.html?t='+encodeURIComponent(x.j.token));})
 .catch(function(){btn.disabled=false;showError(null,'Keine Verbindung. Bitte versuchen Sie es erneut oder rufen Sie uns an: '+D.phone);});});

/* ---------- shop state ---------- */
function applyConfig(){var st=$('#shop-status'),al=$('#shop-alert');
 if(offline){st.className='shop-status closed';st.textContent='Online-Bestellung derzeit nicht erreichbar';al.hidden=false;al.textContent='Die Online-Bestellung ist gerade nicht erreichbar. Bitte bestellen Sie telefonisch: '+D.phone;render();return;}
 var h=cfg.hoursToday;
 if(!cfg.accepting){st.className='shop-status closed';st.textContent='Online-Bestellung pausiert';al.hidden=false;al.textContent='Im Moment nehmen wir keine Online-Bestellungen an. Bitte rufen Sie uns an: '+D.phone;}
 else if(!cfg.open){st.className='shop-status closed';st.textContent='Gerade geschlossen'+(h?' · heute '+h[0]+'–'+h[1]+' Uhr':'');al.hidden=false;al.textContent='Wir haben gerade geschlossen'+(h?' (heute geöffnet von '+h[0]+' bis '+h[1]+' Uhr)':'')+'. Sie können Ihren Warenkorb schon zusammenstellen – bestellen ist während der Öffnungszeiten möglich.';}
 else{st.className='shop-status open';st.textContent='Geöffnet · Abholung in ca. '+cfg.lead.abholung+' Min · Lieferung in ca. '+cfg.lead.lieferung+' Min';al.hidden=!demo;if(demo)al.textContent='Demo-Version: Sie können alles ausprobieren – Bestellungen werden nicht an das Restaurant übermittelt.';}
 var sel=$('#cart-plz');sel.textContent='';var o=el('option',null,'PLZ wählen');o.value='';sel.appendChild(o);
 Object.keys(cfg.zones).sort().forEach(function(p){var x=el('option',null,p+' '+cfg.zones[p].ort);x.value=p;sel.appendChild(x);});
 if(!cfg.zones[cart.plz])cart.plz='';sel.value=cart.plz;
 $$('.pcard').forEach(function(c){c.classList.toggle('off',cfg.unavailable.indexOf(c.getAttribute('data-id'))>-1);});
 cart.lines=cart.lines.filter(function(l){return cfg.unavailable.indexOf(l.id)<0;});render();}
function demoConfig(){var d=window.OASE_DEMO,now=new Date(),m=now.getHours()*60+now.getMinutes(),slots={};
 ['abholung','lieferung'].forEach(function(k){var s=[],t=m+d.lead[k];t+=(15-t%15)%15;for(var i=0;i<12;i++){var x=(t+i*15)%1440;s.push(('0'+Math.floor(x/60)).slice(-2)+':'+('0'+x%60).slice(-2));}slots[k]=s;});
 return {open:true,accepting:true,hoursToday:null,lead:d.lead,slots:slots,zones:d.zones,freeFrom:d.freeFrom,payments:['bar','karte'],unavailable:[]};}
function fetchConfig(){if(window.OASE_DEMO){demo=true;cfg=demoConfig();offline=false;applyConfig();return Promise.resolve();}
 return fetch('/api/config',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(c){cfg=c;offline=false;applyConfig();}).catch(function(){offline=true;applyConfig();});}
render();fetchConfig();setInterval(fetchConfig,60000);
})();
