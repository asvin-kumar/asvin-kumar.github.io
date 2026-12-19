(function(){
  var root=document.documentElement,btns=document.querySelectorAll(".theme");
  var mq=window.matchMedia("(prefers-color-scheme: dark)");
  function current(){return root.dataset.theme||(mq.matches?"dark":"light")}
  var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  function label(){var d=current()==="dark";btns.forEach(function(b){b.innerHTML=d?SUN:MOON;b.setAttribute("aria-label","Switch to "+(d?"light":"dark")+" mode")})}
  btns.forEach(function(b){b.addEventListener("click",function(){
    var next=current()==="dark"?"light":"dark";
    root.dataset.theme=next;
    try{localStorage.setItem("theme",next)}catch(e){}
    label();
  })});
  mq.addEventListener("change",label);
  label();
})();
