// Search: Pagefind index of the posts, built after `astro build`. Loaded on first open.
(function(){
  var panel=document.getElementById("search"),scrim=document.querySelector(".scrim");
  if(!panel||!scrim)return;
  var input=panel.querySelector("input"),out=panel.querySelector(".sresults");
  var triggers=[].slice.call(document.querySelectorAll(".searchopen"));
  var pf=null,failed=false,opener=null,timer=0,seq=0;
  var fmt=new Intl.DateTimeFormat("en-US",{month:"short",year:"numeric",timeZone:"UTC"});

  async function load(){
    if(pf||failed)return pf;
    try{
      var url="/pagefind/pagefind.js";
      pf=await import(/* @vite-ignore */ url);
      await pf.options({baseUrl:"/"});
    }catch(e){failed=true}
    return pf;
  }
  function note(t){out.innerHTML="";var d=document.createElement("p");d.className="note";d.textContent=t;out.appendChild(d)}
  // Phone bar only: the search icon grows into the field (and shrinks back on close).
  function T(ms){return document.documentElement.dataset.speed==="slow"?ms*8:ms}
  var phone=matchMedia("(max-width:759px)"),still=matchMedia("(prefers-reduced-motion: reduce)"),closing=false;
  var FULL="inset(0px 0px 0px 0px round 16px 16px 0px 0px)",EASE="cubic-bezier(.4,0,.2,1)";
  function viaBar(from){return !!from&&from.classList.contains("search")&&phone.matches}
  function tiles(from){return viaBar(from)&&document.documentElement.dataset.bar==="tiles"}
  function morphs(from){return viaBar(from)&&!still.matches&&!tiles(from)}
  function seed(from){
    var ic=from.querySelector("svg").getBoundingClientRect(),pr=panel.getBoundingClientRect();
    var r=Math.max(ic.width,ic.height)/2+8,cx=ic.left+ic.width/2,cy=ic.top+ic.height/2;
    return {ic:ic,pr:pr,r:r,cx:cx,cy:cy,small:"inset("+Math.max(0,cy-r-pr.top)+"px "+Math.max(0,pr.right-cx-r)+"px "+Math.max(0,pr.bottom-cy-r)+"px "+Math.max(0,cx-r-pr.left)+"px round "+r+"px)"};
  }
  // a thin outline that travels with the growing shape (the panel itself is the same white as the page)
  function ring(s,opening,ms,easing){
    var el=document.createElement("div"),pr=s.pr;
    var dot={left:s.cx-s.r+"px",top:s.cy-s.r+"px",width:2*s.r+"px",height:2*s.r+"px",borderRadius:s.r+"px"};
    var box={left:pr.left+"px",top:pr.top+"px",width:pr.width+"px",height:pr.height+"px",borderRadius:"16px 16px 0px 0px"};
    el.style.cssText="position:fixed;z-index:22;pointer-events:none;box-sizing:border-box;border:1px solid var(--line)";
    document.body.appendChild(el);
    var frames=opening?[dot,Object.assign({opacity:1},box,{offset:.8}),Object.assign({opacity:0},box)]:[Object.assign({opacity:0},box),Object.assign({opacity:1},box,{offset:.2}),dot];
    el.animate(frames,{duration:ms,easing:easing,fill:"forwards"}).onfinish=function(){el.remove()};
  }
  function expand(from){
    var s=seed(from),form=panel.querySelector("form");
    panel.animate([{clipPath:s.small},{clipPath:FULL}],{duration:T(340),easing:EASE});
    ring(s,true,T(340),EASE);
    form.animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:T(340)});
    scrim.animate([{opacity:0},{opacity:1}],{duration:T(280)});
    // a stand-in for the bar icon, so it fades out instead of vanishing under the panel
    var g=from.querySelector("svg").cloneNode(true);
    g.style.cssText="position:fixed;z-index:22;pointer-events:none;margin:0;left:"+s.ic.left+"px;top:"+s.ic.top+"px;width:"+s.ic.width+"px;height:"+s.ic.height+"px;color:var(--mute)";
    document.body.appendChild(g);
    g.animate([{opacity:1},{opacity:0}],{duration:T(160),fill:"forwards"}).onfinish=function(){g.remove()};
    from.style.visibility="hidden";
  }
  // Tiles bar: the search tile widens between the others; the real field is laid over it.
  var form=panel.querySelector("form"),bar=document.querySelector(".bar"),inTiles=false;
  function sliver(){return document.documentElement.dataset.expand!=="push"} // slivers and hidden tiles both stop taking taps
  function placeForm(){
    if(!opener)return;
    var r=opener.getBoundingClientRect();
    form.style.left=r.left+"px";form.style.top=r.top+"px";form.style.width=r.width+"px";form.style.height=r.height+"px";
  }
  var followId=0;
  function follow(ms){ // keep the field exactly on the tile while the tile resizes
    var id=++followId,t0=performance.now();
    (function step(){if(id!==followId)return;placeForm();if(performance.now()-t0<ms)requestAnimationFrame(step)})();
  }
  function lift(){ // keep the bar above the on-screen keyboard
    var v=window.visualViewport;if(!v||!bar)return;
    document.documentElement.style.setProperty("--kb",Math.max(0,innerHeight-v.height-v.offsetTop)+"px"); // on <html>: the bar and the results panel are siblings, both need it
    placeForm();
  }
  function openTiles(){
    inTiles=true;bar.classList.remove("away");
    bar.classList.add("notrans","searching");placeForm();      // measure the final width
    bar.classList.remove("searching");void bar.offsetWidth;
    bar.classList.remove("notrans");void bar.offsetWidth;
    bar.classList.add("searching");
    if(sliver())bar.querySelectorAll("a").forEach(function(a){a.inert=true});
    opener.setAttribute("aria-expanded","true");
    scrim.animate([{opacity:0},{opacity:1}],{duration:T(280)});
    follow(T(380));
    setTimeout(function(){if(inTiles)panel.classList.add("ready")},T(120));
    if(window.visualViewport){visualViewport.addEventListener("resize",lift);visualViewport.addEventListener("scroll",lift)}
  }
  function closeTiles(){
    closing=true;inTiles=false;
    panel.classList.remove("ready");panel.classList.add("leaving");
    bar.classList.remove("searching");follow(T(330));
    bar.querySelectorAll("a").forEach(function(a){a.inert=false});
    opener.setAttribute("aria-expanded","false");
    scrim.animate([{opacity:1},{opacity:0}],{duration:T(240),fill:"forwards"});
    if(window.visualViewport){visualViewport.removeEventListener("resize",lift);visualViewport.removeEventListener("scroll",lift)}
    setTimeout(function(){
      followId++;
      document.documentElement.style.removeProperty("--kb");
      panel.classList.remove("leaving");
      finish();
      scrim.getAnimations().forEach(function(x){x.cancel()});
      closing=false;
    },T(340));
  }
  function open(from){
    if(closing)return;
    opener=from||document.activeElement;
    panel.hidden=false;scrim.hidden=false;
    document.documentElement.style.overflow="hidden";
    form.style.cssText=""; // drop sizes left over from the tiles bar
    if(tiles(opener))openTiles();else if(morphs(opener))expand(opener);
    input.focus();load();
    if(!input.value)out.innerHTML="";
  }
  function finish(){
    form.style.cssText="";
    panel.hidden=true;scrim.hidden=true;
    seq++;input.value="";out.innerHTML=""; // forget the last query
    document.documentElement.style.overflow="";
    if(opener){opener.style.visibility="";if(opener.focus)opener.focus()}
  }
  function close(){
    if(closing)return;
    if(tiles(opener)){closeTiles();return}
    if(!morphs(opener)){finish();return}
    closing=true;
    var s=seed(opener),form=panel.querySelector("form");
    scrim.animate([{opacity:1},{opacity:0}],{duration:T(220),fill:"forwards"});
    form.animate([{opacity:1},{opacity:0}],{duration:T(120),fill:"forwards"});
    var a=panel.animate([{clipPath:FULL},{clipPath:s.small}],{duration:T(240),easing:"cubic-bezier(.5,0,.75,0)",fill:"forwards"});
    ring(s,false,T(240),"cubic-bezier(.5,0,.75,0)");
    a.onfinish=function(){
      finish();
      document.getAnimations().forEach(function(x){if(x.effect&&(x.effect.target===panel||x.effect.target===scrim||x.effect.target===form))x.cancel()});
      closing=false;
    };
  }
  async function run(){
    var q=input.value.trim(),me=++seq;
    if(!q){out.innerHTML="";return}
    var p=await load();
    if(!p){note("Search works on the built site. Run npm run build, then npm run preview.");return}
    var res=await p.search(q);
    if(me!==seq)return;
    var items=await Promise.all(res.results.slice(0,16).map(function(r){return r.data()}));
    if(me!==seq)return;
    if(!items.length){note("Nothing found for \u201c"+q+"\u201d.");return}
    // Group by section, in the order each group's best match ranks; at most 5 per group.
    var names={papers:"Papers",blog:"Blog"},groups=[],byKey={};
    items.forEach(function(d){
      var seg=d.url.split("/")[1],key=names[seg]?seg:"other";
      if(!byKey[key]){byKey[key]={key:key,label:names[key]||"Pages",items:[]};groups.push(byKey[key])}
      if(byKey[key].items.length<5)byKey[key].items.push(d);
    });
    out.innerHTML="";
    groups.forEach(function(g){
      var sec=document.createElement("section");sec.className="sgroup";
      var h=document.createElement("h3");h.textContent=g.label;sec.appendChild(h);
      var ul=document.createElement("ul");
      g.items.forEach(function(d){
        var li=document.createElement("li"),a=document.createElement("a");a.href=d.url;
        var t=document.createElement("span");t.className="r-title";t.textContent=d.meta.title||d.url;
        var m=document.createElement("span");m.className="r-meta";
        var bits=[];
        if(d.meta.venue)bits.push(d.meta.venue);
        if(d.meta.date){var dt=new Date(d.meta.date);if(!isNaN(dt))bits.push(fmt.format(dt))}
        if(d.filters&&d.filters.tag)bits=bits.concat(d.filters.tag);
        m.textContent=bits.join(" \u00b7 ");
        var x=document.createElement("span");x.className="r-ex";x.innerHTML=d.excerpt;
        a.appendChild(t);a.appendChild(m);a.appendChild(x);li.appendChild(a);ul.appendChild(li);
      });
      sec.appendChild(ul);out.appendChild(sec);
    });
  }
  triggers.forEach(function(b){b.addEventListener("click",function(){open(b)})});
  scrim.addEventListener("click",close);
  panel.querySelector(".sclose").addEventListener("click",close);
  panel.querySelector("form").addEventListener("submit",function(e){e.preventDefault();var a=out.querySelector("a");if(a)location.href=a.href});
  input.addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(run,120)});
  input.addEventListener("keydown",function(e){if(e.key==="ArrowDown"){var a=out.querySelector("a");if(a){e.preventDefault();a.focus()}}});
  out.addEventListener("keydown",function(e){
    var links=[].slice.call(out.querySelectorAll("a")),i=links.indexOf(document.activeElement);
    if(e.key==="ArrowDown"&&i>-1&&i<links.length-1){e.preventDefault();links[i+1].focus()}
    if(e.key==="ArrowUp"&&i>-1){e.preventDefault();(i?links[i-1]:input).focus()}
  });
  addEventListener("keydown",function(e){
    if(e.key==="Escape"&&!panel.hidden){close();return}
    var el=document.activeElement,typing=el&&/^(input|textarea|select)$/i.test(el.tagName);
    if(e.key==="/"&&panel.hidden&&!typing&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();open(null)}
  });
})();
