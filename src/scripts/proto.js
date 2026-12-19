// Prototype switch for the phone bottom bar. Remove once a bar is chosen.
(function(){
  var root=document.documentElement,wrap=document.querySelector(".protos");if(!wrap)return;
  var btn=wrap.querySelector(".protobtn"),menu=wrap.querySelector(".protomenu");
  var defaults={bar:"classic",expand:"sliver",speed:"normal",tone:"inverted"};
  function get(k){return root.dataset[k]||defaults[k]}
  function sync(){wrap.querySelectorAll("[data-set]").forEach(function(b){b.setAttribute("aria-pressed",get(b.dataset.set)===b.dataset.val)})}
  function toggle(open){menu.hidden=!open;btn.setAttribute("aria-expanded",open)}
  btn.addEventListener("click",function(){toggle(menu.hidden)});
  wrap.querySelectorAll("[data-set]").forEach(function(b){b.addEventListener("click",function(){
    root.dataset[b.dataset.set]=b.dataset.val;
    try{localStorage.setItem("proto-"+b.dataset.set,b.dataset.val)}catch(e){}
    sync();
  })});
  document.addEventListener("click",function(e){if(!menu.hidden&&!wrap.contains(e.target))toggle(false)});
  addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){toggle(false);btn.focus()}});
  sync();
})();
