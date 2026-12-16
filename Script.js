(function(){
"use strict";
var SRC=window.ASSETS;
SRC.man="arts/builder.png";SRC.girl="arts/builder2.png";
SRC.mann="arts/mannormal.png";SRC.girln="arts/girlnormal.png";
SRC.sword="arts/armys.png";SRC.swordA="arts/armysattack.png"; 
SRC.swordA="arts/armysattack.png";
SRC.bow="arts/archer.png";SRC.bowA="arts/archerattack.png";SRC.swordW="arts/armyswater.png";
SRC.manW="arts/manwater.png";SRC.girlW="arts/girlwater.png";SRC.bowW="arts/archerwater.png";
SRC.hall="arts/Capital.png";
SRC.hall="arts/Capital.png";SRC.miner="arts/miner.png";SRC.iron="arts/iron.png";SRC.camp="arts/camp.png";SRC.pier="arts/pier.png";SRC.boat="arts/Boat.png";SRC.trader="arts/Traderhouse.png";SRC.wagon="arts/wagon.png";SRC.wagoneffect="arts/wagoneffect.png";SRC.ico_wood="arts/woods.png";SRC.ico_rock="arts/rocks.png";SRC.minerA="arts/minermine.png";SRC.factory="arts/Factory.png";SRC.siege="arts/Siege_Weapon.png";SRC.siegeA="arts/Siege_Weaponattack.png";SRC.fx="arts/effect.png";SRC.warboat="arts/warboat.png";SRC.boatdamage="arts/boatdamage.png";SRC.boatdamage2="arts/boatdamage2.png";SRC.boateffect="arts/boateffect.png";
SRC.palm1="arts/coconuttrees.png";SRC.palm2="arts/coconuttrees2.png";SRC.tree1="arts/puno1.png";SRC.tree2="arts/puno2.png";SRC.tree3="arts/puno3.png";
SRC.house1="arts/House1.png";SRC.house2="arts/House2.png";SRC.house3="arts/House3.png";SRC.house4="arts/House4.png";
SRC.land1="arts/land1_1.png";SRC.land2="arts/land2_1.png";SRC.water="arts/water.png";SRC.fs1="arts/firestone.png";SRC.fs2="arts/firestone2.png";SRC.fx2="arts/effect2.png";SRC.fire1="arts/fire.png";SRC.fire2="arts/fire2.png";SRC.ft1="arts/firetress.png";SRC.ft2="arts/firetress2.png";SRC.ft3="arts/firetress3.png";SRC.ft4="arts/firetress4.png";SRC.hf1="arts/housefire.png";SRC.hf2="arts/housefire2.png";SRC.hf3="arts/housefire3.png";SRC.hf4="arts/housefire4.png";SRC.hf5="arts/housefire5.png";SRC.hf6="arts/housefire6.png";SRC.hf7="arts/housefire7.png";SRC.hf8="arts/housefire8.png";SRC.cf1="arts/Capitalfire.png";SRC.cf2="arts/Capitalfire2.png";SRC.farmer="arts/farmer.png";SRC.farmerA="arts/farmerswing.png";SRC.farm="arts/farmfield.png";SRC.dig1="arts/digging.png";SRC.dig2="arts/digging2.png";SRC.corn="arts/corn.png";SRC.palay="arts/palay.png";
var SIZE=16,TREE=24,BREED_DIST=26,SEEK_DIST=220,COOLDOWN=72000,HOME_TIME=2400
var W=3840,H=2400,KING_HP=30,  AREA=(W/1600)*(H/1600);
var MAPS={map:{top:.46,wave:false},map2:{top:0,wave:true}};
var N_TREES=Math.round(280*AREA),N_BUSHES=Math.round(60*AREA),MAX_TREES=N_TREES;
var cv=document.getElementById("c"),ctx=cv.getContext("2d");
var img={},red={},folk=[],hearts=[],trees=[],bushes=[],sites=[],arrows=[],pix=null,PW=1,PH=1,sel="m",mapKey="map",cfg=MAPS.map;
var base=null,foam=null;
// ---- nations ----
var nations=[],TERR=130,terrKey="",me=null,natKey="",showAll=false,planT=0;
var NAT_COL=["#e8455f","#3a7bd5","#f2a93b","#8e44ad","#16a085","#d35400","#2c3e50","#c0392b","#e84393","#27ae60"];
var NAT_NAMES=["Kalua","Morven","Tavira","Ostrel","Banyan","Solace","Pirua","Veldt"];
var SP=62,FW=80,FARM_ISO=true; // grid spacing, farm field width, true = diamond fields, false = square grid
var RT=8,RN=Math.ceil(W/RT),roads=new Uint8Array(RN*RN),roadCv=null,roadDirty=true;
var CREW=3,RATE=.25,NEED=5,HALL_NEED=8,CHOP=80,growT=0,forceT=0,speed=1,SLOTS=[[-22,4],[22,4],[0,10],[-34,10],[34,10],[0,18]];
var STAGES=["b1","b2","b3","b4"];
var SP=62,FW=80,FARM_ISO=true; // SP = grid spacing, FW = farm field width, FARM_ISO=false makes the 4 fields a square grid
var RT=8,RN=Math.ceil(W/RT),roads=new Uint8Array(RN*RN),roadCv=null,roadDirty=true;
var cam={x:0,y:0},z=1,minZ=1,maxZ=4,vw=1,vh=1,dpr=1,started=false;

function load(k,cb){var i=new Image();i.onload=function(){img[k]=i;cb()};i.onerror=cb;i.src=SRC[k]}
var keys=Object.keys(SRC),left=keys.length;
keys.forEach(function(k){load(k,function(){if(--left===0)start()})});

function tint(im){ // red copy of a sprite, shown when hit
  var c=document.createElement("canvas");c.width=im.width;c.height=im.height;
  var x=c.getContext("2d");x.drawImage(im,0,0);
  x.globalCompositeOperation="source-atop";x.fillStyle="rgba(230,20,20,.7)";x.fillRect(0,0,c.width,c.height);
  return c;
}
function crop(k){ // cut away the empty border around the 1024x1024 builder images
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=124;c.height=164;
  var x=c.getContext("2d");x.imageSmoothingEnabled=true;
  x.drawImage(im,213*s,102*s,620*s,820*s,0,0,124,164);
  img[k]=c;
}
function cropArmy(k){ // same box for idle and attack so the swing pose doesn't jump
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=137;c.height=164;
  var x=c.getContext("2d");x.imageSmoothingEnabled=true;
  x.drawImage(im,213*s,102*s,684*s,820*s,0,0,137,164);
  img[k]=c;
}
function cropArcher(k){ // same box for idle and attack so the draw pose doesn't jump
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=136;c.height=164;
  var x=c.getContext("2d");x.imageSmoothingEnabled=true;
  x.drawImage(im,205*s,102*s,680*s,820*s,0,0,136,164);
  img[k]=c;
}
function cropMiner(k){
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=140;c.height=155;
  var x=c.getContext("2d");x.imageSmoothingEnabled=false;
  x.drawImage(im,215*s,200*s,560*s,620*s,0,0,140,155);
  var d=x.getImageData(0,0,140,155),p=d.data;
  for(var i=0;i<p.length;i+=4)if(p[i]>240&&p[i+1]>240&&p[i+2]>240)p[i+3]=0;
  x.putImageData(d,0,0);img[k]=c;
}
function cropSiege(k){
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=134;c.height=142;
  var x=c.getContext("2d");x.imageSmoothingEnabled=false;
  x.drawImage(im,200*s,150*s,670*s,710*s,0,0,134,142);
  var d=x.getImageData(0,0,134,142),p=d.data;
  for(var i=0;i<p.length;i+=4)if(p[i]>240&&p[i+1]>240&&p[i+2]>240)p[i+3]=0;
  x.putImageData(d,0,0);img[k]=c;
}
var ICO={corn:"arts/corn.png",palay:"arts/palay.png",iron:"arts/iron.png"};
function cropFarmer(k){ // same box for both farmer pictures so the swing doesn't jump
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=141;c.height=166;
  var x=c.getContext("2d");x.imageSmoothingEnabled=true;
  x.drawImage(im,245*s,95*s,705*s,830*s,0,0,141,166);
  var d=x.getImageData(0,0,141,166),p=d.data;
  for(var i=0;i<p.length;i+=4)if(p[i]>240&&p[i+1]>240&&p[i+2]>240)p[i+3]=0;
  x.putImageData(d,0,0);img[k]=c;
}
function cropDig(k){ // same box for both dirt pictures so the size stays steady
  var im=img[k];if(!im)return;
  var s=im.width/1024,c=document.createElement("canvas");c.width=158;c.height=134;
  var x=c.getContext("2d");x.imageSmoothingEnabled=true;
  x.drawImage(im,120*s,200*s,790*s,670*s,0,0,158,134);
  var d=x.getImageData(0,0,158,134),p=d.data;
  for(var i=0;i<p.length;i+=4)if(p[i]>240&&p[i+1]>240&&p[i+2]>240)p[i+3]=0;
  x.putImageData(d,0,0);img[k]=c;
}
function cleanWhite(k){// remove white but keep the full canvas size so the trunk stays at the right spot
  var im=img[k];if(!im)return;
  var c=document.createElement("canvas");c.width=im.width;c.height=im.height;
  var x=c.getContext("2d");x.drawImage(im,0,0);
  var d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(var i=0;i<p.length;i+=4)if(p[i]>245&&p[i+1]>245&&p[i+2]>245)p[i+3]=0;
  x.putImageData(d,0,0);img[k]=c;
}
var FIRE_BODY=100,FIRE_CW=190,FIRE_CH=190; // every burning house is redrawn with walls 100 wide, sitting on the bottom of a 190x190 frame
function normFire(k){
  var im=img[k];if(!im)return;
  var w=im.width,h=im.height,c=document.createElement("canvas");c.width=w;c.height=h;
  var x=c.getContext("2d");x.drawImage(im,0,0);
  var d=x.getImageData(0,0,w,h),p=d.data,i,px,py,y0=h,y1=0,bx0=w,bx1=0;
  for(i=0;i<p.length;i+=4){
    if(p[i]>245&&p[i+1]>245&&p[i+2]>245)p[i+3]=0;
    if(p[i+3]>20){py=((i/4)/w)|0;if(py<y0)y0=py;if(py>y1)y1=py}
  }
  x.putImageData(d,0,0);
  for(py=(y1-(y1-y0)*.4)|0;py<=y1;py++)for(px=0;px<w;px++)if(p[(py*w+px)*4+3]>20){if(px<bx0)bx0=px;if(px>bx1)bx1=px} // wall width = bottom 40% of the picture, so flames and smoke don't count
  if(bx1<=bx0)return;
  var sc=FIRE_BODY/(bx1-bx0),cx=(bx0+bx1)/2,o=document.createElement("canvas");o.width=FIRE_CW;o.height=FIRE_CH;
  var ox=o.getContext("2d");ox.imageSmoothingEnabled=false;
  ox.drawImage(c,FIRE_CW/2-cx*sc,FIRE_CH-2-y1*sc,w*sc,h*sc);
  img[k]=o;
}
function autoCrop(k){
  var im=img[k];if(!im)return;
  var c=document.createElement("canvas");c.width=im.width;c.height=im.height;
  var x=c.getContext("2d");x.drawImage(im,0,0);
  var w=c.width,h=c.height,d=x.getImageData(0,0,w,h),p=d.data,x0=w,y0=h,x1=0,y1=0,i;
  for(i=0;i<p.length;i+=4){
    if(p[i]>245&&p[i+1]>245&&p[i+2]>245)p[i+3]=0;
    if(p[i+3]>20){var px=(i/4)%w,py=((i/4)/w)|0;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  }
  if(x1<=x0||y1<=y0)return;
  x.putImageData(d,0,0);
  var o=document.createElement("canvas");o.width=x1-x0+1;o.height=y1-y0+1;
  o.getContext("2d").drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
  img[k]=o;
}
function shrink(c,tw){ // halve step by step so pixel art stays clean when drawn small
  while(c.width>tw*2){
    var o=document.createElement("canvas");o.width=Math.ceil(c.width/2);o.height=Math.ceil(c.height/2);
    var q=o.getContext("2d");q.imageSmoothingEnabled=true;q.drawImage(c,0,0,o.width,o.height);c=o;
  }
  var f=document.createElement("canvas");f.width=tw;f.height=Math.round(c.height*tw/c.width);
  var g=f.getContext("2d");g.imageSmoothingEnabled=true;g.drawImage(c,0,0,f.width,f.height);return f;
}
function cropPair(a,b){ // same crop box for both wagon frames so the horse's legs don't make it jump
  var ks=[a,b].filter(function(k){return img[k]});if(!ks.length)return;
  var cs=ks.map(function(k){
    var im=img[k],c=document.createElement("canvas");c.width=im.width;c.height=im.height;
    var x=c.getContext("2d");x.drawImage(im,0,0);
    var d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(var i=0;i<p.length;i+=4)if(p[i]>245&&p[i+1]>245&&p[i+2]>245)p[i+3]=0;
    x.putImageData(d,0,0);return c;
  });
  var x0=1e9,y0=1e9,x1=0,y1=0;
  cs.forEach(function(c){
    var p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,w=c.width;
    for(var i=3;i<p.length;i+=4)if(p[i]>20){var q=(i-3)/4,px=q%w,py=(q/w)|0;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  });
  if(x1<=x0||y1<=y0)return;
  cs.forEach(function(c,i){
    var o=document.createElement("canvas");o.width=x1-x0+1;o.height=y1-y0+1;
    o.getContext("2d").drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
    img[ks[i]]=shrink(o,96);
  });
}
function cropSet(ks,tw){
  ks=ks.filter(function(k){return img[k]});if(!ks.length)return;
  var cs=ks.map(function(k){
    var im=img[k],c=document.createElement("canvas");c.width=im.width;c.height=im.height;
    var x=c.getContext("2d");x.drawImage(im,0,0);
    var d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(var i=0;i<p.length;i+=4)if(p[i]>245&&p[i+1]>245&&p[i+2]>245)p[i+3]=0;
    x.putImageData(d,0,0);return c;
  });
  var x0=1e9,y0=1e9,x1=0,y1=0;
  cs.forEach(function(c){
    var p=c.getContext("2d").getImageData(0,0,c.width,c.height).data,w=c.width;
    for(var i=3;i<p.length;i+=4)if(p[i]>20){var q=(i-3)/4,px=q%w,py=(q/w)|0;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  });
  if(x1<=x0||y1<=y0)return;
  cs.forEach(function(c,i){
    var o=document.createElement("canvas");o.width=x1-x0+1;o.height=y1-y0+1;
    o.getContext("2d").drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
    img[ks[i]]=shrink(o,tw);
  });
}
function start(){
  ["siege","siegeA","fx"].forEach(function(k){if(!img[k])console.warn("MISSING IMAGE: "+k+" -> "+SRC[k])});
  crop("man");crop("girl");crop("mann");crop("girln");cropArmy("sword");cropArmy("swordA");cropArcher("bow");cropArcher("bowA");cropMiner("miner");cropMiner("minerA");cropSiege("siege");cropSiege("siegeA");
  ["hall","house1","house2","house3","house4","swordW","manW","girlW","bowW" ,"tree1","tree2","tree3"  ,"palm1","palm2","factory","pier","boat","trader","fx","fs1","fs2","fx2","fire1","fire2"].forEach(autoCrop);
  ["hf1","hf2","hf3","hf4","hf5","hf6","hf7","hf8","cf1","cf2"].forEach(normFire);
  ["ft1","ft2","ft3","ft4"].forEach(cleanWhite);
["farm","corn","palay","iron","camp"].forEach(autoCrop);
 cropPair("wagon","wagoneffect");cropSet(["warboat","boatdamage","boatdamage2"],160);autoCrop("boateffect");if(img.trader)img.trader=shrink(img.trader,160);if(img.camp)img.camp=shrink(img.camp,240);
  cropFarmer("farmer");cropFarmer("farmerA");cropDig("dig1");cropDig("dig2");
  try{ICO.corn=img.corn.toDataURL();ICO.palay=img.palay.toDataURL();ICO.iron=img.iron.toDataURL()}catch(e){}
["man","girl","mann","girln","bow","bowA","sword","swordA","swordW","manW","girlW","bowW"].forEach(function(k){if(img[k])red[k]=tint(img[k])});
  var pb=document.querySelector("#pickB img"),ps=document.querySelector("#pickS img");
  if(pb)pb.src=SRC.bow;if(ps)ps.src=SRC.sword;
   resize();window.IslandGame={play:play,preview:previewMap,pause:function(v){paused=!!v}};
  if(window.onGameReady)window.onGameReady();
}
// ---- new game from the Home menu ----
var paused=false,looping=false;
function spawnNations(n){ // one man + one girl per nation, spread far apart
  var placed=[],dists=[400,320,250,190,140,90],made=0,di,t,p;
  for(di=0;di<dists.length&&made<n;di++){
    for(t=0;t<500&&made<n;t++){
      p=randPt();
      if(kind(p.x,p.y)!=="grass"||!walk(p.x,p.y))continue;
      if(!placed.every(function(q){return Math.hypot(q.x-p.x,q.y-p.y)>=dists[di]}))continue;
      var nat=newNation(),m=spawn(p.x,p.y,"m",1),g=spawn(p.x+12,p.y+6,"f",1);
      m.nat=nat;g.nat=nat;wander(m);wander(g);
      placed.push(p);made++;
    }
  }
  return made;
}
function previewMap(o,pc){ // build the map, then draw a small copy of it on the menu
  o=o||{};resize();
  if(o.image){
    var c=document.createElement("canvas");c.width=c.height=800;
    var q=c.getContext("2d");q.fillStyle="#408cd2";q.fillRect(0,0,800,800);
    q.imageSmoothingEnabled=true;q.drawImage(o.image,0,0,800,800);
    img.upload=c;setMap("upload");
  }else setMap("gen");
  var S=300,pq;pc.width=S;pc.height=S*H/W;pq=pc.getContext("2d");
  pq.imageSmoothingEnabled=false;pq.fillStyle="#408cd2";pq.fillRect(0,0,S,S);
pq.drawImage(base,0,0,S,S*H/W);
  var k=S/W;
  pq.fillStyle="#2f6f2a";trees.forEach(function(t){pq.fillRect(t.x*k-1,t.y*k-1,2,2)});
  pq.fillStyle="#8a857a";mounts.forEach(function(m){pq.fillRect(m.x*k-2,m.y*k-2,4,4)});
  return true;
}
function play(o){
  o=o||{};paused=false;resize();
  if(o.image&&!o.keep){
    var c=document.createElement("canvas");c.width=c.height=800;
    var q=c.getContext("2d");q.fillStyle="#408cd2";q.fillRect(0,0,800,800);
    q.imageSmoothingEnabled=true;q.drawImage(o.image,0,0,800,800);
    img.upload=c;setMap("upload");
  }else if(!o.keep)setMap("gen");
  fit();
  var made=spawnNations(Math.max(1,Math.min(10,o.nations|0||1)));
  if(!made)say("✖ No land found on this map","#c0392b");
  speed=o.speed||1;
  var ff=document.getElementById("ff");ff.textContent="Speed x"+speed;ff.setAttribute("aria-pressed",speed>1);
  if(!looping){looping=true;requestAnimationFrame(loop)}
  renderNations(true);
  return made;
}
function buildMapPicker(){
  var box=document.getElementById("maps");box.innerHTML="";
  var b=document.createElement("button");b.className="pick";b.textContent="🎲 New map";
 b.onclick=function(){setMap("gen")};box.appendChild(b);
  var ub=document.createElement("button");ub.className="pick";ub.textContent="🖼 Image map";
  var fi=document.createElement("input");fi.type="file";fi.accept="image/*";fi.hidden=true;
  ub.onclick=function(){fi.click()};
  fi.onchange=function(){
    var file=fi.files&&fi.files[0];if(!file)return;
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      var c=document.createElement("canvas");c.width=c.height=800; // the world is square, so the picture is fitted to a square
      var q=c.getContext("2d");q.fillStyle="#408cd2";q.fillRect(0,0,800,800);
      q.imageSmoothingEnabled=true;q.drawImage(im,0,0,800,800);
      URL.revokeObjectURL(url);
      img.upload=c;setMap("upload");
    };
    im.onerror=function(){URL.revokeObjectURL(url);say("✖ could not read that image","#c0392b")};
    im.src=url;fi.value="";
  };
  box.appendChild(ub);box.appendChild(fi);
}

// ---- camera ----
function resize(){
  dpr=Math.min(2,window.devicePixelRatio||1);
  vw=cv.clientWidth;vh=cv.clientHeight;
  cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);
  minZ=Math.min(vw/W,vh/H)*.8;maxZ=Math.max(Math.max(vw/W,vh/H)*4*W/1600,2.5);
  if(!started){fit();started=true}
  clampCam();
}
function fit(){z=Math.min(vw/W,vh/H);cam.x=(W-vw/z)/2;cam.y=(H-vh/z)/2;clampCam()}
function clampCam(){
  z=Math.max(minZ,Math.min(maxZ,z));
  var ww=vw/z,wh=vh/z;
  cam.x=ww>=W?(W-ww)/2:Math.max(0,Math.min(W-ww,cam.x));
  cam.y=wh>=H?(H-wh)/2:Math.max(0,Math.min(H-wh,cam.y));
}
function zoomAt(sx,sy,nz){
  var wx=cam.x+sx/z,wy=cam.y+sy/z;
  z=Math.max(minZ,Math.min(maxZ,nz));
  cam.x=wx-sx/z;cam.y=wy-sy/z;clampCam();
}
window.addEventListener("resize",resize);

// ---- maps ----
function setMap(k){
  mapKey=k;
if(k==="upload"&&img.upload){cfg={top:0,wave:false};genFromImg(img.upload)}
  else if(k==="gen"||!img[k]){cfg={top:0,wave:false};genMap()}// random map: genMap already builds pix + base
  else{
    cfg=MAPS[k]||{top:0,wave:false};
    var im=img[k],o=document.createElement("canvas");
    PW=o.width=im.width;PH=o.height=im.height;
    var oc=o.getContext("2d");oc.drawImage(im,0,0);
    var d=oc.getImageData(0,0,PW,PH);pix=d.data;
    base=o;foam=null;
    if(cfg.wave){var fx=buildFoam(d,PW,PH);base=fx.clean;foam=fx.foam}
  }
  roads.fill(0);roadDirty=true;folk.length=0;hearts.length=0;rocksP.length=0;flames.length=0;dirts.length=0;craters.length=0;booms.length=0;mounts=[];trees.length=0;bushes.length=0;sites.length=0;arrows.length=0;ships.length=0;muz.length=0;backs.length=0;
 growT=0;forceT=0;nations.length=0;infoId=-1;terrKey="";me=null;natKey="";
  var n=0,tries=0;
while(n<N_TREES&&tries++<3000*AREA){
    var p=randPt();
    if(kind(p.x,p.y)==="grass"&&trees.every(function(t){return Math.hypot(t.x-p.x,t.y-p.y)>34})){
      trees.push({x:p.x,y:p.y,ph:Math.random()*6.28,s:.85+Math.random()*.3});n++;
    }
  }
  if(img.bush){
    n=0;tries=0;
    while(n<N_BUSHES&&tries++<3000){
      var q=randPt();
      if(kind(q.x,q.y)==="grass"&&
        trees.every(function(t){return Math.hypot(t.x-q.x,t.y-q.y)>40})&&
        bushes.every(function(b){return Math.hypot(b.x-q.x,b.y-q.y)>40})){
        bushes.push({x:q.x,y:q.y,ph:Math.random()*6.28,s:.85+Math.random()*.3});n++;
      }
    }
  }
if(k==="gen"||k==="upload"||!img[k])genNature();
  Array.prototype.forEach.call(document.querySelectorAll("#maps .pick"),function(b){
    b.setAttribute("aria-pressed",b.dataset.map===k);
  });
  renderNations(true);
}

// ---- random maps: mountain ranges and thick forests ----
function genNature(){
  var i,n,tries,c,a,r,x,y;
  // thin out the even scatter so the forests stand out
  trees=trees.filter(function(){return Math.random()<.4});
  // mountain ranges
var ranges=Math.round((2+(Math.random()*3|0))*AREA);
  for(i=0;i<ranges;i++){
    c=null;
    for(tries=0;tries<80&&!c;tries++){
      var p=randPt();
      if(kind(p.x,p.y)==="grass"&&kind(p.x+60,p.y)!=="water"&&kind(p.x-60,p.y)!=="water")c=p;
    }
    if(!c)continue;
    var cnt=9+(Math.random()*10|0);
    for(n=0,tries=0;n<cnt&&tries++<300;){
      a=Math.random()*6.28;r=Math.sqrt(Math.random())*75;
      x=c.x+Math.cos(a)*r;y=c.y+Math.sin(a)*r*.7;
      if(kind(x,y)==="grass"&&walk(x,y)&&mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>20})){
        mounts.push({x:x,y:y,v:Math.random()*3|0,s:.8+Math.random()*.4});n++;
      }
    }
  }
  // no trees growing on mountains
  trees=trees.filter(function(t){return mounts.every(function(m){return Math.hypot(m.x-t.x,m.y-t.y)>24})});
  // thick forests
var forests=Math.round((3+(Math.random()*3|0))*AREA);
  for(i=0;i<forests;i++){
    c=null;
    for(tries=0;tries<80&&!c;tries++){
      var q=randPt();
      if(kind(q.x,q.y)==="grass"&&mounts.every(function(m){return Math.hypot(m.x-q.x,m.y-q.y)>90}))c=q;
    }
    if(!c)continue;
    var want=30+(Math.random()*25|0),rad=90+Math.random()*50;
    for(n=0,tries=0;n<want&&tries++<500;){
      a=Math.random()*6.28;r=Math.sqrt(Math.random())*rad;
      x=c.x+Math.cos(a)*r;y=c.y+Math.sin(a)*r;
      if(kind(x,y)==="grass"&&walk(x,y)&&
        trees.every(function(t){return Math.hypot(t.x-x,t.y-y)>20})&&
        mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>24})){
        trees.push({x:x,y:y,ph:Math.random()*6.28,s:.85+Math.random()*.3});n++;
      }
    }
  }
}
// ---- tile textures: a square cut from the flat top face of the isometric tile art ----
var TEX={};
function texOf(k){
  if(TEX[k]!==undefined)return TEX[k];
  var im=img[k];if(!im)return TEX[k]=null;
  var s=im.width/1024,c=document.createElement("canvas");c.width=c.height=64;
  var q=c.getContext("2d");q.imageSmoothingEnabled=false;
  q.drawImage(im,312*s,370*s,400*s,190*s,0,0,64,64); // inside the top diamond, no white edges
  return TEX[k]=q.getImageData(0,0,64,64).data;
}
function genFromImg(src){ // turn a picture into a game map: only its shape is used
PW=W/4;PH=H/4;
  var c=document.createElement("canvas");c.width=c.height=PW;
  var q=c.getContext("2d");q.drawImage(src,0,0,PW,PH);
  var s=q.getImageData(0,0,PW,PH).data,land=new Uint8Array(PW*PH),i,x,y,xx,yy;
  for(i=0;i<PW*PH;i++){
    var r=s[i*4],g=s[i*4+1],b=s[i*4+2],a=s[i*4+3];
    var white=r>215&&g>215&&b>215,blue=b>r+18&&b>=g-6;
    land[i]=(a<128||white||blue)?0:1; // white, blue and transparent = sea
  }
  var t1=texOf("land1"),t2=texOf("land2");
  pix=new Uint8ClampedArray(PW*PH*4);
  var o=document.createElement("canvas");o.width=PW;o.height=PH;
  var oc=o.getContext("2d"),d=oc.createImageData(PW,PH),bd=d.data;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){
    i=y*PW+x;var p=i*4;
    if(!land[i]){pix[p]=64;pix[p+1]=140;pix[p+2]=210;pix[p+3]=255;continue} // water: base stays transparent
    var beach=false;
    for(yy=-2;yy<=2&&!beach;yy++)for(xx=-2;xx<=2;xx++){
      var nx=x+xx,ny=y+yy;
      if(nx<0||ny<0||nx>=PW||ny>=PH||!land[ny*PW+nx]){beach=true;break}
    }
    var h=Math.sin(x*127.1+y*311.7)*43758.5453;h-=Math.floor(h);
    var j=(h*16-8)|0,tx=((y&63)*64+(x&63))*4,col;
    if(beach){pix[p]=214;pix[p+1]=190;pix[p+2]=120;pix[p+3]=255;
      col=t2&&t2[tx+3]>128?[t2[tx],t2[tx+1],t2[tx+2]]:[214+j,190+j,120+j]}
    else{pix[p]=96;pix[p+1]=168;pix[p+2]=72;pix[p+3]=255;
      col=t1&&t1[tx+3]>128?[t1[tx],t1[tx+1],t1[tx+2]]:[96+j,168+j,72+j]}
    bd[p]=col[0];bd[p+1]=col[1];bd[p+2]=col[2];bd[p+3]=255;
  }
  oc.putImageData(d,0,0);base=o;foam=null;
}
function genMap(){
  PW=PH=400;
  var seed=Math.random()*1000,x,y;
  function hs(a,b){var n=Math.sin(a*127.1+b*311.7+seed)*43758.5453;return n-Math.floor(n)}
  function vn(a,b){var ai=Math.floor(a),bi=Math.floor(b),af=a-ai,bf=b-bi,u=af*af*(3-2*af),v=bf*bf*(3-2*bf);
    return (hs(ai,bi)*(1-u)+hs(ai+1,bi)*u)*(1-v)+(hs(ai,bi+1)*(1-u)+hs(ai+1,bi+1)*u)*v}
   var t1=texOf("land1"),t2=texOf("land2");
  pix=new Uint8ClampedArray(PW*PH*4);
  var o=document.createElement("canvas");o.width=PW;o.height=PH;
  var oc=o.getContext("2d"),d=oc.createImageData(PW,PH),b=d.data;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){
    var dx=x/PW*2-1,dy=y/PH*2-1,r=Math.min(1,Math.hypot(dx,dy)),i=(y*PW+x)*4;
    var hg=(vn(x/70,y/70)*.55+vn(x/32,y/32)*.3+vn(x/14,y/14)*.15)*.8+(1-r)*.55;
    var j=(hs(x,y)*16-8)|0,tx=((y&63)*64+(x&63))*4,c;
    if(hg<.6){pix[i]=64;pix[i+1]=140;pix[i+2]=210;pix[i+3]=255;continue} // water: base stays transparent
    if(hg<.66){pix[i]=214;pix[i+1]=190;pix[i+2]=120;pix[i+3]=255;
          c=t2&&t2[tx+3]>128?[t2[tx],t2[tx+1],t2[tx+2]]:[214+j,190+j,120+j]}   // land2 = beach           // land2 = beach
    else{pix[i]=96;pix[i+1]=168;pix[i+2]=72;pix[i+3]=255;
           c=t1&&t1[tx+3]>128?[t1[tx],t1[tx+1],t1[tx+2]]:[96+j,168+j,72+j]}     // land1 = grass              // land1 = grass
    b[i]=c[0];b[i+1]=c[1];b[i+2]=c[2];b[i+3]=255;
  }
  oc.putImageData(d,0,0);base=o;foam=null;
}
function randPt(){var top=cfg.top*H;return {x:20+Math.random()*(W-40),y:top+20+Math.random()*(H-top-40)}}
function buildFoam(d,w,h){
  var src=d.data,n=w*h,isF=new Uint8Array(n),cl=new Uint8ClampedArray(src);
  var fo=document.createElement("canvas");fo.width=w;fo.height=h;
  var fc=fo.getContext("2d"),fd=fc.createImageData(w,h),f=fd.data,todo=[],i;
  for(i=0;i<n;i++){
    var r=src[i*4],b=src[i*4+2];
    if(r>135&&b>215&&b-r<115){isF[i]=1;todo.push(i);f[i*4]=f[i*4+1]=f[i*4+2]=255;f[i*4+3]=Math.min(255,(r-90)*1.6)}
  }
  fc.putImageData(fd,0,0);
  for(var pass=0;pass<40&&todo.length;pass++){
    var next=[],done=[];
    todo.forEach(function(i){
      var x=i%w,y=(i/w)|0,sr=0,sg=0,sb=0,c=0;
      for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
        var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
        var j=yy*w+xx;if(!isF[j]){sr+=cl[j*4];sg+=cl[j*4+1];sb+=cl[j*4+2];c++}
      }
      if(c){cl[i*4]=sr/c;cl[i*4+1]=sg/c;cl[i*4+2]=sb/c;done.push(i)}else next.push(i);
    });
    done.forEach(function(i){isF[i]=0});todo=next;
  }
  var cc=document.createElement("canvas");cc.width=w;cc.height=h;
  cc.getContext("2d").putImageData(new ImageData(cl,w,h),0,0);
  return {clean:cc,foam:fo};
}
function kind(x,y){
  var px=Math.max(0,Math.min(PW-1,(x*PW/W)|0)),py=Math.max(0,Math.min(PH-1,(y*PH/H)|0));
  var i=(py*PW+px)*4,r=pix[i],g=pix[i+1],b=pix[i+2];
  if(r>135&&b>215&&b-r<115)return"water";
  if(b>r+25&&b>=g-10)return"water";
  if(g>r+10&&g>b+10)return"grass";
  return"sand";
}
function walk(x,y){return x>12&&y>12&&x<W-12&&y<H-6&&kind(x,y)!=="water"}

// ---- paint land / water ----
var BRUSH=26,COL={land:[96,168,72],water:[64,140,210],sand:[214,190,120]}

function painting(){return sel==="land"||sel==="water"||sel==="tree"||sel==="sand"||sel==="mount"||sel==="erase"} 
var GP=24,gpBase=null,gpData=null;
function grassPatch(){ // a 24x24 piece of real grass from the current map, used as the land brush texture
  if(gpBase===base)return gpData;
  gpBase=base;gpData=null;
  for(var y=0;y<PH-GP;y+=6)for(var x=0;x<PW-GP;x+=6){
    var ok=true;
    for(var yy=0;yy<GP&&ok;yy+=3)for(var xx=0;xx<GP;xx+=3){
      var i=((y+yy)*PW+x+xx)*4;
      if(!(pix[i+1]>pix[i]+10&&pix[i+1]>pix[i+2]+10)){ok=false;break}
    }
    if(ok){gpData=base.getContext("2d").getImageData(x,y,GP,GP).data;return gpData}
  }
  return null;
}
var spBase=null,spData=null;
function sandPatch(){
  if(spBase===base)return spData;
  spBase=base;spData=null;
  var pool=[],full=base.getContext("2d").getImageData(0,0,PW,PH).data,SB=1;
  for(var y=0;y<PH;y+=2)for(var x=0;x<PW;x+=2){
    var i=(y*PW+x)*4;
    if(pix[i+3]>200&&kind(x*W/PW,y*H/PH)==="sand"&&full[i+3]>200)pool.push([full[i],full[i+1],full[i+2]]);
  }
  if(!pool.length)return null;
var mr=0,mg=0,mb=0;
pool.forEach(function(c){mr+=c[0];mg+=c[1];mb+=c[2]});
mr/=pool.length;mg/=pool.length;mb/=pool.length;
var core=pool.filter(function(c){return Math.abs(c[0]-mr)+Math.abs(c[1]-mg)+Math.abs(c[2]-mb)<28});
if(core.length>20)pool=core;
  spData=new Uint8ClampedArray(GP*GP*4);
  for(var py=0;py<GP;py++)for(var px=0;px<GP;px++){
    var h=Math.sin(((px/SB)|0)*127.1+((py/SB)|0)*311.7)*43758.5453;h-=Math.floor(h);
    var c=pool[(h*pool.length)|0],o=(py*GP+px)*4;
    spData[o]=c[0];spData[o+1]=c[1];spData[o+2]=c[2];spData[o+3]=255;
  }
  return spData;
}
var mounts=[],mtCache=[];
function mtSprite(v){ // pixel-art mountain, cached per variant
  if(mtCache[v])return mtCache[v];
  var P=2,h=[20,15,12][v],c=document.createElement("canvas");c.width=48;c.height=40;
  var q=c.getContext("2d"),x,y;
  for(y=0;y<h;y++){
    var half=Math.floor((y+1)*11/h);
    for(x=-half;x<=half;x++){
      var r=Math.sin(x*12.9+y*78.2+v*5)*43758.5453;r-=Math.floor(r);
      var snow=y<h*.28+(r<.5?0:1);
      q.fillStyle=snow?(x<0?"#f2f4f8":"#cfd6e0"):(x<0?(r<.2?"#8a857a":"#9a9588"):(r<.2?"#5f5b54":"#6f6b63"));
      q.fillRect((12+x)*P,(20-h+y)*P,P,P);
    }
  }
  return mtCache[v]=c;
}
function brushMounts(wx,wy){
  for(var k=0;k<2;k++){
    var a=Math.random()*6.28,r=Math.sqrt(Math.random())*BRUSH,x=wx+Math.cos(a)*r,y=wy+Math.sin(a)*r;
    if(x>20&&y>20&&x<W-20&&y<H-10&&
      mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>22})&&
      sites.every(function(s){return Math.hypot(s.x-x,s.y-y)>40}))
      mounts.push({x:x,y:y,v:Math.random()*3|0,s:.8+Math.random()*.4});
  }
}
function eraseLand(wx,wy){ // turn land under the brush into water
  var rx=BRUSH*PW/W,ry=BRUSH*PH/H,cx=wx*PW/W,cy=wy*PH/H;
  var x0=Math.max(0,Math.floor(cx-rx)),y0=Math.max(0,Math.floor(cy-ry));
  var x1=Math.min(PW,Math.ceil(cx+rx)),y1=Math.min(PH,Math.ceil(cy+ry));
  var w=x1-x0,h=y1-y0;if(w<=0||h<=0)return;
  var bc=base.getContext("2d"),bd=bc.getImageData(x0,y0,w,h),b=bd.data;
  var fc=foam&&foam.getContext("2d"),fd=fc&&fc.getImageData(x0,y0,w,h);
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    var dx=(x0+x+.5-cx)/rx,dy=(y0+y+.5-cy)/ry;if(dx*dx+dy*dy>1)continue;
    var n=((y0+y)*PW+x0+x)*4,k=(y*w+x)*4;
    pix[n]=64;pix[n+1]=140;pix[n+2]=210;pix[n+3]=255;
    b[k+3]=0;
    if(fd)fd.data[k+3]=0;
  }
  bc.putImageData(bd,x0,y0);if(fd)fc.putImageData(fd,x0,y0);
}
function eraseAt(wx,wy){roadDirty=true;
  eraseLand(wx,wy);
  var R=BRUSH;
  trees=trees.filter(function(t){
    if(Math.hypot(t.x-wx,t.y-wy)>R)return true;
    folk.forEach(function(f){if(f.tree===t){f.tree=null;f.chopT=0}});
    return false;
  });
  bushes=bushes.filter(function(q){return Math.hypot(q.x-wx,q.y-wy)>R});
mounts=mounts.filter(function(m){return Math.hypot(m.x-wx,m.y-wy)>R});
  craters=craters.filter(function(c){return Math.hypot(c.x-wx,c.y-wy)>R});
  folk=folk.filter(function(f){return Math.hypot(f.x-wx,f.y-wy)>R});
  var gone=sites.filter(function(s){return Math.hypot(s.x-wx,s.y-wy)<=R+10});
  if(gone.length){
    sites=sites.filter(function(s){return gone.indexOf(s)<0});
    nations.forEach(function(n){if(gone.indexOf(n.hall)>=0)n.hall=null});
    folk.forEach(function(f){
      if(gone.indexOf(f.job)>=0){f.job=null;f.working=false;f.tree=null;f.carry=false}
      if(f.go&&gone.indexOf(f.go.s)>=0){f.go=null;f.inside=false}
      if(gone.indexOf(f.sh)>=0){f.sh=null;f.inside=false}
    });
    terrKey="";
  }
}
function brushTrees(wx,wy){
  for(var k=0;k<3;k++){
    var a=Math.random()*6.28,r=Math.sqrt(Math.random())*BRUSH,x=wx+Math.cos(a)*r,y=wy+Math.sin(a)*r,kd=kind(x,y);
    if((kd==="grass"||kd==="sand")&&walk(x,y)&&
      trees.every(function(t){return Math.hypot(t.x-x,t.y-y)>20})&&
      sites.every(function(s){return Math.hypot(s.x-x,s.y-y)>35}))
      trees.push({x:x,y:y,ph:Math.random()*6.28,s:.85+Math.random()*.3,palm:kd==="sand"});
  }
}
function paintAt(wx,wy){roadDirty=true;
  if(sel==="tree"){brushTrees(wx,wy);return}
  if(sel==="mount"){brushMounts(wx,wy);return}
  if(sel==="erase"){eraseAt(wx,wy);return}
  var c=COL[sel],rx=BRUSH*PW/W,ry=BRUSH*PH/H,cx=wx*PW/W,cy=wy*PH/H;
  var x0=Math.max(0,Math.floor(cx-rx)),y0=Math.max(0,Math.floor(cy-ry));
  var x1=Math.min(PW,Math.ceil(cx+rx)),y1=Math.min(PH,Math.ceil(cy+ry));
  var w=x1-x0,h=y1-y0;if(w<=0||h<=0)return;
  var bc=base.getContext("2d"),bd=bc.getImageData(x0,y0,w,h),b=bd.data;
  var fc=foam&&foam.getContext("2d"),fd=fc&&fc.getImageData(x0,y0,w,h);
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    var dx=(x0+x+.5-cx)/rx,dy=(y0+y+.5-cy)/ry;if(dx*dx+dy*dy>1)continue;
    var n=((y0+y)*PW+x0+x)*4,k=(y*w+x)*4;
       pix[n]=c[0];pix[n+1]=c[1];pix[n+2]=c[2];pix[n+3]=255;
    var tl=sel==="land"&&texOf("land1"),tx=(((y0+y)&63)*64+((x0+x)&63))*4;
   var gp=sel==="land"?grassPatch():sel==="sand"?sandPatch():null,gi=(((y0+y)%GP)*GP+((x0+x)%GP))*4;
b[k]=gp?gp[gi]:tl?tl[tx]:c[0];b[k+1]=gp?gp[gi+1]:tl?tl[tx+1]:c[1];b[k+2]=gp?gp[gi+2]:tl?tl[tx+2]:c[2];b[k+3]=sel==="water"?0:255;
    if(fd)fd.data[k+3]=0;
  }
  bc.putImageData(bd,x0,y0);if(fd)fc.putImageData(fd,x0,y0);
  if(sel==="water"){
    var R=BRUSH+6;
    trees=trees.filter(function(t){
      if(Math.hypot(t.x-wx,t.y-wy)>R)return true;
      folk.forEach(function(f){if(f.tree===t){f.tree=null;f.chopT=0}});return false;
    });
    bushes=bushes.filter(function(q){return Math.hypot(q.x-wx,q.y-wy)>R});
  }
}
// ---- brush size ----
var BRUSHES=[["Small",14],["Medium",26],["Large",48]];
function buildBrushPicker(){
  var host=document.getElementById("panel");if(!host||document.getElementById("brushRow"))return;
  var g=document.createElement("div");g.className="group";
  g.innerHTML='<span class="label">Brush size</span><div class="row" id="brushRow"></div>';
  host.appendChild(g);
  var row=document.getElementById("brushRow");
  BRUSHES.forEach(function(b){
    var el=document.createElement("button");el.className="pick";el.textContent=b[0];
    el.setAttribute("aria-pressed",b[1]===BRUSH);
    el.onclick=function(){
      BRUSH=b[1];
      Array.prototype.forEach.call(row.children,function(x,i){x.setAttribute("aria-pressed",BRUSHES[i][1]===BRUSH)});
    };
    row.appendChild(el);
  });
}
// ---- people stuck at the shore lay land to cross ----
var GAP_MAX=140,BR_R=20,BR_T=20; // widest gap they bridge, patch size, ticks per patch
function gapAcross(x0,y0,x1,y1){ // how much water is on the straight line between two points
  var L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(L/8)),w=0;
  for(var i=1;i<=n;i++)if(!walk(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))w+=L/n;
  return w;
}
function bridgeLand(x,y){ // small patch of land, same texture as the land brush
  var s0=sel,b0=BRUSH;sel="land";BRUSH=BR_R;paintAt(x,y);sel=s0;BRUSH=b0;
}
function bridge(f,tx,ty){
  if(f.role||f.wagon||f.ride||f.exp)return false;
  var dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);
  if(d<24||gapAcross(f.x,f.y,tx,ty)>GAP_MAX)return false; // too wide: needs a boat
  f.working=true;
  f.brT=(f.brT||0)+1;if(f.brT<BR_T)return true;
  f.brT=0;
  var ux=dx/d,uy=dy/d,i=4;
  while(i<GAP_MAX&&walk(f.x+ux*i,f.y+uy*i))i+=4; // first water ahead
  bridgeLand(f.x+ux*(i+BR_R*.5),f.y+uy*(i+BR_R*.5));
  return true;
}
function paintLine(sx,sy,ex,ey){
  var ax=cam.x+sx/z,ay=cam.y+sy/z,bx=cam.x+ex/z,by=cam.y+ey/z;
  var n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/(BRUSH*.4)));
  for(var i=1;i<=n;i++)paintAt(ax+(bx-ax)*i/n,ay+(by-ay)*i/n);
}

// ---- nations & territory (one straight-edged region per nation) ----
function newNation(){
  var i=nations.length,k=NAT_NAMES.length;
  var n={id:i,col:NAT_COL[i%NAT_COL.length],name:NAT_NAMES[i%k]+(i>=k?" "+(1+(i/k|0)):""),
hall:null,war:{},ally:{},hull:null,cx:0,cy:0,tT:0,next:"sword",focus:FOCUS[Math.random()*4|0]};
  nations.push(n);return n;
}
function res(n){return n.res||(n.res={wood:0,rock:0,corn:0,palay:0,iron:0})}
var MINE=420,MROCK=8,FACT_W=14,FACT_R=14; // ticks per rock, rocks per mountain, factory cost
function atWar(a,b){return !!(a&&b&&a!==b&&a.war[b.id]&&!(a.sm&&a.sm===b.sm))}
function warring(n){return Object.keys(n.war).length>0}
function allied(a,b){return !!(a&&b&&a!==b&&a.ally[b.id])}
function setWar(a,b){a.war[b.id]=b.war[a.id]=true;delete a.ally[b.id];delete b.ally[a.id]}
function declareWar(a,b){ // allies share enemies: both sides' allies are pulled in
  if(a===b||a.dead||b.dead)return;
  setWar(a,b);
  nations.forEach(function(o){
    if(o.dead||o===a||o===b||(allied(o,a)&&allied(o,b)))return;
    if(allied(o,b))setWar(o,a);
    else if(allied(o,a))setWar(o,b);
  });
}
function makeAlly(a,b){
  if(!a||!b||a===b||a.dead||b.dead||atWar(a,b))return;
  a.ally[b.id]=b.ally[a.id]=true;
  nations.forEach(function(o){ // each side joins the other's existing wars
    if(o===a||o===b||o.dead)return;
    if(b.war[o.id]&&!a.war[o.id]&&!allied(a,o))setWar(a,o);
    if(a.war[o.id]&&!b.war[o.id]&&!allied(b,o))setWar(b,o);
  });
}
var feedEl=null;
function say(msg,col){ // on-screen news feed
  if(!feedEl){
    feedEl=document.createElement("div");
    feedEl.style.cssText="position:fixed;top:calc(84px + env(safe-area-inset-top,0px));right:calc(10px + env(safe-area-inset-right,0px));align-items:flex-end;max-width:min(92vw,430px);pointer-events:none;display:flex;flex-direction:column;gap:4px;z-index:5";
    document.body.appendChild(feedEl);
  }
  var d=document.createElement("div");d.textContent=msg;
  d.style.cssText="background:rgba(39,52,31,.92);border:1px solid #4d6340;border-left:5px solid "+col+";border-radius:8px;padding:5px 10px;font-size:.8rem;color:#f3ead6;transition:opacity .6s";
  feedEl.appendChild(d);
  while(feedEl.children.length>5)feedEl.removeChild(feedEl.firstChild);
  setTimeout(function(){d.style.opacity=0},8000);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},8700);
}
function setWar(a,b){a.war[b.id]=b.war[a.id]=planT+1;delete a.ally[b.id];delete b.ally[a.id]} // value = start tick
function declareWar(a,b,why){ // allies share enemies
  if(a===b||a.dead||b.dead)return;
  setWar(a,b);
  say("⚔ "+a.name+" declared war on "+b.name+(why?" : "+why:""),a.col);
  nations.forEach(function(o){
    if(o.dead||o===a||o===b||(allied(o,a)&&allied(o,b)))return;
    if(allied(o,b)&&!atWar(o,a)){setWar(o,a);say("⚔ "+o.name+" joined the war against "+a.name+" : allied with "+b.name,o.col)}
    else if(allied(o,a)&&!atWar(o,b)){setWar(o,b);say("⚔ "+o.name+" joined the war against "+b.name+" : allied with "+a.name,o.col)}
  });
}
function makeAlly(a,b,why){
  if(!a||!b||a===b||a.dead||b.dead||atWar(a,b)||allied(a,b))return;
  a.ally[b.id]=b.ally[a.id]=true;
  say("🤝 "+a.name+" allied with "+b.name+(why?" : "+why:""),a.col);
  nations.forEach(function(o){
    if(o===a||o===b||o.dead)return;
    if(b.war[o.id]&&!a.war[o.id]&&!allied(a,o)){setWar(a,o);say("⚔ "+a.name+" joined the war against "+o.name+" : ally "+b.name+" is fighting them",a.col)}
    if(a.war[o.id]&&!b.war[o.id]&&!allied(b,o)){setWar(b,o);say("⚔ "+b.name+" joined the war against "+o.name+" : ally "+a.name+" is fighting them",b.col)}
  });
}
function makePeace(a,b,why){
  delete a.war[b.id];delete b.war[a.id];
  say("🕊 "+a.name+" made peace with "+b.name+(why?" : "+why:""),a.col);
}
function finishDeal(a,b,kind,why){if(kind==="peace")makePeace(a,b,why);else makeAlly(a,b,why)}
function summit(a,b,kind,why){ // both kings walk to the border, then the deal is made
  if(!a||!b||a===b||a.dead||b.dead||a.sm||b.sm)return;
  var ka=a.king,kb=b.king;
  if(!ka||!kb||ka.hp<=0||kb.hp<=0||!a.hall||!b.hall){finishDeal(a,b,kind,why);return}
  var px=(a.hall.x+b.hall.x)/2,py=(a.hall.y+b.hall.y)/2,i,t,x,y;
  for(i=0;i<=20;i++){ // first point on the line between the halls that is outside nation a
    t=i/20;x=a.hall.x+(b.hall.x-a.hall.x)*t;y=a.hall.y+(b.hall.y-a.hall.y)*t;
    if(ownerAt(x,y)!==a.id){px=x;py=y;break}
  }
  if(!walk(px,py)){finishDeal(a,b,kind,why);return}
  a.sm=b.sm={a:a,b:b,k:kind,why:why,x:px,y:py,t:0};
  say("👑 "+a.name+" and "+b.name+" leaders are going to the border to talk "+(kind==="peace"?"peace":"alliance"),a.col);
  if(a.war[b.id])say("🕊 Ceasefire between "+a.name+" and "+b.name+" while the talks go on",a.col);
}
function summitStep(){
  nations.forEach(function(n){
    var s=n.sm;if(!s||s.a!==n)return;
    var a=s.a,b=s.b,ka=a.king,kb=b.king;
    s.t+=30;
    if(a.dead||b.dead||!ka||!kb||ka.hp<=0||kb.hp<=0||folk.indexOf(ka)<0||folk.indexOf(kb)<0||s.t>3000){
      a.sm=b.sm=null;say("✖ talks between "+a.name+" and "+b.name+" failed",a.col);return;
    }
    if(Math.hypot(ka.x-s.x,ka.y-s.y)<30&&Math.hypot(kb.x-s.x,kb.y-s.y)<30){
      a.sm=b.sm=null;finishDeal(a,b,s.k,s.why);
    }
  });
}
var REB_MIN=6,REB_LIMIT=100,REB_CD=6000; // civilians needed, unrest level that triggers it, ticks before the same nation can rebel again
function unrest(n){
  var civ=folk.filter(function(f){return f.nat===n&&!f.role&&!f.wagon}).length,rs=res(n),u=0;
  if(warring(n)){
    var oldest=0;Object.keys(n.war).forEach(function(k){var a=planT-n.war[k];if(a>oldest)oldest=a});
    u+=Math.min(60,oldest/60);
  }
  var arm=army(n);
  if(arm>=civ&&arm>=4)u-=40;
  else if(arm>civ)u+=10;
  if((rs.corn||0)<4)u+=15;
  if((rs.palay||0)<4)u+=15;
 if(n.hungry)u+=20;
  var own=sites.filter(function(s){return s.nat===n&&s.p>=100});
  if(own.some(function(s){return s.kind==="farm"})&&own.some(function(s){return s.kind==="trader"})&&own.some(function(s){return s.kind==="house"}))u-=30;
  return u;
}
function rebellion(){
  nations.forEach(function(n){
    if(n.dead||!n.hall||n.hall.p<100||(n.rebT||0)>planT)return;
    var civ=folk.filter(function(f){return f.nat===n&&!f.role&&!f.wagon&&adult(f)});
    if(civ.length<REB_MIN||army(n)>=8){n.unr=0;return}
    var u=unrest(n);
    n.unr=u>0?(n.unr||0)+u/10:Math.max(0,(n.unr||0)-5);
    if(n.unr<REB_LIMIT)return;
    n.unr=0;n.rebT=planT+REB_CD;
    var homes=sites.filter(function(s){return s.nat===n&&s.kind==="house"&&s.p>=100}).sort(function(a,b){return Math.hypot(b.x-n.hall.x,b.y-n.hall.y)-Math.hypot(a.x-n.hall.x,a.y-n.hall.y)});
    if(!homes.length)return;
    var take=homes.slice(0,Math.max(1,Math.ceil(homes.length/3))),r=newNation(),k;
    take.forEach(function(s){s.nat=r});
    r.hall=take[0]; // the first captured house becomes the rebel capital
    var cx=take[0].x,cy=take[0].y;
    civ.sort(function(a,b){return Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)})
       .slice(0,Math.max(2,Math.floor(civ.length/3))).forEach(function(f){f.nat=r;f.job=null;f.sh=null;f.tree=null});
    folk.filter(function(f){return f.nat===n&&(f.role==="sword"||f.role==="bow")})
       .sort(function(a,b){return Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)})
       .slice(0,1+(Math.random()*3|0)).forEach(function(f){f.nat=r;f.esc=null});
    r.dipT=planT+3000;terrKey="";
    say("🔥 Rebellion! Part of "+n.name+" broke away and formed "+r.name,r.col);
    declareWar(r,n,"rebels against their rulers");
    renderNations(true);
  });
}
function army(n){var c=0;folk.forEach(function(f){if(f.nat===n&&f.role)c++});return c}
function ruler(){ // each AI leader decides on his own: peace, alliance or war
  var live=nations.filter(function(n){return !n.dead&&n.hall&&n.hall.p>=100});
  var ready=live.filter(function(n){return n!==me&&(n.dipT||0)<=planT});
  if(live.length<2||!ready.length)return;
var a=ready[Math.random()*ready.length|0],first=a.dipT==null;if(a.sm)return;
  a.dipT=planT+1500+Math.random()*2500;
  if(first)return; // a new nation settles in before deciding anything
  var others=live.filter(function(o){return o!==a}),mine=army(a),i,o,c;
  function far(x){return Math.hypot(x.hall.x-a.hall.x,x.hall.y-a.hall.y)}
  // 1. peace
  for(i=0;i<others.length;i++){
    o=others[i];if(!atWar(a,o))continue;
    var age=planT-a.war[o.id];
    if(army(o)>mine*1.8+1&&age>600){summit(a,o,"peace","outmatched, their army is much bigger");return}
    if(age>3000){summit(a,o,"peace","tired of a long war");return}
  }
  var free=others.filter(function(x){return !atWar(a,x)&&!allied(a,x)});
  if(!free.length)return;
  // 2. alliance against a shared enemy
  for(i=0;i<free.length;i++){
    o=free[i];
    c=others.find(function(x){return atWar(a,x)&&atWar(o,x)});
    if(c){summit(a,o,"ally","united against "+c.name);return}
  }
  // 3. sometimes befriend the closest neighbour
  if(Math.random()<.4){
    var pal=free.slice().sort(function(x,y){return far(x)-far(y)})[0];
   summit(a,pal,"ally","close neighbours that want protection");return;
  }
  // 4. otherwise maybe attack the weakest nearby nation
  if(Object.keys(a.war).length>=2)return;
  var tgt=null,sc=-1e9;
  free.forEach(function(x){var s=(mine-army(x))*60-far(x);if(s>sc){sc=s;tgt=x}});
  if(!tgt)return;
  var theirs=army(tgt);
 if(mine>=8&&mine>theirs*2+2)declareWar(a,tgt,"their army is weaker ("+theirs+" vs "+mine+") and their land is close");

}
function hull(p){
  p.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
  function cr(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
  var lo=[],up=[],i;
  for(i=0;i<p.length;i++){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i])}
  for(i=p.length-1;i>=0;i--){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i])}
  up.pop();lo.pop();return lo.concat(up);
}
function inPoly(x,y,P){
  var c=false;
  for(var i=0,j=P.length-1;i<P.length;j=i++){
    var a=P[i],b=P[j];
    if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;
  }
  return c;
}
function inNat(n,x,y){return ownerAt(x,y)===n.id}
var CELL=20,GN=Math.ceil(W/CELL),own=new Int16Array(GN*GN); // map is square: GN x GN cells
function ownerAt(x,y){
  if(x<0||y<0||x>=W||y>=H)return -1;
  return own[((y/CELL)|0)*GN+((x/CELL)|0)];
}
function buildTerr(){
  var key=sites.length?sites.map(function(s){return s.nat.id+":"+(s.x|0)+":"+(s.y|0)}).join("|"):"-";
  if(key===terrKey)return;terrKey=key;
  var i,j,o,byN={},IN=28;
  own.fill(-1);
  sites.forEach(function(s){ // earlier sites keep their land, later ones only take free cells
    var i0=Math.max(0,Math.floor((s.x-TERR)/CELL)),i1=Math.min(GN-1,Math.floor((s.x+TERR)/CELL));
    var j0=Math.max(0,Math.floor((s.y-TERR)/CELL)),j1=Math.min(GN-1,Math.floor((s.y+TERR)/CELL));
    for(var jj=j0;jj<=j1;jj++)for(var ii=i0;ii<=i1;ii++){
      var k=jj*GN+ii;
      if(own[k]<0&&Math.abs((ii+.5)*CELL-s.x)<=TERR&&Math.abs((jj+.5)*CELL-s.y)<=TERR)own[k]=s.nat.id;
    }
  });
  nations.forEach(function(n){byN[n.id]=n;n.runs=[];n.segs=[];n.pat=[];n.hull=null;n.cn=0;n.sx=0;n.sy=0});
  for(j=0;j<GN;j++){ // fill rectangles, one per horizontal run of cells
    var st=0,cur=-1;
    for(i=0;i<=GN;i++){
      o=i<GN?own[j*GN+i]:-1;
      if(o>=0&&byN[o]){byN[o].cn++;byN[o].sx+=(i+.5)*CELL;byN[o].sy+=(j+.5)*CELL}
      if(o!==cur){
        if(cur>=0&&byN[cur])byN[cur].runs.push([st*CELL,j*CELL,(i-st)*CELL,CELL]);
        cur=o;st=i;
      }
    }
  }
  function at(ii,jj){return ii<0||jj<0||ii>=GN||jj>=GN?-1:own[jj*GN+ii]}
  function seg(o,x1,y1,x2,y2,ix,iy){if(byN[o])byN[o].segs.push([x1,y1,x2,y2,ix,iy])}
  function runs(get,emit){
    var c=-1,s=0,t,v;
    for(t=0;t<=GN;t++){v=t<GN?get(t):-1;if(v!==c){if(c>=0)emit(c,s,t);c=v;s=t}}
  }
  for(j=0;j<=GN;j++){ // horizontal border lines at y=j*CELL
    runs(function(t){var a=at(t,j-1),c=at(t,j);return a>=0&&a!==c?a:-1},function(o,s,e){seg(o,s*CELL,j*CELL,e*CELL,j*CELL,0,-1)});
    runs(function(t){var a=at(t,j-1),c=at(t,j);return c>=0&&c!==a?c:-1},function(o,s,e){seg(o,s*CELL,j*CELL,e*CELL,j*CELL,0,1)});
  }
  for(i=0;i<=GN;i++){ // vertical border lines at x=i*CELL
    runs(function(t){var a=at(i-1,t),c=at(i,t);return a>=0&&a!==c?a:-1},function(o,s,e){seg(o,i*CELL,s*CELL,i*CELL,e*CELL,-1,0)});
    runs(function(t){var a=at(i-1,t),c=at(i,t);return c>=0&&c!==a?c:-1},function(o,s,e){seg(o,i*CELL,s*CELL,i*CELL,e*CELL,1,0)});
  }
  nations.forEach(function(n){if(n.cn){n.mx=n.sx/n.cn;n.my=n.sy/n.cn;n.bd=1e9}});
  for(j=0;j<GN;j++)for(i=0;i<GN;i++){ // label spot = owned cell nearest the centre
    var q=byN[own[j*GN+i]];if(!q)continue;
    var x=(i+.5)*CELL,y=(j+.5)*CELL,d=Math.hypot(x-q.mx,y-q.my);
    if(d<q.bd){q.bd=d;q.cx=x;q.cy=y}
  }
  nations.forEach(function(n){
    if(!n.cn)return;
    n.hull=[[n.cx,n.cy]];
    var step=Math.max(1,Math.ceil(n.segs.length/120));
    for(var k=0;k<n.segs.length;k+=step){ // patrol points just inside the border
      var s=n.segs[k];
      n.pat.push([(s[0]+s[2])/2+s[4]*IN,(s[1]+s[3])/2+s[5]*IN]);
    }
  });
}
function buildTerrOld(){
  var key=sites.map(function(s){return s.nat.id+":"+(s.x|0)+":"+(s.y|0)}).join("|");
  if(key===terrKey)return;terrKey=key;
  nations.forEach(function(n){
    var own=sites.filter(function(s){return s.nat===n}),groups={};
    n.hull=null;n.hulls=[];if(!own.length)return;
    own.forEach(function(s){var r=s.reg!=null?s.reg:n.id;(groups[r]=groups[r]||[]).push(s)});
    var mainKey=groups[n.id]?String(n.id):Object.keys(groups)[0];
    Object.keys(groups).forEach(function(r){
      var pts=[];
      groups[r].forEach(function(s){
        for(var a=0;a<16;a++)pts.push([s.x+Math.cos(a*.3927)*TERR,s.y+Math.sin(a*.3927)*TERR]);
      });
      var h=hull(pts);n.hulls.push(h);
      if(r===mainKey){
        n.hull=h;n.cx=0;n.cy=0;
        groups[r].forEach(function(s){n.cx+=s.x;n.cy+=s.y});
        n.cx/=groups[r].length;n.cy/=groups[r].length;
      }
    });
  });
}
function nationAt(x,y){var o=ownerAt(x,y);return o>=0&&nations[o]?nations[o]:null}
function nationAtOld(x,y){
  for(var i=0;i<nations.length;i++){if(inNat(nations[i],x,y))return nations[i]}
  return null;
}
function nearestNation(x,y){ // closest living nation by its city hall
  var best=null,bd=1e9;
  nations.forEach(function(n){
    if(n.dead||!n.hall)return;
    var d=Math.hypot(n.hall.x-x,n.hall.y-y);if(d<bd){bd=d;best=n}
  });
  return best;
}
function drawTerr(){
  buildTerr();
 if(!showAll)return;ctx.lineCap="square";ctx.lineJoin="miter";
  nations.forEach(function(n){
    if(!n.runs||!n.runs.length)return;
    ctx.beginPath(); // one path per nation, so overlapping rects are filled only once
    n.runs.forEach(function(r){ctx.rect(r[0],r[1],r[2],r[3]+.6)});
    ctx.globalAlpha=showAll?.24:.16;ctx.fillStyle=n.col;ctx.fill();ctx.globalAlpha=1;
    var lw=(showAll||n===me?4:2.5)/z,off=lw/2;
    ctx.lineWidth=lw;ctx.strokeStyle=n.col;
    ctx.setLineDash(warring(n)?[14/z,8/z]:[]);
    ctx.beginPath();
    n.segs.forEach(function(s){ctx.moveTo(s[0]+s[4]*off,s[1]+s[5]*off);ctx.lineTo(s[2]+s[4]*off,s[3]+s[5]*off)});
    ctx.stroke();ctx.setLineDash([]);
  });
}
function drawTerrOld(){
  buildTerr();
   nations.forEach(function(n){
    (n.hulls||[]).forEach(function(P){
      ctx.beginPath();
      P.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});
      ctx.closePath();
      ctx.globalAlpha=showAll?.24:.16;ctx.fillStyle=n.col;ctx.fill();ctx.globalAlpha=1;
      ctx.lineWidth=(showAll||n===me?4:2.5)/z;ctx.strokeStyle=n.col;
      ctx.setLineDash(warring(n)?[14/z,8/z]:[]);ctx.stroke();ctx.setLineDash([]);
    });
  });
}
function drawNations(){if(!showAll)return;
  ctx.save();
  ctx.font="bold "+(15/z)+"px sans-serif";ctx.textAlign="center";ctx.lineWidth=3/z;ctx.strokeStyle="rgba(0,0,0,.6)";
  nations.forEach(function(n){
    if(!n.hull)return;
    var pop=folk.filter(function(f){return f.nat===n}).length;
    var label=(n===me?"★ ":"")+n.name+" ("+pop+")"+(warring(n)?" ⚔":"");
    var y=Math.min.apply(null,n.hull.map(function(p){return p[1]}))+18/z;
    ctx.fillStyle=n.col;ctx.strokeText(label,n.cx,y);ctx.fillText(label,n.cx,y);
  });
  ctx.restore();
}

// ---- folk ----
function spawn(x,y,g,age){
  var f={x:x,y:y,g:g,age:age,cool:0,wait:0,tx:x,ty:y,face:1,ph:Math.random()*6.28,sp:.45+Math.random()*.25,mate:null,hp:3,hit:0,cd:0};
  folk.push(f);return f;
}
function soldierAt(x,y,role,n){var s=spawn(x,y,"m",1);s.role=role;s.hp=5;s.nat=n;s.sp=.6;return s}
function clear(x0,y0,x1,y1){ // no water on the straight line between two points
  for(var i=1;i<=8;i++)if(!walk(x0+(x1-x0)*i/8,y0+(y1-y0)*i/8))return false;
  return true;
}
function nearLand(x,y,r){ // is there any land within r pixels?
  if(walk(x,y))return true;
  for(var a=0;a<8;a++)if(walk(x+Math.cos(a*.7854)*r,y+Math.sin(a*.7854)*r))return true;
  return false;
}
function wander(f){
  if(!walk(f.x,f.y)){
    for(var r=20;r<=400;r+=20)for(var a=0;a<16;a++){
      var lx=f.x+Math.cos(a*.3927)*r,ly=f.y+Math.sin(a*.3927)*r;
      if(walk(lx,ly)){f.tx=lx;f.ty=ly;return}
    }
  }
  for(var k=0;k<20;k++){
    var a=Math.random()*6.28,d=40+Math.random()*100,x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d;
    if(walk(x,y)&&clear(f.x,f.y,x,y)){f.tx=x;f.ty=y;return}
  }
  f.tx=f.x;f.ty=f.y;
}
function adult(f){return f.age>=1}
function ready(f){return adult(f)&&!f.exp&&!f.role&&!f.wagon&&f.cool<=0&&!f.go&&!f.sh&&!f.ride}
function goTo(f,tx,ty,k){
  var r=goToBase(f,tx,ty,k);
  if(r&&bridge(f,tx,ty))return false; // stuck at the shore: build land toward the target
  return r;
}
function goToBase(f,tx,ty,k){
  var dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);
  if(d<=4)return true;
  if(f.ride)return false;
  var nx=f.x+dx/d*f.sp*k,ny=f.y+dy/d*f.sp*k;
  var land=f.role==="siege"||f.wagon,onLand=walk(f.x,f.y),blocked=!walk(nx,ny),
      swim=!land&&nx>12&&ny>12&&nx<W-12&&ny<H-6&&nearLand(nx,ny,22)&&(!f.nat||walk(nx,ny)||ownerAt(nx,ny)===f.nat.id);
  if(f.nat&&onLand&&(blocked||((f.wagon||f.role)&&d>60&&!clear(f.x,f.y,tx,ty)))){
    if(blocked&&!land)f.stk=(f.stk||0)+1;
    if((swim||f.wagon||f.stk>20)&&startRide(f,tx,ty))return false;
  }
  if(swim||!blocked||!onLand||f.stk>240){f.stk=0;f.x=nx;f.y=ny;f.tx=tx;f.ty=ty;if(Math.abs(dx)>1)f.face=dx<0?-1:1;return false}
  var a0=Math.atan2(dy,dx),sd=f.dv||1,offs=[.7,1.4,2.1],j,s2,ang,sg,ax,ay;
  for(j=0;j<offs.length;j++)for(s2=0;s2<2;s2++){
    sg=s2?-sd:sd;ang=a0+sg*offs[j];
    ax=f.x+Math.cos(ang)*f.sp*k;ay=f.y+Math.sin(ang)*f.sp*k;
    if(walk(ax,ay)&&walk(f.x+Math.cos(ang)*f.sp*k*8,f.y+Math.sin(ang)*f.sp*k*8)){f.stk=0;f.dv=sg;f.x=ax;f.y=ay;f.face=Math.cos(ang)<0?-1:1;return false}
  }
  return true;
}
function goToOld(f,tx,ty,k){
  var dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);
  if(d<=4)return true;
  var nx=f.x+dx/d*f.sp*k,ny=f.y+dy/d*f.sp*k;
var land=f.role==="siege"||f.wagon,swim=!land&&nx>12&&ny>12&&nx<W-12&&ny<H-6&&nearLand(nx,ny,22)&&(!f.nat||walk(nx,ny)||ownerAt(nx,ny)===f.nat.id);
  if(f.ride)return false;
if((swim||f.wagon)&&f.nat&&walk(f.x,f.y)&&(!walk(nx,ny)||((f.wagon||f.role)&&d>60&&!clear(f.x,f.y,tx,ty)))&&startRide(f,tx,ty))return false;
  if(swim||walk(nx,ny)||!walk(f.x,f.y)){f.x=nx;f.y=ny;f.tx=tx;f.ty=ty;if(Math.abs(dx)>1)f.face=dx<0?-1:1;return false}
if(true){ // water ahead: slide along the shore instead of standing still
    var a0=Math.atan2(dy,dx),sd=f.dv||1,offs=[.7,1.4,2.1],j,s2,ang,sg,ax,ay;
    for(j=0;j<offs.length;j++){
      for(s2=0;s2<2;s2++){
        sg=s2?-sd:sd;ang=a0+sg*offs[j];
        ax=f.x+Math.cos(ang)*f.sp*k;ay=f.y+Math.sin(ang)*f.sp*k;
        if(walk(ax,ay)&&walk(f.x+Math.cos(ang)*f.sp*k*8,f.y+Math.sin(ang)*f.sp*k*8)){
          f.dv=sg;f.x=ax;f.y=ay;f.face=Math.cos(ang)<0?-1:1;return false;
        }
      }
    }
  }
  return true;
}
function hurt(o,by){
  if(o.role&&o.nat&&!o.nat.dead&&ownerAt(o.x,o.y)===o.nat.id&&Math.random()<(o.role==="king"?.7:.45))return; // home-ground defence
  o.hp--;o.hit=18;if(by)o.by=by;
}

// ---- building: city hall first (4 stages), then houses ----
function need(s){return s.kind==="hall"?HALL_NEED:s.kind==="factory"?4:s.kind==="camp"?4:s.kind==="farm"?2:s.kind==="pier"?4:s.kind==="trader"?4:NEED}
function nearestTree(f){
  var best=null,bd=1e9;
  trees.forEach(function(t){if(!t.taken&&t.burn==null){var d=Math.hypot(t.x-f.x,t.y-f.y);if(d<bd){bd=d;best=t}}});
  return best;
}
function plantTree(force){
  var treeGap=force?40:55,siteGap=force?60:90;
  for(var k=0;k<80;k++){
    var p=randPt();
    if(kind(p.x,p.y)==="grass"&&
      trees.every(function(t){return Math.hypot(t.x-p.x,t.y-p.y)>treeGap})&&
      sites.every(function(s){return Math.hypot(s.x-p.x,s.y-p.y)>siteGap})&&
      bushes.every(function(b){return Math.hypot(b.x-p.x,b.y-p.y)>30})){
      trees.push({x:p.x,y:p.y,ph:Math.random()*6.28,s:.85+Math.random()*.3});return;
    }
  }
}
function growTree(){ // trees seed new trees nearby, like a forest slowly spreading
  for(var k=0;k<40;k++){
    var p=trees.length&&Math.random()<.8?trees[Math.random()*trees.length|0]:null,x,y;
    if(p){var a=Math.random()*6.28,r=25+Math.random()*45;x=p.x+Math.cos(a)*r;y=p.y+Math.sin(a)*r}
    else{var q=randPt();x=q.x;y=q.y}
    if(x>20&&y>20&&x<W-20&&y<H-20&&kind(x,y)==="grass"&&
      trees.every(function(t){return Math.hypot(t.x-x,t.y-y)>26})&&
      sites.every(function(s){return Math.hypot(s.x-x,s.y-y)>60})&&
      mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>26})&&
      bushes.every(function(b){return Math.hypot(b.x-x,b.y-y)>24})){
      trees.push({x:x,y:y,ph:Math.random()*6.28,s:.7+Math.random()*.3});return;
    }
  }
}
function ring(x,y){var p=[];for(var a=0;a<16;a++)p.push([x+Math.cos(a*.3927)*TERR,y+Math.sin(a*.3927)*TERR]);return p}
function hit(A,B,g){ // do two convex polygons touch (closer than g)?
  for(var s=0;s<2;s++){
    var P=s?B:A;
    for(var i=0;i<P.length;i++){
      var a=P[i],b=P[(i+1)%P.length],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1,k,d;
      nx/=l;ny/=l;
      var a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
      for(k=0;k<A.length;k++){d=A[k][0]*nx+A[k][1]*ny;if(d<a0)a0=d;if(d>a1)a1=d}
      for(k=0;k<B.length;k++){d=B[k][0]*nx+B[k][1]*ny;if(d<b0)b0=d;if(d>b1)b1=d}
      if(a1+g<b0||b1+g<a0)return false;
    }
  }
  return true;
}
function clash(n,x,y){
  for(var k=0;k<9;k++){
    var a=k*.7854,r=k?45:0,o=ownerAt(x+Math.cos(a)*r,y+Math.sin(a)*r);
    if(o>=0&&o!==n.id)return true;
  }
  return false;
}
function clashOld(n,x,y){ // would a site at x,y push n's border into another nation's?
  var pts=ring(x,y);
  sites.forEach(function(s){if(s.nat===n&&(s.reg!=null?s.reg:n.id)===n.id)pts=pts.concat(ring(s.x,s.y))});
  var hh=hull(pts);
  return nations.some(function(o){
    return o!==n&&(o.hulls||[]).some(function(P){return hit(hh,P,8)});
  });
}
function spot(n,cx,cy,r0,r1){ // free build spot that is not inside another nation
  for(var k=0;k<150;k++){
    var a=Math.random()*6.28,r=r0+Math.random()*(r1-r0),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
    if(y>cfg.top*H*.65&&walk(x,y)&&
      sites.every(function(s){return Math.hypot(s.x-x,s.y-y)>90})&&

      mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>40})&&
      bushes.every(function(b){return Math.hypot(b.x-x,b.y-y)>30})&&
          !clash(n,x,y))return {x:x,y:y};
  }
  return null;
}
function planSitesOld(){
  nations.forEach(function(n){
   buildTerr();
    var mine=folk.filter(function(f){return f.nat===n&&!f.role&&adult(f)});
    if(!n.hall){
      var man=mine.find(function(f){return f.g==="m"});if(!man)return;
   var p=spot(n,man.x,man.y,0,240)||spot(n,man.x,man.y,240,600);
           if(p){n.hall={x:p.x,y:p.y,p:0,wood:0,crew:[],kind:"hall",nat:n,reg:n.id};sites.push(n.hall)}
      return;
    }
    var own=sites.filter(function(s){return s.nat===n});
    if(own.some(function(s){return s.p<100}))return;
    var rs=res(n);
    if(n.hall.p>=100&&own.filter(function(s){return s.kind==="factory"}).length<(fH>=10?3:fH>=6?2:1)&&rs.wood>=FACT_W&&rs.rock>=FACT_R){
      var fp=spot(n,n.hall.x,n.hall.y,90,260);
      if(fp){rs.wood-=FACT_W;rs.rock-=FACT_R;sites.push({x:fp.x,y:fp.y,p:0,wood:4,crew:[],kind:"factory",v:"factory",nat:n,reg:n.id});return}
    }
   var fHouses=own.filter(function(s){return s.kind==="house"&&s.p>=100}).length,fFarms=own.filter(function(s){return s.kind==="farm"}).length;
    if(n.hall.p>=100&&fHouses>=2&&fFarms<(fHouses>=6?2:1)){
      var fm=spot(n,n.hall.x,n.hall.y,100,260);
      if(fm){sites.push({x:fm.x,y:fm.y,p:0,wood:0,crew:[],kind:"farm",v:"farm",ht:0,nat:n,reg:n.id});return}
    }
    if(own.filter(function(s){return s.kind!=="farm"}).length-1>=Math.min(8,1+mine.length/2))return;
    var q=spot(n,n.hall.x,n.hall.y,90,240);
      if(q)sites.push({x:q.x,y:q.y,p:0,wood:0,crew:[],kind:"house",v:"house"+(1+(Math.random()*4|0)),nat:n,reg:n.id});
  });
}
function slotOK(n,x,y){
  return walk(x,y)&&mounts.every(function(m){return Math.hypot(m.x-x,m.y-y)>26})&&
    sites.every(function(s){return Math.hypot(s.x-x,s.y-y)>34})&&!clash(n,x,y);
}
function firstSlot(n,list){
  for(var i=0;i<list.length;i++)if(slotOK(n,list[i][0],list[i][1]))return {x:list[i][0],y:list[i][1]};
  return null;
}
function houseSlots(h){ // two tidy rows, above and below the main street
  var a=[],c,r,sd;
 for(c=1;c<=9;c++)[-1,1,-2,2,-3,3].forEach(function(r){for(sd=1;sd>=-1;sd-=2)a.push([h.x+sd*c*SP,h.y+r*SP])});
  return a;
}
function farmBlock(cx,cy){ // four fields touching each other
  var im=img.farm,fh=im?FW*im.height/im.width:40;
  return FARM_ISO?[[cx,cy],[cx-FW/2,cy+fh/2],[cx+FW/2,cy+fh/2],[cx,cy+fh]]
                 :[[cx-FW/2,cy],[cx+FW/2,cy],[cx-FW/2,cy+fh],[cx+FW/2,cy+fh]];
}
function planSites(){
  nations.forEach(function(n){
    buildTerr();
    var mine=folk.filter(function(f){return f.nat===n&&!f.role&&adult(f)});
    if(!n.hall){
      var man=mine.find(function(f){return f.g==="m"});if(!man)return;
      var p=spot(n,man.x,man.y,0,240)||spot(n,man.x,man.y,240,600);
      if(p){n.hall={x:p.x,y:p.y,p:0,wood:0,crew:[],kind:"hall",nat:n,reg:n.id};sites.push(n.hall)}
      return;
    }
    var own=sites.filter(function(s){return s.nat===n});
    if(own.some(function(s){return s.p<100}))return;
var rs=res(n),H0=n.hall;
    if(H0.p>=100&&own.some(function(s){return s.kind==="trader"})&&rs.wood>=PIER_W&&rs.rock>=PIER_R&&own.filter(function(s){return s.kind==="house"&&s.p>=100}).length>=(own.some(function(s){return s.kind==="pier"})?6:2)&&own.filter(function(s){return s.kind==="pier"}).length<2){
      var ps=shoreSpot(n,H0.x,H0.y);
     if(ps){rs.wood-=PIER_W;rs.rock-=PIER_R;sites.push({x:ps.x,y:ps.y,dx:ps.dx,dy:ps.dy,p:0,wood:4,crew:[],kind:"pier",v:"pier",nat:n,reg:n.id});say("⚓ "+n.name+" is building a pier",n.col);return}
    }
   var fH=own.filter(function(s){return s.kind==="house"&&s.p>=100}).length;
    if(H0.p>=100&&fH>=2&&own.some(function(s){return s.kind==="factory"})&&rs.wood>=TRADER_W&&rs.rock>=TRADER_R&&!own.some(function(s){return s.kind==="trader"})){
      var tp=firstSlot(n,[-2.5,2.5,-3.5,3.5,-4.5,4.5].map(function(o){return [H0.x+o*SP,H0.y]}));
      if(tp){rs.wood-=TRADER_W;rs.rock-=TRADER_R;sites.push({x:tp.x,y:tp.y,p:0,wood:4,crew:[],kind:"trader",v:"trader",nat:n,reg:n.id});say("🛒 "+n.name+" is building a trader house",n.col);return}
    }
   if(H0.p>=100&&own.some(function(s){return s.kind==="farm"})&&!own.some(function(s){return s.kind==="factory"})&&rs.wood>=FACT_W&&rs.rock>=FACT_R){
      var fp=firstSlot(n,[2.5,-2.5,3.5,-3.5,4.5,-4.5,5.5,-5.5].map(function(o){return [H0.x+o*SP,H0.y]}));
      if(fp){rs.wood-=FACT_W;rs.rock-=FACT_R;sites.push({x:fp.x,y:fp.y,p:0,wood:4,crew:[],kind:"factory",v:"factory",nat:n,reg:n.id});return}
    }
    var fHouses=own.filter(function(s){return s.kind==="house"&&s.p>=100}).length,
        fFarms=own.filter(function(s){return s.kind==="farm"}).length;
    if(H0.p>=100&&fHouses>=2&&fFarms<4*Math.min(5,(fHouses>=6?2:1)+Math.floor((rs.corn||0)/5))){
      var b=(fFarms/4)|0,ox=[0,-1,1,-2,2][b%5],oy=[2.4,3.7],cells=null;
      for(var yi=0;yi<2&&!cells;yi++){
        var cc=farmBlock(H0.x+ox*SP*3.5,H0.y+SP*oy[yi]);
        if(cc.every(function(c){return slotOK(n,c[0],c[1])}))cells=cc;
      }
      if(cells){
        cells.forEach(function(c,i){sites.push({x:c[0],y:c[1],p:0,wood:0,crew:[],kind:"farm",v:"farm",ht:0,nat:n,reg:n.id,a:i===0})});
        return;
      }
    }
if(H0.p>=100&&fH>=2&&!own.some(function(s){return s.kind==="camp"})&&(rs.iron||0)>=CAMP_I&&rs.wood>=CAMP_W&&rs.rock>=CAMP_R){
      var cp=spot(n,H0.x,H0.y,130,300);
      if(cp){rs.iron-=CAMP_I;rs.wood-=CAMP_W;rs.rock-=CAMP_R;sites.push({x:cp.x,y:cp.y,p:0,wood:4,crew:[],kind:"camp",v:"camp",nat:n,reg:n.id});say("⚔ "+n.name+" is building an army camp",n.col);return}
    }
    var hcap=Math.min(20,4+Math.floor((n.cn||0)/30),4+mine.length);
    if(own.filter(function(s){return s.kind==="house"}).length>=hcap)return;
 var nh=own.filter(function(s){return s.kind==="house"}).length,
        chain=["farm","factory","trader","pier"].every(function(k){return own.some(function(s){return s.kind===k})});
    if(!chain&&nh>=4)return;
    if(nh>=2&&rs.wood<HOUSE_W)return;
    var q=firstSlot(n,houseSlots(H0));
    if(!q)own.filter(function(s){return s.out}).some(function(o){q=firstSlot(n,houseSlots(o));return !!q});
    if(q&&nh>=2)rs.wood-=HOUSE_W;
    if(q)sites.push({x:q.x,y:q.y,p:0,wood:nh>=2?NEED:0,crew:[],kind:"house",v:"house"+(1+(Math.random()*4|0)),nat:n,reg:n.id});
  });
  sites.forEach(function(s){ // lay a road once a building is finished
    if(s.p>=100&&!s.rd&&s.nat&&s.nat.hall&&s.nat.hall.p>=100){s.rd=1;layRoad(s)}
  });
}
function roadTile(x,y){ // marks a 2x2 block of tiles, so the road is 2 tiles wide
  var tx=Math.floor(x/RT)-1,ty=Math.floor(y/RT)-1;
  for(var j=0;j<2;j++)for(var i=0;i<2;i++){
    var a=tx+i,b=ty+j;
    if(a>=0&&b>=0&&a<RN&&b<RN)roads[b*RN+a]=1;
  }
  roadDirty=true;
}
function roadLine(x0,y0,x1,y1){
  var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/(RT/2)));
  for(var i=0;i<=n;i++)roadTile(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);
}
function layRoad(s){ // spur down to the main street, then along the street to the capital
  var h=s.nat&&s.nat.hall;if(!h)return;
  var sy=h.y+6;
  if(s===h){roadLine(h.x-40,sy,h.x+40,sy);return}
if(s.kind==="pier")return; // the pier sits on the shore, no road
  if(s.kind==="farm"&&!s.a)return; // one path per farm block
  var y0=s.kind==="farm"?s.y-10:s.y+4;
  roadLine(s.x,y0,s.x,sy);roadLine(s.x,sy,h.x,sy);
}
function rebuildRoads(){ // pixel art: 4x4 canvas pixels per tile, with speckles and a dark edge
  if(!roadCv){roadCv=document.createElement("canvas");roadCv.width=roadCv.height=RN*4}
  var q=roadCv.getContext("2d");q.clearRect(0,0,roadCv.width,roadCv.height);
  function h(a,b){var n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
  for(var ty=0;ty<RN;ty++)for(var tx=0;tx<RN;tx++){
    var i=ty*RN+tx;if(!roads[i])continue;
    if(kind((tx+.5)*RT,(ty+.5)*RT)==="water")continue;
    var px=tx*4,py=ty*4;
    q.fillStyle="#c4a56d";q.fillRect(px,py,4,4);
    q.fillStyle="#ad8d58";
    q.fillRect(px+((h(tx,ty)*4)|0),py+((h(ty,tx)*4)|0),1,1);
    q.fillRect(px+((h(tx+1,ty)*4)|0),py+((h(tx,ty+1)*4)|0),1,1);
    q.fillStyle="#d8c18c";q.fillRect(px+((h(tx+2,ty)*4)|0),py+((h(tx,ty+2)*4)|0),1,1);
    q.fillStyle="#8c7044";
    if(!roads[i-RN])q.fillRect(px,py,4,1);
    if(!roads[i+RN])q.fillRect(px,py+3,4,1);
    if(tx===0||!roads[i-1])q.fillRect(px,py,1,4);
    if(tx===RN-1||!roads[i+1])q.fillRect(px+3,py,1,4);
  }
}
function drawRoads(){
  if(roadDirty){rebuildRoads();roadDirty=false}
 if(roadCv)ctx.drawImage(roadCv,0,0,W,W);
}
var PIER_W=60,PIER_R=60; // pier + boat cost: wood and rocks
function shoreSpot(n,cx,cy){ // land at the water's edge, with open water just beyond; closest to the capital
  var best=null,bd=1e9;
  for(var k=0;k<1500;k++){
    var a=Math.random()*6.28,r=70+Math.random()*480,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
    if(!walk(x,y))continue;
    for(var j=0;j<16;j++){
      var an=j*.3927,c=Math.cos(an),s=Math.sin(an);
      if(kind(x+c*5,y+s*5)!=="water"&&kind(x+c*14,y+s*14)==="water"&&kind(x+c*30,y+s*30)==="water"&&kind(x+c*46,y+s*46)==="water"){
        var d=Math.hypot(x-cx,y-cy);
       if(d<bd&&slotOK(n,x,y)&&!sites.some(function(q){return q.kind==="pier"&&q.nat===n&&Math.hypot(q.x-x,q.y-y)<160})){bd=d;best={x:x,y:y,dx:x+c*34,dy:y+s*34}}
        break;
      }
    }
  }
  return best;
}
function waterLine(x0,y0,x1,y1){ // water all the way, except the last stretch
  for(var i=1;i<=24;i++){var t=i/24;if(t<.88&&kind(x0+(x1-x0)*t,y0+(y1-y0)*t)!=="water")return false}
  return true;
}
function landing(p,tx,ty){ // land spot closest to the target that a boat from this pier can reach over water
  var best=null,bd=1e9;
  for(var r=0;r<=150;r+=15){
    for(var a=0;a<(r?16:1);a++){
      var x=tx+Math.cos(a*.3927)*r,y=ty+Math.sin(a*.3927)*r;
      if(!walk(x,y)||!waterLine(p.dx,p.dy,x,y))continue;
      var d=Math.hypot(x-tx,y-ty);if(d<bd){bd=d;best=[x,y]}
    }
    if(best)break;
  }
  return best;
}
function freeIsland(n){ // shore of an unowned island that our pier can reach by boat
  var G=16,N=Math.ceil(W/G),seen=new Uint8Array(N*N),q=[((n.hall.y/G)|0)*N+((n.hall.x/G)|0)],qi=0;
  seen[q[0]]=1;
  while(qi<q.length){
    var c=q[qi++],cx=c%N,cy=(c/N)|0;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var a=cx+d[0],b=cy+d[1];
      if(a<0||b<0||a>=N||b>=N||seen[b*N+a]||!walk(a*G+8,b*G+8))return;
      seen[b*N+a]=1;q.push(b*N+a);
    });
  }
  var piers=sites.filter(function(s){return s.nat===n&&s.kind==="pier"&&s.p>=100&&s.burn==null});
  for(var k=0;k<60;k++){
    var x=20+Math.random()*(W-40),y=20+Math.random()*(H-40);
    if(!walk(x,y)||seen[((y/G)|0)*N+((x/G)|0)])continue;
    for(var i=0;i<piers.length;i++){
      var L=landing(piers[i],x,y);if(!L)continue;
      var lx=L[0],ly=L[1],bad=seen[((ly/G)|0)*N+((lx/G)|0)]||Math.hypot(lx-x,ly-y)>150;
      for(var a=0;a<8&&!bad;a++)for(var r=0;r<=140;r+=70)if(ownerAt(lx+Math.cos(a*.7854)*r,ly+Math.sin(a*.7854)*r)>=0){bad=true;break}
      if(!bad)bad=sites.some(function(s){return Math.hypot(s.x-lx,s.y-ly)<220})||mounts.some(function(m){return Math.hypot(m.x-lx,m.y-ly)<30});
      if(!bad)return {x:lx,y:ly};
    }
  }
  return null;
}
function explorers(){
  nations.forEach(function(n){
    if(n.dead||!n.hall||n.hall.p<100||warring(n)||(n.exT||0)>planT)return;
    var done=sites.filter(function(s){return s.nat===n&&s.p>=100});
    if(done.filter(function(s){return s.kind==="house"}).length<4||!done.some(function(s){return s.kind==="pier"})||done.filter(function(s){return s.out}).length>=3)return;
    if(folk.some(function(f){return f.exp&&f.nat===n}))return;
    n.exT=planT+900;
    var t=freeIsland(n);if(!t)return;
    var man=folk.filter(function(f){return f.nat===n&&f.g==="m"&&adult(f)&&!f.role&&!f.wagon&&!f.miner&&!f.farmer&&!f.job&&!f.go&&!f.ride&&walk(f.x,f.y)})[0];
    if(!man)return;
    man.exp={x:t.x,y:t.y,t:0};man.tree=null;man.carry=false;man.mate=null;
    say("🧭 A villager of "+n.name+" sets out to explore a new island",n.col);
  });
}
function explore(f){
  var e=f.exp,n=f.nat;
  f.mate=null;f.working=false;
  if(!n||n.dead||warring(n)||++e.t>6000){f.exp=null;if(n)n.exT=planT+1800;f.wait=30;wander(f);return}
  if(Math.hypot(e.x-f.x,e.y-f.y)<30){
    f.exp=null;
    if(ownerAt(e.x,e.y)<0&&sites.every(function(s){return Math.hypot(s.x-e.x,s.y-e.y)>60})){
      sites.push({x:e.x,y:e.y,p:100,wood:0,crew:[],kind:"house",v:"house"+(1+(Math.random()*4|0)),nat:n,reg:n.id,out:1,rd:1});
      terrKey="";
      say("🧭 "+n.name+" discovered a new island and claimed it",n.col);
    }
    f.wait=30;wander(f);return;
  }
  if(walk(f.x,f.y)&&!clear(f.x,f.y,e.x,e.y)&&startRide(f,e.x,e.y))return;
  goTo(f,e.x,e.y,1);
}
var backs=[]; // empty boats sailing back to their pier
function moveBoats(){
  backs.forEach(function(b){
    if(sites.indexOf(b.p)<0||b.p.burn!=null){b.done=true;return}
    var dx=b.p.dx-b.x,dy=b.p.dy-b.y,d=Math.hypot(dx,dy);
    if(d>2.5){b.x+=dx/d*1.8;b.y+=dy/d*1.8;b.f=dx<0?-1:1}else b.done=true;
  });
  backs=backs.filter(function(b){return !b.done});
}
var ships=[],muz=[]; // war boats, and big explosion flashes
var SHIP_T=2400,SHIP_WOOD=25,SHIP_ROCK=25,SHIP_MAX=2,SHIP_HP=40,SHIP_RANGE=260,SHIP_CD=150;
function sea(x,y){return x>12&&y>12&&x<W-12&&y<H-6&&kind(x,y)==="water"}
function seaLine(x0,y0,x1,y1){for(var i=1;i<=12;i++)if(!sea(x0+(x1-x0)*i/12,y0+(y1-y0)*i/12))return false;return true}
function hitShip(s){s.hp-=20;muz.push({x:s.x,y:s.y-14,t:0,b:0})}
function seaPath(x0,y0,x1,y1){ // shortest route over water, on a 12 px grid
  var G=12,N=Math.ceil(W/G),sx=(x0/G)|0,sy=(y0/G)|0,gx=(x1/G)|0,gy=(y1/G)|0;
  function ok(a,b){return a>=0&&b>=0&&a<N&&b<N&&sea(a*G+6,b*G+6)}
  if(!ok(gx,gy))return null;
  var prev=new Int32Array(N*N).fill(-1),q=[sy*N+sx],qi=0,goal=gy*N+gx,start=q[0];
  prev[start]=start;
  while(qi<q.length&&prev[goal]<0){
    var c=q[qi++],cx=c%N,cy=(c/N)|0;
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;
      var a=cx+dx,b=cy+dy;
      if(!ok(a,b)||prev[b*N+a]>=0)continue;
      if(dx&&dy&&(!ok(cx+dx,cy)||!ok(cx,cy+dy)))continue;
      prev[b*N+a]=c;q.push(b*N+a);
    }
  }
  if(prev[goal]<0)return null;
  var p=[[x1,y1]],c2=goal;
  while(c2!==start){c2=prev[c2];if(c2!==start)p.push([(c2%N)*12+6,((c2/N)|0)*12+6])}
  return p.reverse();
}
function shipStep(s,tx,ty){
  var key=((tx/12)|0)+","+((ty/12)|0);
  if(s.pk!==key||!s.path){s.pk=key;s.path=seaPath(s.x,s.y,tx,ty);s.pi=0;if(!s.path)return true}
  if(s.pi>=s.path.length)return true;
  var w=s.path[s.pi],dx=w[0]-s.x,dy=w[1]-s.y,d=Math.hypot(dx,dy);
  if(d<4){s.pi++;return s.pi>=s.path.length}
  s.x+=dx/d*.6;s.y+=dy/d*.6;
  if(Math.abs(dx)>d*.35)s.f=dx<0?-1:1; // no flicker on corners
  return false;
}
function shipStepOld(s,tx,ty){ // sail only on water, inside the nation's own waters
  var dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy);if(d<3)return true;
  var nx=s.x+dx/d*.6,ny=s.y+dy/d*.6;
  var a0=Math.atan2(dy,dx),sd=s.dv||1,offs=[0,.5,1,1.6,2.3],j,q,ang,ax,ay;
  for(j=0;j<offs.length;j++)for(q=0;q<(j?2:1);q++){
    ang=a0+(q?-sd:sd)*offs[j];ax=s.x+Math.cos(ang)*.6;ay=s.y+Math.sin(ang)*.6;
    if(sea(ax,ay)&&sea(s.x+Math.cos(ang)*10,s.y+Math.sin(ang)*10)){s.dv=q?-sd:sd;s.x=ax;s.y=ay;if(Math.abs(Math.cos(ang))>.35)s.f=Math.cos(ang)<0?-1:1;return false}
  }
  return true;
}
function moveShips(){
  nations.forEach(function(n){ // each finished pier can launch war boats
    if(n.dead)return;
    var ps=sites.filter(function(p){return p.nat===n&&p.kind==="pier"&&p.p>=100&&p.burn==null});
    if(!ps.length||ships.filter(function(s){return s.nat===n}).length>=SHIP_MAX)return;
    if((n.shT=(n.shT||0)+1)<SHIP_T)return;
    var rs=res(n);if(rs.wood<SHIP_WOOD||rs.rock<SHIP_ROCK)return;
    n.shT=0;rs.wood-=SHIP_WOOD;rs.rock-=SHIP_ROCK;
    var p=ps[Math.random()*ps.length|0];
    ships.push({nat:n,x:p.dx,y:p.dy,hx:p.dx,hy:p.dy,hp:SHIP_HP,cd:60,f:1,pt:null,wait:0});
    say("⚓ "+n.name+" launched a war boat",n.col);
  });
  ships.forEach(function(s){
    var n=s.nat;
    if(s.cd>0)s.cd--;
    if(s.hp>0&&s.hp<=SHIP_HP*.3)s.hp-=.01; // burning: slowly sinks
    if(s.hp<=0){s.dead=true;booms.push({x:s.x,y:s.y,t:0});muz.push({x:s.x,y:s.y-14,t:0,b:1});say("💥 "+n.name+"'s war boat sank",n.col);return}
    var t=null,bd=SHIP_RANGE;
    function cand(x,y){var d=Math.hypot(x-s.x,y-s.y);if(d<bd){bd=d;t={x:x,y:y}}}
    ships.forEach(function(o){if(o!==s&&o.hp>0&&atWar(n,o.nat))cand(o.x,o.y)});
    folk.forEach(function(o){if(!o.inside&&o.hp>0&&o.nat&&atWar(n,o.nat))cand(o.x,o.y)});
    sites.forEach(function(o){if(o.nat&&o.p>=100&&atWar(n,o.nat))cand(o.x,o.y)});
    if(t){
   if(Math.abs(t.x-s.x)>14)s.f=t.x<s.x?-1:1;
      if(bd>SHIP_RANGE*.7)shipStep(s,t.x,t.y);
      if(s.cd<=0){ // same flaming rock as the catapult, so the landing effect is identical
        var sx=s.x+s.f*20;
        rocksP.push({x0:sx,y0:s.y,x:sx,y:s.y,tx:t.x,ty:t.y,t:0,T:Math.max(40,bd/4|0),arc:bd*.4,h:0,k:0,oy:20,nat:n});
        muz.push({x:sx,y:s.y-16,t:0,b:0});s.cd=SHIP_CD;
      }
      return;
    }
if(warring(n)){
      if((s.hT=(s.hT==null?999:s.hT)+1)>90){
        s.hT=0;s.hunt=null;
        var hb=null,hd=1e9;
        sites.forEach(function(q){if(q.nat&&q.p>=100&&atWar(n,q.nat)){var dd=Math.hypot(q.x-s.x,q.y-s.y);if(dd<hd){hd=dd;hb=q}}});
        ships.forEach(function(o){if(o!==s&&atWar(n,o.nat)){var dd=Math.hypot(o.x-s.x,o.y-s.y);if(dd<hd){hd=dd;hb=o}}});
        if(hb)for(var r2=40;r2<=200&&!s.hunt;r2+=20)for(var a2=0;a2<16;a2++){
          var hx=hb.x+Math.cos(a2*.3927)*r2,hy=hb.y+Math.sin(a2*.3927)*r2;
          if(sea(hx,hy)){s.hunt=[hx,hy];break}
        }
      }
      if(s.hunt){if(Math.hypot(s.hunt[0]-s.x,s.hunt[1]-s.y)>6)shipStep(s,s.hunt[0],s.hunt[1]);return}
    }else s.hunt=null;
   if(s.wait>0){s.wait--;return}
    if(!s.pt2){
      for(var k2=0;k2<30;k2++){
        var x2=20+Math.random()*(W-40),y2=20+Math.random()*(H-40),ow2=ownerAt(x2,y2);
        if(sea(x2,y2)&&(ow2<0||ow2===n.id||allied(n,nations[ow2]))&&Math.hypot(x2-s.x,y2-s.y)>200){s.pt2=[x2,y2];s.pT2=0;break}
      }
      if(!s.pt2){s.wait=60;return}
    }
    if(shipStep(s,s.pt2[0],s.pt2[1])||++s.pT2>3000){s.pt2=null;s.wait=20+Math.random()*60}
    return;
    if(!s.pt){ // patrol: pick a spot on the water inside our own border
      for(var k=0;k<25;k++){
     var a=0,r=0,x=20+Math.random()*(W-40),y=20+Math.random()*(H-40);
      var ow=ownerAt(x,y);if(sea(x,y)&&(ow<0||ow===n.id||allied(n,nations[ow]))){s.pt=[x,y];s.pT=0;break}
      }
      if(!s.pt){s.wait=120;return}
    }
if(Math.hypot(s.pt[0]-s.x,s.pt[1]-s.y)<4||shipStep(s,s.pt[0],s.pt[1])||(s.pT=(s.pT||0)+1)>600){s.pt=null;s.wait=40+Math.random()*120}
  });
  ships=ships.filter(function(s){return !s.dead});
  muz.forEach(function(m){m.t++});
  muz=muz.filter(function(m){return m.t<(m.b?40:24)});
}
function drawShip(s,t){
  var bn=s.hp<=SHIP_HP*.3,k=bn?(((t/240)|0)%2?"boatdamage2":"boatdamage"):"warboat",im=img[k]||img.warboat;
  if(!im)return;
  if(s.df==null)s.df=s.f;else if(s.f!==s.df){if((s.dfT=(s.dfT||0)+1)>30){s.df=s.f;s.dfT=0}}else s.dfT=0;
  var w=78,h=w*im.height/im.width,bob=Math.sin(t*.004+s.hx)*1.2;
  ctx.fillStyle="rgba(0,0,0,.18)";ctx.beginPath();ctx.ellipse(s.x,s.y+2,w*.32,4,0,0,6.28);ctx.fill();
  ctx.save();ctx.translate(s.x,s.y+bob);ctx.scale(s.df>0?-1:1,1);ctx.drawImage(im,-w/2,-h+8,w,h);ctx.restore();
  ctx.fillStyle="#5a3a1a";ctx.fillRect(s.x-1,s.y-h-2,2,12);ctx.fillStyle=s.nat.col;ctx.fillRect(s.x+1,s.y-h-2,10,6);
  if(s.hp<SHIP_HP){var fr=Math.max(0,s.hp)/SHIP_HP;ctx.fillStyle="rgba(0,0,0,.65)";ctx.fillRect(s.x-16,s.y+9,32,5);ctx.fillStyle=fr>.5?"#4caf50":fr>.3?"#f2a93b":"#e33";ctx.fillRect(s.x-15,s.y+10,30*fr,3)}
}
var RIDE_FEE=3; // rocks paid to another nation for a ferry ride
function pierOK(f,s){
  if(s.nat===f.nat)return true;
  if(!f.nat||!s.nat||s.nat.dead||atWar(f.nat,s.nat))return false;
  if(sites.some(function(q){return q.kind==="pier"&&q.p>=100&&q.nat===f.nat}))return false; // own pier comes first
  return (res(f.nat).rock||0)>=RIDE_FEE;
}
function payRide(f,p){
  if(p.nat===f.nat)return true;
  var rs=res(f.nat);if((rs.rock||0)<RIDE_FEE)return false;
  rs.rock-=RIDE_FEE;res(p.nat).rock=(res(p.nat).rock||0)+RIDE_FEE;
  hearts.push({x:f.x,y:f.y-26,t:0,k:"ico_rock"});
  return true;
}
function startRide(f,tx,ty){
  if(f.noRide>planT)return false;
  f.noRide=planT+90; // after a failed try, swim for a while before trying again
  var best=null,bs=1e9;
  sites.forEach(function(s){
  if(s.kind!=="pier"||s.p<100||!pierOK(f,s)||s.burn!=null||backs.some(function(b){return b.p===s})||folk.some(function(o){return o.ride&&o.ride.p===s}))return;
    if(!clear(f.x,f.y,s.x,s.y)&&!(f.stk>20&&Math.hypot(s.dx-f.x,s.dy-f.y)<500&&waterLine(s.dx,s.dy,f.x,f.y)))return;
var L=null,dp=f.wagon&&f.tr&&f.tr.dest&&sites.find(function(q){return q.kind==="pier"&&q.p>=100&&q.burn==null&&q.nat===f.tr.dest.nat});
    if(dp&&waterLine(s.dx,s.dy,dp.dx,dp.dy))L=[dp.dx,dp.dy];
    if(!L)L=landing(s,tx,ty);
    if(!L)return;
    var sc=Math.hypot(s.x-f.x,s.y-f.y)+Math.hypot(L[0]-s.dx,L[1]-s.dy);
    if(sc<bs){bs=sc;best={p:s,L:L}}
  });
  if(!best)return false;
f.ride={p:best.p,L:best.L,st:0,f:1,pk:!clear(f.x,f.y,best.p.x,best.p.y),bx:best.p.dx,by:best.p.dy};f.noRide=0;f.stk=0;f.mate=null;f.working=false;
  return true;
}
function rideStep(f){
  var r=f.ride,p=r.p,d;
if(r.st===0&&r.pk){ // no walking route: the boat comes to them
    if(sites.indexOf(p)<0||p.burn!=null){f.ride=null;return}
    var qx=f.x-r.bx,qy=f.y-r.by,qd=Math.hypot(qx,qy);
    if(qd>8){r.bx+=qx/qd*1.8;r.by+=qy/qd*1.8;r.f=qx<0?-1:1;return}
    if(!payRide(f,p)){backs.push({p:p,x:r.bx,y:r.by,f:r.f});f.ride=null;f.noRide=planT+300;return}
    r.st=1;return;
  }
  if(r.st===0){ // walk to the pier
    if(sites.indexOf(p)<0||p.burn!=null){f.ride=null;return}
    d=Math.hypot(p.x-f.x,p.y-f.y);
    if(d>6){f.x+=(p.x-f.x)/d*f.sp*1.3;f.y+=(p.y-f.y)/d*f.sp*1.3;f.face=p.x<f.x?-1:1;return}
   if(!payRide(f,p)){f.ride=null;f.noRide=planT+300;return}
    r.st=1;f.x=p.dx;f.y=p.dy;return; // board
  }
  var dx=r.L[0]-f.x,dy=r.L[1]-f.y;d=Math.hypot(dx,dy); // sail to the landing spot
  if(d>2.5){f.x+=dx/d*1.8;f.y+=dy/d*1.8;r.f=dx<0?-1:1;f.face=r.f;return}
backs.push({p:r.p,x:f.x,y:f.y,f:r.f});
  f.tx=f.x;f.ty=f.y;f.ride=null;f.wait=10;
}
function blockers(s){ // trees standing where the building goes
  var r=s.kind==="house"?30:42;
  return trees.filter(function(t){return Math.hypot(t.x-s.x,t.y-s.y)<r});
}
function work(f){
  var s=f.job,o=SLOTS[Math.max(0,s.crew.indexOf(f))];
  f.mate=null;f.working=false;
  if(f.g==="m"){
    if(f.carry){if(goTo(f,s.x+o[0],s.y+o[1],1.2)){s.wood++;f.carry=false}return}
   if(!f.tree){
         var bk=blockers(s).filter(function(t){return !t.taken&&t.burn==null});
      if(bk.length){
        bk.sort(function(a,b){return Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y)});
        bk[0].taken=f;f.tree=bk[0];f.chopT=0;
      }
    }
    if(!f.tree&&s.wood+s.crew.filter(function(c){return c.tree||c.carry}).length<need(s)){
      var t=nearestTree(f);
      if(t){t.taken=f;f.tree=t;f.chopT=0}
      else if(forceT<=0){plantTree(true);forceT=40}
    }
    if(f.tree){
     if(goTo(f,f.tree.x-10,f.tree.y,1.2)){
        f.working=true;f.face=1;
        if(++f.chopT>=CHOP){trees.splice(trees.indexOf(f.tree),1);if(f.nat)res(f.nat).wood++;f.tree=null;f.carry=true}
      }
      return;
    }
  }
  if(goTo(f,s.x+o[0],s.y+o[1],1.2)){
    f.tx=f.x;f.ty=f.y;f.face=s.x<f.x?-1:1;
   if(s.p<100*s.wood/need(s)&&!blockers(s).length){f.working=true;s.p=Math.min(100,s.p+RATE*(s.nat&&s.nat.focus==="infrastructure"?1.5:1)*(s.kind==="hall"?.7:s.kind==="factory"?.3:s.kind==="pier"?.4:s.kind==="trader"?.5:1))}
  }
}
// ---- siege ----
var SIEGE_T=2400,SIEGE_R=6,SIEGE_W=5,SIEGE_I=2,SIEGE_MAX=10; // SIEGE_I = iron per catapult // ticks between catapults, rocks and wood cost, max per nation
var rocksP=[],craters=[],booms=[],flames=[],CRATER_LIFE=5000,FIRE_LIFE=300,BURN_LIFE=360; // 360 ticks = 6 seconds at speed x1
var HBURN_LIFE=720; // 720 ticks = 12 seconds at speed x1
var BURNV={house1:["hf4","hf8"],house2:["hf5","hf1"],house3:["hf6","hf2"],house4:["hf7","hf3"]}; // [early fire, heavy fire] for each house type
function igniteTrees(x,y){ // every tree near the landing spot starts burning
  trees.forEach(function(t){
    if(t.burn==null&&Math.hypot(t.x-x,t.y-y)<28){
      t.burn=0;
      var w=t.taken;if(w&&w.tree===t){w.tree=null;w.chopT=0;w.working=false} // a chopper walks away from it
      t.taken=null;
    }
  });
}
function makeSiege(){
  nations.forEach(function(n){
    if(n.dead)return;
    var rs=res(n);
if(rs.rock<SIEGE_R||rs.wood<SIEGE_W||(rs.iron||0)<SIEGE_I)return; 
    var fa=sites.find(function(s){return s.nat===n&&s.kind==="factory"&&s.p>=100});
    if(!fa)return;
    if((n.sgT=(n.sgT||0)+1)<SIEGE_T)return;
    var have=folk.filter(function(f){return f.nat===n&&f.role==="siege"}).length;
    if(have>=SIEGE_MAX)return;
n.sgT=0;rs.rock-=SIEGE_R;rs.wood-=SIEGE_W;rs.iron-=SIEGE_I;
    var s=soldierAt(fa.x,fa.y+22,"siege",n);s.hp=8;s.sp=.5;
  });
}
function escorts(){
  if(planT%30)return;
  folk.forEach(function(s){
    if(s.role!=="siege")return;
    var have=folk.filter(function(o){return o.esc===s}).length;
    if(have>=3)return;
    folk.filter(function(o){return o.nat===s.nat&&(o.role==="sword"||o.role==="bow")&&!o.esc&&o.ph>=4})
      .sort(function(a,b){return Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)})
      .slice(0,3-have).forEach(function(o){o.esc=s});
  });
}
function siteMax(s){return s.kind==="hall"?240:s.kind==="factory"?60:s.kind==="camp"?80:40}
function destroySite(s){
  sites=sites.filter(function(x){return x!==s});
  nations.forEach(function(n){if(n.hall===s)n.hall=null});
  folk.forEach(function(f){
    if(f.job===s){f.job=null;f.working=false;f.tree=null;f.carry=false}
    if(f.go&&f.go.s===s){f.go=null;f.inside=false}
    if(f.sh===s){f.sh=null;f.inside=false}
  });
  booms.push({x:s.x,y:s.y,t:0});terrKey="";
  say("💥 "+s.nat.name+"'s "+(s.kind==="hall"?"city hall":s.kind)+" was destroyed",s.nat.col);
}
function hitSite(s,by){
  if(s.hp==null)s.hp=siteMax(s);
  s.hp-=10;
  if(s.hp<=0)destroySite(s);
}
function kingThreat(){ // is an enemy close to the king? then the whole army rushes to him
  nations.forEach(function(n){
    n.th=null;var K=n.king;
    if(n.dead||!K||K.hp<=0||!warring(n))return;
    var td=240;
    folk.forEach(function(o){
      if(!o.inside&&o.hp>0&&atWar(n,o.nat)){var d=Math.hypot(o.x-K.x,o.y-K.y);if(d<td){td=d;n.th=o}}
    });
  });
}
function land(r){
  igniteTrees(r.tx,r.ty);
booms.push({x:r.tx,y:r.ty,t:0});
  ships.forEach(function(sh){if(atWar(r.nat,sh.nat)&&Math.hypot(sh.x-r.tx,sh.y-r.ty)<40)hitShip(sh)});
  sites.slice().forEach(function(s){if(s.p>=100&&s.nat&&atWar(r.nat,s.nat)&&Math.hypot(s.x-r.tx,s.y-r.ty)<40){if(s.kind==="house"||s.kind==="hall"){if(s.burn==null)s.burn=0}else hitSite(s,r.nat)}});
  if(kind(r.tx,r.ty)!=="water"){craters.push({x:r.tx,y:r.ty,s:.8+Math.random()*.4,k:kind(r.tx,r.ty),age:0});if(craters.length>150)craters.shift();for(var fi=0;fi<3;fi++)flames.push({x:r.tx+(fi?Math.random()*28-14:0),y:r.ty+(fi?Math.random()*12-6:0),t:0,s:.7+Math.random()*.5,o:Math.random()*2|0});if(flames.length>120)flames.splice(0,flames.length-120)}
  folk.forEach(function(o){
    if(!o.inside&&o.hp>0&&atWar(r.nat,o.nat)&&Math.hypot(o.x-r.tx,o.y-r.ty)<34){hurt(o,r.nat);hurt(o,r.nat)}
  });
}
function moveRocks(){
  rocksP.forEach(function(r){
    r.t++;var k=r.t/r.T;r.k=k;
    r.x=r.x0+(r.tx-r.x0)*k;r.y=r.y0+(r.ty-r.y0)*k;
    r.h=Math.sin(Math.PI*k)*r.arc;
    if(r.t>=r.T){r.done=true;land(r)}
  });
  rocksP=rocksP.filter(function(r){return !r.done});
booms.forEach(function(b){b.t++});
  dirts.forEach(function(d){d.t++});
  dirts=dirts.filter(function(d){return d.t<30});
  flames.forEach(function(f){f.t++});
flames=flames.filter(function(f){return f.t<FIRE_LIFE});
  trees.forEach(function(t){if(t.burn!=null)t.burn++});
 trees=trees.filter(function(t){return t.burn==null||t.burn<BURN_LIFE});
  sites.slice().forEach(function(s){if(s.burn!=null&&++s.burn>=HBURN_LIFE)destroySite(s)});
  craters.forEach(function(c){c.age++});
  craters=craters.filter(function(c){return c.age<CRATER_LIFE});
  booms=booms.filter(function(b){return b.t<40});
}
// ---- farms: farmers dig the field and harvest corn + palay ----
var HARVEST_T=18000,FARM_YIELD=5,SWING_T=70,FARMER_MAX=1,dirts=[]; // 18000 ticks = 5 minutes at 60 fps
function nearestFarm(f){
  var best=null,bd=1e9;
  sites.forEach(function(s){
    if(s.kind!=="farm"||s.p<100||s.burn!=null||s.nat!==f.nat)return;
    var d=Math.hypot(s.x-f.x,s.y-f.y);if(d<bd){bd=d;best=s}
  });
  return best;
}
function makeFarmers(){
  sites.forEach(function(s){if(s.kind==="farm"&&s.p>=100&&s.burn==null&&(s.ht||0)<HARVEST_T)s.ht=(s.ht||0)+1});
  nations.forEach(function(n){
    if(n.dead)return;
    var farms=sites.filter(function(s){return s.nat===n&&s.kind==="farm"&&s.p>=100&&s.burn==null});
    if(!farms.length)return;
    var have=folk.filter(function(f){return f.nat===n&&f.farmer}).length;
    if(have>=farms.length*FARMER_MAX)return;
    if((n.fmT=(n.fmT||0)+1)<600)return;
    n.fmT=0;
    var fm=farms[Math.random()*farms.length|0],nf=spawn(fm.x,fm.y+10,"m",1);
    nf.farmer=true;nf.nat=n;wander(nf);
  });
}
function farm(f){
  var s=f.fa;
  f.mate=null;f.working=false;
  if(!s||sites.indexOf(s)<0||s.p<100||s.burn!=null)s=f.fa=nearestFarm(f);
  if(!s){ // no field yet: just wander
    if(f.wait>0){f.wait--;return}
    if(goTo(f,f.tx,f.ty,.7)){f.wait=60+Math.random()*100;wander(f)}
    return;
  }
  if(!f.ft||f.ftS!==s){f.ft=[s.x-32+Math.random()*64,s.y+3+Math.random()*6];f.ftS=s;f.dg=0}
  if(!goTo(f,f.ft[0],f.ft[1],.9))return;
  f.working=true;f.face=s.x<f.x?-1:1;
  var ph=f.dg%SWING_T;
  f.sw=ph>=SWING_T*.55; // tool raised first, then the swing
  if(ph===(SWING_T*.55|0))dirts.push({x:f.x+f.face*11,y:f.y+1,t:0});
  f.dg++;
  if((s.ht||0)>=HARVEST_T&&f.dg>=SWING_T*2){ // ripe: harvest
    var rs=res(f.nat||s.nat);
s.ht=0;rs.corn=(rs.corn||0)+FARM_YIELD*((f.nat||s.nat).focus==="farming"?2:1);
   hearts.push({x:s.x,y:s.y-24,t:0,k:"corn"});
    f.ft=null;
  }else if(f.dg>=SWING_T*3)f.ft=null; // move to another spot on the field
}
function drawFarmBar(s){ // shows how close the field is to harvest
  var fr=Math.min(1,(s.ht||0)/HARVEST_T);
  ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(s.x-21,s.y+13,42,5);
  ctx.fillStyle=fr>=1?"#e9b35a":"#7fb24a";ctx.fillRect(s.x-20,s.y+14,40*fr,3);
}
// ---- miners ----
function nearestMount(f){
  var best=null,bd=1e9;
  mounts.forEach(function(m){
    if(m.taken&&m.taken!==f&&folk.indexOf(m.taken)>=0)return;
    if(!walk(m.x+14,m.y+2))return;
    var d=Math.hypot(m.x-f.x,m.y-f.y);if(d<bd){bd=d;best=m}
  });
  return best;
}
function mine(f){
  var n=f.nat||(f.nat=nearestNation(f.x,f.y));
  f.mate=null;f.working=false;
  if(f.mt&&mounts.indexOf(f.mt)<0)f.mt=null;
  if(!f.mt){var m=nearestMount(f);if(m){f.mt=m;m.taken=f;f.mineT=0}}
  if(f.mt){
    if(goTo(f,f.mt.x+14,f.mt.y+2,1.1)){
      f.working=true;f.face=-1;
      if(++f.mineT>=MINE){
        f.mineT=0;if(n)res(n).rock++;
        f.mt.hp=(f.mt.hp==null?MROCK:f.mt.hp)-1;
        if(f.mt.hp<=0){mounts.splice(mounts.indexOf(f.mt),1);f.mt=null}
      }
    }
    return;
  }
  if(f.wait>0){f.wait--;return}
  wander(f);f.wait=80+Math.random()*120;
}
// ---- army ----
function train(){
  nations.forEach(function(n){
    var h=n.hall;if(!h||h.p<100)return;
    if(!n.king||folk.indexOf(n.king)<0){n.king=soldierAt(h.x,h.y+26,"king",n);n.king.hp=KING_HP}
  if(++n.tT<(warring(n)?700:1400))return;n.tT=0;
    var sol=folk.filter(function(f){return f.nat===n&&f.role&&f.role!=="king"&&f.role!=="siege"}).length;
    var built=sites.filter(function(s){return s.nat===n&&s.p>=100}).length;
if(sol<Math.min(warring(n)?30:20,1+built)){n.next=n.next==="bow"?"sword":"bow";soldierAt(h.x,h.y+26,n.next,n)}
  });
}
function throwRock(f,tx,ty,d,n){ // rock leaves from the arm tip, high arc, then the arm-thrown pose plays
  var dir=f.sf||f.face||1,sx=f.x+dir*13;
  rocksP.push({x0:sx,y0:f.y,x:sx,y:f.y,tx:tx,ty:ty,t:0,T:Math.max(40,d/4|0),arc:d*.4,h:0,k:0,oy:24,nat:n});
  f.cd=200;
}
function soldier(f){
var n=f.nat;if(f.cd>0)f.cd--;f.working=false;f.mate=null;
if(f.role==="king"&&n&&n.sm){goTo(f,n.sm.x+(n.sm.a===n?-12:12),n.sm.y,1.2);return}
  if(f.esc&&(folk.indexOf(f.esc)<0||f.esc.hp<=0))f.esc=null;
var K=(f.role==="king"||f.role==="siege"||!n||!n.king||n.king.hp<=0)?null:n.king,guard=!!K&&f.ph<2;
var def=f.role!=="king"&&f.role!=="siege"&&!f.esc&&!guard&&f.ph<4&&!!n&&warring(n);
  var t=null,bd=f.role==="king"?130:guard?200:def?260:420;
  if(K&&n.th&&n.th.hp>0){t=n.th;bd=Math.hypot(t.x-f.x,t.y-f.y)} // enemy near the king: everyone defends him
  folk.forEach(function(o){
  if(!o.inside&&o.hp>0&&atWar(n,o.nat)&&(!f.esc||Math.hypot(o.x-f.esc.x,o.y-f.esc.y)<230)&&(!def||ownerAt(o.x,o.y)===n.id)){var d=Math.hypot(o.x-f.x,o.y-f.y);if(d<bd){bd=d;t=o}}
  });
  if(t){
    f.wait=0;
   if(f.role==="siege"){
  if(bd<380){
        f.tx=f.x;f.ty=f.y;f.face=t.x<f.x?-1:1;f.working=true;
      if(f.cd<=0)throwRock(f,t.x,t.y,bd,n);
      }else if(goTo(f,t.x,t.y,1))wander(f);
    }else if(f.role==="bow"&&bd<170){
      f.tx=f.x;f.ty=f.y;f.face=t.x<f.x?-1:1;f.working=true;
      if(f.cd<=0){var d=bd||1;arrows.push({x:f.x,y:f.y-20,vx:(t.x-f.x)/d*5,vy:(t.y-f.y)/d*5,t:50,nat:n});f.cd=70}
   }else if((f.role==="sword"||f.role==="king")&&bd<18){
      f.face=t.x<f.x?-1:1;f.working=true;if(f.cd<=0){hurt(t,n);f.cd=40}
    }else if(goTo(f,t.x,t.y,1.25))wander(f);
    return;
  }
if(f.role==="siege"){
  var bs=null,bsd=520;
    sites.forEach(function(s){if(s.nat&&s.p>=100&&atWar(n,s.nat)){var d3=Math.hypot(s.x-f.x,s.y-f.y);if(d3<bsd){bsd=d3;bs=s}}});
    if(bs){
   if(bsd<380){
        f.tx=f.x;f.ty=f.y;f.face=bs.x<f.x?-1:1;f.working=true;
       if(f.cd<=0)throwRock(f,bs.x,bs.y,bsd,n);
      }else goTo(f,bs.x,bs.y+40,1);
      return;
    }
    var g=null,gd=1e9;
    folk.forEach(function(o){if(o!==f&&o.nat===n&&o.ph>=4&&(o.role==="sword"||o.role==="bow")){var d2=Math.hypot(o.x-f.x,o.y-f.y);if(d2<gd){gd=d2;g=o}}});
   var en=nations.find(function(o){return atWar(n,o)&&o.hall});
    if(en&&Math.hypot(en.hall.x-f.x,en.hall.y-f.y)>300)goTo(f,en.hall.x,en.hall.y,.9);
    return;
  }
if(f.esc){
    if(f.ex==null){f.ex=Math.random()*80-40;f.ey=10+Math.random()*40}
    var ex=f.esc.x+f.ex,ey=f.esc.y+f.ey;
    if(Math.hypot(ex-f.x,ey-f.y)>16)goTo(f,ex,ey,1.2);
    return;
  }
 if(def&&n.hall){ // defense position: hold the line between our hall and the nearest enemy
    var ee=nations.find(function(o){return atWar(n,o)&&o.hall});
    if(ee){
      if(f.dx==null){f.dx=Math.random()*70-35;f.dy=Math.random()*70-35}
      var dang=Math.atan2(ee.hall.y-n.hall.y,ee.hall.x-n.hall.x),dpx=n.hall.x+Math.cos(dang)*120+f.dx,dpy=n.hall.y+Math.sin(dang)*120+f.dy;
      if(Math.hypot(dpx-f.x,dpy-f.y)>14)goTo(f,dpx,dpy,1);
      return;
    }
  }
  if(guard){ // guards stay around the king // guards stay around the king
    if(f.gx==null){f.gx=Math.random()*110-55;f.gy=Math.random()*70-20}
    var gx=K.x+f.gx,gy=K.y+f.gy;
  if(Math.hypot(gx-f.x,gy-f.y)>14)goTo(f,gx,gy,n.sm?1.5:1);
    return;
  }
  var e=f.role==="king"?null:nations.find(function(o){return atWar(n,o)&&o.hall}),home=e?e.hall:(n&&n.hall)||{x:f.x,y:f.y};
if(!e){f.chg=false;f.rdy=false;f.stT=0}
  if(e&&Math.hypot(home.x-f.x,home.y-f.y)>140){
    if(n&&n.hall&&!f.chg){ // attack position: gather outside the enemy border, charge together
      var ad=Math.hypot(n.hall.x-e.hall.x,n.hall.y-e.hall.y)||1,
          qx=e.hall.x+(n.hall.x-e.hall.x)/ad*Math.min(260,ad*.6),
          qy=e.hall.y+(n.hall.y-e.hall.y)/ad*Math.min(260,ad*.6);
      if(Math.hypot(qx-f.x,qy-f.y)>30){goTo(f,qx+(f.ph*37%40)-20,qy+(f.ph*53%40)-20,1.1);return}
      f.rdy=true;
      var rd=0,tot=0;
      folk.forEach(function(o){if(o.nat===n&&o.role&&o.role!=="king"&&o.role!=="siege"&&o.ph>=4){tot++;if(o.rdy)rd++}});
      if(rd<Math.min(5,tot)&&(f.stT=(f.stT||0)+1)<1500)return;
      f.chg=true;
    }
    if(goTo(f,home.x,home.y+30,1.1))wander(f);
    return;
  }
  if(f.wait>0){f.wait--;return}
if(f.role!=="king"&&!e&&n&&n.pat&&n.pat.length){ // walk along the border, in any region
    if(f.pt&&!goTo(f,f.pt[0],f.pt[1],.8))return;
    if(f.pt)f.wait=20+Math.random()*40;
    var near=n.pat.filter(function(p){var d=Math.hypot(p[0]-f.x,p[1]-f.y);return d>50&&d<280});
    var pool=near.length?near:n.pat;
    f.pt=pool[Math.random()*pool.length|0];
    return;
  }
  if(f.role!=="king"&&!e&&n&&n.hulls&&n.hulls.length){ // patrol every region the nation owns
    var HS=n.hulls;if(f.pr==null||f.pr>=HS.length){f.pr=Math.random()*HS.length|0;f.pi=null}
    var HP=HS[f.pr],L=HP.length,cx=0,cy=0;
    HP.forEach(function(q){cx+=q[0];cy+=q[1]});cx/=L;cy/=L;
    if(f.pi==null)f.pi=Math.random()*L|0;
    var P=HP[f.pi%L],px=cx+(P[0]-cx)*.8,py=cy+(P[1]-cy)*.8;
    if(goTo(f,px,py,.8)){
      f.pi=(f.pi+1)%L;f.wait=20+Math.random()*40;
      if(f.pi===0)f.pr=(f.pr+1)%HS.length; // lap done: cross to the next region
    }
    return;
  }
  if(goTo(f,f.tx,f.ty,.8)){
    f.wait=60+Math.random()*120;
    for(var k=0;k<10;k++){
      var a=Math.random()*6.28,r=30+Math.random()*90,x=home.x+Math.cos(a)*r,y=home.y+Math.sin(a)*r;
      if(walk(x,y)){f.tx=x;f.ty=y;break}
    }
  }
}
function moveArrows(){
  arrows.forEach(function(a){
    a.x+=a.vx;a.y+=a.vy;a.t--;
    for(var i=0;i<folk.length;i++){
      var o=folk[i];
      if(!o.inside&&atWar(a.nat,o.nat)&&Math.hypot(o.x-a.x,o.y-20-a.y)<14){hurt(o,a.nat);a.t=0;break}
    }
  });
  arrows=arrows.filter(function(a){return a.t>0});
}

function conquer(w,l){
  sites.forEach(function(s){if(s.nat===l)s.nat=w});
folk.forEach(function(f){if(f.nat===l)f.nat=w});
  ships.forEach(function(s){if(s.nat===l)s.nat=w});
 nations.forEach(function(o){delete o.war[l.id];delete o.ally[l.id]});
  l.war={};l.ally={};l.hall=null;l.dead=true;
  if(me===l)me=null;
  terrKey="";renderNations(true);
}
function conquest(){
  nations.forEach(function(l){
    if(l.dead||!warring(l))return;
    if(folk.some(function(f){return f.nat===l&&f.role}))return;
    var people=folk.some(function(f){return f.nat===l}),w=null;
    folk.forEach(function(f){
      if(!w&&f.role&&atWar(f.nat,l)&&(!people||inNat(l,f.x,f.y)))w=f.nat;
    });
    if(w)conquer(w,l);
  });
}
// ---- breeding ----
function freeHouse(a){
  var best=null,bd=1e9;
  sites.forEach(function(s){
   if(s.kind==="house"&&s.p>=100&&!s.busy&&s.burn==null&&(!a.nat||s.nat===a.nat)){var d=Math.hypot(s.x-a.x,s.y-a.y);if(d<bd){bd=d;best=s}}
  });
  return best;
}
function leaveHome(f){
  var s=f.go&&f.go.s;
  f.inside=false;f.go=null;f.mate=null;f.wait=60;wander(f);
  if(s)s.busy=false;
}
function goHome(f){
  var g=f.go,s=g.s;
  if(folk.indexOf(g.p)<0||!g.p.go||g.p.go.s!==s){leaveHome(f);return}
  if(!f.inside){if(goTo(f,s.x,s.y,1.2))f.inside=true;return}
  if(f.g==="m"&&g.p.inside&&++g.t>=HOME_TIME){
    hearts.push({x:s.x,y:s.y-60,t:0});
    var kid=spawn(s.x,s.y+8,Math.random()<.5?"m":"f",.5);
    kid.nat=f.nat||s.nat;
    var p=g.p;leaveHome(f);leaveHome(p);
  }
}
function manage(){
  trees.forEach(function(t){if(t.taken&&(folk.indexOf(t.taken)<0||t.taken.tree!==t))t.taken=null});
  sites.forEach(function(s){
    if(s.busy&&!folk.some(function(f){return f.go&&f.go.s===s}))s.busy=false;
    s.crew=s.crew.filter(function(f){return f.job===s&&folk.indexOf(f)>=0});
    if(s.p>=100){
      s.crew.forEach(function(f){f.job=null;f.working=false;f.tree=null;f.carry=false;f.wait=30;wander(f)});
      s.crew=[];return;
    }
   while(s.crew.length<(s.kind==="farm"?1:6)){
      var needMan=!s.crew.some(function(c){return c.g==="m"});
      var best=null,bd=1e9;
      folk.forEach(function(f){
       if(adult(f)&&!f.role&&!f.wagon&&!f.miner&&!f.farmer&&!f.exp&&!f.job&&!f.go&&(f.nat===s.nat||!f.nat)&&(!needMan||f.g==="m")){
          var d=Math.hypot(f.x-s.x,f.y-s.y);if(d<bd){bd=d;best=f}
        }
      });
      if(!best)break;
     best.job=s;best.tree=null;best.wait=0;best.nat=best.nat||s.nat;s.crew.push(best);
    }
  });
}

var CHOP_SLOW=130,WOOD_CAP=120,TREE_KEEP=150; // idle men stop at 120 wood, or when 150 or fewer trees are left // ticks per tree, and the stock level where idle men stop chopping
function lumber(f){
  var n=f.nat;f.mate=null;f.working=false;
if(f.rest>0){f.rest--;return false}
  if(!n||n.dead||res(n).wood>=WOOD_CAP||trees.length<=TREE_KEEP){f.tree=null;return false}
  if(f.tree&&(trees.indexOf(f.tree)<0||f.tree.burn!=null))f.tree=null;
  if(!f.tree){
    var t=nearestTree(f);
    if(!t||Math.hypot(t.x-f.x,t.y-f.y)>420)return false;
    t.taken=f;f.tree=t;f.chopT=0;
  }
  if(goTo(f,f.tree.x-10,f.tree.y,.9)){
    f.working=true;f.face=1;
   if(++f.chopT>=CHOP_SLOW){trees.splice(trees.indexOf(f.tree),1);res(n).wood++;f.tree=null;f.rest=600+Math.random()*900}
  }
  return true;
}
var HOUSE_W=6; // wood from the nation's stock for each house after the first two
// ---- trading wagons ----
var TRADER_W=20,TRADER_R=15,TRADE_CD=4000,TQ_MAX=20; // build cost, ticks between trips, max goods per trip
var VAL={wood:1,rock:2,corn:1.5,palay:1.5,iron:4},KEEP={wood:15,rock:10,corn:4,palay:4,iron:3}; // value of each good, and the stock a nation never trades away
var PAIRS=[["wood","rock"],["rock","wood"],["corn","rock"],["rock","corn"],["palay","rock"],["rock","palay"],["wood","corn"],["corn","wood"],["wood","palay"],["palay","wood"],["iron","palay"],["palay","iron"],["iron","corn"],["corn","iron"],["iron","wood"],["wood","iron"],["iron","rock"],["rock","iron"]]; // [give, get] // [give, get]
var ICON={wood:"ico_wood",rock:"ico_rock",corn:"corn",palay:"palay",iron:"iron"};
function traderOf(n){return sites.find(function(s){return s.nat===n&&s.kind==="trader"&&s.p>=100&&s.burn==null})}
function offerFor(a,b){ // best swap for nation a: give what it has plenty of, get what it lacks, if b can pay
  var ra=res(a),rb=res(b),best=null,bs=-1e9;
  PAIRS.forEach(function(p){
    var g=p[0],t=p[1],can=Math.floor((ra[g]||0)-keepOf(a,g)),gq=Math.min(TQ_MAX,can);
if(gq<(g==="iron"?2:4))return;
    var rq=Math.floor(gq*VAL[g]/VAL[t]),sp=Math.floor((rb[t]||0)-keepOf(b,t));
    if(rq>sp){rq=sp;gq=Math.ceil(rq*VAL[t]/VAL[g])}
    if(rq<2||gq<2||gq>can)return;
    var sc=(ra[g]||0)*VAL[g]-(ra[t]||0)*VAL[t];
    if(sc>bs){bs=sc;best={give:g,get:t,gq:gq,rq:rq}}
  });
  return best;
}
function trade(){
  nations.forEach(function(n){
    if(n.dead)return;
    var hs=traderOf(n);if(!hs)return;
    if(n.trT==null){n.trT=planT+600;return} // a new trader house settles in first
if(n.trT>planT+(n.focus==="trading"?TRADE_CD/2:0)||folk.some(function(f){return f.wagon&&f.nat===n}))return;
    var pier=sites.some(function(s){return s.nat===n&&s.kind==="pier"&&s.p>=100});
    var cands=nations.filter(function(o){
      var t=o!==n&&!o.dead&&!atWar(n,o)&&traderOf(o);
      return t&&(pier||clear(hs.x,hs.y,t.x,t.y));
    });
    cands.sort(function(a,b){
      var da=traderOf(a),db=traderOf(b);
      return (allied(n,b)?1:0)-(allied(n,a)?1:0)||Math.hypot(da.x-hs.x,da.y-hs.y)-Math.hypot(db.x-hs.x,db.y-hs.y);
    });
    for(var i=0;i<cands.length;i++){
      var o=cands[i],od=offerFor(n,o);if(!od)continue;
      res(n)[od.give]-=od.gq;
      var w=spawn(hs.x,hs.y+20,"m",1);w.wagon=true;w.nat=n;w.sp=.7;w.hp=3;
      w.tr={home:n,hs:hs,dest:traderOf(o),st:0,t:0,w:0,give:od.give,get:od.get,gq:od.gq,rq:od.rq,got:0,refund:od.gq};
      n.trT=planT+TRADE_CD;
      say("🛒 "+n.name+" sent a wagon to "+o.name+": "+od.gq+" "+od.give+" for "+od.rq+" "+od.get,n.col);
      return;
    }
n.trT=planT+1800; // nothing worth trading right now, look again later
  });
}
function wagonStep(f){
  var T=f.tr,n=T&&T.home;
  f.mate=null;f.working=false;
if(!T||n.dead){f.hp=0;return}
if(T.st!==1){ // robbery: a neutral soldier close to the wagon may steal it
  var th=null;
  folk.forEach(function(o){
    if(!th&&o.role&&o.role!=="king"&&o.hp>0&&!o.inside&&o.nat&&!o.nat.dead&&o.nat!==n&&!allied(o.nat,n)&&!atWar(o.nat,n)&&Math.hypot(o.x-f.x,o.y-f.y)<26&&Math.random()<.03)th=o;
  });
  if(th){
    var rt=res(th.nat);
    if(T.st===0)rt[T.give]=(rt[T.give]||0)+T.gq;
    else{rt[T.get]=(rt[T.get]||0)+T.got;rt[T.give]=(rt[T.give]||0)+T.refund}
    f.hp=0;n.trT=planT+TRADE_CD;
    say("🛒 "+th.nat.name+" robbed a wagon of "+n.name,th.nat.col);
    declareWar(n,th.nat,"they stole our trade wagon");
    return;
  }
}
  if(T.st===0){ // drive to the partner's trader house
    var d=T.dest;
    if(!d||sites.indexOf(d)<0||d.burn!=null||d.nat.dead||atWar(n,d.nat)||++T.t>6000){T.st=2;T.t=0;return}
    if(Math.hypot(d.x-f.x,d.y+22-f.y)<14){T.st=1;T.w=150;return}
    goTo(f,d.x,d.y+22,1);
    return;
  }
  if(T.st===1){ // swap goods
    var s1=T.dest;
    if(sites.indexOf(s1)<0){T.st=2;T.t=0;return}
    f.tx=f.x;f.ty=f.y;f.face=s1.x<f.x?-1:1;
    if(--T.w>0)return;
    var o=s1.nat,ro=res(o),q=Math.min(T.rq,Math.floor((ro[T.get]||0)-KEEP[T.get]));
    if(q>=1){
      var gq2=Math.min(T.gq,Math.ceil(q*VAL[T.get]/VAL[T.give]));
      ro[T.get]-=q;ro[T.give]=(ro[T.give]||0)+gq2;
      T.got=q;T.refund=T.gq-gq2;
      hearts.push({x:f.x-8,y:f.y-26,t:0,k:ICON[T.give]});hearts.push({x:f.x+8,y:f.y-26,t:0,k:ICON[T.get]});
      say("🛒 "+n.name+" traded "+gq2+" "+T.give+" for "+q+" "+T.get+" with "+o.name,n.col);
    }
    T.st=2;T.t=0;return;
  }
  var hs=T.hs;if(!hs||sites.indexOf(hs)<0)hs=traderOf(n); // heading home
  if(!hs||++T.t>12000||Math.hypot(hs.x-f.x,hs.y+22-f.y)<14){
    var r=res(n);
    r[T.get]=(r[T.get]||0)+T.got;r[T.give]=(r[T.give]||0)+T.refund;
    n.trT=planT+TRADE_CD;f.hp=0;return;
  }
  goTo(f,hs.x,hs.y+22,1);
}
function shelter(f){ // builders and villagers hide in a house while their nation is at war
  var n=f.nat;
  if(!(n&&!n.dead&&warring(n))){
    if(f.sh){f.sh=null;if(!f.go){f.inside=false;f.wait=30;wander(f)}}
    return false;
  }
  if(f.go)return false;
  var h=f.sh;
  if(!h||h.nat!==n){ // nearest finished house (the city hall if there is none)
    var best=null,bd=1e9;
    sites.forEach(function(s){
      if(s.nat!==n||s.p<100||s.burn!=null)return;
      var d=Math.hypot(s.x-f.x,s.y-f.y)+(s.kind==="house"?0:200);
      if(d<bd){bd=d;best=s}
    });
    if(!best)return false;
    h=f.sh=best;
  }
  if(f.inside)return true;
  f.mate=null;f.working=false;
  if(goTo(f,h.x,h.y,1.4))f.inside=true;
  return true;
}
var REFINE_T=900,IRON_ROCKS=30,IRON_COST=10,CORN_MIN=8,CORN_COST=4,PALAY_GAIN=3,FEED_T=1800;
function refine(){
  nations.forEach(function(n){
    if(n.dead)return;
    var rs=res(n);
    if((n.fdT=(n.fdT||0)+1)>=FEED_T){ // the nation eats palay
      n.fdT=0;
      var pop=0;folk.forEach(function(f){if(f.nat===n&&!f.wagon)pop++});
      var eat=Math.ceil(pop/6),have=rs.palay||0;
      rs.palay=Math.max(0,have-eat);n.hungry=have<eat;
    }
    var fa=sites.find(function(s){return s.nat===n&&s.kind==="factory"&&s.p>=100&&s.burn==null});
    if(!fa)return;
    if((n.rfT=(n.rfT||0)+1)<REFINE_T)return;
    n.rfT=0;
    if((rs.rock||0)>=IRON_ROCKS){rs.rock-=IRON_COST;rs.iron=(rs.iron||0)+1;hearts.push({x:fa.x-8,y:fa.y-30,t:0,k:"iron"})}
    if((rs.corn||0)>=CORN_MIN){rs.corn-=CORN_COST;rs.palay=(rs.palay||0)+PALAY_GAIN;hearts.push({x:fa.x+8,y:fa.y-30,t:0,k:"palay"})}
  });
}
// ---- army camp trains villagers (1 iron each); trader house sells goods for iron ----
var CAMP_W=30,CAMP_R=20,CAMP_I=3,DRILL_T=900,DRILL_I=1,MARKET_T=3000,MKT_IRON=4;
var MKT_PRICE={wood:6,rock:3,corn:4,palay:4},MKT_WANT={wood:30,rock:20,corn:8,palay:8}; // goods you get for 1 iron, and the stock a nation wants to keep
function marketBuy(n,tr){ // buy from another nation's surplus: they lose the goods and gain the iron
  var rs=res(n);
  var sellers=nations.filter(function(o){return o!==n&&!o.dead&&!atWar(n,o)&&traderOf(o)});
  var goods=Object.keys(MKT_WANT).filter(function(k){return (rs[k]||0)<MKT_WANT[k]}).sort(function(a,b){
    return (MKT_WANT[b]-(rs[b]||0))/MKT_WANT[b]-(MKT_WANT[a]-(rs[a]||0))/MKT_WANT[a]; // biggest shortage first
  });
  for(var i=0;i<goods.length;i++){
    var g=goods[i],q=MKT_PRICE[g];
    if(!sellers.length){ // nobody to buy from: the old free market
      rs.iron-=1;rs[g]=(rs[g]||0)+q;hearts.push({x:tr.x,y:tr.y-34,t:0,k:ICON[g]});
      say("🛒 "+n.name+" bought "+q+" "+g+" with 1 iron",n.col);return;
    }
    var best=null;
    sellers.forEach(function(o){var sp=(res(o)[g]||0)-keepOf(o,g);if(sp>=q&&(!best||sp>best.sp))best={o:o,sp:sp}});
    if(!best)continue; // nobody has a surplus of this good, try the next one
    var ro=res(best.o),st=traderOf(best.o);
    ro[g]-=q;rs.iron-=1;rs[g]=(rs[g]||0)+q;ro.iron=(ro.iron||0)+1;
    hearts.push({x:tr.x,y:tr.y-34,t:0,k:ICON[g]});
    if(st)hearts.push({x:st.x,y:st.y-34,t:0,k:"iron"});
    say("🛒 "+n.name+" bought "+q+" "+g+" from "+best.o.name+" for 1 iron",n.col);
    say("💰 "+best.o.name+" sold "+q+" "+g+" and received 1 iron",best.o.col);
    return;
  }
}
var FOCUS=["farming","infrastructure","trading","selling"],FOCUS_ICO={farming:"🌾",infrastructure:"🏗",trading:"🛒",selling:"💰"};
var AID_CD=1200,AID_MAX=20; // ticks between gifts to the same nation, normal gift size
function keepOf(n,g){return Math.floor(KEEP[g]*(n.focus==="selling"&&g!=="iron"?.5:1))} // sellers hold less back
function nextCost(n){ // cost of the next missing building in the chain
  var own=sites.filter(function(s){return s.nat===n});
  function has(k){return own.some(function(s){return s.kind===k})}
  if(!has("farm"))return null;
  if(!has("factory"))return {wood:FACT_W,rock:FACT_R,iron:0};
  if(!has("trader"))return {wood:TRADER_W,rock:TRADER_R,iron:0};
  if(!has("pier"))return {wood:PIER_W,rock:PIER_R,iron:0};
  if(!has("camp"))return {wood:CAMP_W,rock:CAMP_R,iron:CAMP_I};
  return null;
}
function aid(){ // a nation that is short for its next building (or starving) gets a gift from a neighbour with a surplus
  nations.forEach(function(n){
    if(n.dead||!n.hall||n.hall.p<100||(n.aidT||0)>planT)return;
    var rs=res(n),c=nextCost(n),need=null,short=0;
    if(c)["wood","rock","iron"].forEach(function(g){var d=c[g]-(rs[g]||0);if(d>short){short=d;need=g}});
    if(!need&&(n.hungry||(rs.palay||0)<2)){need="palay";short=4}
    if(!need)return;
    var best=null,bs=-1e9;
    nations.forEach(function(o){
      if(o===n||o.dead||!o.hall||o.hall.p<100||atWar(n,o))return;
      var sp=(res(o)[need]||0)-keepOf(o,need);if(sp<2)return;
      var sc=sp+(allied(n,o)?30:0)
        +((need==="wood"||need==="rock")&&o.focus==="infrastructure"?20:0)
        +((need==="palay"||need==="corn")&&o.focus==="farming"?20:0)
        +(o.focus==="selling"?10:0)
        -Math.hypot(o.hall.x-n.hall.x,o.hall.y-n.hall.y)/80;
      if(sc>bs){bs=sc;best={o:o,sp:sp}}
    });
    if(!best)return;
    var o=best.o,q=Math.min(short,best.sp,o.focus==="infrastructure"?AID_MAX+10:AID_MAX);
    if(q<1)return;
    res(o)[need]-=q;rs[need]=(rs[need]||0)+q;n.aidT=planT+AID_CD;
    hearts.push({x:o.hall.x,y:o.hall.y-40,t:0,k:ICON[need]});
    hearts.push({x:n.hall.x,y:n.hall.y-40,t:0,k:ICON[need]});
    say("🤝 "+o.name+" ("+o.focus+") sent "+q+" "+need+" to "+n.name+" ("+n.focus+") to help it build",o.col);
  });
}
function drill(){
  nations.forEach(function(n){
    if(n.dead)return;
    var rs=res(n),camp=sites.find(function(s){return s.nat===n&&s.kind==="camp"&&s.p>=100&&s.burn==null});
    if(camp&&(n.dlT=(n.dlT||0)+1)>=(warring(n)?300:450)){
      n.dlT=0;
      var civ=folk.filter(function(f){return f.nat===n&&!f.role&&!f.wagon&&adult(f)}),
          nb=folk.filter(function(f){return f.nat===n&&f.role==="bow"}).length,
          ns=folk.filter(function(f){return f.nat===n&&f.role==="sword"}).length,
          pick=civ.filter(function(f){return f.g==="m"&&!f.miner&&!f.farmer&&!f.exp&&!f.job&&!f.go&&!f.ride})
            .sort(function(a,b){return Math.hypot(a.x-camp.x,a.y-camp.y)-Math.hypot(b.x-camp.x,b.y-camp.y)})[0];
      var want=nb<=ns?"bow":"sword";
      if(want==="bow"&&nb>=50)want="sword";
      if(want==="sword"&&ns>=50)want="bow";
      var okRole=(want==="bow"?nb<50:ns<50);
      if(pick&&civ.length>4&&okRole&&(rs.iron||0)>=DRILL_I){
        rs.iron-=DRILL_I;
        n.next=want;
        pick.role=want;pick.hp=5;pick.sp=.6;pick.mate=null;pick.working=false;pick.tree=null;pick.carry=false;pick.inside=false;pick.sh=null;pick.wait=0;
        hearts.push({x:camp.x,y:camp.y-50,t:0,k:"iron"});
      }
    }
    var tr=traderOf(n);
    if(tr&&(n.mkT=(n.mkT||0)+1)>=MARKET_T){
      n.mkT=0;
      if((rs.iron||0)>=MKT_IRON){
        var g=null,gap=0;
        Object.keys(MKT_WANT).forEach(function(k){var d=(MKT_WANT[k]-(rs[k]||0))/MKT_WANT[k];if(d>gap){gap=d;g=k}});
       marketBuy(n,tr);
      }
    }
  });
}
function update(){
  manage();
   if(++planT%30===0){planSites();conquest();ruler();trade();aid();summitStep();rebellion();explorers()}
train();kingThreat();makeSiege();escorts();moveArrows();moveRocks();moveBoats();moveShips();makeFarmers();refine();drill();
  if(forceT>0)forceT--;
 if(++growT>240&&trees.length<MAX_TREES){growT=0;growTree()} // one new tree about every 4 seconds
  folk.forEach(function(f){
   if(f.hit>0)f.hit--;
  if(f.ride){rideStep(f);return}
    if(f.wagon){wagonStep(f);return}
    if(f.role){soldier(f);return}
    if(f.age<1)f.age=Math.min(1,f.age+.0004);
   if(f.cool>0)f.cool--;
  if(shelter(f))return;
   if(f.miner&&!f.go){
      if(ready(f)){
        var gm=null,gd=SEEK_DIST;
        folk.forEach(function(o){if(o.g==="f"&&ready(o)){var dd=Math.hypot(o.x-f.x,o.y-f.y);if(dd<gd){gd=dd;gm=o}}});
        if(gm){f.mate=gm;f.working=false;goTo(f,gm.x,gm.y,1);return}
      }
      mine(f);return;
    }
if(f.farmer&&!f.go){
      if(ready(f)){
        var gf=null,gfd=SEEK_DIST;
        folk.forEach(function(o){if(o.g==="f"&&ready(o)){var df=Math.hypot(o.x-f.x,o.y-f.y);if(df<gfd){gfd=df;gf=o}}});
        if(gf){f.mate=gf;f.working=false;goTo(f,gf.x,gf.y,1);return}
      }
      farm(f);return;
    }
   if(f.go){goHome(f);return}
    if(f.exp){explore(f);return}
   if(f.job){work(f);return}
   if(f.g==="m"&&adult(f)&&f.nat&&!f.ride&&(((f.ph*1000)|0)%3===0)){ // only about a third of idle men gather wood
      var gl=null,gld=SEEK_DIST;
      if(ready(f))folk.forEach(function(o){if(o.g==="f"&&ready(o)){var dl=Math.hypot(o.x-f.x,o.y-f.y);if(dl<gld){gld=dl;gl=o}}});
      if(gl){f.mate=gl;f.working=false;goTo(f,gl.x,gl.y,1);return}
      if(lumber(f))return;
    }
    f.mate=null;
    if(ready(f)){
      var best=SEEK_DIST;
      folk.forEach(function(o){
        if(o!==f&&o.g!==f.g&&ready(o)){var d=Math.hypot(o.x-f.x,o.y-f.y);if(d<best&&gapAcross(f.x,f.y,o.x,o.y)<=GAP_MAX){best=d;f.mate=o}}
      });
    }
    if(f.mate){f.tx=f.mate.x;f.ty=f.mate.y;f.wait=0}
    else if(f.wait>0){f.wait--;return}
    var dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);
    if(d<3){if(!f.mate){f.wait=40+Math.random()*120;wander(f)}return}
    var nx=f.x+dx/d*f.sp,ny=f.y+dy/d*f.sp;
    if(walk(nx,ny)||!walk(f.x,f.y)){f.x=nx;f.y=ny;if(Math.abs(dx)>1)f.face=dx<0?-1:1}else if(f.mate&&bridge(f,f.tx,f.ty)){}
    else wander(f);
  });
  for(var i=0;i<folk.length;i++){
    var a=folk[i];if(a.g!=="m"||!ready(a))continue;
    for(var j=0;j<folk.length;j++){
      var b=folk[j];
      if(b.g==="f"&&ready(b)&&Math.hypot(a.x-b.x,a.y-b.y)<(a.job&&b.job?44:BREED_DIST)){
      var h=freeHouse(a);if(!h){a.cool=b.cool=400;break}
        if(a.nat&&folk.filter(function(o){return o.nat===a.nat&&!o.role}).length>=2*sites.filter(function(s){return s.nat===a.nat&&s.kind==="house"&&s.p>=100}).length+2){a.cool=b.cool=400;break}
        h.busy=true;
        a.go={s:h,p:b,t:0};b.go={s:h,p:a,t:0};
        if(!a.nat)a.nat=b.nat||newNation();
        b.nat=a.nat;a.mate=b.mate=null;a.cool=b.cool=COOLDOWN;
        break;
      }
    }
  }
folk.forEach(function(f){
    if(f.role==="king"&&f.hp<=0&&f.by&&!f.by.dead&&f.nat&&!f.nat.dead&&f.by!==f.nat)conquer(f.by,f.nat);
  });
  if(folk.some(function(f){return f.hp<=0}))folk=folk.filter(function(f){return f.hp>0});
  hearts.forEach(function(h){h.t++;h.y-=.35});
  hearts=hearts.filter(function(h){return h.t<70});
}

// ---- drawing ----
function heart(x,y,s,a){
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle="#e8455f";ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.moveTo(0,4);ctx.bezierCurveTo(-8,-2,-4,-9,0,-4);ctx.bezierCurveTo(4,-9,8,-2,0,4);ctx.fill();ctx.restore();
}
function drawSite(s){
var hall=s.kind==="hall"||(s.nat&&s.nat.hall===s),done=s.p>=100,im,w,h,burning=done&&s.burn!=null;
  if(done){im=hall?img.hall:(img[s.v]||img.house1);w=hall?40:s.kind==="factory"?44:s.kind==="farm"?80:s.kind==="pier"?64:s.kind==="trader"?52:s.kind==="camp"?90:24;h=im?w*im.height/im.width:0}
  else{im=img[STAGES[Math.min(3,s.p/25|0)]]||img.b2;w=hall?34:26;h=w}
  if(s.burn!=null&&s.burn>HBURN_LIFE-60)ctx.globalAlpha=Math.max(0,(HBURN_LIFE-s.burn)/60);
  var fk=burning&&(hall?["cf1","cf2"]:(BURNV[s.v]||BURNV.house1)),fi=fk&&img[fk[(((s.burn/14)+s.x)|0)%2]];
  if(fi){ // burning: both flame pictures use the same wall size and ground line
    var fw=w*.97*FIRE_CW/FIRE_BODY,fh=fw*FIRE_CH/FIRE_CW,fu=fw/FIRE_CW;
    ctx.drawImage(fi,s.x-fw/2,s.y+4-(FIRE_CH-2)*fu,fw,fh);
 }else if(im)ctx.drawImage(im,s.x-w/2,done?s.y-h+4:s.y-w*.77,w,h);
if(s.kind==="pier"&&done&&s.burn==null&&img.boat&&!folk.some(function(f){return f.ride&&f.ride.p===s&&(f.ride.st===1||f.ride.pk)})&&!backs.some(function(b){return b.p===s})){var mb=img.boat,mw2=46,mh2=mw2*mb.height/mb.width;ctx.drawImage(mb,s.dx-mw2/2,s.dy-mh2+8,mw2,mh2)}
  ctx.globalAlpha=1;
  if(done&&s.hp!=null&&s.hp<siteMax(s)){
    var bw=hall?44:30,by=s.y-h-(hall?18:6),fr=Math.max(0,s.hp)/siteMax(s);
    ctx.fillStyle="rgba(0,0,0,.65)";ctx.fillRect(s.x-bw/2-1,by-1,bw+2,6);
    ctx.fillStyle=fr>.5?"#4caf50":fr>.25?"#f2a93b":"#e33";ctx.fillRect(s.x-bw/2,by,bw*fr,4);
  }
  if(hall&&done&&s.burn==null){ctx.fillStyle="#5a3a1a";ctx.fillRect(s.x-1,s.y-h-12,2,14);ctx.fillStyle=s.nat.col;ctx.fillRect(s.x+1,s.y-h-12,10,6)}
  if(s.p<100){
    var nd=need(s);
    ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(s.x-28,s.y+20,56,7);
    ctx.fillStyle=s.nat?s.nat.col:"#e9b35a";ctx.fillRect(s.x-27,s.y+21,54*s.p/100,5);
    for(var i=0;i<nd;i++){ctx.fillStyle=i<s.wood?"#b9793a":"rgba(0,0,0,.55)";ctx.fillRect(s.x-27+i*10,s.y+30,8,5)}
  }
}
var wTile=null;
function waterTile(){
  if(wTile)return wTile;
  var c=document.createElement("canvas");c.width=c.height=64;var q=c.getContext("2d");
    if(img.water){q.fillStyle="#408cd2";q.fillRect(0,0,64,64);var wi=img.water;
       q.imageSmoothingEnabled=false;var ws=wi.width/1024;
    q.drawImage(wi,312*ws,370*ws,400*ws,190*ws,0,0,64,64)}
  else{
    var d=q.createImageData(64,64),p=d.data,T=6.2832;
    for(var y=0;y<64;y++)for(var x=0;x<64;x++){
      var v=Math.sin(x/64*T*2+Math.sin(y/64*T*2)*1.2)+Math.sin(y/64*T*3+x/64*T),k=(y*64+x)*4,l=v>1.5?40:v>.9?15:0;
      p[k]=64+l;p[k+1]=140+l;p[k+2]=210+Math.min(20,l/2);p[k+3]=255;
    }
    q.putImageData(d,0,0);
  }
  return wTile=c;
}
function drawMap(t){
  var wt=waterTile(),TS=128,o1=(t*.012)%TS,o2=(t*.008)%TS,x,y;
  ctx.fillStyle="#408cd2";ctx.fillRect(0,0,W,H);
  for(y=-1;y<=H/TS+1;y++)for(x=-1;x<=W/TS+1;x++)ctx.drawImage(wt,x*TS+o1,y*TS+o1*.3,TS,TS);
  ctx.globalAlpha=.35;
  for(y=-1;y<=H/TS+1;y++)for(x=-1;x<=W/TS+1;x++)ctx.drawImage(wt,x*TS-o2+TS*.5,y*TS+o2*.6,TS,TS);
  ctx.globalAlpha=1;
  ctx.drawImage(base,0,0,W,H);
}
  ctx.globalAlpha=1;

function drawFolk(f,t){
  var moving=(Math.hypot(f.tx-f.x,f.ty-f.y)>3&&f.wait<=0)||f.working;
  var s=SIZE*(.55+.45*f.age),bob=moving?Math.abs(Math.sin(t*.012+f.ph))*3:0;
   var k=f.role==="king"?"sword":(f.role||(f.job?(f.g==="m"?"man":"girl"):(f.g==="m"?"mann":"girln")));
   if((f.role==="sword"||f.role==="king")&&f.working&&f.cd>20&&img.swordA)k="swordA";
  if(f.role==="bow"&&f.working&&f.cd<=35&&img.bowA)k="bowA"; // bow drawn while aiming // swing pose right after a hit
 if(f.role==="siege")k=f.working&&f.cd>160&&img.siegeA?"siegeA":"siege";
 if(f.miner)k=f.working&&img.minerA?"minerA":"miner";
if(f.farmer)k=f.working&&f.sw&&img.farmerA?"farmerA":"farmer";
 if(f.wagon)k=moving&&((t/150|0)%2)?"wagoneffect":"wagon";
  if(!img[k])k=f.g==="m"?"man":"girl";
 var wk=(f.role==="sword"||f.role==="king")?"swordW":f.role==="bow"?"bowW":f.g==="m"?"manW":"girlW";
var wet=f.role!=="siege"&&!f.wagon&&!f.ride&&!!img[wk]&&kind(f.x,f.y)==="water";
  if(wet){k=wk;bob=0}
  var im=f.hit>0&&red[k]?red[k]:img[k];
 var h=f.role==="king"?s*1.1:f.role?s*.95:s*.8; // soldiers about the height of a house
if(wet)h*=.8;if(f.role==="siege")bob=0,h=24;if(f.wagon){bob=0;h=44*im.height/im.width}
  var w=h*im.width/im.height;
  ctx.save();ctx.fillStyle="rgba(0,0,0,.22)";
  ctx.beginPath();ctx.ellipse(f.x,f.y,s*.28,s*.09,0,0,6.28);ctx.fill();
  var fc=f.face;
    if(f.role==="siege"){
      if(f.sf==null)f.sf=fc;
      else if(fc===f.sf)f.sfT=0;
      else if((f.sfT=(f.sfT||0)+1)>45){f.sf=fc;f.sfT=0}
      fc=f.sf;
    }
   var rx=0;if(f.role==="siege"&&f.cd>160)rx=-fc*(f.cd-160)/40*3;
    ctx.translate(f.x+rx,f.y-bob);ctx.scale(fc,1);
   ctx.drawImage(im,-w/2,wet?-h*.93:-h+2,w,h);
  if(f.carry){ctx.fillStyle="#7a4a24";ctx.fillRect(-9,-s-4,18,5)}
  ctx.restore();
if(f.nat&&showAll){ctx.fillStyle="#5a3a1a";ctx.fillRect(f.x-1,f.y-h-14,2,12);ctx.fillStyle=f.nat.col;ctx.fillRect(f.x+1,f.y-h-14,9,6)}
  if(f.role==="king"){
    ctx.fillStyle="#f5c518";ctx.fillRect(f.x-6,f.y-h-3,12,4);ctx.fillRect(f.x-6,f.y-h-7,3,4);ctx.fillRect(f.x-1.5,f.y-h-8,3,5);ctx.fillRect(f.x+3,f.y-h-7,3,4);
   if(f.hp<KING_HP){ctx.fillStyle="#300";ctx.fillRect(f.x-10,f.y+5,20,3);ctx.fillStyle="#e33";ctx.fillRect(f.x-10,f.y+5,20*f.hp/KING_HP,3)}
  }
  if(f.role&&f.role!=="king"&&f.hp<5){ctx.fillStyle="#300";ctx.fillRect(f.x-10,f.y+5,20,3);ctx.fillStyle="#e33";ctx.fillRect(f.x-10,f.y+5,4*f.hp,3)}
  if(f.mate)heart(f.x,f.y-s-4,.8+Math.sin(t*.01)*.1,.9);
}
function draw(t){
  ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle="#408cd2";ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(dpr*z,0,0,dpr*z,-cam.x*z*dpr,-cam.y*z*dpr);
  ctx.imageSmoothingEnabled=false;
drawMap(t);drawRoads();drawTerr();
  ctx.save();
 craters.forEach(function(c){
    var lf=c.age/CRATER_LIFE;ctx.globalAlpha=lf<.4?1:Math.max(0,1-(lf-.4)/.6);
       var sd=c.k==="sand",rim=sd?"#d9c07f":"#8a6a40",mid=sd?"#b99b5c":"#6b4a28",hole=sd?"#9c7f45":"#4a3219";
    ctx.fillStyle=rim;ctx.beginPath();ctx.ellipse(c.x,c.y,10*c.s,5.6*c.s,0,0,6.28);ctx.fill();
    ctx.fillStyle=mid;ctx.beginPath();ctx.ellipse(c.x,c.y+.5,8*c.s,4.4*c.s,0,0,6.28);ctx.fill();
    ctx.fillStyle=hole;ctx.beginPath();ctx.ellipse(c.x,c.y+1.2,5*c.s,2.8*c.s,0,0,6.28);ctx.fill();
  });
  ctx.restore();
  var items=[];
  trees.forEach(function(tr){items.push({y:tr.y,tree:tr})});
 bushes.forEach(function(b){items.push({y:b.y,bush:b})});
  mounts.forEach(function(m){items.push({y:m.y,mount:m})});
 sites.forEach(function(s){items.push({y:s.y,site:s})});
  flames.forEach(function(f){items.push({y:f.y,fire:f})});
 folk.forEach(function(f){if(!f.inside)items.push({y:f.y,f:f})});
folk.forEach(function(f){if(f.ride&&f.ride.st===1)items.push({y:f.y-1,boat:f})});
backs.forEach(function(b){items.push({y:b.y-1,boat:{x:b.x,y:b.y,ride:{f:b.f}}})});
  folk.forEach(function(f){if(f.ride&&f.ride.pk&&f.ride.st===0)items.push({y:f.ride.by-1,boat:{x:f.ride.bx,y:f.ride.by,ride:{f:f.ride.f}}})});
  ships.forEach(function(s){items.push({y:s.y,ship:s})});
  items.sort(function(a,b){return a.y-b.y});
  items.forEach(function(it){
if(it.ship){drawShip(it.ship,t);return}
    if(it.boat){
      var bt=it.boat,bi=img.boat;
      if(bi){var bw=52,bh=bw*bi.height/bi.width;ctx.save();ctx.translate(bt.x,bt.y+9);ctx.scale(-(bt.ride.f||1),1);ctx.drawImage(bi,-bw/2,-bh,bw,bh);ctx.restore()}
      return;
    }
    if(it.fire){
      var fl=it.fire,fr=img[(((t/130)|0)+fl.o)%2?"fire2":"fire1"];
      if(fr){
        var sc=Math.min(1,.3+fl.t/20),fw=26*fl.s*sc,fh=fw*fr.height/fr.width;
        ctx.globalAlpha=fl.t>FIRE_LIFE-60?(FIRE_LIFE-fl.t)/60:1;
        ctx.drawImage(fr,fl.x-fw/2,fl.y-fh+4,fw,fh);ctx.globalAlpha=1;
      }
      return;
    }
   if(it.site){drawSite(it.site);if(it.site.kind==="farm"&&it.site.p>=100)drawFarmBar(it.site);return}
    if(it.mount){var mm=it.mount,mi=mtSprite(mm.v),mw=32*mm.s,mh=mw*mi.height/mi.width;ctx.drawImage(mi,mm.x-mw/2,mm.y-mh+4,mw,mh);return}
    if(it.bush){
           var bu=it.bush,bw=16*bu.s
      ctx.save();ctx.translate(bu.x,bu.y);ctx.rotate(Math.sin(t*.002+bu.ph)*.03);
      ctx.drawImage(img.bush,-bw/2,-bw,bw,bw);ctx.restore();return;
    }
    if(it.tree){
    var tr=it.tree,sway=Math.sin(t*.0015+tr.ph),
    tim=((tr.palm===undefined?(tr.palm=kind(tr.x,tr.y)==="sand"):tr.palm)?img["palm"+(1+((tr.ph*100|0)%2))]:img["tree"+(1+((tr.ph*100|0)%3))])||img.tree1,
      th=TREE*tr.s,tw=th*tim.width/tim.height;
  ctx.save();ctx.translate(tr.x,tr.y);ctx.rotate(sway*.05+(tr.taken&&tr.taken.working?Math.sin(t*.06)*.07:0));
var bp=(!tr.palm)&&((tr.ph*100|0)%3===0),bf=Math.floor((tr.burn||0)/12+tr.ph*3)%2,bs=tr.burn!=null&&img[bp?(bf?"ft4":"ft3"):(bf?"ft2":"ft1")];
  if(bs){var bh=th*(bp?1.07:1.2);ctx.globalAlpha=tr.burn>BURN_LIFE-40?(BURN_LIFE-tr.burn)/40:1;ctx.drawImage(bs,-bh/2,-bh*(bp?.97:.93),bh,bh);ctx.restore();ctx.globalAlpha=1;return}
  ctx.drawImage(tim,-tw/2,-th,tw,th);ctx.restore();return;
}
    drawFolk(it.f,t);
  });
  rocksP.forEach(function(r){
var ry=r.y-r.h-(r.oy||12)*(1-r.k),sf=img[((r.t/6|0)%2)?"fs2":"fs1"];
    ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(r.x-3,r.y-1,6,2);
   if(sf){var rw=12,rh=rw*sf.height/sf.width;ctx.save();ctx.translate(r.x,ry);ctx.scale(r.tx>=r.x0?-1:1,1);ctx.drawImage(sf,-rw/2,-rh/2,rw,rh);ctx.restore()}else{
    ctx.fillStyle="#2b2a28";ctx.fillRect(r.x-4,ry-4,8,8);
   ctx.fillStyle="#8a867c";ctx.fillRect(r.x-3,ry-3,6,6);}
  });
  booms.forEach(function(b){
    var im=img.fx2||img.fx;if(!im)return;
   var k=b.t/40,w=22+16*Math.min(1,k*3),h=w*im.height/im.width;
    ctx.globalAlpha=1-k;ctx.drawImage(im,b.x-w/2,b.y-h+6,w,h);ctx.globalAlpha=1;
  });
 dirts.forEach(function(d){
    var im=img[d.t<12?"dig1":"dig2"];if(!im)return;
    var dw=18+d.t*.3,dh=dw*im.height/im.width;
    ctx.globalAlpha=Math.max(0,1-d.t/30);ctx.drawImage(im,d.x-dw/2,d.y-dh+3,dw,dh);ctx.globalAlpha=1;
  });
muz.forEach(function(m){
    var im=img.boateffect;if(!im)return;
    var k=m.t/(m.b?40:24),w=(m.b?30:12)+(m.b?30:12)*Math.min(1,k*3),h=w*im.height/im.width;
    ctx.globalAlpha=Math.max(0,1-k);ctx.drawImage(im,m.x-w/2,m.y-h/2,w,h);ctx.globalAlpha=1;
  });
  ctx.strokeStyle="#3a2a1a";ctx.lineWidth=1.6;
  arrows.forEach(function(a){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x-a.vx*2.4,a.y-a.vy*2.4);ctx.stroke()});
 hearts.forEach(function(h){
    if(h.k&&img[h.k]){var ic=img[h.k],iw=12,ih=iw*ic.height/ic.width;ctx.globalAlpha=1-h.t/70;ctx.drawImage(ic,h.x-iw/2,h.y-ih/2,iw,ih);ctx.globalAlpha=1}
    else heart(h.x,h.y,1.6,1-h.t/70);
  });
  drawNations();
}

// ---- UI ----
function chip(l,v){return '<span class="chip"><b>'+v+'</b>'+l+'</span>'}
function stats(){
  var m=0,g=0,a=0,w=0;
 folk.forEach(function(f){if(f.wagon)return;f.role?a++:f.g==="m"?m++:g++});
  nations.forEach(function(n){w+=Object.keys(n.war).length});
  var h=sites.filter(function(s){return s.p>=100}).length;
  document.getElementById("stats").innerHTML=
    chip("Men",m)+chip("Girls",g)+chip("Army",a)+chip("Buildings",h+"/"+sites.length)+chip("Nations",nations.filter(function(n){return !n.dead}).length)+chip("Wars",w/2);
  document.getElementById("hint").hidden=folk.length>0;
 if(!document.getElementById("natPanel").hidden){renderNations(false);fillInfo()}
}
var infoId=-1;
function natInfo(n){
var c=0,b=0,s=0,sg=0,bu=0,k=null;
  folk.forEach(function(f){
    if(f.nat!==n)return;
    if(f.role==="king")k=f;else if(f.role==="bow")b++;else if(f.role==="sword")s++;else if(f.role==="siege")sg++;else if(!f.wagon){c++;if(f.job)bu++}
  });
  function names(o){return Object.keys(o).map(function(i){return nations[+i]&&!nations[+i].dead?nations[+i].name:""}).filter(Boolean).join(", ")||"none"}
  var hs=sites.filter(function(x){return x.nat===n&&x.p>=100}).length;
  return '<div class="ninfo"><b style="color:'+n.col+'">'+n.name+'</b>'+
   '<div>Focus: '+(FOCUS_ICO[n.focus]||"")+' '+n.focus+'</div>'+'<div>Leader: '+(n.dead?'fallen':k?'King ('+k.hp+'/'+KING_HP+' HP)':'none yet')+'</div>'+
    '<div>Population: '+(c+b+s+sg+(k?1:0))+' ('+c+' civilians)</div>'+'<div>Builders: '+bu+' working now</div>'+
    '<div>Army: '+(b+s+sg)+' ('+b+' archers, '+s+' swordsmen, '+sg+' catapults)</div>'+
 '<div>Buildings: '+hs+'</div>'+'<div>Unrest: '+Math.round(Math.min(100,n.unr||0))+'%</div>'+
    '<div><img src="arts/woods.png" style="height:16px;vertical-align:middle"> Wood: '+res(n).wood+' &nbsp; <img src="arts/rocks.png" style="height:16px;vertical-align:middle">Rocks: '+res(n).rock+'</div>'+'<div><img src="'+ICO.iron+'" style="height:16px;vertical-align:middle"> Iron: '+(res(n).iron||0)+'</div>'+
    '<div><img src="'+ICO.corn+'" style="height:16px;vertical-align:middle"> Corn: '+(res(n).corn||0)+' &nbsp; <img src="'+ICO.palay+'" style="height:16px;vertical-align:middle"> Palay: '+(res(n).palay||0)+'</div>'+
    '<div>Allies: '+names(n.ally)+'</div>'+
    '<div>At war with: '+names(n.war)+'</div></div>';
}
function fillInfo(){
  var el=document.getElementById("natInfo");if(!el)return;
  var n=nations[infoId];el.innerHTML=n?natInfo(n):"";
}
function renderNations(force){
  var box=document.getElementById("natList");if(!box)return;
  var key=(me?me.id:"-")+"|"+nations.map(function(n){return n.id+":"+Object.keys(n.war).join(",")+"/"+Object.keys(n.ally).join(",")+(n.dead?"x":"")}).join(";");
  if(!force&&key===natKey)return;natKey=key;
    var alive=nations.filter(function(n){return !n.dead});
  if(!alive.length){box.innerHTML='<p class="empty">No nations yet. Place a man on open land to found one.</p>';return}
  box.innerHTML=(me?"":'<p class="empty">Tap a nation name to lead it.</p>')+alive.map(function(n){
    var act=n===me?'<em>You</em>':me?(me.war[n.id]?'<button data-peace="'+n.id+'">Make peace</button>':'<button class="war" data-war="'+n.id+'">Declare war</button>'+(me.ally[n.id]?'<button data-unally="'+n.id+'">Break alliance</button>':'<button data-ally="'+n.id+'">Ally</button>')):"";
    return '<div class="nrow"><i style="background:'+n.col+'"></i><button data-me="'+n.id+'">'+n.name+'</button>'+
      '<button data-look="'+n.id+'" aria-label="Show '+n.name+' on map">Show</button>'+act+'</div>';
  }).join("")+'<div id="natInfo"></div>';fillInfo();
}
document.getElementById("natList").onclick=function(e){
  var b=e.target.closest("button");if(!b)return;
  var d=b.dataset,n;
if(d.me){me=nations[+d.me];infoId=infoId===+d.me?-1:+d.me}
 else if(d.war&&me){n=nations[+d.war];declareWar(me,n)}
 else if(d.ally&&me)summit(me,nations[+d.ally],"ally","alliance requested");
  else if(d.unally&&me){n=nations[+d.unally];delete me.ally[n.id];delete n.ally[me.id]}
  else if(d.peace&&me){n=nations[+d.peace];summit(me,n,"peace","peace requested")}
 else if(d.look){infoId=+d.look;n=nations[+d.look];if(n.hull){z=Math.max(minZ,Math.min(maxZ,1.5));cam.x=n.cx-vw/z/2;cam.y=n.cy-vh/z/2;clampCam()}}
  renderNations(true);
};
document.getElementById("natBtn").onclick=function(){
  var p=document.getElementById("natPanel");p.hidden=!p.hidden;showAll=!p.hidden;
  this.setAttribute("aria-pressed",showAll);
  if(showAll){fit();renderNations(true)}
};
var last=0;
function loop(t){
  try{
    for(var i=0;!paused&&i<speed;i++)update();
    draw(t);
    if(t-last>300){stats();last=t}
  }catch(err){console.error("loop",err)}
  requestAnimationFrame(loop);
}

// ---- input ----
var ptrs=new Map(),dragged=false,sx0=0,sy0=0,pinch0=0;
function dist(){var a=Array.from(ptrs.values());return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
cv.addEventListener("pointerdown",function(e){
  cv.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1){
    dragged=false;sx0=e.clientX;sy0=e.clientY;
    if(painting()&&e.button===0)paintAt(cam.x+e.clientX/z,cam.y+e.clientY/z);
  }else{dragged=true;pinch0=dist()}
});
cv.addEventListener("pointermove",function(e){
  var p=ptrs.get(e.pointerId);if(!p)return;
  var px=p.x,py=p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===1){
    if(painting()&&!(e.buttons&6)){dragged=true;paintLine(px,py,e.clientX,e.clientY);return}
    if(!dragged&&Math.hypot(e.clientX-sx0,e.clientY-sy0)>6)dragged=true;
    if(dragged){cam.x-=(e.clientX-px)/z;cam.y-=(e.clientY-py)/z;clampCam()}
  }else if(ptrs.size===2){
    var a=Array.from(ptrs.values()),d=dist();
    if(pinch0)zoomAt((a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2,z*d/pinch0);
    pinch0=d;
  }
});
function up(e){
  if(e.type==="pointerup"&&ptrs.size===1&&!dragged&&!painting()){
    var x=cam.x+e.clientX/z,y=cam.y+e.clientY/z,home=nationAt(x,y);
    if(sel&&walk(x,y)){
           if(sel==="bow"||sel==="sword")soldierAt(x,y,sel,home||(me&&!me.dead?me:null)||nearestNation(x,y)); // inside a border: that nation; else your nation, else the nearest// soldiers join the nation whose land they're placed on
      else{
        var nf=spawn(x,y,sel==="miner"?"m":sel,1);if(sel==="miner")nf.miner=true;
        nf.nat=home||(sel==="m"?newNation():null); // a man outside any territory founds a nation and builds its city hall
        wander(nf);
      }
    }
  }
  ptrs.delete(e.pointerId);
  if(ptrs.size<2)pinch0=0;
}
cv.addEventListener("pointerup",up);
cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",function(e){e.preventDefault();zoomAt(e.clientX,e.clientY,z*Math.exp(-e.deltaY*.0015))},{passive:false});
cv.addEventListener("contextmenu",function(e){e.preventDefault()});

var PICKS=[["pickM","m"],["pickF","f"],["pickB","bow"],["pickS","sword"],["pickL","land"],["pickW","water"],["pickT","tree"],["pickSd","sand"],["pickMt","mount"],["pickEr","erase"],["pickMn","miner"]];
function pick(g){
  sel=(sel===g)?"":g; // tapping the active tool turns it off
  PICKS.forEach(function(p){var b=document.getElementById(p[0]);if(b)b.setAttribute("aria-pressed",sel===p[1])});
}
PICKS.forEach(function(p){var b=document.getElementById(p[0]);if(b)b.onclick=function(){pick(p[1])}});
document.getElementById("zin").onclick=function(){zoomAt(vw/2,vh/2,z*1.3)};
document.getElementById("zout").onclick=function(){zoomAt(vw/2,vh/2,z/1.3)};
document.getElementById("zfit").onclick=fit;
document.getElementById("menu").onclick=function(){
  var p=document.getElementById("panel"),open=p.hidden;
  p.hidden=!open;this.setAttribute("aria-expanded",open);
};
document.getElementById("ff").onclick=function(){
  speed=speed>=8?1:speed*2;this.textContent="Speed x"+speed;this.setAttribute("aria-pressed",speed>1);
};
document.getElementById("clear").onclick=function(){folk.length=0;hearts.length=0;arrows.length=0};
buildBrushPicker();
})();