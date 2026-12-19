// Theme: light, dark, or "system" (no stored choice; CSS follows prefers-color-scheme).
(function(){
  var root=document.documentElement,groups=document.querySelectorAll(".switch");
  function mode(){return root.dataset.theme||"system"}
  function sync(){groups.forEach(function(g){g.querySelectorAll("[data-set-theme]").forEach(function(b){
    var on=b.dataset.setTheme===mode();b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;
  })})}
  function choose(v){
    if(v===mode())return;
    root.classList.add("themeswap");
    if(v==="system"){delete root.dataset.theme;try{localStorage.removeItem("theme")}catch(e){}}
    else{root.dataset.theme=v;try{localStorage.setItem("theme",v)}catch(e){}}
    sync();
    setTimeout(function(){root.classList.remove("themeswap")},350);
  }
  groups.forEach(function(g){
    var opts=[].slice.call(g.querySelectorAll("[data-set-theme]"));
    opts.forEach(function(b,i){
      b.addEventListener("click",function(){choose(b.dataset.setTheme)});
      b.addEventListener("keydown",function(e){
        var d=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;
        if(!d)return;e.preventDefault();
        var n=opts[(i+d+opts.length)%opts.length];choose(n.dataset.setTheme);n.focus();
      });
    });
  });
  sync();
})();
