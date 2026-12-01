/* Red Arrow Hub: News page (news.html only). Loaded after v2.js; v2.js passes in its helpers.
   Reads only the same-origin news.json that the daily GitHub Action writes. No photos, no favicons,
   no requests to news sites until a student taps a story. Filipino strings are drafts for teacher review.
   v34: editorial layout from the red-arrow-news demo: masthead with map, today's topic tiles and caption (from the
   day's top story kinds), Check-it bar, one story sheet (lead / mid / brief), "How these stories are picked" footer. */
(function(){
var SPRITE='<symbol id="ni-breach" viewBox="0 0 48 48"><path d="M16 22v-6a8 8 0 0 1 15.4-3"/><rect class="f" x="10" y="22" width="28" height="20" rx="4"/><path d="M24 29v5"/><path class="a" d="M31 22l-3 6 4 3-3 6"/></symbol><symbol id="ni-deepfake" viewBox="0 0 48 48"><path d="M8 16v-6a2 2 0 0 1 2-2h6M32 8h6a2 2 0 0 1 2 2v6M40 32v6a2 2 0 0 1-2 2h-6M16 40h-6a2 2 0 0 1-2-2v-6"/><circle class="f" cx="24" cy="20" r="6.5"/><path class="f" d="M13.5 36c2-5.5 6-7.5 10.5-7.5s8.5 2 10.5 7.5"/><path class="a" d="M5 24h38" stroke-dasharray="3 3.5"/></symbol><symbol id="ni-outage" viewBox="0 0 48 48"><path class="f" d="M15 35h19a7 7 0 0 0 1.2-13.9A10 10 0 0 0 16 19.5 7.7 7.7 0 0 0 15 35z"/><path class="a" d="M10 10l28 28"/></symbol><symbol id="ni-network" viewBox="0 0 48 48"><path d="M18 43l6-23 6 23M20.5 35h7"/><circle class="f" cx="24" cy="17" r="3.2"/><path d="M16.5 10a10.5 10.5 0 0 0 0 14M31.5 10a10.5 10.5 0 0 1 0 14"/><path class="a" d="M11 5.5a17 17 0 0 0 0 23M37 5.5a17 17 0 0 1 0 23"/></symbol><symbol id="ni-phone" viewBox="0 0 48 48"><rect class="f" x="15" y="6" width="18" height="36" rx="4"/><path d="M21.5 37h5"/><path class="a" d="M20 14h8M20 19h8M20 24h5"/></symbol><symbol id="ni-chip" viewBox="0 0 48 48"><path d="M19 13V7M24 13V7M29 13V7M19 41v-6M24 41v-6M29 41v-6M13 19H7M13 24H7M13 29H7M41 19h-6M41 24h-6M41 29h-6"/><rect class="f" x="13" y="13" width="22" height="22" rx="3"/><rect class="a" x="19" y="19" width="10" height="10" rx="1.5"/></symbol><symbol id="ni-law" viewBox="0 0 48 48"><path d="M24 9v31M15 40h18M11 14h26"/><path d="M11 14l-5.5 12M11 14l5.5 12M37 14l-5.5 12M37 14l5.5 12"/><path class="f" d="M5 26a6 6 0 0 0 12 0zM31 26a6 6 0 0 0 12 0z"/><circle class="d" cx="24" cy="8" r="2.4"/></symbol><symbol id="ni-game" viewBox="0 0 48 48"><path class="f" d="M15 15h18a9 9 0 0 1 8.7 11.3l-1.7 6.4a5 5 0 0 1-8.6 1.9L28 30h-8l-3.4 4.6a5 5 0 0 1-8.6-1.9l-1.7-6.4A9 9 0 0 1 15 15z"/><path d="M15 20v6M12 23h6"/><circle class="d" cx="32" cy="21.5" r="1.8"/><circle class="d" cx="35.5" cy="25.5" r="1.8"/></symbol><symbol id="ni-music" viewBox="0 0 48 48"><path d="M18 34V12l18-4v22"/><path class="a" d="M18 18l18-4"/><circle class="f" cx="14" cy="34" r="4.5"/><circle class="f" cx="32" cy="30" r="4.5"/></symbol><symbol id="ni-markets" viewBox="0 0 48 48"><path d="M8 8v32h32"/><path class="a" d="M13 31l8-9 6 5 11-13"/><path d="M32 14h6v6"/></symbol><symbol id="ni-news" viewBox="0 0 48 48"><rect class="f" x="8" y="10" width="28" height="28" rx="3"/><path d="M36 18h4v16a4 4 0 0 1-8 0"/><path d="M14 17h16M14 23h16"/><path class="a" d="M14 29h10"/></symbol>';
/* kind: [tint, EN label, FIL label, EN caption word, FIL caption word] */
var KIND={outage:["teal","Outage","Outage","outages","mga outage"],breach:["warm","Security","Seguridad","hacks","mga hack"],deepfake:["warm","Deepfakes","Deepfake","deepfakes","mga deepfake"],music:["teal","Music","Musika","music","musika"],game:["gold","Games","Laro","games","mga laro"],law:["warm","Courts and rules","Korte at batas","new rules","mga bagong patakaran"],network:["teal","Networks","Network","networks","mga network"],phone:["teal","Apps and phones","App at phone","apps and phones","mga app at phone"],markets:["gold","Markets","Merkado","tech markets","merkado ng tech"],chip:["gold","Chips and AI","Chip at AI","chips and AI","chip at AI"],news:["slate","Tech news","Balitang tech","tech news","balitang tech"]};
var MONO={"GMA News SciTech":"GMA","Inquirer Technology":"INQ","Rappler Technology":"RAP","CNA Business & Tech":"CNA","South China Morning Post Tech":"SCMP","Rest of World":"ROW","Ars Technica":"ARS","The Verge":"VRG","TechCrunch":"TC","Wired":"WRD","MIT Technology Review (AI)":"MIT","CISA Cybersecurity Advisories":"CISA","The Record by Recorded Future":"REC","Krebs on Security":"KRB","BleepingComputer":"BLC","BBC Technology":"BBC","The Guardian Technology":"GDN","The Register":"REG","Euronews Next":"EUN","ENISA News":"ENI"};
var PAGE=8;
function render(m,A){var h=A.h,T=A.T,D=A.D||{},fil=A.fil,uiState=A.uiState;
 m.classList.add("news-page");
 var sp=document.createElement("div");sp.className="news-sprite";sp.setAttribute("aria-hidden","true");
 sp.innerHTML='<svg width="0" height="0" style="position:absolute" focusable="false"><defs>'+SPRITE+'</defs></svg>';m.appendChild(sp);
 var TABS=[["top",T("Top stories","Nangungunang balita")],["latest",T("Latest","Pinakabago")],["ai","AI"],["cyber","Cyber"],["it","IT"],["labs","AI Labs"]];
 var REG=[["all",T("All regions","Lahat ng rehiyon")],["PH",T("Philippines","Pilipinas")],["Asia",T("Asia","Asya")],["US","US"],["Europe",T("Europe","Europa")]];
 function regName(r){if(r==="Global")return "Global";for(var i=0;i<REG.length;i++)if(REG[i][0]===r)return REG[i][1];return r}
 function ms(s){var t=Date.parse(s);return isNaN(t)?0:t}
 function rel(s){var d=Date.now()-ms(s);if(d<0)d=0;var mi=Math.floor(d/60000),hr=Math.floor(d/3600000),dy=Math.floor(d/86400000);
  if(mi<1)return T("just now","ngayon lang");
  if(mi<60)return mi===1?T("1 minute ago","1 minuto na ang nakalipas"):T(mi+" minutes ago",mi+" minuto na ang nakalipas");
  if(hr<24)return hr===1?T("1 hour ago","1 oras na ang nakalipas"):T(hr+" hours ago",hr+" oras na ang nakalipas");
  return dy===1?T("1 day ago","1 araw na ang nakalipas"):T(dy+" days ago",dy+" araw na ang nakalipas")}
 function manila(s,o){var d=new Date(ms(s));o.timeZone="Asia/Manila";try{return d.toLocaleString(fil?"fil-PH":"en-PH",o)}catch(e){var p=new Date(d.getTime()+8*3600000).toISOString();return o.hour?p.slice(11,16):p.slice(0,10)}}
 var DAY={month:"short",day:"numeric",year:"numeric"};
 function phDay(t){return new Date(t+8*3600000).toISOString().slice(0,10)}
 function ext(href,text,cls){return h("a",{href:href,target:"_blank",rel:"noopener noreferrer",class:cls||""},[text,h("span",{class:"sr-only",text:T(" (opens in a new tab)"," (bubukas sa bagong tab)")})])}
 function lessonLink(id){var L=D.lessons&&D.lessons[id];if(!L)return null;return h("a",{class:"nw-a",href:"lesson.html?id="+encodeURIComponent(id)},[T("Lesson: ","Aralin: ")+(fil&&L.titleFil?L.titleFil:L.title)])}
 /* Older news.json files have no .lessons: fall back to the v32 keyword guess. */
 function guess(it){var s=(it.title+" "+(it.excerpt||"")).toLowerCase(),out=[];
  if(/phish|scam|smish|vish/.test(s))out.push("cy2");
  if(/password|passphrase|passkey/.test(s))out.push("cy1");
  if(/deepfake|hallucinat|ai mistake|ai error|ai-generated|fake image|fake video/.test(s))out.push("ai4");
  return out}
 function learnMore(it){return (Array.isArray(it.lessons)?it.lessons:guess(it)).slice(0,2).map(lessonLink).filter(Boolean)}
 function kindOf(k){return KIND[k]?k:"news"}
 function ill(k,label){k=kindOf(k);var s=h("span",{class:"ill t-"+KIND[k][0],"aria-hidden":"true"});s.innerHTML='<svg viewBox="0 0 48 48" focusable="false"><use href="#ni-'+k+'"/></svg>';if(label)s.appendChild(h("b",{text:T(KIND[k][1],KIND[k][2])}));return s}
 function mono(src){return MONO[src]||String(src||"?").replace(/^the\s+/i,"").slice(0,3).toUpperCase()}
 function and(a,w){return a.length>1?a.slice(0,-1).join(", ")+" "+w+" "+a[a.length-1]:a.join("")}

 var date=h("p",{class:"nw-date"}),updated=h("p",{class:"muted"}),today=h("div",{class:"nw-today"});
 m.appendChild(h("div",{class:"nw-mast"},[h("img",{class:"nw-map",src:"art/ph-map.svg",width:"64",height:"112",alt:T("Map of the Philippines with Pangasinan marked","Mapa ng Pilipinas na may marka sa Pangasinan")}),h("div",{class:"nw-mt"},[h("h1",{text:T("News","Balita")}),date,updated]),today]));
 var notice=h("div",{class:"news-notices",role:"status","aria-live":"polite"});m.appendChild(notice);
 m.appendChild(h("aside",{class:"nw-check","aria-label":T("Check it","Suriin")},[h("p",{},[h("strong",{text:T("Check it before you share:","Suriin bago mag-share:")})," "+T("Who wrote it? When? Can you find it in a second source?","Sino ang sumulat? Kailan? May iba pa bang source na nagsasabi nito?")]),h("a",{class:"nw-pill",href:"sim.html?id=factcheck",text:T("Try the fact-check simulation","Subukan ang fact-check simulation")})]));
 var body=h("div",{class:"news-body"},[h("p",{class:"boot-msg",role:"status"},[h("span",{class:"boot-dot","aria-hidden":"true"}),T("Loading news…","Naglo-load ang balita…")]),h("div",{class:"nw-front","aria-hidden":"true"},[150,14,14].map(function(x,i){return h("i",{style:"display:block;margin:12px 0;border-radius:8px;background:var(--h);height:"+x+"px;width:"+(i>1?60:100)+"%"})}))]);
 m.appendChild(body);
 var foot=h("section",{class:"nw-how","aria-labelledby":"nw-how-h"});m.appendChild(foot);

 var st=uiState(),region=st.newsRegion||"all",want=(location.hash||"").slice(1),cur=0,uid=0;TABS.forEach(function(t,i){if(t[0]===want)cur=i});
 function note(cls,text){notice.appendChild(h("p",{class:"news-note "+cls,text:text}))}
 function inRegion(it){if(region==="all")return true;if(region==="PH")return it.phStory===true||it.region==="PH";return it.region===region}
 function drawToday(ranked){today.innerHTML="";var ks=[];
  ranked.forEach(function(it){var k=kindOf(it.kind);if(k!=="news"&&ks.indexOf(k)<0&&ks.length<4)ks.push(k)});
  if(!ks.length)return;
  today.appendChild(h("div",{class:"nw-tiles","aria-hidden":"true"},ks.map(function(k){return ill(k)})));
  today.appendChild(h("p",{},[h("b",{text:T("Today: ","Ngayon: ")}),and(ks.map(function(k){return T(KIND[k][3],KIND[k][4])}),T("and","at"))+"."]))}

 function digest(N){var G=Array.isArray(N.digest)?N.digest:[];if(!G.length||phDay(ms(N.generated))!==phDay(Date.now()))return null;
  var by={};(N.items||[]).forEach(function(i){by[i.id]=i});
  var rows=G.filter(function(g){return g&&by[g.id]&&g.what&&g.why}).slice(0,10);if(!rows.length)return null;
  return h("details",{class:"news-summary"},[h("summary",{text:T("Today in two minutes","Ngayong araw, sa loob ng dalawang minuto")}),h("ol",{},rows.map(function(g){var it=by[g.id];
   return h("li",{},[h("p",{},[h("strong",{text:g.what})]),h("p",{class:"muted",text:T("Why it matters: ","Bakit ito mahalaga: ")+g.why}),ext(it.link,it.title,"nw-a")])}))])}

 function draw(N,fromCache){body.innerHTML="";notice.innerHTML="";
  if(!N){updated.textContent="";
   if(fromCache==="offline")note("is-offline",T("You're offline. Open this page once with internet to get the news.","Offline ka. Buksan ang page na ito nang may internet minsan para makuha ang balita."));
   else note("is-empty",T("News isn't ready yet. Check back tomorrow morning.","Wala pang balita. Bumalik bukas ng umaga."));
   return}
  date.textContent=manila(N.generated,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  var tm=manila(N.generated,{hour:"numeric",minute:"2-digit"});
  updated.textContent=T("Updated "+tm+" PH time · refreshes every morning","In-update "+tm+" oras sa PH · nire-refresh tuwing umaga");
  if(N.paused){note("is-paused",T("News is paused by your teacher.","Naka-pause ng guro mo ang balita."));drawFoot(N);return}
  if(fromCache==="offline")note("is-offline",T("You're offline. Showing news from "+manila(N.generated,DAY)+".","Offline ka. Ipinapakita ang balita mula "+manila(N.generated,DAY)+"."));
  if(Date.now()-ms(N.generated)>48*3600000)note("is-stale",T("News didn't refresh today.","Hindi nag-refresh ang balita ngayon."));
  var items=(N.items||[]).slice().sort(function(a,b){return ms(b.published)-ms(a.published)});
  var ranked=items.slice().sort(function(a,b){return (+b.score||0)-(+a.score||0)||ms(b.published)-ms(a.published)});
  drawToday(ranked);
  var bar=h("div",{class:"cr-tabs news-tabs",role:"tablist","aria-label":T("News sections","Mga seksyon ng balita")}),btns=[],panels=[];
  var regSel=h("select",{id:"nw-region",class:"news-select",onchange:function(){region=regSel.value;uiState({newsRegion:region});fill()}},REG.map(function(r){var o=h("option",{value:r[0],text:r[1]});if(r[0]===region)o.selected=true;return o}));
  var chips=h("div",{class:"news-region"},[h("label",{for:"nw-region",text:T("Region","Rehiyon")}),regSel]);
  TABS.forEach(function(t,i){var b=h("button",{type:"button",class:"cr-tab",role:"tab",id:"nwt-"+t[0],"aria-controls":"nwp-"+t[0],"aria-selected":"false",tabindex:"-1",text:t[1],onclick:function(){sel(i,false,true)}});
   var p=h("div",{class:"cr-panel news-panel",role:"tabpanel",id:"nwp-"+t[0],"aria-labelledby":"nwt-"+t[0],tabindex:"0",hidden:"hidden"});btns.push(b);panels.push(p);bar.appendChild(b)});
  bar.addEventListener("keydown",function(e){var n=btns.length,i=cur;if(e.key==="ArrowRight")i=(cur+1)%n;else if(e.key==="ArrowLeft")i=(cur-1+n)%n;else if(e.key==="Home")i=0;else if(e.key==="End")i=n-1;else return;e.preventDefault();e.stopPropagation();sel(i,true,true)});
  var dg=digest(N);if(dg)body.appendChild(dg);
  body.appendChild(h("div",{class:"nw-ctl"},[bar,chips]));
  body.appendChild(h("p",{class:"nw-note news-tip",role:"note",text:"ⓘ "+T("Tapping a story opens the news site and uses data.","Kapag pinindot ang balita, bubuksan ang news site at gagamit ng data.")}));
  panels.forEach(function(p){body.appendChild(p)});
  function more(it){var M=Array.isArray(it.more)?it.more:[];if(!M.length)return [];var id="nwm-"+(uid++),n=M.length;
   var list=h("ul",{id:id,hidden:"hidden"},M.map(function(x){return h("li",{},[ext(x.link,x.title,"nw-a"),h("span",{class:"muted",text:" "+x.source+" · "+rel(x.published)})])}));
   function lab(o){return o?T("Hide the other "+n,"Itago ang "+n+" pa"):n===1?T("1 more story on this","1 pang balita tungkol dito"):T(n+" more stories on this",n+" pang balita tungkol dito")}
   var b=h("button",{type:"button",class:"nw-a news-more-btn","aria-expanded":"false","aria-controls":id,text:lab(false),onclick:function(){var o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",o?"true":"false");b.textContent=lab(o);if(o)list.removeAttribute("hidden");else list.setAttribute("hidden","hidden")}});
   return [b,list]}
  function card(it,tier){var meta=[h("span",{class:"nw-mono","aria-hidden":"true",text:mono(it.source)}),h("span",{text:it.source}),h("span",{text:rel(it.published)})];
   if(it.phStory===true)meta.push(h("span",{class:"news-ph",text:T("Philippines","Pilipinas")}));
   var kids=[h("h3",{class:"nw-t"},[ext(it.link,it.title)]),h("p",{class:"nw-m muted"},meta)];
   if(it.excerpt&&tier!=="brief")kids.push(h("p",{class:"nw-x",text:it.excerpt}));
   var acts=(tier==="brief"?[]:learnMore(it)),mo=more(it);
   if(acts.length||mo.length)kids.push(h("div",{},acts.concat(mo[0]?[mo[0]]:[])));
   if(mo[1])kids.push(mo[1]);
   return h("li",{class:"news-item nw-"+tier},[ill(it.kind,tier==="lead"),h("div",{class:"nw-txt"},kids)])}
  function fill(){var t=TABS[cur][0],p=panels[cur];p.innerHTML="";chips.hidden=t==="labs";
   if(t==="labs")return labs(p);
   var list=(t==="top"?ranked:items).filter(function(it){return (t==="top"||t==="latest"||(it.topics||[]).indexOf(t)>=0)&&inRegion(it)});
   if(!list.length){p.appendChild(h("p",{class:"news-note is-empty",text:T("No stories for this filter yet.","Wala pang balita para sa filter na ito.")}));return}
   var ul=h("ul",{class:"nw-front"}),shown=0,lead=t==="latest"?T("Newest first","Pinakabago muna"):T("Ranked for Red Arrow students","Inayos para sa mga estudyante ng Red Arrow");
   var count=h("p",{class:"nw-note",role:"status","aria-live":"polite"});
   var btn=h("button",{type:"button",class:"nw-pill news-page-btn",onclick:function(){page(true)}});
   p.appendChild(count);p.appendChild(ul);p.appendChild(h("div",{class:"nw-more"},[btn]));
   function page(focus){var start=shown,end=Math.min(list.length,shown+PAGE),first=null;
    for(var i=start;i<end;i++){var c=card(list[i],i===0?"lead":i<3?"mid":"brief");if(!first)first=c;ul.appendChild(c)}
    shown=end;var left=list.length-shown;
    count.textContent=lead+". "+T("Showing "+shown+" of "+list.length+" stories.","Ipinapakita ang "+shown+" sa "+list.length+" balita.");
    btn.textContent=T("Show "+Math.min(PAGE,left)+" more ("+left+" left)","Ipakita ang "+Math.min(PAGE,left)+" pa ("+left+" natitira)");btn.hidden=left<=0;
    if(focus&&first){var a=first.querySelector(".nw-t a");if(a)a.focus()}}
   page(false)}
  function labs(p){var L=N.labs||[];
   p.appendChild(h("p",{class:"nw-box news-labs-note",role:"note"},[h("strong",{text:T("Company announcements, not independent news.","Anunsyo ng kompanya, hindi independent na balita.")})," "+T("AI Labs shows each company's own posts, not an endorsement. Check them like any other source.","Ipinapakita ng AI Labs ang sariling post ng bawat kompanya, hindi rekomendasyon. Suriin ito tulad ng ibang source.")]));
   if(!L.length){p.appendChild(h("p",{class:"news-note is-empty",text:T("No stories for this filter yet.","Wala pang balita para sa filter na ito.")}));return}
   p.appendChild(h("ul",{class:"nw-front nw-labs"},L.map(function(l){var u=l.updates||[];
    var kids=[h("h3",{class:"nw-t"},[ext(l.home,l.name)])];
    if(l.status==="error")kids.push(h("p",{class:"news-note is-stale",text:T("Couldn't check today.","Hindi ma-check ngayon.")}));
    kids.push(h("p",{class:"nw-m muted",text:(u.length?T("Last update: "+rel(u[0].published),"Huling update: "+rel(u[0].published)):T("Last update: none yet","Huling update: wala pa"))+" · "+T("In the news this week: "+(l.mentions||0)+((l.mentions===1)?" story":" stories"),"Nasa balita ngayong linggo: "+(l.mentions||0)+" balita")}));
    if(u.length)kids.push(h("ul",{class:"news-lab-posts"},u.slice(0,3).map(function(x){return h("li",{},[ext(x.link,x.title,"nw-a"),h("span",{class:"muted",text:" "+manila(x.published,DAY)})])})));
    return h("li",{class:"news-item news-lab"},[h("div",{class:"nw-txt"},kids)])})))}
  function sel(i,focus,user){btns.forEach(function(b,j){var on=j===i;b.setAttribute("aria-selected",on?"true":"false");b.setAttribute("tabindex",on?"0":"-1");if(on)panels[j].removeAttribute("hidden");else panels[j].setAttribute("hidden","hidden")});cur=i;fill();if(focus)btns[i].focus();if(user)try{history.replaceState(null,"","#"+TABS[i][0])}catch(e){}}
  sel(cur,false);drawFoot(N)}
 function drawFoot(N){foot.innerHTML="";
  foot.appendChild(h("h2",{id:"nw-how-h",text:T("How these stories are picked","Paano pinipili ang mga balitang ito")}));
  foot.appendChild(h("p",{text:T("A script collects them every morning from these sources, groups stories about the same event and puts Philippine and lesson-related stories first. A person does not review each story. Opening a story uses mobile data.","Kinukuha ito ng isang script tuwing umaga mula sa mga source na ito, pinagsasama ang mga balita tungkol sa iisang pangyayari, at inuuna ang mga balitang tungkol sa Pilipinas at sa mga aralin. Hindi bawat balita ay sinusuri ng tao. Gumagamit ng mobile data ang pagbukas ng balita.")}));
  foot.appendChild(h("p",{class:"news-report",text:T("See a mistake, or a story that isn't right for school? Tell your teacher the headline. You don't need to share your name or any personal details.","May nakitang mali, o balitang hindi angkop sa paaralan? Sabihin sa guro mo ang headline. Hindi mo kailangang ibigay ang pangalan mo o anumang personal na detalye.")}));
  var S=(N&&N.sources)||[];if(S.length)foot.appendChild(h("details",{},[h("summary",{text:T("Sources ("+S.length+")","Mga source ("+S.length+")")}),h("ul",{class:"news-sources"},S.map(function(s){return h("li",{},[ext(s.home,s.name,"nw-a"),h("span",{class:"muted",text:regName(s.region)})])}))]))}

 function load(){var off=typeof navigator!=="undefined"&&navigator.onLine===false;
  fetch("news.json",{cache:"no-cache"}).then(function(r){var fromCache=(r.headers.get("x-ra-offline")==="1"||off)?"offline":"";if(!r.ok){if(fromCache)off=true;throw new Error("HTTP "+r.status)}return r.json().then(function(j){return [j,fromCache]})})
  .then(function(x){var j=x[0];draw(j&&j.version===1?j:null,x[1])})
  .catch(function(){draw(null,off?"offline":"")})}
 load();
}
if(typeof window.RA2NewsWait==="function"){var w=window.RA2NewsWait;window.RA2NewsWait=null;w(render)}else window.RA2News=render;
})();
