/* Red Arrow Hub v36: Careers page shell (careers.html only). Data: careers.js (RA2Careers). Tabs load on demand:
   careers-path.js, careers-jobs.js, careers-resume.js, careers-interview.js (all precached by sw.js, so they work offline).
   Nothing here is sent anywhere. FIL: DRAFT (NATIVE-SPEAKER-REVIEW A27). */
(function(){
function page(m,A){var h=A.h,T=A.T,fil=A.fil,C=window.RA2Careers;m.classList.add("careers-page");
 m.appendChild(h("h1",{class:"page-title",text:T("Careers","Karera")}));
 if(!C){m.appendChild(h("p",{class:"muted",text:T("Careers info didn't load. Check your connection and open this page again.","Hindi nag-load ang impormasyon sa karera. Tingnan ang koneksyon at buksan ulit ang page.")}));return}
 function L(x){return Array.isArray(x)?T(x[0],x[1]):x}
 var MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
 function day(s){var d=s.split("-");return T(MO[d[1]-1]+" "+(+d[2])+", "+d[0],(+d[2])+" "+MO[d[1]-1]+" "+d[0])}
 function dom(u){return u.replace(/^https?:\/\/(www\.)?/,"").split("/")[0]}
 function link(u,label){var d=dom(u);return h("a",{class:"btn btn-outline cr-link",href:u,target:"_blank",rel:"noopener noreferrer","aria-label":(label||T("Open ","Buksan ang ")+d)+T(" (opens in a new tab)"," (bubukas sa bagong tab)")},[h("span",{text:label||T("Open ","Buksan ")+d}),h("span",{"aria-hidden":"true",text:" ↗"})])}
 function badge(t,c){return h("span",{class:"cr-b"+(c?" "+c:""),text:t})}
 function more(t){var i=t.search(/[.!?](\s|$)/),a=i>0&&i<t.length-2?t.slice(0,i+1):t,b=t.slice(a.length).trim(),p=h("p",{text:a});if(!b)return [p];
  var x=h("span",{class:"cr-more",hidden:"hidden",text:" "+b});p.appendChild(x);var btn=h("button",{type:"button",class:"cr-mbtn","aria-expanded":"false",text:T("More","Higit pa"),onclick:function(){var o=x.hidden;x.hidden=!o;btn.textContent=o?T("Less","Bawasan"):T("More","Higit pa");btn.setAttribute("aria-expanded",o?"true":"false")}});return [p,btn]}
 function checked(d){return h("p",{class:"cr-chk",text:T("Checked ","Sinuri noong ")+day(d||C.checkedOn)})}
 function card(id,o,kids){return h("li",{class:"cr-card",id:"cr-"+id,"data-id":id},kids)}
 function grid(){return h("ul",{class:"cr-grid"})}
 /* saved path answers (non-personal choices only; see careers-path.js) */
 function saved(){try{var s=JSON.parse(localStorage.getItem("ra-path")||"null");return s&&s.a&&s.a.length===8?s.a:null}catch(e){return null}}
 var TRK={ai:"AI",cyber:"Cyber",it:"IT"};
 function onPath(s){var a=saved();if(!a||a[1]!==0)return false;var t=["ai","cyber","it"][a[0]];return (!t||s.tracks.indexOf(t)>=0)&&(a[2]!==0||/public/i.test(L(s.kind)))&&(a[3]!==0||/Pangasinan/.test(L(s.area)))}
 /* Ask Mar: side panel on wide screens, ask.html on phones (same safety checks as everywhere) */
 function ask(q){var b=document.querySelector(".ask-toggle");if(!b||!window.matchMedia||matchMedia("(max-width:1023px)").matches){location.href="ask.html"+(q?"?q="+encodeURIComponent(q):"");return}
  if(!document.body.classList.contains("ask-open"))b.click();var i=document.querySelector("#ask-side .ask-in");if(q&&i&&i.form){i.value=q;i.form.requestSubmit()}}
 function askBar(q){return h("button",{type:"button",class:"cr-askbar",onclick:function(){ask(q)}},[h("img",{src:"assets/mar-avatar.png",alt:"",width:"28",height:"28"}),T("Ask Mar about this tab","Magtanong kay Mar tungkol sa tab na ito")])}
 function intro(t){return h("p",{class:"cr-intro",text:t})}
 /* ---- header ---- */
 m.appendChild(h("p",{text:T("You don't need a perfect plan yet. You do need curiosity, patience and the habit of checking your work. Many people get into AI, cyber and IT through IT support, self-study or TESDA, not only through one famous degree.","Hindi mo pa kailangan ng perpektong plano. Kailangan mo ng curiosity, pasensya at ugaling suriin ang gawa mo. Maraming pumapasok sa AI, cyber at IT sa pamamagitan ng IT support, self-study o TESDA, hindi lang sa isang sikat na degree.")}));
 m.appendChild(h("div",{class:"careers-banner",role:"note"},[h("strong",{text:T("Check with the school first.","Magtanong muna sa paaralan.")}),h("span",{text:" "+T("These are real schools and websites. Programs, fees and dates change, so confirm with the school's registrar or official page before you apply. Links were checked in "+C.checked+". They are not an endorsement by Red Arrow High School. Never pay anyone who promises a guaranteed job or certificate.","Totoong paaralan at website ang mga ito. Nagbabago ang programa, bayad at petsa, kaya kumpirmahin sa registrar o opisyal na page ng paaralan bago mag-apply. Sinuri ang mga link noong "+C.checked.replace("November","Nobyembre")+". Hindi ito endorsement ng Red Arrow High School. Huwag magbayad sa sinumang nangangakong may siguradong trabaho o certificate.")})]));
 if(!C.reviewed)m.appendChild(A.unverifiedNote());
/* Free courses: type, tracks, flags (f free, a needs a free account), in careers.js order: certs, learn, videos */
 var META="c|cy|fa c|ai|f c|it|f c|ai|f c|it|f c|it|f g|it| c|cy|f c|ai|f c|ai|fa c|ai,cy|f p|it|f p|ai,it|f p|it|f g|cy,it| p|it|f p|cy|f g|ai,it| g|cy| v|ai|f v|it| v|it,cy|f v|ai,cy,it|f v|it,cy|f".split(" ");
 var CO=C.certs.concat(C.learn,C.videos).map(function(o,i){var x=META[i].split("|");return {o:o,id:"co"+i,ty:x[0],tr:x[1].split(","),f:x[2]}});
 /* ---- search ---- */
 var IDX=[];function ix(tab,id,t,s){IDX.push([tab,id,t,(t+" "+s).toLowerCase()])}
 C.schools.forEach(function(s){ix("schools","sc-"+s.id,s.name,s.programs.join(" ")+L(s.area)+L(s.notes))});
 CO.forEach(function(c){ix("courses",c.id,L(c.o.name),c.o.by+L(c.o.t))});
 [["mext","Japanese Government (MEXT) Scholarship","Japan study abroad"],["dost",L(C.money[1].name),L(C.money[1].t)],["gks","Global Korea Scholarship (GKS)","Korea study abroad"],["ra10931",L(C.money[0].name),L(C.money[0].t)]].forEach(function(x){ix("scholarships","sh-"+x[0],x[1],x[2])});
 var JOBS=C.jobs.afterShs.concat(C.jobs.degree);JOBS.forEach(function(j,i){ix("jobs","jb"+i,L(j.name),L(j.t))});
 [["path","Find your path · path finder quiz"],["resume","Resume · biodata CV"],["interview","Interview · practice questions"],["jobs","Check a job offer · scam red flags · remote jobs · JobStart · PhilJobNet"]].forEach(function(x){ix(x[0],"",x[1],"")});
 var sIn=h("input",{type:"search",class:"text-input cr-sin",placeholder:T("Search schools, courses, scholarships, jobs…","Maghanap ng paaralan, kurso, scholarship, trabaho…"),"aria-label":T("Search Careers","Maghanap sa Karera"),autocomplete:"off"}),sOut=h("ul",{class:"cr-sres",role:"list"});
 sIn.addEventListener("input",function(){var q=sIn.value.trim().toLowerCase();sOut.innerHTML="";if(q.length<2)return;var w=q.split(/\s+/),n=0;
  IDX.forEach(function(e){if(n<8&&w.every(function(x){return e[3].indexOf(x)>=0})){n++;sOut.appendChild(h("li",{},[h("button",{type:"button",onclick:function(){sIn.value="";sOut.innerHTML="";go(e[0],e[1])}},[h("strong",{text:e[2]}),h("span",{text:" · "+TB[e[0]][1]})])]))}});
  if(!n)sOut.appendChild(h("li",{class:"muted",text:T("Nothing found. Try another word.","Walang nakita. Subukan ang ibang salita.")}))});
 m.appendChild(h("div",{class:"cr-search",role:"search"},[sIn,sOut]));
 var ctx={h:h,T:T,L:L,fil:fil,C:C,link:link,badge:badge,more:more,checked:checked,card:card,grid:grid,askBar:askBar,saved:saved,intro:intro,MO:MO,onPath:onPath,filt:filt,CO:CO,TRK:TRK,day:day,teacherCard:A.teacherCard,go:go,refresh:function(){draw.forEach(function(f){f()})},onRefresh:function(f){draw.push(f)}};
 /* ---- tabs ---- */
 var draw=[],TB={},tabs=[
  ["path",T("Find your path","Hanapin ang daan mo"),null,1],
  ["schools",T("Schools","Paaralan"),function(p){var f={r:"",k:"",t:""},ul=grid(),cnt=h("p",{class:"cr-count",role:"status"});
   p.appendChild(intro(T("Colleges near San Nicolas and in Baguio with AI, cyber or IT degrees. Programs are copied from each school's official page.","Mga kolehiyo malapit sa San Nicolas at sa Baguio na may degree sa AI, cyber o IT. Kinopya ang mga programa mula sa opisyal na page ng bawat paaralan.")));p.appendChild(askBar());
   p.appendChild(filt([["r",T("Where","Saan"),[["",T("All","Lahat")],["Pangasinan","Pangasinan"],["Baguio","Baguio"]]],["k",T("Type","Uri"),[["",T("All","Lahat")],["pub",T("Public","Pampubliko")],["pri",T("Private","Pribado")]]],["t",T("Track","Track"),[["",T("All","Lahat")],["ai","AI"],["cyber","Cyber"],["it","IT"]]]],f,show));
   p.appendChild(cnt);p.appendChild(ul);
   function show(){ul.innerHTML="";var n=0;C.schools.forEach(function(s){var pub=/public/i.test(L(s.kind));if(f.r&&L(s.area).indexOf(f.r)<0||f.k&&(f.k==="pub")!==pub||f.t&&s.tracks.indexOf(f.t)<0)return;n++;var on=onPath(s);
    ul.appendChild(card("sc-"+s.id,s,[h("h3",{class:"cr-name",text:s.name}),h("p",{class:"cr-by",text:L(s.area)+" · "+L(s.kind)}),h("p",{class:"cr-bs"},[on?badge(T("On your path","Nasa daan mo"),"path"):"",badge(pub?T("Public","Pampubliko"):T("Private","Pribado"),pub?"ok":"")].concat(s.tracks.map(function(k){return badge(L(C.tracks[k]))}))),
     s.unconfirmed?h("p",{class:"unverified-note",text:T("Programs not confirmed on an official page","Hindi pa nakumpirma ang mga programa sa opisyal na page")}):"",h("ul",{class:"cr-progs","aria-label":T("Programs","Mga programa")},s.programs.map(function(x){return h("li",{text:x})}))].concat(more(L(s.notes)),[link(s.url),checked()])))});cnt.textContent=T("Showing "+n+" of "+C.schools.length,"Ipinapakita ang "+n+" sa "+C.schools.length)}
   show();draw.push(show)}],
  ["courses",T("Free courses","Libreng kurso"),null,1],
  ["scholarships",T("Scholarships","Scholarship"),null,1],
  ["jobs",T("Jobs","Trabaho"),null,1],
  ["resume",T("Resume","Resume"),null,1],
  ["interview",T("Interview","Panayam"),null,1]];
 var LZ={courses:"careers-courses.js",scholarships:"careers-money.js",path:"careers-path.js",jobs:"careers-jobs.js",resume:"careers-resume.js",interview:"careers-interview.js"};
 function lazy(p,mod){if(p._ld)return;p._ld=1;var box=p.querySelector('[data-mod="'+mod+'"]')||p.appendChild(h("div",{class:"cr-lazy"}));
  function run(){var f=window.RA2CP&&window.RA2CP[mod];box.innerHTML="";if(!f){p._ld=0;box.appendChild(h("p",{class:"muted",text:T("This part didn't load. Open this page once with internet, then it works offline.","Hindi nag-load ang bahaging ito. Buksan ang page nang may internet minsan, tapos gagana na ito offline.")}));return}f(box,ctx);if(p._then){p._then();p._then=null}}
  if(window.RA2CP&&window.RA2CP[mod])return run();box.appendChild(h("p",{class:"muted",role:"status",text:T("Loading…","Naglo-load…")}));var sc=h("script",{src:LZ[mod]});sc.onload=run;sc.onerror=run;document.head.appendChild(sc)}
 function filt(groups,f,cb){var w=h("div",{class:"cr-filt"}),bs=[];groups.forEach(function(g){var row=h("div",{class:"cr-frow",role:"group","aria-label":g[1]},[h("span",{text:g[1]})]);
  g[2].forEach(function(o){var b=h("button",{type:"button",class:"cr-fb","aria-pressed":f[g[0]]===o[0]?"true":"false",text:o[1],onclick:function(){f[g[0]]=o[0];w.sync();cb()}});b._g=g[0];b._v=o[0];bs.push(b);row.appendChild(b)});w.appendChild(row)});
  w.sync=function(){bs.forEach(function(b){b.setAttribute("aria-pressed",f[b._g]===b._v?"true":"false")})};return w}
 var bar=h("div",{class:"cr-tabs",role:"tablist","aria-label":T("Career topics","Mga paksa sa karera")}),btns=[],panels=[],cur=0;
 tabs.forEach(function(t,i){TB[t[0]]=t;var b=h("button",{type:"button",class:"cr-tab",role:"tab",id:"crt-"+t[0],"aria-controls":"crp-"+t[0],"aria-selected":"false",tabindex:"-1",onclick:function(){sel(i,false,true)}},[t[1]]);if(!i)b.appendChild(h("span",{class:"cr-new",text:T("New","Bago")}));
  var p=h("div",{class:"cr-panel",role:"tabpanel",id:"crp-"+t[0],"aria-labelledby":"crt-"+t[0],tabindex:"0",hidden:"hidden"});if(t[2])t[2](p);btns.push(b);panels.push(p);bar.appendChild(b)});
 function sel(i,focus,user){btns.forEach(function(b,j){var on=j===i;b.setAttribute("aria-selected",on?"true":"false");b.setAttribute("tabindex",on?"0":"-1");panels[j].hidden=!on});cur=i;if(tabs[i][3])lazy(panels[i],tabs[i][0]);
  if(focus)btns[i].focus();if(user)try{history.replaceState(null,"","#"+tabs[i][0])}catch(e){}}
 function go(tab,id,job){var i=0;tabs.forEach(function(t,j){if(t[0]===tab)i=j});var p=panels[i];p._job=job;
  function land(n){var el=id&&document.getElementById("cr-"+id);if(!el){if(p._show&&!n)p._show();btns[i].scrollIntoView({block:"start"});return}el.classList.add("cr-hit");el.scrollIntoView({block:"center"});setTimeout(function(){el.classList.remove("cr-hit")},2500)}
  if(tabs[i][3]&&!p._ld){p._then=function(){land(1)};sel(i,false,true)}else{sel(i,false,true);land()}}
 bar.addEventListener("keydown",function(e){var n=btns.length,i=cur;if(e.key==="ArrowRight")i=(cur+1)%n;else if(e.key==="ArrowLeft")i=(cur-1+n)%n;else if(e.key==="Home")i=0;else if(e.key==="End")i=n-1;else return;e.preventDefault();e.stopPropagation();sel(i,true,true)});
 m.appendChild(bar);panels.forEach(function(p){m.appendChild(p)});m.appendChild(h("p",{class:"muted cr-offline",text:T("This page works offline. The links need internet.","Gumagana ang page na ito kahit offline. Kailangan ng internet ang mga link.")}));
 /* old links: #certs #learn #videos -> Free courses, #money -> Scholarships */
 var want=(location.hash||"").slice(1),AL={certs:"courses",learn:"courses",videos:"courses",money:"scholarships"},w2=AL[want]||want,start=0;tabs.forEach(function(t,j){if(t[0]===w2)start=j});
 sel(start,false)}
if(typeof window.RA2CareersWait==="function"){var w=window.RA2CareersWait;window.RA2CareersWait=null;w(page)}else window.RA2CareersPage=page;
})();
