(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* Display settings */
var dbtn=$("#dbtn"),panel=$("#dpanel"),form=$("form",panel),prefs=window.csitmPrefs||{};
function save(){try{localStorage.setItem("csitm-display",JSON.stringify(prefs))}catch(e){}}
function show(o){panel.hidden=!o;dbtn.setAttribute("aria-expanded",o)}
Object.keys(prefs).forEach(function(k){var r=$('input[name="'+k+'"][value="'+prefs[k]+'"]',form);if(r)r.checked=true});
dbtn.addEventListener("click",function(){show(panel.hidden)});
$("#dclose").addEventListener("click",function(){show(false);dbtn.focus()});
panel.addEventListener("keydown",function(e){if(e.key==="Escape"){show(false);dbtn.focus()}});
form.addEventListener("change",function(e){prefs[e.target.name]=e.target.value;csitmApply(prefs);save()});
form.addEventListener("reset",function(){prefs={size:"100",colour:"light",space:"normal",motion:prefs.motion};csitmApply(prefs);save()});
form.addEventListener("submit",function(e){e.preventDefault()});

/* Menu on small screens */
var mbtn=$("#mbtn"),menu=$("#menu");
function setMenu(o){menu.classList.toggle("open",o);mbtn.setAttribute("aria-expanded",o)}
mbtn.addEventListener("click",function(){setMenu(!menu.classList.contains("open"))});
menu.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);mbtn.focus()}});

/* Numbers count up once, when they come into view */
if("IntersectionObserver" in window&&!root2().classList.contains("still")&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
 var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,txt=el.textContent,m=txt.match(/^(\d+)(\+?)$/);if(!m)return;var to=+m[1],t0=null;
  el.setAttribute("aria-label",txt);var step=function(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1100);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+m[2];if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})},{threshold:.6});
 $$(".nums strong").forEach(function(n){if(/^\d+\+?$/.test(n.textContent)&&+n.textContent.replace("+","")<1900)cio.observe(n)})}
function root2(){return document.documentElement}

/* Featured speakers: a carousel that moves on its own every few seconds, with a Pause button. It stays still on devices set to reduce motion. */
$$("[data-car]").forEach(function(c){var t=$(".car-t",c),p=$("[data-cp]",c),n=$("[data-cn]",c),a=$("[data-cauto]",c),timer=null,held=false,
 w=function(){var li=$("li",t);return li?li.getBoundingClientRect().width+16:300},
 go=function(d){var max=t.scrollWidth-t.clientWidth-2;if(d>0&&t.scrollLeft>=max)t.scrollTo({left:0,behavior:"smooth"});else t.scrollBy({left:d*w(),behavior:"smooth"})},
 calm=document.documentElement.classList.contains("still")||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
 run=function(){clearInterval(timer);if(!held&&!calm)timer=setInterval(function(){go(1)},4200)},stop=function(){clearInterval(timer)};
 p.addEventListener("click",function(){go(-1)});n.addEventListener("click",function(){go(1)});
 t.addEventListener("keydown",function(e){if(e.target!==t)return;if(e.key==="ArrowRight"){e.preventDefault();go(1)}if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}});
 if(!calm){a.hidden=false;a.addEventListener("click",function(){held=!held;a.setAttribute("aria-pressed",held);a.textContent=held?"Play":"Pause";held?stop():run()});
  c.addEventListener("mouseenter",stop);c.addEventListener("mouseleave",run);c.addEventListener("focusin",stop);c.addEventListener("focusout",function(e){if(!c.contains(e.relatedTarget))run()});run()}});

/* Speaker groups rise into place once as they come into view */
if("IntersectionObserver" in window&&!document.documentElement.classList.contains("still")){var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("seen");rio.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px"});
 $$(".evb").forEach(function(x){x.classList.add("rv");rio.observe(x)})}

/* ---------- motion ---------- */
var calmAll=document.documentElement.classList.contains("still")||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
/* reading progress and a compact header after the first screen */
var bar=document.createElement("div");bar.className="prog";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
var hp=$(".hero-p img"),tick=false;
function onScroll(){tick=false;var h=document.documentElement,max=h.scrollHeight-h.clientHeight,y=h.scrollTop;bar.style.transform="scaleX("+(max>0?y/max:0)+")";
 document.body.classList.toggle("scrolled",y>140);if(hp&&!calmAll&&y<900)hp.style.setProperty("--py",(y*.18).toFixed(1)+"px")}
addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
/* things rise or wipe into place once, as they reach the screen */
if("IntersectionObserver" in window&&!calmAll){var vio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("seen");vio.unobserve(e.target)}})},{rootMargin:"0px 0px -7% 0px"});
 $$(".band h2.big,.card,.proj,.ecard,.tickets>li,.pubs>li,.steps>li,.nums>li,.frames>li,.chair,.quote,.minis,.whos>li,.vals>div,.pil,.cut,.voice,.ra,.ways>li,.news li").forEach(function(x){
  var sib=x.parentElement?Array.prototype.indexOf.call(x.parentElement.children,x):0;x.style.setProperty("--d",Math.min(sib,6)*70+"ms");x.classList.add("rv");vio.observe(x)})}
/* the speaker names glide along; Pause stops them */
$$(".mqs").forEach(function(m){var b=$("[data-mq]",m);if(calmAll)return;b.hidden=false;b.addEventListener("click",function(){var on=m.classList.toggle("held");b.setAttribute("aria-pressed",on);b.textContent=on?"Play":"Pause"})});

/* Five pillars */
$$(".pil").forEach(function(p){p.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 $$("li",p).forEach(function(l){var on=l.contains(b);l.classList.toggle("open",on);$("button",l).setAttribute("aria-expanded",on)})})});

/* Team slider. The middle card is the only one reachable by Tab; the others are inert until shown. Large text sizes keep the plain grid. */
$$("[data-cf]").forEach(function(c){if(document.documentElement.classList.contains("big-t"))return;
 var it=$$(".cf-i",c),d=$$("[data-cfi]",c),st=$("[data-cfs]",c),n=it.length,k=0,first=true;if(n<2)return;
 c.classList.add("on");$(".cf-n",c).hidden=false;
 function fit(){var h=0;it.forEach(function(i){h=Math.max(h,i.offsetHeight)});c.style.setProperty("--cfh",(h+56)+"px")}
 function go(j){k=(j+n)%n;it.forEach(function(i,x){var r=(x-k+n)%n,cl=r===0?"c0":r===1?"cr":r===n-1?"cl":"";i.className="cf-i"+(cl?" "+cl:"");i.inert=r!==0;i.setAttribute("aria-hidden",r!==0)});
  d.forEach(function(b,x){b.setAttribute("aria-current",x===k)});if(!first)st.textContent=(k+1)+" of "+n+": "+$("h3",it[k]).textContent;first=false}
 $("[data-cfp]",c).addEventListener("click",function(){go(k-1)});$("[data-cfn]",c).addEventListener("click",function(){go(k+1)});
 d.forEach(function(b,x){b.addEventListener("click",function(){go(x)})});
 it.forEach(function(i,x){i.addEventListener("click",function(){if(x!==k)go(x)})});
 var sx=null;c.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
 c.addEventListener("touchend",function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(k+(dx<0?1:-1));sx=null});
 go(0);fit();addEventListener("resize",fit);addEventListener("load",fit)});

/* Focus areas: one group open at a time. Pointing at a group opens it on wide screens. */
$$(".fa").forEach(function(f){var open=function(b){$$(".fa>li",f).forEach(function(l){var on=l.contains(b);l.classList.toggle("open",on);$(".fa-b",l).setAttribute("aria-expanded",on)})};
 $$(".fa>li",f).forEach(function(l,i){l.classList.toggle("open",i===0)});
 f.addEventListener("click",function(e){var b=e.target.closest(".fa-b");if(b)open(b)});
 if(window.matchMedia&&matchMedia("(hover:hover) and (min-width:58rem)").matches)$$(".fa-b",f).forEach(function(b){b.addEventListener("mouseenter",function(){if(!document.documentElement.classList.contains("big-t"))open(b)})})});

/* Windows: people and photos. <dialog> keeps focus inside and returns it on close. */
$$("dialog").forEach(function(d){d.addEventListener("click",function(e){if(e.target===d||e.target.closest("[data-close]")||e.target.closest("a[href]"))d.close()})});
var spot=$("#spot"),wide=function(){return window.matchMedia&&matchMedia("(min-width: 58rem)").matches&&!root.classList.contains("big-t")},root=document.documentElement;
function showSpot(b){var t=document.getElementById("sp-"+b.dataset.sp);if(!t)return;spot.textContent="";spot.appendChild(t.content.cloneNode(true));
 $$(".spk").forEach(function(x){x.setAttribute("aria-pressed",x===b)});spot.classList.remove("swap");void spot.offsetWidth;spot.classList.add("swap")}

document.addEventListener("click",function(e){var b=e.target.closest("[data-dialog]");if(b&&b.dataset.sp&&spot&&wide()){showSpot(b);return}if(b){var d=document.getElementById(b.dataset.dialog);d.showModal();d.scrollTop=0;$("h2",d).focus()}});
var shot=$("#shot"),shots=$$("[data-shot]"),si=0;
if(shot){var put=function(i){si=(i+shots.length)%shots.length;var b=shots[si].dataset,m=$("img",shot);m.src=b.shot;m.alt=b.alt;$("#shotcap").textContent=b.cap+" (photo "+(si+1)+" of "+shots.length+")";$("a",shot).setAttribute("href",b.ev)};$("#shotcap").setAttribute("aria-live","polite");
 shots.forEach(function(b,i){b.addEventListener("click",function(){put(i);shot.showModal()})});
 $("[data-sp]",shot).addEventListener("click",function(){put(si-1)});$("[data-sn]",shot).addEventListener("click",function(){put(si+1)});
 shot.addEventListener("close",function(){shots[si].focus()});
 shot.addEventListener("keydown",function(e){if(e.key==="ArrowRight")put(si+1);if(e.key==="ArrowLeft")put(si-1)})}

/* Filters on Projects and Events */
$$(".filters").forEach(function(f){f.hidden=false;var box=f.closest(".wrap"),st=$(".status",box),noun=f.dataset.noun;
 f.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.f,n=0;
  $$("button",f).forEach(function(x){x.setAttribute("aria-pressed",x===b)});
  $$("[data-cat]",box).forEach(function(a){a.hidden=v!=="all"&&a.dataset.cat!==v;if(!a.hidden)n++});
  $$(".yr-g,.evb",box).forEach(function(g){g.hidden=!$$("li[data-cat]",g).some(function(l){return !l.hidden})});st.textContent="Showing "+n+" "+noun+(n===1?"":"s")+(v==="all"?"":" in "+b.textContent)})});

/* Links to a closed section open it */
function openAt(t){if(t&&t.tagName==="DETAILS"){t.open=true;$("summary",t).focus({preventScroll:true});t.scrollIntoView();return true}}
if(!$(".page")){var oh=function(){openAt(document.getElementById(location.hash.slice(1)))};addEventListener("hashchange",oh);oh();
 document.addEventListener("click",function(e){var a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)oh()})}

/* Search */
var sf=$("#sform");
if(sf)sf.addEventListener("submit",function(e){e.preventDefault();
 var q=$("#q").value.trim(),list=$("#results"),st=$("#sstatus");list.textContent="";
 if(!q){st.textContent="Type a word to search for, such as cybercrime or internship.";$("#q").focus();return}
 var fold=function(s){return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/tokeniz/g,"tokenis")};
 var w=fold(q).split(/\s+/);
 var hits=(window.CSITM_INDEX||[]).map(function(d){var t=fold(d.t),x=fold(d.x),s=0;
  for(var i=0;i<w.length;i++){var a=t.indexOf(w[i])>-1,b=x.indexOf(w[i])>-1;if(!a&&!b)return null;s+=(a?5:0)+(b?1:0)}return{d:d,s:s}})
  .filter(Boolean).sort(function(a,b){return b.s-a.s});
 st.textContent=hits.length?hits.length+(hits.length===1?" result":" results")+" for “"+q+"”":"No results for “"+q+"”. Try fewer words or a different spelling.";
 hits.forEach(function(h){var li=document.createElement("li"),a=document.createElement("a"),p=document.createElement("p"),s=h.d.x;
  a.href=h.d.u;a.textContent=h.d.t;p.textContent=h.d.p+": "+(s.length>170?s.slice(0,170).replace(/\s\S*$/,"")+"…":s);li.append(a,p);list.append(li)})});

/* Listen to this page (browser speech, for readers without a screen reader) */
var synth=window.speechSynthesis,q=[],at=0,run=0,stopAll=function(){};
if(synth&&window.SpeechSynthesisUtterance){
 $$(".listen-slot").forEach(function(slot){
  slot.className="listen";
  var go=document.createElement("button"),end=document.createElement("button"),state="idle";go.type=end.type="button";
  go.textContent="Listen to this page";end.textContent="Stop reading";end.hidden=true;slot.append(go,end);
  var mark=function(el){$$(".reading").forEach(function(x){x.classList.remove("reading")});if(el){el.classList.add("reading");el.scrollIntoView({block:"nearest"})}};
  var reset=function(){run++;synth.cancel();state="idle";go.textContent="Listen to this page";end.hidden=true;mark(null)};
  var next=function(id){if(id!==run)return;if(at>=q.length){reset();return}
   var el=q[at++],u=new SpeechSynthesisUtterance(el.innerText);u.lang="en-IN";u.onend=function(){next(id)};mark(el);synth.speak(u)};
  go.addEventListener("click",function(){
   if(state==="play"){synth.pause();state="pause";go.textContent="Resume reading";return}
   if(state==="pause"){synth.resume();state="play";go.textContent="Pause reading";return}
   stopAll();stopAll=reset;synth.cancel();run++;at=0;state="play";go.textContent="Pause reading";end.hidden=false;
   var root=slot.closest(".page")||$("#main");
   q=$$("h1,h2,h3,p,li,dt,dd,address,blockquote",root).filter(function(e){return e.offsetParent&&e.innerText.trim()&&!e.closest("nav,.btns,.next,.act,.filters,form,.tl-c,[aria-hidden],dialog")&&!$("p,li,h3",e)});
   next(run)});
  end.addEventListener("click",function(){reset();go.focus()});
 });
 addEventListener("pagehide",function(){synth.cancel()});
}

/* Single-file preview only: show one page at a time by hash */
var pages=$$(".page");
if(pages.length){
 var first=true,route=function(){
  var id=location.hash.slice(1)||"page-index",t=document.getElementById(id);
  if(id==="main"){var c=pages.filter(function(p){return !p.hidden})[0];if(c)$("h1",c).focus();return}
  if(!t){t=pages[0]}
  var pg=t.closest(".page")||pages[0],changed=pg.hidden;stopAll();
  pages.forEach(function(p){p.hidden=p!==pg});document.title=pg.dataset.title;
  $$("nav.main a").forEach(function(a){if(a.getAttribute("href")==="#page-"+pg.dataset.nav)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  setMenu(false);$$("dialog[open]").forEach(function(d){d.close()});
  if(t===pg){if(!first||changed){scrollTo(0,0);$("h1",pg).focus({preventScroll:true})}}else if(!openAt(t)){t.scrollIntoView();t.focus({preventScroll:true})}
  first=false};
 addEventListener("hashchange",route);route();
}
})();
