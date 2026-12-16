(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
var KEY="islandfolk.settings",DEF={speed:1,nations:true,panel:true};
var cfg=loadCfg(),mapMode="gen",imgEl=null,imgUrl=null,count=3,started=false;
var root=$("mm");

function loadCfg(){
  var s={};try{s=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
  return {speed:[1,2,4,8].indexOf(s.speed)>=0?s.speed:DEF.speed,
          nations:typeof s.nations==="boolean"?s.nations:DEF.nations,
          panel:typeof s.panel==="boolean"?s.panel:DEF.panel};
}
function saveCfg(){try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}}

function show(id){
  Array.prototype.forEach.call(root.querySelectorAll(".screen"),function(s){s.classList.toggle("active",s.id===id)});
}
function seg(box,items,cur,onPick){
  box.innerHTML="";
  items.forEach(function(it){
    var b=document.createElement("button");b.className="segb";b.textContent=it[1];
    b.setAttribute("aria-pressed",String(it[0]===cur));
    b.onclick=function(){onPick(it[0]);saveCfg();drawSettings()};
    box.appendChild(b);
  });
}
function drawSettings(){
  seg($("setSpeed"),[[1,"x1"],[2,"x2"],[4,"x4"],[8,"x8"]],cfg.speed,function(v){cfg.speed=v});
  seg($("setNations"),[[true,"Open"],[false,"Closed"]],cfg.nations,function(v){cfg.nations=v});
  seg($("setPanel"),[[true,"Open"],[false,"Closed"]],cfg.panel,function(v){cfg.panel=v});
}

function drawNums(){
  var box=$("nums");box.innerHTML="";
  for(var i=1;i<=10;i++)(function(n){
    var b=document.createElement("button");b.className="num";b.textContent=n;
    b.setAttribute("aria-pressed",String(n===count));
    b.onclick=function(){count=n;$("natCount").textContent=n;drawNums()};
    box.appendChild(b);
  })(i);
}

function setMode(m){
  mapMode=m;
  $("optGen").setAttribute("aria-pressed",String(m==="gen"));
  $("optImg").setAttribute("aria-pressed",String(m==="upload"));
  $("prev").hidden=!(m==="upload"&&imgEl);
  refresh();
  $("setupNote").textContent="";
}
$("optGen").onclick=function(){setMode("gen")};
$("optImg").onclick=function(){$("mapFile").click()};
$("mapFile").onchange=function(){
  var f=this.files&&this.files[0];if(!f)return;
  var url=URL.createObjectURL(f),im=new Image(),inp=this;
  im.onload=function(){
    if(imgUrl)URL.revokeObjectURL(imgUrl);
    imgUrl=url;imgEl=im;
    $("prevImg").src=url;$("prevName").textContent=f.name;
    setMode("upload");
  };
  im.onerror=function(){URL.revokeObjectURL(url);$("setupNote").textContent="Could not read that image."};
  im.src=url;inp.value="";
};

function refresh(){
  if(!window.IslandGame)return;
  $("btnReroll").hidden=(mapMode==="upload");
  if(mapMode==="upload"&&!imgEl)return;
  window.IslandGame.preview({image:mapMode==="upload"?imgEl:null},$("mapCv"));
}
$("btnReroll").onclick=refresh;
$("btnStart").onclick=function(){show("sSetup");refresh()};
$("btnSettings").onclick=function(){drawSettings();show("sSettings")};
$("btnManual").onclick=function(){show("sManual")};
["btnBack1","btnBack2","btnBack3"].forEach(function(i){$(i).onclick=function(){show("sHome")}});
$("btnReset").onclick=function(){cfg={speed:DEF.speed,nations:DEF.nations,panel:DEF.panel};saveCfg();drawSettings()};

$("btnPlay").onclick=function(){
  if(!window.IslandGame)return;
  if(mapMode==="upload"&&!imgEl){$("setupNote").textContent="Choose an image first.";return}
  var made=window.IslandGame.play({image:mapMode==="upload"?imgEl:null,nations:count,speed:cfg.speed,keep:true});
  if(!made){$("setupNote").textContent="No land found on this map. Try another one.";return}
  started=true;
  root.classList.add("off");
  var np=$("natPanel"),pn=$("panel");
  if(np.hidden===cfg.nations)$("natBtn").click();
  if(pn.hidden===cfg.panel)$("menu").click();
};
$("btnResume").onclick=function(){root.classList.add("off");if(window.IslandGame)window.IslandGame.pause(false)};

$("home").onclick=function(){
  if(window.IslandGame)window.IslandGame.pause(true);
  $("btnResume").hidden=!started;
  show("sHome");root.classList.remove("off");
};

function ready(){var b=$("btnPlay");b.disabled=false;b.innerHTML="&#9658; Play";if($("sSetup").classList.contains("active"))refresh()}
window.onGameReady=ready;
if(window.IslandGame)ready();

drawNums();drawSettings();
})();