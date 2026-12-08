/* Runs in <head> so saved display settings apply before the page is drawn. */
(function(){var d=document.documentElement,p={},mm=function(q){return window.matchMedia&&matchMedia(q).matches};d.classList.add("has-js");
try{p=JSON.parse(localStorage.getItem("csitm-display"))||{}}catch(e){}
if(!p.colour&&mm("(prefers-contrast: more)"))p.colour="contrast";
if(!p.motion&&mm("(prefers-reduced-motion: reduce)"))p.motion="off";
window.csitmApply=function(p){["size","colour","space"].forEach(function(k){var def={size:"100",colour:"light",space:"normal"}[k];
 if(p[k]&&p[k]!==def)d.setAttribute("data-"+k,p[k]);else d.removeAttribute("data-"+k)});
 d.classList.toggle("still",p.motion==="off");
 d.classList.toggle("big-t",p.size==="150"||p.size==="200"||(p.size==="125"&&innerWidth<1200))};
window.csitmPrefs=p;csitmApply(p)})();
