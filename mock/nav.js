// phone bar: mark the current section, tuck away while scrolling down
(function(){
  var bar=document.querySelector(".bar");if(!bar)return;
  var links=[].slice.call(bar.querySelectorAll("a"));
  function mark(el){links.forEach(function(a){a===el?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")})}
  if(/cv\.html$/.test(location.pathname)){mark(links[3]);}
  else{
    var ids=["top","work","writing"];
    function spot(){
      var cur=0,line=innerHeight*.4;
      ids.forEach(function(id,i){var e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<line)cur=i});
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=2;
      mark(links[cur]);
    }
    addEventListener("scroll",spot,{passive:true});spot();
  }
  var last=scrollY;
  addEventListener("scroll",function(){
    var y=scrollY,d=y-last;
    if(Math.abs(d)<8)return;
    bar.classList.toggle("away",d>0&&y>120);
    last=y;
  },{passive:true});
})();
