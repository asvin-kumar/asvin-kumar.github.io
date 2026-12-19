(function(){
  var root=document.documentElement,btns=document.querySelectorAll(".switch");
  var mq=window.matchMedia("(prefers-color-scheme: dark)");
  function current(){return root.dataset.theme||(mq.matches?"dark":"light")}
  function sync(){btns.forEach(function(b){b.setAttribute("aria-checked",current()==="dark")})}
  btns.forEach(function(b){b.addEventListener("click",function(){
    var next=current()==="dark"?"light":"dark";
    root.classList.add("themeswap");
    root.dataset.theme=next;
    try{localStorage.setItem("theme",next)}catch(e){}
    sync();
    setTimeout(function(){root.classList.remove("themeswap")},350);
  })});
  mq.addEventListener("change",sync);
  sync();
})();
