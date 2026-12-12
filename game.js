(() => {
"use strict";
const $ = id => document.getElementById(id);
const canvas=$("planet"), ctx=canvas.getContext("2d");
const elements=[
 {id:"water",name:"Water",icon:"◒",color:"#5bc9e5",desc:"A fluid with no direction, memory or purpose."},
 {id:"light",name:"Light",icon:"✧",color:"#f4d98a",desc:"Radiance with no known interaction."},
 {id:"soil",name:"Soil",icon:"▧",color:"#b88b68",desc:"Unwritten mineral ground."},
 {id:"energy",name:"Energy",icon:"ϟ",color:"#d49bff",desc:"Potential, waiting for a pathway."},
 {id:"organic",name:"Organic matter",icon:"❋",color:"#8bd89a",desc:"The raw possibility of something alive."}
];
const lawDefs={
 lightfood:{label:"Light becomes nourishment",desc:"Photons are converted into usable biological energy. Plant life can begin to emerge.",effect:"lightfood"},
 watermemory:{label:"Water remembers its path",desc:"Water leaves a faint trace of its previous position. Flowing water can retrace old channels.",effect:"watermemory"},
 soundplants:{label:"Plants move towards sound",desc:"Organic growth senses vibration and gradually leans towards active regions.",effect:"soundplants"},
 heatback:{label:"Heat turns growth inward",desc:"Warmth reverses the direction of growth, drawing living forms towards their own centres.",effect:"heatback"},
 shadowmatter:{label:"Shadows become matter",desc:"Areas shielded from light condense into a new physical resource: dusk-matter.",effect:"shadowmatter"},
 glowwater:{label:"Water stores sunlight",desc:"Water absorbs radiant energy and releases a soft glow after the light fades.",effect:"glowwater"},
 rockbirth:{label:"Separated stones reproduce",desc:"When mineral fragments are far enough apart, they slowly create another fragment.",effect:"rockbirth"},
 raingravity:{label:"Rain creates temporary gravity",desc:"During rainfall, loose matter is pulled towards the wettest nearby region.",effect:"raingravity"},
 memoryexchange:{label:"Organisms exchange memories",desc:"Nearby organisms share learned environmental patterns, making adaptation spread faster.",effect:"memoryexchange"},
 darkgrowth:{label:"Life grows in darkness",desc:"Organic matter can convert stillness and shadow into slow biological growth.",effect:"darkgrowth"},
 livingsoil:{label:"Soil responds to nearby life",desc:"Mineral ground becomes fertile around living matter, creating feedback between life and land.",effect:"livingsoil"},
 energywind:{label:"Energy flows like wind",desc:"Energy drifts across the surface and gathers in sheltered pockets.",effect:"energywind"}
};
let state, selected=null, zoom=1, rotation=0, dragging=false, lastX=0, lastY=0, lastTick=0, raf=0, lastFrame=0, toastTimer;
const seed=(n)=>{let x=Math.sin(n*127.1+78.233)*43758.5453;return x-Math.floor(x)};
function freshState(){return {name:"NUL",age:0,paused:false,temperature:12,energy:18,water:0,bio:0,stability:100,placed:[],laws:[],discoveries:[],history:[],species:[],events:0,worldSeed:Math.floor(Math.random()*999999),lastEvent:"The planet is waiting for its first law."};}
state=freshState();
function makeTerrain(){const points=[];for(let i=0;i<125;i++){let u=seed(i+state.worldSeed),v=seed(i*7+state.worldSeed),lat=Math.acos(2*u-1),lon=2*Math.PI*v;points.push({lat,lon,kind:seed(i*3)>0.58?"land":"water",h:seed(i*11),id:i});}return points;}
let terrain=makeTerrain();
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));ctx.setTransform(d,0,0,d,0,0);}
window.addEventListener("resize",resize);resize();
function project(lat,lon,cx,cy,r){let a=lon+rotation, x=Math.sin(lat)*Math.cos(a), y=Math.cos(lat), z=Math.sin(lat)*Math.sin(a);return {x:cx+x*r,y:cy-y*r,z,visible:z>-.02};}
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2-3,r=Math.min(w*.31,h*.39)*zoom;
 // soft atmosphere
 let g=ctx.createRadialGradient(cx-r*.12,cy-r*.2,r*.25,cx,cy,r*1.18);g.addColorStop(0,"#1b5260");g.addColorStop(.72,"#102a3b");g.addColorStop(1,"#07111e");
 ctx.beginPath();ctx.arc(cx,cy,r*1.08,0,Math.PI*2);ctx.fillStyle="#3bc6d51a";ctx.fill();
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 // procedural latitude bands / terrain cells
 for(let i=0;i<terrain.length;i++){const t=terrain[i],p=project(t.lat,t.lon,cx,cy,r);if(!p.visible)continue;let s=3.2+seed(i+state.worldSeed)*5.5;ctx.globalAlpha=.24+p.z*.35;ctx.fillStyle=t.kind==="land"?"#6c9c7b":"#24647b";ctx.beginPath();ctx.arc(p.x,p.y,s,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;
 // placed matter and organisms
 state.placed.forEach((o,i)=>{const p=project(o.lat,o.lon,cx,cy,r);if(!p.visible)return;const pulse=1+Math.sin(state.age*.04+i)*.16;ctx.globalAlpha=.3+p.z*.6;ctx.shadowBlur=12;ctx.shadowColor=o.color;ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(p.x,p.y,(o.kind==="organic"?5:4)*pulse,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;});
 state.species.forEach((o,i)=>{const p=project(o.lat,o.lon,cx,cy,r);if(!p.visible)return;ctx.shadowBlur=14;ctx.shadowColor=o.color;ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(p.x,p.y,3.5+Math.sin(state.age*.07+i)*.8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
 // glow stored in water
 if(state.laws.some(l=>l.effect==="glowwater")){ctx.globalAlpha=.22;ctx.fillStyle="#71e6ff";for(let i=0;i<8;i++){let p=project(seed(i+22)*Math.PI,seed(i+42)*Math.PI*2,cx,cy,r);if(p.visible){ctx.beginPath();ctx.arc(p.x,p.y,8+seed(i)*13,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;}
 // subtle grid
 ctx.strokeStyle="#b1e8e51a";ctx.lineWidth=.5;for(let lat=-1.2;lat<=1.21;lat+=.4){ctx.beginPath();for(let j=0;j<=60;j++){let lon=j/60*Math.PI*2,p=project(lat,lon,cx,cy,r);if(j===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}ctx.stroke();}
 ctx.restore();
 // rim lighting
 ctx.beginPath();ctx.arc(cx,cy,r,Math.PI*.65,Math.PI*1.86);ctx.strokeStyle="#8ce8e766";ctx.lineWidth=1.3;ctx.stroke();
 ctx.beginPath();ctx.arc(cx,cy,r+3,Math.PI*1.1,Math.PI*1.75);ctx.strokeStyle="#b2a5ff33";ctx.lineWidth=3;ctx.stroke();
}
function loop(ts){if(!lastFrame)lastFrame=ts;const dt=Math.min((ts-lastFrame)/1000,.05);lastFrame=ts;if(!state.paused){state.age+=dt;simulate(dt);}draw();if(Math.floor(state.age)%5===0&&Math.floor(state.age)!==lastTick){lastTick=Math.floor(state.age);updateUI();}raf=requestAnimationFrame(loop);}
function simulate(dt){const has=e=>state.laws.some(l=>l.effect===e);let organic=state.placed.filter(o=>o.kind==="organic").length,water=state.placed.filter(o=>o.kind==="water").length,light=state.placed.filter(o=>o.kind==="light").length,soil=state.placed.filter(o=>o.kind==="soil").length;
 state.water=Math.max(0,Math.min(100,water*9+(has("watermemory")?state.age*.018:0)));
 state.energy=Math.max(0,Math.min(100,18+light*7+(has("glowwater")?water*2:0)+ (has("energywind")?state.age*.025:0)-state.age*.003));
 state.temperature=12+light*1.2+(has("heatback")?7:0)+(has("raingravity")&&water>1?Math.sin(state.age*.4)*4:0);
 let growth=0;if(has("lightfood"))growth+=light*.04;if(has("darkgrowth"))growth+=.025;if(has("livingsoil"))growth+=soil*.012;if(has("glowwater"))growth+=water*.01;
 if(organic>0&&growth>0&&state.species.length<24&&Math.random()<growth*dt*2){let base=state.placed[Math.floor(Math.random()*state.placed.length)]||{lat:1,lon:1};state.species.push({lat:Math.max(.1,Math.min(3,base.lat+(Math.random()-.5)*.4)),lon:base.lon+(Math.random()-.5)*.6,color:has("glowwater")?"#82f1df":has("darkgrowth")?"#ad9cff":"#9de69e",age:0});}
 state.species.forEach((s,i)=>{s.age+=dt;if(has("soundplants"))s.lon+=Math.sin(state.age*.7+i)*dt*.025;if(has("heatback"))s.lat+=(1.5-s.lat)*dt*.03;if(has("watermemory")&&water)s.lon+=Math.sin(s.lat*4)*dt*.01;});
 if(has("rockbirth")&&soil>1&&Math.floor(state.age)%25===0&&state.placed.length<80){let rocks=state.placed.filter(o=>o.kind==="soil");if(rocks.length>1){let a=rocks[0];state.placed.push({...a,lat:Math.min(3,a.lat+.08),lon:a.lon+.12});}}
 if(has("shadowmatter")&&Math.floor(state.age)%18===0&&state.placed.length<80&&!state.placed.some(o=>o.kind==="shadow")){let a=state.placed[0];if(a)state.placed.push({...a,kind:"shadow",color:"#9b8bd8"});}
 state.bio=Math.min(100,state.species.length*3.2+organic*2);state.stability=Math.max(8,Math.min(100,100-Math.abs(state.temperature-18)*1.7-Math.max(0,state.species.length-12)*2+(state.laws.length*1.3)));
 if(state.species.length>=1&&!state.discoveries.some(d=>d.id==="firstlife"))discover("First life takes hold","A cluster of organic matter began behaving as a living system. Its future shape remains unknown.","First Creation","A new organism", "A biosphere has begun.");
 if(state.species.length>=5&&!state.discoveries.some(d=>d.id==="colony"))discover("The first living neighbourhood","Organisms began occupying neighbouring ground. Their shared presence changed the local conditions.","Emergent ecosystem","Colony behaviour","Life is no longer isolated.");
}
function updateUI(){ $("bioStat").textContent=state.bio.toFixed(1)+"%";$("stabilityStat").textContent=Math.round(state.stability)+"%";$("speciesStat").textContent=state.species.length;$("ageStat").textContent=formatTime(state.age);$("tempStat").textContent=Math.round(state.temperature)+"°";$("energyStat").textContent=Math.round(state.energy);$("waterStat").textContent=Math.round(state.water);$("tempMeter").style.width=Math.min(100,Math.max(0,(state.temperature+10)*2))+"%";$("energyMeter").style.width=state.energy+"%";$("waterMeter").style.width=state.water+"%";$("lawCount").textContent=state.laws.length;$("journalCount").textContent=state.discoveries.length;$("eventText").textContent=state.lastEvent;$("simStatus").textContent=state.paused?"PAUSED":"RUNNING";$("pauseBtn").textContent=state.paused?"▶":"Ⅱ";$("activeRules").innerHTML=state.laws.length?state.laws.map(l=>`<div class="rule-chip">${escapeHTML(l.name)}</div>`).join(""):'<span class="empty">No laws established.</span>';$("historyText").textContent=state.history.slice(-3).join(" · ")||"Nothing has happened here. Yet.";$("observation").textContent=state.species.length?`${state.species.length} living pattern${state.species.length===1?"":"s"} detected. ${state.laws.some(l=>l.effect==="soundplants")?"Growth vectors are responding to vibration.":"Observe how new laws alter their behaviour."}`:"No patterns detected. Introduce matter and watch for a response.";}
function formatTime(s){let m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200);}
function discover(title,description,trigger,subject,impact){let id=title.toLowerCase().replace(/\W/g,"");if(state.discoveries.some(d=>d.id===id))return;state.discoveries.unshift({id,title,description,trigger,subject,impact,time:formatTime(state.age)});state.lastEvent="DISCOVERY — "+title;state.history.push(title);updateUI();renderJournal();toast("NEW DISCOVERY · "+title);}
function placeAt(x,y){const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,cx=w/2,cy=h/2-3,rad=Math.min(w*.31,h*.39)*zoom;let dx=(x-cx)/rad,dy=-(y-cy)/rad,d=dx*dx+dy*dy;if(d>1)return;let z=Math.sqrt(1-d),lat=Math.acos(Math.max(-1,Math.min(1,dy))),lon=Math.atan2(dx,z)-rotation;let e=elements.find(a=>a.id===selected);if(!e)return;state.placed.push({kind:e.id,color:e.color,lat,lon});state.lastEvent=e.name+" introduced to the surface.";state.history.push(e.name+" placed");if(e.id==="water")state.water=Math.min(100,state.water+9);if(e.id==="energy")state.energy=Math.min(100,state.energy+8);if(e.id==="organic"&&state.laws.some(l=>l.effect==="lightfood"))discover("A seed without a species","Organic matter met a newly defined energy pathway. A living pattern has started to form.","Organic matter + Light becomes nourishment","Proto-organism","The first biological possibility emerged.");if(e.id==="light"&&state.laws.some(l=>l.effect==="shadowmatter"))discover("The first solid shadow","Light created its own opposite, and the absence of light became tangible.","Light + Shadow becomes matter","Dusk-matter","A new material now exists.");updateUI();}
function selectElement(id){selected=id;document.querySelectorAll(".element-btn").forEach(b=>b.classList.toggle("active",b.dataset.id===id));let e=elements.find(x=>x.id===id);$("selectedElement").textContent=e?e.name:"None";$("elementDescription").textContent=e?e.desc:"Choose an element to begin."; $("planetHint").textContent=e?"TOUCH THE SURFACE TO INTRODUCE "+e.name.toUpperCase():"SELECT AN ELEMENT · TOUCH THE SURFACE";}
function renderElements(){$("elementList").innerHTML=elements.map(e=>`<button class="element-btn" data-id="${e.id}"><span class="element-icon" style="color:${e.color}">${e.icon}</span><span>${e.name}<small>ELEMENT / ${String(elements.indexOf(e)+1).padStart(2,"0")}</small></span></button>`).join("");document.querySelectorAll(".element-btn").forEach(b=>b.addEventListener("click",()=>selectElement(b.dataset.id)));}
function openModal(id){$(id).classList.remove("hidden")}function closeModal(id){$(id).classList.add("hidden")}
function renderJournal(){$("journalEntries").innerHTML=state.discoveries.length?state.discoveries.map(d=>`<article class="journal-entry"><h3>${escapeHTML(d.title)}</h3><p>${escapeHTML(d.description)}</p><small>${escapeHTML(d.time)} · TRIGGER: ${escapeHTML(d.trigger)} · ${escapeHTML(d.impact)}</small></article>`).join(""):'<div class="empty-journal">No discoveries yet. The unknown is still intact.</div>';}
function establishLaw(){let key=$("lawSelect").value,def=lawDefs[key],name=$("lawName").value.trim()||def.label,intensity=+$("intensity").value,duration=+$("duration").value;if(state.laws.some(l=>l.effect===def.effect)){toast("This principle is already active.");return;}let law={name,effect:def.effect,intensity,duration,expires:duration?state.age+duration:null};state.laws.push(law);state.lastEvent="A new law has entered the fabric of this world.";state.history.push("Law established: "+name);closeModal("labModal");$("lawName").value="";updateUI();toast("LAW ESTABLISHED · "+name);if(key==="lightfood"&&state.placed.some(o=>o.kind==="light")&&state.placed.some(o=>o.kind==="organic"))discover("Light learned to feed","Radiance now enters the biological cycle. The first conditions for photosynthetic life are present.","Light becomes nourishment","Light-fed organic matter","Energy can now move into living systems.");if(key==="watermemory"&&state.placed.some(o=>o.kind==="water"))discover("Water developed memory","Water now retains traces of its former position. The planet has gained its first environmental memory.","Water remembers its path","Memory-bearing water","Old channels may influence future movement.");}
$("lawSelect").addEventListener("change",()=>{$("lawPreview").textContent=lawDefs[$("lawSelect").value].desc;});
$("intensity").addEventListener("input",e=>$("intensityValue").textContent=e.target.value+"%");
$("createLawBtn").addEventListener("click",establishLaw);
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
$("labBtn").addEventListener("click",()=>openModal("labModal"));$("journalBtn").addEventListener("click",()=>{renderJournal();openModal("journalModal")});
$("pauseBtn").addEventListener("click",()=>{state.paused=!state.paused;updateUI()});
$("clearToolBtn").addEventListener("click",()=>selectElement(null));
$("zoomIn").addEventListener("click",()=>{zoom=Math.min(1.65,zoom+.12);$("zoomLabel").textContent=Math.round(zoom*100)+"%";});
$("zoomOut").addEventListener("click",()=>{zoom=Math.max(.65,zoom-.12);$("zoomLabel").textContent=Math.round(zoom*100)+"%";});
canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!dragging)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;if(Math.abs(dx)+Math.abs(dy)>1){rotation+=dx*.009;$("coords").textContent=`LAT ${(-dy*.2).toFixed(1)}° / LONG ${(rotation*57.3%360).toFixed(1)}°`;}});
canvas.addEventListener("pointerup",e=>{if(!dragging)return;dragging=false;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)<2){let rect=canvas.getBoundingClientRect();placeAt(e.clientX-rect.left,e.clientY-rect.top);}});
canvas.addEventListener("pointercancel",()=>dragging=false);
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.65,zoom+(e.deltaY<0?.06:-.06)));$("zoomLabel").textContent=Math.round(zoom*100)+"%";},{passive:false});
$("saveBtn").addEventListener("click",saveGame);
function saveGame(){try{localStorage.setItem("unfinishedPlanetSave",JSON.stringify({state,rotation,zoom}));toast("PLANET SAVED LOCALLY");}catch(e){toast("SAVE FAILED — STORAGE UNAVAILABLE");}}
function loadGame(){try{let raw=localStorage.getItem("unfinishedPlanetSave");if(!raw)return false;let data=JSON.parse(raw);if(!data.state||!Array.isArray(data.state.placed))return false;state=data.state;rotation=data.rotation||0;zoom=data.zoom||1;terrain=makeTerrain();updateUI();renderJournal();$("zoomLabel").textContent=Math.round(zoom*100)+"%";return true;}catch(e){return false;}}
$("shareBtn").addEventListener("click",()=>{let summary=`THE UNFINISHED PLANET — ${state.name}\nAge: ${formatTime(state.age)}\nLaws: ${state.laws.map(l=>l.name).join(", ")||"None"}\nSpecies: ${state.species.length}\nDiscoveries: ${state.discoveries.map(d=>d.title).join(", ")||"None"}`;if(navigator.clipboard)navigator.clipboard.writeText(summary).then(()=>toast("PLANET SUMMARY COPIED")).catch(()=>toast("COPY NOT AVAILABLE"));else toast("CLIPBOARD NOT AVAILABLE");});
$("beginBtn").addEventListener("click",()=>{$("intro").classList.add("hidden");$("app").classList.remove("hidden");resize();if(!loadGame()){renderElements();updateUI();}else renderElements();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){state._wasPaused=state.paused;state.paused=true;saveGame();}else if(state._wasPaused===false){state.paused=false;}updateUI();});
window.addEventListener("beforeunload",()=>{try{localStorage.setItem("unfinishedPlanetSave",JSON.stringify({state,rotation,zoom}));}catch(e){}});
renderElements();updateUI();raf=requestAnimationFrame(loop);
})();