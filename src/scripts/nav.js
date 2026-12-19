// phone bar: tuck away while scrolling down
(function(){
  var bar=document.querySelector(".bar");if(!bar)return;
  var last=scrollY;
  addEventListener("scroll",function(){
    var y=scrollY,d=y-last;
    if(Math.abs(d)<8)return;
    var panel=document.getElementById("search");
    if(panel&&!panel.hidden){bar.classList.remove("away");last=y;return}
    bar.classList.toggle("away",d>0&&y>120);
    last=y;
  },{passive:true});
})();
