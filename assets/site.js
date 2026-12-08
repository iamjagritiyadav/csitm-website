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

/* Motion: one switch for the film and all movement */
var still=$("#still"),root=document.documentElement,films=$$("[data-film]"),isStill=function(){return root.classList.contains("still")};
function motion(){var s=isStill();still.textContent=s?"Play motion":"Pause motion";
 films.forEach(function(v){if(s)v.pause();else{var r=v.play();if(r&&r.catch)r.catch(function(){})}});
}
still.addEventListener("click",function(){prefs.motion=isStill()?"on":"off";csitmApply(prefs);save();motion()});motion();

/* Sections settle into place once, as they come into view. Nothing is hidden beforehand. */
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("seen");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
 $$(".band h2.big,.im,.cut,.pil,.projs,.whos,.tl,.bars,.quote").forEach(function(x){x.classList.add("rv");io.observe(x)})}

/* Five pillars */
$$(".pil").forEach(function(p){p.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 $$("li",p).forEach(function(l){var on=l.contains(b);l.classList.toggle("open",on);$("button",l).setAttribute("aria-expanded",on)})})});

/* Timeline */
$$("[data-tl]").forEach(function(t){var tr=$(".track",t),ls=$$(".track>li",t),bs=$$(".yrs button",t),pv=$("[data-p]",t),nx=$("[data-n]",t),cur=0,lock=0;
 var mark=function(i){cur=i;ls.forEach(function(l,k){l.classList.toggle("on",k===i);l.classList.toggle("done",k<i)});bs.forEach(function(b,k){if(k===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
  pv.setAttribute("aria-disabled",i===0);nx.setAttribute("aria-disabled",i===ls.length-1)};
 var go=function(i){i=Math.max(0,Math.min(ls.length-1,i));mark(i);lock=Date.now()+900;tr.scrollLeft=ls[i].offsetLeft-ls[0].offsetLeft};
 bs.forEach(function(b,i){b.addEventListener("click",function(){go(i)})});pv.addEventListener("click",function(){go(cur-1)});nx.addEventListener("click",function(){go(cur+1)});
 tr.addEventListener("keydown",function(e){if(e.target!==tr)return;if(e.key==="ArrowRight"){e.preventDefault();go(cur+1)}if(e.key==="ArrowLeft"){e.preventDefault();go(cur-1)}});
 tr.addEventListener("scroll",function(){if(Date.now()<lock)return;if(tr.scrollLeft>=tr.scrollWidth-tr.clientWidth-4){if(tr.scrollLeft>4)mark(ls.length-1);return}mark(Math.min(ls.length-1,Math.round(tr.scrollLeft/(ls[0].offsetWidth||1))))},{passive:true});mark(0)});

/* Windows: people and photos. <dialog> keeps focus inside and returns it on close. */
$$("dialog").forEach(function(d){d.addEventListener("click",function(e){if(e.target===d||e.target.closest("[data-close]")||e.target.closest("a[href]"))d.close()})});
document.addEventListener("click",function(e){var b=e.target.closest("[data-dialog]");if(b){var d=document.getElementById(b.dataset.dialog);d.showModal();d.scrollTop=0;$("h2",d).focus()}});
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
  st.textContent="Showing "+n+" "+noun+(n===1?"":"s")+(v==="all"?"":" in "+b.textContent)})});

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
