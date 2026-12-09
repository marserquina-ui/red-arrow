/* Red Arrow Hub: Home page (index.html; about.html is the same page). Loaded after v2.js; v2.js passes in its helpers.
   v35: redesign from Mariano's mockup. All art is inline SVG themed by home.css variables (no image requests).
   Counts come from data.js (D) at runtime; Careers facts mirror careers.js (checked November 2026; see v35 notes).
   FIL strings: DRAFT (NATIVE-SPEAKER-REVIEW A26). */
(function(){
function render(m,A){var h=A.h,T=A.T,teacherCard=A.teacherCard,D=A.D,fil=A.fil;
 m.classList.add("about-page","home-page");
 function X(href,text){return h("a",{class:"about-link",href:href,target:"_blank",rel:"noopener noreferrer",text:text})}
 function modOf(id){for(var i=0;i<D.modules.length;i++)if(D.modules[i].id===id)return D.modules[i];return null}
 function first(id,fb){var mod=modOf(id),it=mod&&mod.items&&mod.items[0];return it&&it.type==="lesson"&&it.id?it.id:fb}
 function list(cls,items){var ul=h("ul",cls?{class:cls}:{});items.forEach(function(x){ul.appendChild(h("li",{},typeof x==="string"?[x]:x))});return ul}
 function sec(cls,title,kids){return h("section",{class:"hm-sec "+cls},[h("h2",{text:title})].concat(kids))}
 /* art: placeholders filled from art/home-art.svg (precached), inlined so home.css variables theme it */
 function svg(cls,id,label){return h("div",label?{class:cls,"data-art":id,role:"img","aria-label":label}:{class:cls,"data-art":id,"aria-hidden":"true"})}
 function pill(kind,text){return h("span",{class:"hm-pill"},[h("i",{class:"hm-pi "+kind,"aria-hidden":"true"}),text])}
 var lesson1="lesson.html?id="+encodeURIComponent(first("ai","ai1"));
 /* College Bridge totals (built courses only; written by scripts/new-courses/build.js) */
var CE=/*CERT*/{"built":4,"lessons":39,"sims":3}/*END*/;
var CB=/*BRIDGE*/{"built":7,"lessons":42,"sims":7}/*END*/;
/* returning student: progress is read from this phone only (same ra2 key v2.js uses) */
var S={};try{S=JSON.parse(localStorage.getItem("ra2"))||{}}catch(e){S={}}
var M=S.m||{},fl=[],last=S.last||"";D.modules.forEach(function(mo){mo.items.forEach(function(it){if(it.type==="lesson"||it.type==="sim")fl.push(it.id)})});
function lv(id){return M[id]||0}
function hrefOf(id){return D.sims[id]||/-sim$/.test(id)?"sim.html?id="+id:/-(cap|unit)$/.test(id)?"practice.html?id="+id:"lesson.html?id="+id}
var nd=fl.filter(function(id){return lv(id)>=2}).length,go="",back=fl.some(function(id){return lv(id)>0})||/^cb-/.test(last);
if(back){go=last&&lv(last)<2&&(D.lessons[last]||D.sims[last]||/^cb-/.test(last))?last:fl.filter(function(id){return lv(id)<2})[0]||""}
var gt=go&&(D.lessons[go]||D.sims[go]);
function startBtn(){return go?h("a",{class:"btn hm-go",href:hrefOf(go),text:T("Continue where you left off","Ituloy kung saan ka huminto")}):h("a",{class:"btn hm-go",href:lesson1,text:T("Start the first lesson","Simulan ang unang aralin")})}
 /* counts */
 var nL=0,nS=0,seen={};D.modules.forEach(function(mod){(mod.items||[]).forEach(function(it){if(seen[it.id])return;seen[it.id]=1;if(it.type==="lesson")nL++;if(it.type==="sim")nS++})});
 m.appendChild(h("section",{class:"hm-hero"},[
  svg("hm-map","hmMap"),
  h("div",{class:"hm-hero-text"},[
   h("p",{class:"hm-kicker",text:T("Red Arrow High School · San Nicolas, Pangasinan · Since 1946","Red Arrow High School · San Nicolas, Pangasinan · Mula 1946")}),
   h("h1",{},[T("Learn AI, cyber and IT. Free, on your phone, ","Matuto ng AI, cyber at IT. Libre, sa phone mo, "),h("span",{class:"hm-acc",text:T("even offline.","kahit offline.")})]),
   h("p",{class:"hm-lead",text:T("Short lessons, hands-on simulations and quizzes made for Red Arrow High School students.","Maiikling aralin, simulation at quiz na ginawa para sa mga estudyante ng Red Arrow High School.")}),
   h("div",{class:"hm-actions"},[startBtn(),h("a",{class:"btn btn-outline",href:"learn.html",text:T("See all courses","Tingnan ang lahat ng kurso")})]),
   go&&(gt||nd)?h("p",{class:"hm-note",text:(gt?T("Next: ","Susunod: ")+T(gt.title,gt.titleFil||gt.title_fil||gt.title)+(nd?" · ":""):"")+(nd?nd+" "+T("of","sa")+" "+fl.length+" "+T("done on this phone","tapos sa phone na ito"):"")}):"",
   h("ul",{class:"hm-stats","aria-label":T("What's inside","Ano ang laman")},[
    h("li",{text:(nL+CB.lessons+CE.lessons)+" "+T("lessons","na aralin")}),
    h("li",{text:(D.modules.length+CB.built+CE.built)+" "+T("courses","kurso")}),
    h("li",{text:(nS+CB.sims+CE.sims)+" "+T("simulations","simulation")})])])]));
 m.appendChild(sec("hm-mission",T("Our mission","Ang aming misyon"),[
  h("ol",{class:"hm-steps hm-mlist"},[
   h("li",{},[h("span",{class:"hm-n","aria-hidden":"true",text:"1"}),h("span",{text:T("Give every Red Arrow High School student a free, private, hands-on way to learn AI, cybersecurity, and IT.","Bigyan ang bawat estudyante ng Red Arrow High School ng libre, pribado at hands-on na paraan para matuto ng AI, cybersecurity at IT.")})]),
   h("li",{},[h("span",{class:"hm-n","aria-hidden":"true",text:"2"}),h("span",{text:T("Work on any phone and any data budget, even with no signal at all.","Gumagana sa anumang phone at anumang data budget, kahit walang signal.")})]),
   h("li",{},[h("span",{class:"hm-n","aria-hidden":"true",text:"3"}),h("a",{href:"careers.html",text:T("Build a clear path from the classroom to college and a career.","Bumuo ng malinaw na daan mula sa silid-aralan papunta sa kolehiyo at sa isang karera.")})])
  ]),
  h("figure",{class:"hm-scene"},[
   h("div",{class:"hm-sc-box"},[
    svg("hm-sc","hmScene",T("Two phones and a tablet, each showing a red arrow, linked by dotted lines to a globe, with the Malico hills and pine trees behind them.","Tatlong device na may pulang arrow, nakakonekta sa globo, at ang mga burol at pine tree ng Malico sa likod.")),
    h("div",{class:"hm-sc-pills","aria-hidden":"true"},[h("div",{},[pill("ai","AI"),pill("cy","Cyber"),pill("it","IT")]),h("div",{},[pill("ok",T("Saved offline","Naka-save offline"))])])])])]));
 /* ---- why we're different ---- */
 var why=[
  [T("No account needed.","Walang kailangang account."),T("No email, no password, no sign-up form. Open the site and start your first lesson right away — even on a shared phone.","Walang email, walang password, walang sign-up form. Buksan ang site at simulan agad ang unang aralin — kahit sa shared na phone."),[pill("no",T("No sign-up","Walang sign-up")),pill("ok",T("Instant start","Simulan agad"))]],
  [T("You learn by doing.","Natututo ka sa paggawa."),T("Every course has hands-on simulations, not just videos to watch. You sort, decide and build, and you earn a badge when you master it.","May hands-on na simulation ang bawat kurso, hindi lang video na panonoorin. Mag-aayos, magpapasya at bubuo ka, at may badge ka kapag na-master mo ito."),[pill("gd",T("Try it","Subukan"))]],
  [T("Your privacy comes first.","Una ang privacy mo."),T("Nothing is tracked, and your progress stays on your phone. No ads, no autoplay, no feed pulling you to the next video.","Walang tracking, at sa phone mo lang ang progress mo. Walang ads, walang autoplay, walang feed na humihila sa iyo sa susunod na video."),[pill("ok",T("Stays on phone","Nasa phone lang"))]],
  [T("It's free and open.","Libre at bukas ito."),T("Red Arrow Hub is free for every student. The code is open source, and most lessons can be shared and adapted by other schools.","Libre ang Red Arrow Hub para sa bawat estudyante. Open source ang code, at puwedeng i-share at i-adapt ng ibang paaralan ang karamihan ng aralin."),[pill("gd",T("Free","Libre")),pill("ok","Open source")]]];
 var grid=h("div",{class:"hm-why"});
 why.forEach(function(w,i){grid.appendChild(h("div",{class:"hm-wcard"},[svg("hm-wi","hmW"+i),h("div",{},[h("h3",{text:w[0]}),h("p",{text:w[1]}),h("div",{class:"hm-pills"},w[2])])]))});

 /* ---- courses ---- */
 var courses=[
  ["ai","AI Basics","Find out how AI learns, spot when it gets things wrong, and use it honestly for schoolwork.","Alamin kung paano natututo ang AI, kilalanin kapag nagkakamali ito, at gamitin ito nang tapat sa pag-aaral.","hinog","Try it: train a mango sorter","Subukan: sanayin ang mango sorter"],
  ["cyber","Cyber Safety","Make strong passwords, tell a scam text from a real one, and keep your accounts private.","Gumawa ng matibay na password, kilalanin ang scam na text, at panatilihing pribado ang mga account mo.","hotline","Try it: answer the Scam Hotline","Subukan: sagutin ang Scam Hotline"],
  ["it","IT Foundations","Learn the parts of a computer, fix slow Wi-Fi, and plan a PC on a budget.","Alamin ang mga bahagi ng computer, ayusin ang mabagal na Wi-Fi, at magplano ng PC na pasok sa budget.","pc","Try it: build a budget PC","Subukan: bumuo ng budget PC"]];
 var cards=h("div",{class:"hm-courses"});
 courses.forEach(function(c){var mod=modOf(c[0]);if(!mod)return;
  cards.appendChild(h("div",{class:"hm-ccard"},[svg("hm-ci","hmC-"+c[0]),h("h3",{text:mod.title||c[1]}),h("p",{text:T(c[2],c[3])}),
   h("a",{class:"btn btn-outline",href:"learn.html?course="+c[0],text:T("Start the course","Simulan ang kurso")}),
   D.sims[c[4]]?h("a",{class:"hm-try",href:"sim.html?id="+c[4],text:T(c[5],c[6])}):""]))});
 cards.appendChild(h("div",{class:"hm-ccard"},[svg("hm-ci","hmC-bridge"),h("h3",{text:"College Bridge"}),h("p",{text:T("College-level AI courses: probability, statistics, vectors, Python and more, to prepare you for AI programs at Philippine colleges.","Mga kursong pang-kolehiyo sa AI: probability, statistics, vectors, Python at iba pa, para maghanda sa mga AI program sa kolehiyo sa Pilipinas.")}),
  h("a",{class:"btn btn-outline",href:"learn.html?course=college-bridge",text:T("Explore College Bridge","Tuklasin ang College Bridge")}),
  h("a",{class:"hm-try",href:"sim.html?id=cb-prob-sim",text:T("Try it: fix a scam-text filter","Subukan: ayusin ang scam-text filter")})]));
 cards.appendChild(h("div",{class:"hm-ccard"},[svg("hm-ci","hmC-certification"),h("h3",{text:"Certification"}),h("p",{text:"Courses on the rules and standards that govern AI (the EU AI Act, the NIST AI Risk Management Framework and ISO/IEC 42001), plus CompTIA SecAI+ exam prep."}),
  h("a",{class:"btn btn-outline",href:"learn.html?course=certification",text:"Explore Certification"}),
  h("a",{class:"hm-try",href:"sim.html?id=cb-euact-sim",text:"Try it: sort an AI by risk level"})]));
 /* ---- how it works + badges ---- */
 var steps=h("ol",{class:"hm-steps"});
 [T("Read a short lesson. Most take about 5 minutes.","Magbasa ng maikling aralin. Karamihan ay mga 5 minuto lang."),T("Try a simulation or quiz. Hints are there if you get stuck.","Subukan ang simulation o quiz. May pahiwatig kung mahirapan ka."),T("Pass a simulation twice to reach Mastered and earn its badge.","Ipasa ang simulation nang dalawang beses para maging Dalubhasa at makuha ang badge.")].forEach(function(t,i){steps.appendChild(h("li",{},[h("span",{class:"hm-n","aria-hidden":"true",text:String(i+1)}),h("span",{text:t})]))});
 var ART={hinog:"mango-sorter",factcheck:"fact-checker",hotline:"scam-buster",soc:"soc-analyst",wifi:"wifi-fixer",pc:"pc-builder"},badges=h("ul",{class:"hm-badges"}),nB=0;
 D.modules.forEach(function(mod){(mod.items||[]).forEach(function(it){var s=it.type==="sim"&&D.sims[it.id];if(!s||!s.badge)return;nB++;
  badges.appendChild(h("li",{},[h("a",{href:"sim.html?id="+it.id},[h("img",{src:"art/badges/"+(ART[it.id]||"locked")+".svg",alt:"",width:"56",height:"56",loading:"lazy"}),h("strong",{text:T(s.badge,s.badge_fil||s.badge)}),h("small",{text:(fil&&s.title_fil||s.title).split(":")[0].replace(/ Train a mango sorter$/,"")+" · "+mod.title})])]))})});
 m.appendChild(sec("hm-learn",T("What you'll learn","Ano ang matututunan mo"),[cards]));
 m.appendChild(sec("hm-diff",T("Why we're different","Bakit kami naiiba"),[grid]));
 m.appendChild(sec("hm-how",T("How it works","Paano ito gumagana"),[steps,h("h3",{class:"hm-sub",text:T("Earn all "+(nB===6?"six":nB)+" badges","Kunin ang lahat ng "+nB+" badge")}),badges]));
 /* ---- careers (mirrors careers.js, checked November 2026) ---- */
 var cols=["PSU Asingan","PSU Urdaneta","PSU Lingayen","Urdaneta City University","Panpacific University","UP Baguio","Saint Louis University"];
 function stat(big,t){return h("div",{class:"hm-stat"},[h("strong",{text:big}),h("span",{text:t})])}
 m.appendChild(sec("hm-path",T("Your path after Red Arrow","Ang daan mo pagkatapos ng Red Arrow"),[
  h("p",{text:T("Real schools, real certificates and real job sites, each checked on its official website in November 2026.","Totoong paaralan, certificate at job site, bawat isa sinuri sa opisyal na website nila noong Nobyembre 2026.")}),
  h("div",{class:"hm-stats4"},[stat("7",T("colleges near you, from PSU to UP Baguio","kolehiyo malapit sa iyo, mula PSU hanggang UP Baguio")),stat("11",T("certificates you can earn, 10 of them free","certificate na puwede mong makuha, 10 ang libre")),stat("₱0",T("tuition at state universities like PSU and UP, if you meet the rules (RA 10931)","matrikula sa state university gaya ng PSU at UP, kung pasok ka sa patakaran (RA 10931)")),stat(T("Practice","Praktis"),T("for first-job interviews: help desk, BPO and TESDA OJT","para sa interview sa unang trabaho: help desk, BPO at TESDA OJT"))]),
  h("h3",{class:"hm-sub",text:T("Colleges on the list","Mga kolehiyo sa listahan")}),
  list("hm-tags",cols),
  h("p",{text:T("Looking for work? Search safely on PhilJobNet, the free job portal of the Department of Labor and Employment.","Naghahanap ng trabaho? Maghanap nang ligtas sa PhilJobNet, ang libreng job portal ng Department of Labor and Employment.")}),
  h("div",{class:"hm-actions"},[h("a",{class:"btn hm-go",href:"careers.html",text:T("Explore careers","Tingnan ang karera")})])]));
 /* ---- this week in tech: same-origin news.json only, ranked by score like the News page; news sites are contacted only when a story is tapped ---- */
 var nIntro=h("p",{}),nList=h("ul",{class:"hm-news"}),nNote=h("p",{class:"hm-note"});
 function intro(n){nIntro.textContent=T("New AI, cyber and IT stories every day from "+n+" news sources, including GMA News, Inquirer and Rappler. Stories pass a safety filter, and no news site is contacted until you tap one.","Bagong balita sa AI, cyber at IT araw-araw mula sa "+n+" news source, kasama ang GMA News, Inquirer at Rappler. Dumadaan sa safety filter ang mga balita, at walang news site na kinokontak hangga't hindi mo pinipindot ang isa.")}
 intro(20);
 var TL={ai:"AI",cyber:"Cyber",it:"IT"};
 function day(s){try{return new Date(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"Asia/Manila"})}catch(e){return""}}
 function noNews(){nList.hidden=true;nList.style.display="none";nNote.textContent=T("Stories show here when you're online. Open the News tab to see the last ones saved on this phone.","Lalabas dito ang mga balita kapag online ka. Buksan ang News tab para makita ang huling naka-save sa phone na ito.")}
 if(window.fetch)fetch("news.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var it=((j&&j.items)||[]).slice().sort(function(a,b){return (+b.score||0)-(+a.score||0)}),pick=[],used={},shop=/save up to|\bdeals?\b|coupon|promo code|% off|black friday|cyber monday/i;
  if(j.sources&&j.sources.length)intro(j.sources.length);
  ["ai","cyber","it"].forEach(function(t){for(var i=0;i<it.length;i++){var s=it[i];if(!used[s.id]&&s.topics&&s.topics[0]===t&&/^https:/.test(s.link)&&!shop.test(s.title)){used[s.id]=1;pick.push([t,s]);return}}});
  if(!pick.length)return noNews();
  pick.forEach(function(p){var s=p[1];nList.appendChild(h("li",{},[h("a",{href:s.link,target:"_blank",rel:"noopener noreferrer"},[h("span",{class:"hm-meta"},[h("b",{class:"hm-tg t-"+p[0],text:TL[p[0]]}),s.source+" · "+day(s.published)]),h("strong",{text:s.title})])]))});
  nNote.textContent=T("Updated ","Na-update noong ")+day(j.generated)+T(". Stories open on the news site.",". Bubukas ang balita sa news site.")}).catch(noNews);else noNews();
 m.appendChild(sec("hm-newsec",T("This week in tech","Ngayong linggo sa tech"),[nIntro,nList,nNote,h("div",{class:"hm-actions"},[h("a",{class:"btn btn-outline",href:"news.html",text:T("Read the news","Basahin ang balita")})])]));
 /* ---- Ask Mar strip (chips match data.js FAQ keywords: soc/analyst, gcash/text/scam, password) ---- */
 function ask(q){var b=document.querySelector(".ask-toggle"),narrow=!window.matchMedia||matchMedia("(max-width:1023px)").matches;
  if(narrow||!b){location.href="ask.html"+(q?"?q="+encodeURIComponent(q):"");return}
  if(!document.body.classList.contains("ask-open"))b.click();
  var i=document.querySelector("#ask-side .ask-in");if(q&&i&&i.form){i.value=q;i.form.requestSubmit?i.form.requestSubmit():0}}
 var chips=h("div",{class:"hm-chips"});
 [T("What does a SOC analyst do?","Ano ang ginagawa ng SOC analyst?"),T("Is this GCash text a scam?","Scam ba ang GCash text na ito?"),T("How do I make a strong password?","Paano gumawa ng matibay na password?")].forEach(function(q){chips.appendChild(h("button",{type:"button",class:"hm-chip",onclick:function(){ask(q)},text:q}))});
 m.appendChild(h("section",{class:"hm-sec hm-ask"},[
  h("img",{class:"hm-mar",src:"assets/mar-avatar.png",alt:"",width:"64",height:"64"}),
  h("div",{class:"hm-ask-body"},[h("h2",{text:T("Have a question? Ask Mar","May tanong ka? Magtanong kay Mar")}),h("p",{text:T("Ask about passwords, scams, Wi-Fi, how AI works, or careers in tech. Mar answers from our own lessons, and nothing you type is saved.","Magtanong tungkol sa password, scam, Wi-Fi, paano gumagana ang AI, o karera sa tech. Sumasagot si Mar mula sa sarili naming aralin, at walang sine-save sa tina-type mo.")}),chips]),
  h("button",{type:"button",class:"btn hm-go",onclick:function(){ask("")},text:T("Ask Mar a question","Magtanong kay Mar")})]));
 /* ---- help banner ---- */
 m.appendChild(h("section",{class:"hm-sec hm-help"},[h("div",{},[h("h2",{text:T("Is something online worrying you?","May bumabagabag ba sa iyo online?")}),h("p",{text:T("You don't have to deal with it alone. The Red Arrow High School guidance office is here to help.","Hindi mo kailangang harapin ito nang mag-isa. Nandito ang guidance office ng Red Arrow High School para tumulong.")})]),
  h("button",{type:"button",class:"btn hm-help-btn",onclick:function(){teacherCard()},text:T("Talk to someone","Makipag-usap sa tao")})]));
 /* ---- footer: links open the folds below it ---- */
 var folds=h("div",{class:"hm-folds"}),links=h("p",{class:"hm-flinks"});
 function fold(id,sum,kids){var dt=h("details",{class:"home-fold",id:id},[h("summary",{text:sum})].concat(kids));folds.appendChild(dt);
  links.appendChild(h("a",{href:"#"+id,onclick:function(e){e.preventDefault();dt.open=true;dt.scrollIntoView({block:"start"});dt.querySelector("summary").focus()},text:sum}))}
 var meLink=h("a",{class:"about-link",href:"profile.html",text:T("Clear my progress","Burahin ang progress")});
 fold("hm-privacy",T("How your privacy works","Paano gumagana ang privacy mo"),[list("",[
  T("There are no accounts and no sign-in.","Walang account at walang sign-in."),
  T("Your progress, language and theme are saved only on this phone.","Sa phone na ito lang naka-save ang progress, wika at tema mo."),
  T("The site has no tracking or analytics. Ask Mar questions are not saved.","Walang tracking o analytics ang site. Hindi sine-save ang mga tanong kay Mar."),
  T("The site is hosted on GitHub Pages, which may log visitors' IP addresses. We don't collect anything.","Naka-host ang site sa GitHub Pages, na maaaring mag-log ng IP address ng bisita. Wala kaming kinokolekta."),
  T("Names, brands and links in the lessons and simulations are made up.","Gawa-gawa ang mga pangalan, brand at link sa mga aralin at simulation."),
  fil?["Shared phone? Gamitin ang ",meLink," sa page na Me."]:["Sharing a phone? Use ",meLink," on the Me page."]])]);
 fold("hm-staff",T("For teachers and parents","Para sa mga guro at magulang"),[
  h("p",{text:T("This is a staff preview. Students should not use it in class until these checks are done:","Staff preview pa ito. Hindi pa dapat gamitin ng estudyante sa klase hangga't hindi tapos ang mga pagsusuring ito:")}),
  list("",[T("The guidance office tests every help-card hotline and records the date.","Susubukan ng guidance office ang bawat hotline sa help card at itatala ang petsa."),
   T("A native-speaker teacher reviews the Filipino text.","Susuriin ng gurong native speaker ang tekstong Filipino."),
   T("A guidance counselor signs off on the crisis-phrase list.","Aaprubahan ng guidance counselor ang listahan ng crisis phrase."),
   T("The school sends the parent and teacher notice.","Ipapadala ng paaralan ang abiso sa magulang at guro."),
   T("A teacher confirms the colleges, courses and job links on the Careers tab.","Kukumpirmahin ng guro ang mga kolehiyo, kurso at link ng trabaho sa Careers tab.")]),
  h("a",{class:"btn btn-outline",href:"teacher.html",text:T("Open the mastery summary","Buksan ang buod ng mastery")}),
  h("p",{class:"muted",text:T("Students can show this screen to a teacher. It reads their phone only.","Maipapakita ito ng estudyante sa guro. Mula lang sa phone nila ito.")})]);
 fold("hm-devices",T("Devices and accessibility","Mga device at accessibility"),[list("",[
  T("We checked the site in Chrome on screens 360px wide and up, on phones and laptops.","Sinubukan namin ang site sa Chrome sa mga screen na 360px pataas, sa phone at laptop."),
  T("It's built for current Chrome, Edge, Firefox and Safari, but we haven't tested every browser or device.","Ginawa ito para sa kasalukuyang Chrome, Edge, Firefox at Safari, pero hindi pa namin nasubukan ang bawat browser o device."),
  T("Pages are small, so they load on slow or prepaid connections.","Maliit ang mga page, kaya naglo-load kahit mabagal o prepaid ang koneksyon."),
  T("Light and dark themes are in the header. You can also make text bigger in your browser.","Nasa header ang light at dark na tema. Puwede mo ring palakihin ang text sa browser mo."),
  T("Built-in support: a skip link, labels for screen readers, tap targets at least 48px, and text contrast of at least 4.5:1.","May skip link, label para sa screen reader, tap target na hindi bababa sa 48px, at text contrast na hindi bababa sa 4.5:1.")])]);
 var uMIT="https://github.com/marserquina-ui/red-arrow/blob/main/LICENSE",uSA="https://creativecommons.org/licenses/by-sa/4.0/",uOCW="https://ocw.mit.edu",uNC="https://creativecommons.org/licenses/by-nc-sa/4.0/";
 fold("hm-licenses",T("Licenses","Mga lisensya"),[list("",[
  fil?[X(uMIT,"MIT License")," ang code ng site."]:["The site's code uses the ",X(uMIT,"MIT License"),"."],
  fil?[X(uSA,"CC BY-SA 4.0")," ang karamihan ng aralin at iba pang learning content."]:["Most lessons and other learning content use ",X(uSA,"CC BY-SA 4.0"),"."],
  fil?["Ang ilang aralin na hango sa ",X(uOCW,"MIT OpenCourseWare")," ay ",X(uNC,"CC BY-NC-SA 4.0"),". Puwede mo itong i-share at i-adapt para sa di-komersyal na gamit kung may credit, pero hindi mo ito puwedeng ibenta."]:["A few lessons adapted from ",X(uOCW,"MIT OpenCourseWare")," use ",X(uNC,"CC BY-NC-SA 4.0"),". You may share and adapt them for non-commercial use with credit, but you may not sell them."],
  T("Each adapted lesson shows its own credit line. MIT does not endorse this site.","May sariling credit line ang bawat hango na aralin. Hindi ini-endorse ng MIT ang site na ito.")])]);
 links.appendChild(h("a",{href:"https://github.com/marserquina-ui/red-arrow",target:"_blank",rel:"noopener noreferrer",text:T("Open source on GitHub","Open source sa GitHub")}));
 m.appendChild(h("section",{class:"hm-foot"},[
  h("p",{class:"hm-fname",text:"Red Arrow Hub · Red Arrow High School, San Nicolas, Pangasinan"}),
  h("p",{text:T("No accounts. No tracking. Your progress stays on your phone.","Walang account. Walang tracking. Nasa phone mo lang ang progress mo.")}),
  h("p",{text:T("Questions? Talk to the Red Arrow High School guidance office.","May tanong? Kausapin ang guidance office ng Red Arrow High School.")}),
  h("p",{text:T("Some lessons are adapted from MIT OpenCourseWare. MIT does not endorse this site.","Ang ilang aralin ay hango sa MIT OpenCourseWare. Hindi ini-endorse ng MIT ang site na ito.")}),
  links,folds]));
 if(window.fetch&&window.DOMParser)fetch("art/home-art.svg").then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){var doc=new DOMParser().parseFromString(t,"image/svg+xml");
  [].forEach.call(m.querySelectorAll("[data-art]"),function(el){var s=doc.getElementById(el.getAttribute("data-art"));if(!s)return;s=document.importNode(s,true);s.removeAttribute("id");s.setAttribute("aria-hidden","true");s.setAttribute("focusable","false");el.appendChild(s)})}).catch(function(){});
}
if(typeof window.RA2HomeWait==="function"){var w=window.RA2HomeWait;window.RA2HomeWait=null;w(render)}else window.RA2Home=render;
})();
