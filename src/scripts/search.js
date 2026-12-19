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
  function open(from){
    opener=from||document.activeElement;
    panel.hidden=false;scrim.hidden=false;
    document.documentElement.style.overflow="hidden";
    input.focus();load();
    if(!input.value)out.innerHTML="";
  }
  function close(){
    panel.hidden=true;scrim.hidden=true;
    document.documentElement.style.overflow="";
    if(opener&&opener.focus)opener.focus();
  }
  async function run(){
    var q=input.value.trim(),me=++seq;
    if(!q){out.innerHTML="";return}
    var p=await load();
    if(!p){note("Search works on the built site. Run npm run build, then npm run preview.");return}
    var res=await p.search(q);
    if(me!==seq)return;
    var items=await Promise.all(res.results.slice(0,8).map(function(r){return r.data()}));
    if(me!==seq)return;
    if(!items.length){note("Nothing found for “"+q+"”.");return}
    var ul=document.createElement("ul");
    items.forEach(function(d){
      var isPaper=d.filters&&d.filters.type&&d.filters.type.indexOf("paper")>-1;
      var sub=d.sub_results&&d.sub_results[0];
      var li=document.createElement("li"),a=document.createElement("a");a.href=isPaper&&sub?sub.url:d.url;
      var t=document.createElement("span");t.className="r-title";t.textContent=d.meta.title||d.url;
      var m=document.createElement("span");m.className="r-meta";
      var bits=[];
      if(d.meta.date){var dt=new Date(d.meta.date);if(!isNaN(dt))bits.push(fmt.format(dt))}
      if(d.filters&&d.filters.tag)bits=bits.concat(d.filters.tag);
      m.textContent=bits.join(" · ");
      var x=document.createElement("span");x.className="r-ex";x.innerHTML=(isPaper&&sub?sub.excerpt.replace(/^Papers\.\s*/,""):d.excerpt);
      a.appendChild(t);a.appendChild(m);a.appendChild(x);li.appendChild(a);ul.appendChild(li);
    });
    out.innerHTML="";out.appendChild(ul);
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
