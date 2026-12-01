/* Red Arrow Hub: News page (news.html only). Loaded after v2.js; v2.js passes in its helpers.
   Reads only the same-origin news.json that the daily GitHub Action writes. No images, no favicons,
   no requests to news sites until a student taps a story. Filipino strings are drafts for teacher review.
   v33: ranked Top stories + Latest, three card sizes, 8 stories per page, story groups (.more), icons by it.kind,
   Philippines filter by phStory, lesson links from it.lessons, AI Labs note, optional "Today in two minutes". */
(function(){
var SPRITE='<symbol id="ni-breach" viewBox="0 0 48 48"><path d="M16 22v-6a8 8 0 0 1 15.4-3"/><rect class="f" x="10" y="22" width="28" height="20" rx="4"/><path d="M24 29v5"/><path class="a" d="M31 22l-3 6 4 3-3 6"/></symbol><symbol id="ni-deepfake" viewBox="0 0 48 48"><path d="M8 16v-6a2 2 0 0 1 2-2h6M32 8h6a2 2 0 0 1 2 2v6M40 32v6a2 2 0 0 1-2 2h-6M16 40h-6a2 2 0 0 1-2-2v-6"/><circle class="f" cx="24" cy="20" r="6.5"/><path class="f" d="M13.5 36c2-5.5 6-7.5 10.5-7.5s8.5 2 10.5 7.5"/><path class="a" d="M5 24h38" stroke-dasharray="3 3.5"/></symbol><symbol id="ni-outage" viewBox="0 0 48 48"><path class="f" d="M15 35h19a7 7 0 0 0 1.2-13.9A10 10 0 0 0 16 19.5 7.7 7.7 0 0 0 15 35z"/><path class="a" d="M10 10l28 28"/></symbol><symbol id="ni-network" viewBox="0 0 48 48"><path d="M18 43l6-23 6 23M20.5 35h7"/><circle class="f" cx="24" cy="17" r="3.2"/><path d="M16.5 10a10.5 10.5 0 0 0 0 14M31.5 10a10.5 10.5 0 0 1 0 14"/><path class="a" d="M11 5.5a17 17 0 0 0 0 23M37 5.5a17 17 0 0 1 0 23"/></symbol><symbol id="ni-phone" viewBox="0 0 48 48"><rect class="f" x="15" y="6" width="18" height="36" rx="4"/><path d="M21.5 37h5"/><path class="a" d="M20 14h8M20 19h8M20 24h5"/></symbol><symbol id="ni-chip" viewBox="0 0 48 48"><path d="M19 13V7M24 13V7M29 13V7M19 41v-6M24 41v-6M29 41v-6M13 19H7M13 24H7M13 29H7M41 19h-6M41 24h-6M41 29h-6"/><rect class="f" x="13" y="13" width="22" height="22" rx="3"/><rect class="a" x="19" y="19" width="10" height="10" rx="1.5"/></symbol><symbol id="ni-law" viewBox="0 0 48 48"><path d="M24 9v31M15 40h18M11 14h26"/><path d="M11 14l-5.5 12M11 14l5.5 12M37 14l-5.5 12M37 14l5.5 12"/><path class="f" d="M5 26a6 6 0 0 0 12 0zM31 26a6 6 0 0 0 12 0z"/><circle class="d" cx="24" cy="8" r="2.4"/></symbol><symbol id="ni-game" viewBox="0 0 48 48"><path class="f" d="M15 15h18a9 9 0 0 1 8.7 11.3l-1.7 6.4a5 5 0 0 1-8.6 1.9L28 30h-8l-3.4 4.6a5 5 0 0 1-8.6-1.9l-1.7-6.4A9 9 0 0 1 15 15z"/><path d="M15 20v6M12 23h6"/><circle class="d" cx="32" cy="21.5" r="1.8"/><circle class="d" cx="35.5" cy="25.5" r="1.8"/></symbol><symbol id="ni-music" viewBox="0 0 48 48"><path d="M18 34V12l18-4v22"/><path class="a" d="M18 18l18-4"/><circle class="f" cx="14" cy="34" r="4.5"/><circle class="f" cx="32" cy="30" r="4.5"/></symbol><symbol id="ni-markets" viewBox="0 0 48 48"><path d="M8 8v32h32"/><path class="a" d="M13 31l8-9 6 5 11-13"/><path d="M32 14h6v6"/></symbol><symbol id="ni-news" viewBox="0 0 48 48"><rect class="f" x="8" y="10" width="28" height="28" rx="3"/><path d="M36 18h4v16a4 4 0 0 1-8 0"/><path d="M14 17h16M14 23h16"/><path class="a" d="M14 29h10"/></symbol>';
var KINDS=["breach","deepfake","outage","network","phone","chip","law","game","music","markets","news"],PAGE=8;
function render(m,A){var h=A.h,T=A.T,D=A.D||{},fil=A.fil,uiState=A.uiState;
 m.classList.add("news-page");
 var sp=document.createElement("div");sp.className="news-sprite";sp.setAttribute("aria-hidden","true");
 sp.innerHTML='<svg width="0" height="0" style="position:absolute" focusable="false"><defs>'+SPRITE+'</defs></svg>';m.appendChild(sp);
 var TABS=[["top",T("Top stories","Nangungunang balita")],["latest",T("Latest","Pinakabago")],["ai","AI"],["cyber","Cyber"],["it","IT"],["labs","AI Labs"]];
 var REG=[["all",T("All","Lahat")],["PH",T("Philippines","Pilipinas")],["Asia",T("Asia","Asya")],["US","US"],["Europe",T("Europe","Europa")]];
 function regName(r){if(r==="Global")return "Global";for(var i=0;i<REG.length;i++)if(REG[i][0]===r)return REG[i][1];return r}
 var TOP={ai:"AI",cyber:"Cyber",it:"IT"};
 function ms(s){var t=Date.parse(s);return isNaN(t)?0:t}
 function rel(s){var d=Date.now()-ms(s);if(d<0)d=0;var mi=Math.floor(d/60000),hr=Math.floor(d/3600000),dy=Math.floor(d/86400000);
  if(mi<1)return T("just now","ngayon lang");
  if(mi<60)return mi===1?T("1 minute ago","1 minuto na ang nakalipas"):T(mi+" minutes ago",mi+" minuto na ang nakalipas");
  if(hr<24)return hr===1?T("1 hour ago","1 oras na ang nakalipas"):T(hr+" hours ago",hr+" oras na ang nakalipas");
  return dy===1?T("1 day ago","1 araw na ang nakalipas"):T(dy+" days ago",dy+" araw na ang nakalipas")}
 function manila(s,withTime){var d=new Date(ms(s));try{var o={timeZone:"Asia/Manila",month:"short",day:"numeric",year:"numeric"};if(withTime){o.hour="numeric";o.minute="2-digit"}return d.toLocaleString(fil?"fil-PH":"en-PH",o)}catch(e){var p=new Date(d.getTime()+8*3600000);return p.toISOString().slice(0,10)+(withTime?" "+p.toISOString().slice(11,16):"")}}
 function phDay(t){return new Date(t+8*3600000).toISOString().slice(0,10)}
 function ext(href,text,cls){return h("a",{href:href,target:"_blank",rel:"noopener noreferrer",class:cls||""},[text,h("span",{class:"sr-only",text:T(" (opens in a new tab)"," (bubukas sa bagong tab)")})])}
 function lessonLink(id){var L=D.lessons&&D.lessons[id];if(!L)return null;return h("a",{class:"news-learn",href:"lesson.html?id="+encodeURIComponent(id)},[T("Learn more: ","Matuto pa: ")+(fil&&L.titleFil?L.titleFil:L.title)])}
 /* Older news.json files have no .lessons: fall back to the v32 keyword guess. */
 function guess(it){var s=(it.title+" "+(it.excerpt||"")).toLowerCase(),out=[];
  if(/phish|scam|smish|vish/.test(s))out.push("cy2");
  if(/password|passphrase|passkey/.test(s))out.push("cy1");
  if(/deepfake|hallucinat|ai mistake|ai error|ai-generated|fake image|fake video/.test(s))out.push("ai4");
  return out}
 function learnMore(it){return (Array.isArray(it.lessons)?it.lessons:guess(it)).slice(0,2).map(lessonLink).filter(Boolean)}
 function ill(k){var s=h("span",{class:"news-ill","aria-hidden":"true"});if(KINDS.indexOf(k)<0)k="news";s.innerHTML='<svg viewBox="0 0 48 48" focusable="false"><use href="#ni-'+k+'"/></svg>';return s}
 function mono(src){var w=String(src||"").split(/\s+/).filter(function(x){return x&&!/^(the|of|on|by|&)$/i.test(x)});return (w[0]||"?").charAt(0).toUpperCase()}
 function skel(){return h("div",{class:"news-skel","aria-hidden":"true"},[h("i",{class:"b"}),h("i"),h("i",{class:"s"}),h("i"),h("i",{class:"s"})])}

 m.appendChild(h("p",{class:"kicker",text:T("Daily tech news","Balitang tech araw-araw")}));
 m.appendChild(h("h1",{class:"page-title",text:T("News","Balita")}));
 var updated=h("p",{class:"news-updated muted"});m.appendChild(updated);
 var notice=h("div",{class:"news-notices",role:"status","aria-live":"polite"});m.appendChild(notice);
 m.appendChild(h("p",{class:"news-tip",role:"note"},[h("span",{"aria-hidden":"true",class:"news-tip-ic",text:"ⓘ"}),T("Tapping a story opens the news site and uses data.","Kapag pinindot ang balita, bubuksan ang news site at gagamit ng data.")]));
 var check=h("aside",{class:"news-check","aria-label":T("Check it","Suriin")},[h("strong",{text:T("Check it","Suriin")}),h("p",{text:T("Before you share: Who wrote it? When? Can you find it in a second source?","Bago mag-share: Sino ang sumulat? Kailan? May iba pa bang source na nagsasabi nito?")}),h("a",{class:"btn btn-outline news-check-link",href:"sim.html?id=factcheck",text:T("Try the fact-check simulation","Subukan ang fact-check simulation")})]);
 var body=h("div",{class:"news-body"},[h("p",{class:"boot-msg",role:"status"},[h("span",{class:"boot-dot","aria-hidden":"true"}),T("Loading news…","Naglo-load ang balita…")]),skel()]);
 m.appendChild(body);m.appendChild(check);
 var foot=h("section",{class:"news-foot","aria-label":T("How we pick stories","Paano pinipili ang balita")});m.appendChild(foot);

 var st=uiState(),region=st.newsRegion||"all",want=(location.hash||"").slice(1),cur=0,uid=0;TABS.forEach(function(t,i){if(t[0]===want)cur=i});
 function note(cls,text){notice.appendChild(h("p",{class:"news-note "+cls,text:text}))}
 function inRegion(it){if(region==="all")return true;if(region==="PH")return it.phStory===true||it.region==="PH";return it.region===region}

 function digest(N){var G=Array.isArray(N.digest)?N.digest:[];if(!G.length||phDay(ms(N.generated))!==phDay(Date.now()))return null;
  var by={};(N.items||[]).forEach(function(i){by[i.id]=i});
  var rows=G.filter(function(g){return g&&by[g.id]&&g.what&&g.why}).slice(0,10);if(!rows.length)return null;
  return h("details",{class:"news-summary"},[h("summary",{text:T("Today in two minutes","Ngayong araw, sa loob ng dalawang minuto")}),h("ol",{},rows.map(function(g){var it=by[g.id];
   return h("li",{},[h("p",{},[h("strong",{text:g.what})]),h("p",{class:"muted",text:T("Why it matters: ","Bakit ito mahalaga: ")+g.why}),ext(it.link,it.title)])}))])}

 function draw(N,fromCache){body.innerHTML="";notice.innerHTML="";
  if(!N){updated.textContent="";
   if(fromCache==="offline")note("is-offline",T("You're offline. Open this page once with internet to get the news.","Offline ka. Buksan ang page na ito nang may internet minsan para makuha ang balita."));
   else note("is-empty",T("News isn't ready yet. Check back tomorrow morning.","Wala pang balita. Bumalik bukas ng umaga."));
   return}
  updated.textContent=T("Updated "+manila(N.generated,true)+" PH time · refreshes every morning","In-update "+manila(N.generated,true)+" oras sa PH · nire-refresh tuwing umaga");
  if(N.paused){note("is-paused",T("News is paused by your teacher.","Naka-pause ng guro mo ang balita."));drawFoot(N);return}
  if(fromCache==="offline")note("is-offline",T("You're offline. Showing news from "+manila(N.generated,false)+".","Offline ka. Ipinapakita ang balita mula "+manila(N.generated,false)+"."));
  if(Date.now()-ms(N.generated)>48*3600000)note("is-stale",T("News didn't refresh today.","Hindi nag-refresh ang balita ngayon."));
  var items=(N.items||[]).slice().sort(function(a,b){return ms(b.published)-ms(a.published)});
  var ranked=items.slice().sort(function(a,b){return (+b.score||0)-(+a.score||0)||ms(b.published)-ms(a.published)});
  var bar=h("div",{class:"cr-tabs news-tabs",role:"tablist","aria-label":T("News sections","Mga seksyon ng balita")}),btns=[],panels=[];
  /* v27: one compact Region dropdown instead of a second chip row */
  var regSel=h("select",{id:"nw-region",class:"news-select",onchange:function(){region=regSel.value;uiState({newsRegion:region});fill()}},REG.map(function(r){var o=h("option",{value:r[0],text:r[1]});if(r[0]===region)o.selected=true;return o}));
  var chips=h("div",{class:"news-chips news-region"},[h("label",{for:"nw-region",text:T("Region","Rehiyon")}),regSel]);
  TABS.forEach(function(t,i){var b=h("button",{type:"button",class:"cr-tab",role:"tab",id:"nwt-"+t[0],"aria-controls":"nwp-"+t[0],"aria-selected":"false",tabindex:"-1",text:t[1],onclick:function(){sel(i,false,true)}});
   var p=h("div",{class:"cr-panel news-panel",role:"tabpanel",id:"nwp-"+t[0],"aria-labelledby":"nwt-"+t[0],tabindex:"0",hidden:"hidden"});btns.push(b);panels.push(p);bar.appendChild(b)});
  bar.addEventListener("keydown",function(e){var n=btns.length,i=cur;if(e.key==="ArrowRight")i=(cur+1)%n;else if(e.key==="ArrowLeft")i=(cur-1+n)%n;else if(e.key==="Home")i=0;else if(e.key==="End")i=n-1;else return;e.preventDefault();e.stopPropagation();sel(i,true,true)});
  var dg=digest(N);if(dg)body.appendChild(dg);
  body.appendChild(bar);body.appendChild(chips);panels.forEach(function(p){body.appendChild(p)});
  function more(it){var M=Array.isArray(it.more)?it.more:[];if(!M.length)return null;var id="nwm-"+(uid++),n=M.length;
   var list=h("ul",{id:id,hidden:"hidden"},M.map(function(x){return h("li",{},[ext(x.link,x.title),h("span",{class:"muted news-lab-date",text:x.source+" · "+rel(x.published)})])}));
   var b=h("button",{type:"button",class:"news-more-btn","aria-expanded":"false","aria-controls":id,text:n===1?T("1 more source has this story","1 pang source ang may balitang ito"):T(n+" more sources have this story",n+" pang source ang may balitang ito"),onclick:function(){var o=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",o?"false":"true");if(o)list.setAttribute("hidden","hidden");else list.removeAttribute("hidden")}});
   return h("div",{class:"news-more"},[b,list])}
  function card(it,tier){var meta=[h("span",{class:"news-mono","aria-hidden":"true",text:mono(it.source)}),h("span",{text:[it.source,regName(it.region),rel(it.published)].join(" · ")})];
   if(it.phStory===true)meta.push(h("span",{class:"news-ph",text:T("Philippines","Pilipinas")}));
   var kids=[h("h3",{class:"news-title"},[ext(it.link,it.title)]),h("p",{class:"news-meta muted"},meta)];
   if(it.excerpt&&tier!=="brief")kids.push(h("p",{class:"news-ex",text:it.excerpt}));
   if(it.topics&&it.topics.length)kids.push(h("p",{class:"news-pills","aria-label":T("Topics","Mga paksa")},it.topics.map(function(x){return h("span",{class:"cr-chip news-pill",text:TOP[x]||x})})));
   var lm=learnMore(it);if(lm.length)kids.push(h("p",{class:"news-learns"},lm));
   var mo=more(it);if(mo)kids.push(mo);
   return h("li",{class:"card news-item is-"+tier},[ill(it.kind),h("div",{class:"news-txt"},kids)])}
  function fill(){var t=TABS[cur][0],p=panels[cur];p.innerHTML="";chips.hidden=t==="labs";
   if(t==="labs")return labs(p);
   var list=(t==="top"?ranked:items).filter(function(it){return (t==="top"||t==="latest"||(it.topics||[]).indexOf(t)>=0)&&inRegion(it)});
   if(!list.length){p.appendChild(h("p",{class:"news-note is-empty",text:T("No stories for this filter yet.","Wala pang balita para sa filter na ito.")}));return}
   var ul=h("ul",{class:"news-list"}),shown=0;
   var count=h("p",{class:"muted",role:"status","aria-live":"polite"});
   var btn=h("button",{type:"button",class:"news-page-btn",onclick:function(){page(true)}});
   p.appendChild(ul);p.appendChild(h("div",{class:"news-page-nav"},[count,btn]));
   function page(focus){var start=shown,end=Math.min(list.length,shown+PAGE),first=null;
    for(var i=start;i<end;i++){var c=card(list[i],i===0?"lead":i<4?"mid":"brief");if(!first)first=c;ul.appendChild(c)}
    shown=end;count.textContent=T("Showing "+shown+" of "+list.length+" stories","Ipinapakita ang "+shown+" sa "+list.length+" balita");
    var left=Math.min(PAGE,list.length-shown);btn.textContent=T("Show "+left+" more","Ipakita ang "+left+" pa");btn.hidden=shown>=list.length;
    if(focus&&first){var a=first.querySelector(".news-title a");if(a)a.focus()}}
   page(false)}
  function labs(p){var L=N.labs||[];
   p.appendChild(h("p",{class:"news-labs-note",role:"note",text:T("AI Labs shows each company's own announcements. They are not independent news and not an endorsement. Check them like any other source.","Ipinapakita ng AI Labs ang sariling anunsyo ng bawat kompanya. Hindi ito independent na balita at hindi rekomendasyon. Suriin ito tulad ng ibang source.")}));
   if(!L.length){p.appendChild(h("p",{class:"news-note is-empty",text:T("No stories for this filter yet.","Wala pang balita para sa filter na ito.")}));return}
   p.appendChild(h("p",{class:"muted",text:T("Each lab's latest posts from its own official newsroom.","Pinakabagong post ng bawat lab mula sa sarili nitong opisyal na newsroom.")}));
   p.appendChild(h("ul",{class:"news-list news-labs"},L.map(function(l){var u=l.updates||[];
    var kids=[h("h3",{class:"news-title"},[ext(l.home,l.name)])];
    if(l.status==="error")kids.push(h("p",{class:"news-note is-stale",text:T("Couldn't check today.","Hindi ma-check ngayon.")}));
    kids.push(h("p",{class:"news-meta muted",text:u.length?T("Last update: "+rel(u[0].published),"Huling update: "+rel(u[0].published)):T("Last update: none yet","Huling update: wala pa")}));
    if(u.length)kids.push(h("ul",{class:"news-lab-posts"},u.slice(0,3).map(function(x){return h("li",{},[ext(x.link,x.title),h("span",{class:"muted news-lab-date",text:manila(x.published,false)})])})));
    kids.push(h("p",{class:"news-mentions",text:T("In the news this week: "+(l.mentions||0)+((l.mentions===1)?" story":" stories"),"Nasa balita ngayong linggo: "+(l.mentions||0)+" balita")}));
    return h("li",{class:"card news-item news-lab"},kids)})))}
  function sel(i,focus,user){btns.forEach(function(b,j){var on=j===i;b.setAttribute("aria-selected",on?"true":"false");b.setAttribute("tabindex",on?"0":"-1");if(on)panels[j].removeAttribute("hidden");else panels[j].setAttribute("hidden","hidden")});cur=i;fill();if(!focus&&!user)try{bar.scrollLeft=Math.max(0,btns[i].offsetLeft-bar.offsetLeft-16)}catch(e){}if(focus)btns[i].focus();if(btns[i].scrollIntoView&&focus)btns[i].scrollIntoView({block:"nearest",inline:"nearest"});if(user)try{history.replaceState(null,"","#"+TABS[i][0])}catch(e){}}
  sel(cur,false);drawFoot(N)}
 function drawFoot(N){foot.innerHTML="";
  foot.appendChild(h("p",{text:T("How we pick stories: automatically, every morning, from these sources. A person does not review each story.","Paano pinipili ang balita: awtomatiko, tuwing umaga, mula sa mga source na ito. Hindi bawat balita ay sinusuri ng tao.")}));
  foot.appendChild(h("p",{class:"news-report",text:T("See a mistake, or a story that isn't right for school? Tell your teacher the headline. You don't need to share your name or any personal details.","May nakitang mali, o balitang hindi angkop sa paaralan? Sabihin sa guro mo ang headline. Hindi mo kailangang ibigay ang pangalan mo o anumang personal na detalye.")}));
  var S=(N&&N.sources)||[];if(S.length)foot.appendChild(h("ul",{class:"news-sources"},S.map(function(s){return h("li",{},[ext(s.home,s.name),h("span",{class:"muted",text:" · "+regName(s.region)})])})))}

 function load(){var off=typeof navigator!=="undefined"&&navigator.onLine===false;
  fetch("news.json",{cache:"no-cache"}).then(function(r){var fromCache=(r.headers.get("x-ra-offline")==="1"||off)?"offline":"";if(!r.ok){if(fromCache)off=true;throw new Error("HTTP "+r.status)}return r.json().then(function(j){return [j,fromCache]})})
  .then(function(x){var j=x[0];draw(j&&j.version===1?j:null,x[1])})
  .catch(function(){draw(null,off?"offline":"")})}
 load();
}
if(typeof window.RA2NewsWait==="function"){var w=window.RA2NewsWait;window.RA2NewsWait=null;w(render)}else window.RA2News=render;
})();
