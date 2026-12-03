(function(){
var d=document,w=window,reduce=w.matchMedia('(prefers-reduced-motion: reduce)').matches;
function all(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s));}
/* mobile navigation */
var tb=d.querySelector('.menu-toggle'),nav=d.getElementById('hauptnav');
if(tb&&nav){tb.addEventListener('click',function(){var o=nav.classList.toggle('open');tb.setAttribute('aria-expanded',o?'true':'false');});
nav.addEventListener('click',function(ev){if(ev.target.closest('a')){nav.classList.remove('open');tb.setAttribute('aria-expanded','false');}});}
/* reveal on scroll + count-up */
function countUp(el){var to=+el.getAttribute('data-count'),t0=null;if(reduce||d.hidden){el.textContent=to;return;}el.textContent='0';
(function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1100),v=1-Math.pow(1-p,3);el.textContent=Math.round(to*v);if(p<1)requestAnimationFrame(step);})(performance.now());}
var rev=all('[data-reveal]');
if('IntersectionObserver' in w){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var el=en.target;el.classList.add('in');
all('[data-count]',el).forEach(countUp);io.unobserve(el);});},{threshold:.18,rootMargin:'0px 0px -6% 0px'});rev.forEach(function(el){io.observe(el);});}
else{rev.forEach(function(el){el.classList.add('in');});}
/* scroll-linked motion */
var header=d.querySelector('.site-header'),spins=all('[data-spin]'),shifts=all('[data-shift]'),ticking=false;
function onScroll(){var y=w.scrollY||0;if(header)header.classList.toggle('scrolled',y>30);
if(!reduce){spins.forEach(function(el){el.style.transform='rotate('+(y*parseFloat(el.getAttribute('data-spin'))).toFixed(2)+'deg)';});
shifts.forEach(function(el){var r=el.parentNode.getBoundingClientRect();el.style.transform='translate3d(0,'+(-r.top*parseFloat(el.getAttribute('data-shift'))).toFixed(1)+'px,0)';});}
ticking=false;}
w.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});onScroll();
/* pointer parallax in the hero */
var art=d.querySelector('.hero-art'),deep=all('[data-depth]');
if(art&&!reduce&&w.matchMedia('(pointer:fine)').matches){var tx=0,ty=0,cx=0,cy=0,run=false;
function loop(){cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;deep.forEach(function(el){var k=parseFloat(el.getAttribute('data-depth'));el.style.transform='translate3d('+(cx*k).toFixed(1)+'px,'+(cy*k).toFixed(1)+'px,0)';});
if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002)requestAnimationFrame(loop);else run=false;}
d.querySelector('.hero').addEventListener('pointermove',function(ev){tx=ev.clientX/w.innerWidth-.5;ty=ev.clientY/w.innerHeight-.5;if(!run){run=true;requestAnimationFrame(loop);}});}
/* card tilt */
if(!reduce&&w.matchMedia('(pointer:fine)').matches){all('.tilt').forEach(function(c){
c.addEventListener('pointermove',function(ev){var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
c.style.transition='transform .08s linear';c.style.transform='rotateX('+(-y*9).toFixed(2)+'deg) rotateY('+(x*11).toFixed(2)+'deg) translateY(-6px)';});
c.addEventListener('pointerleave',function(){c.style.transition='transform .5s cubic-bezier(.2,.8,.2,1)';c.style.transform='';});});}
/* menu page: active category + search */
var chips=all('.cat-nav a'),cats=all('.cat');
if(chips.length&&'IntersectionObserver' in w){var bar=d.querySelector('.cat-nav .wrap');
var spy=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;chips.forEach(function(a){var on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('active',on);
if(on&&bar){bar.scrollTo({left:a.offsetLeft-bar.clientWidth/2+a.clientWidth/2,behavior:reduce?'auto':'smooth'});}});});},{rootMargin:'-30% 0px -60% 0px'});
cats.forEach(function(c){spy.observe(c);});}
var q=d.getElementById('suche');
if(q){var empty=d.querySelector('.menu-empty');q.addEventListener('input',function(){var s=q.value.trim().toLowerCase(),any=false;
cats.forEach(function(c){var n=0;all('.dish',c).forEach(function(x){var hit=!s||x.textContent.toLowerCase().indexOf(s)>-1;x.hidden=!hit;if(hit)n++;});c.hidden=!n;if(n)any=true;});
if(empty)empty.hidden=any;});}
})();
