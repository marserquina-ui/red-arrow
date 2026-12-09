(function(){
var META=/*META*/{"_":[0,7672],"ai-l03":[11,7870],"ai-l04":[11,7246],"ai-l05":[12,7384],"ai-l06":[12,8059],"ai-l07":[11,7287],"ai-l08":[12,7738],"ai-l09":[12,7391],"ai-l10":[12,9174],"ai-l11":[12,7118],"ai-l12":[12,7021],"ai-l13":[13,7977],"ai-l14":[12,7735],"ai-project":[30,9407],"ai-unit":[20,10154],"cy-l03":[12,6428],"cy-l04":[13,7353],"cy-l05":[12,6998],"cy-l06":[11,6424],"cy-l07":[11,7419],"cy-l08":[11,7148],"cy-l09":[11,7395],"cy-l10":[11,7313],"cy-l11":[11,6028],"cy-l12":[11,6478],"cy-l13":[11,6873],"cy-l14":[11,6733],"cy-unit":[20,10018],"it-l01":[12,4424],"it-l02":[12,4222],"it-l03":[12,3751],"it-l04":[13,4056],"it-l05":[12,3876],"it-l06":[13,4110],"it-l07":[13,3962],"it-l08":[14,4203],"it-l09":[14,4767],"it-l10":[14,5044],"it-l11":[14,5007],"it-l12":[14,4568],"it-l13":[14,5041],"it-l14":[13,4929]}/*END*/;
var OUT={
ai:["What AI is, how it learns from data, and how to use it honestly and safely.","Ano ang AI, paano ito natututo mula sa data, at paano ito gamitin nang tapat at ligtas.",[
["Explain what AI is and how a model learns from examples.","Ipaliwanag kung ano ang AI at paano natututo ang isang model mula sa mga halimbawa."],
["Spot AI mistakes, bias and made-up answers before you trust them.","Makita ang mga mali, bias at gawa-gawang sagot ng AI bago ito pagkatiwalaan."],
["Use AI for schoolwork honestly, as a helper, not a ghostwriter.","Gamitin nang tapat ang AI sa schoolwork, bilang katulong at hindi ghostwriter."],
["Protect your privacy and other people's work when you use AI.","Protektahan ang privacy mo at ang gawa ng iba kapag gumagamit ng AI."],
["Build and test a simple sorter, and judge if it is any good.","Bumuo at mag-test ng simpleng sorter, at suriin kung maayos ito."]]],
cyber:["Stay safe from scams and hackers, and see how security teams protect people.","Manatiling ligtas sa scam at hacker, at alamin kung paano pinoprotektahan ng mga security team ang mga tao.",[
["Make strong passphrases and spot phishing, smishing and fake calls.","Gumawa ng matibay na passphrase at makilala ang phishing, smishing at pekeng tawag."],
["Keep your phone, apps and Wi-Fi safe, including piso Wi-Fi.","Panatilihing ligtas ang phone, mga app at Wi-Fi mo, pati ang piso Wi-Fi."],
["Know your rights under the Data Privacy Act and the Cybercrime Prevention Act.","Alamin ang mga karapatan mo sa ilalim ng Data Privacy Act at Cybercrime Prevention Act."],
["Know what to do, step by step, if an account gets hacked.","Alamin ang gagawin, hakbang-hakbang, kapag na-hack ang isang account."],
["Read logs and judge risks the way a security analyst does.","Magbasa ng logs at sumuri ng panganib gaya ng isang security analyst."]]],
it:["How computers and networks work, and how to fix them when they don't.","Paano gumagana ang mga computer at network, at paano ayusin ang mga ito kapag may sira.",[
["Name the parts of a computer and choose hardware on a budget.","Pangalanan ang mga bahagi ng computer at pumili ng hardware na abot-kaya."],
["Explain how data moves: IP addresses, DNS, packets and routers.","Ipaliwanag kung paano gumagalaw ang data: IP address, DNS, packet at router."],
["Install an operating system and set up a small network.","Mag-install ng operating system at mag-set up ng maliit na network."],
["Fix problems with a step-by-step troubleshooting method.","Ayusin ang mga problema gamit ang hakbang-hakbang na paraan ng troubleshooting."],
["Build a spreadsheet model with charts for a sari-sari store.","Gumawa ng spreadsheet model na may chart para sa isang sari-sari store."]]]};
var TOPICS=[["Phishing","Phishing"],["Deepfake","Deepfake"],["Password","Password"],["Chatbot","Chatbot"],["Wi-Fi","Wi-Fi"],["Spreadsheet","Spreadsheet"]],SYN={deepfake:["deepfake","fake","pekein"],scam:["scam","phishing"]};
var UN={ai:[[0,"What AI is and how it learns","Ano ang AI at paano ito natututo"],[8,"Using AI fairly and honestly","Patas at tapat na paggamit ng AI"],[18,"How AI works inside","Paano gumagana ang AI sa loob"],[24,"AI, safety and the future","AI, kaligtasan at ang hinaharap"]],
cyber:[[0,"Stay safe online","Maging ligtas online"],[8,"How attacks work","Paano gumagana ang mga atake"],[15,"Protect, respond and know your rights","Protektahan, tumugon at alamin ang karapatan mo"],[20,"Think like an analyst","Mag-isip gaya ng analyst"]],
it:[[0,"Computers and networks","Mga computer at network"],[8,"How devices work","Paano gumagana ang mga device"],[16,"Data, logic and hardware","Data, logic at hardware"],[22,"Build, fix and plan","Bumuo, mag-ayos at magplano"]]};
var ROADI={ai:"M-6 4h12M-4 8h8M0-12a8 8 0 0 1 5 14v2h-10v-2a8 8 0 0 1 5-14z",cyber:"M0-12l10 4v6q0 9-10 14q-10-5-10-14v-6zM-4 0v-2a4 4 0 0 1 8 0v2M-5 0h10v6h-10z",it:"M-11-10h22v14h-22zM-4 9h8M0 4v5"};
var CACHE_FALLBACK="red-arrow-hub-v31";
window.RA2Learn=function(m,A){
var D=A.D,st=A.st,T=A.T,h=A.h,ico=A.ico,href=A.href,title=A.title,lvlTag=A.lvlTag,lsGet=A.lsGet,lsSet=A.lsSet,runAskSafety=A.runAskSafety,searchLessons=A.searchLessons,teacherCard=A.teacherCard,continueStepLabel=A.continueStepLabel;
m.classList.add("home");
function lessonIdsOf(qid){var Q=D.quizzes[qid]||{};var l=(Q.lessons||[]).slice();(Q.qs||[]).forEach(function(x){if(x.lesson&&l.indexOf(x.lesson)<0)l.push(x.lesson)});return l}
var flat=[];D.modules.forEach(function(mod){mod.items.forEach(function(it){flat.push({it:it,mod:mod})})});
function lv0(id){return st.m[id]||0}
function core(it){return it.type==="lesson"||it.type==="sim"}
function done(it){if(core(it))return lv0(it.id)>=2;if(it.type==="quiz"){var l=lessonIdsOf(it.id);return l.length>0&&l.every(function(x){return lv0(x)>=3})}return false}
function nextUp(){var cr=flat.filter(function(x){return core(x.it)});
var anyStarted=cr.some(function(x){return lv0(x.it.id)>0});
if(st.last){var cur=cr.filter(function(x){return x.it.id===st.last})[0];if(cur&&lv0(cur.it.id)<2)return {x:cur,mode:"resume"}}
var nx=cr.filter(function(x){return lv0(x.it.id)<2})[0];if(nx)return {x:nx,mode:anyStarted?"next":"start"};
var qz=flat.filter(function(x){return x.it.type==="quiz"&&lessonIdsOf(x.it.id).some(function(l){return lv0(l)<3})})[0];if(qz)return {x:qz,mode:"quiz"};
return {mode:"done"}}
function itemTitle(it,mod){return it.type==="unit"?T("Unit test","Unit test")+": "+T(mod.title,mod.fil):title(it.type,it.id)}
function kindLabel(t){return t==="lesson"?T("Lesson","Aralin"):t==="sim"?T("Simulation","Simulasyon"):t==="quiz"?T("Checkpoint quiz","Checkpoint quiz"):T("Unit test","Unit test")}
function deepKey(it){return it.type==="unit"?(D.deepUnits||{})[it.id]||null:(it.type==="lesson"&&D.lessons[it.id]&&D.lessons[it.id].deep)?it.id:null}
function mins(it){var k=deepKey(it);if(k&&META[k])return META[k][0];if(it.type==="lesson")return (((D.lessons[it.id]||{}).cards)||[]).length+1;if(it.type==="sim")return 2*(((D.sims[it.id]||{}).steps)||[]).length;if(it.type==="quiz")return Math.max(2,((D.quizzes[it.id]||{}).qs||[]).length);return 15}
function fmtMin(n){if(n<60)return "~"+n+" min";var r=n%60,x=Math.floor(n/60);return "~"+x+T(" h"," oras")+(r?" "+r+" min":"")}
function kb(b){return Math.max(1,Math.round(b/1024))+" KB"}
var hasC=typeof caches!=="undefined",offMap={},appReady=false,metaEls=[],dlBoxes=[];
function offLabel(it){var k=deepKey(it);if(!k)return appReady?T("Works offline","Gumagana offline"):"";if(offMap[k])return T("Works offline","Gumagana offline");return T("Download first","I-download muna")+(META[k]?" · "+kb(META[k][1]):"")}
function metaText(it){var o=offLabel(it);return kindLabel(it.type)+" · "+fmtMin(mins(it))+(o?" · "+o:"")}
function paintMeta(){metaEls=metaEls.filter(function(p){return p[0].isConnected});metaEls.forEach(function(p){p[0].textContent=metaText(p[1])});dlBoxes.forEach(function(f){f()})}
function checkOffline(){if(!hasC)return paintMeta();var ks=Object.keys(META).filter(function(k){return k!=="_"});
Promise.all([caches.match("v2.js").then(function(r){appReady=!!r})].concat(ks.map(function(k){return caches.match("deep/"+k+".js").then(function(r){offMap[k]=!!r})}))).then(paintMeta,paintMeta)}
function deepIds(mod){var o=[];mod.items.forEach(function(it){var k=deepKey(it);if(k&&META[k]&&o.indexOf(k)<0)o.push(k)});return o}
function stat(mod){var c=mod.items.filter(core),ls=mod.items.filter(function(x){return x.type==="lesson"});
return {nL:ls.length,nS:c.length-ls.length,nQ:mod.items.filter(function(x){return x.type==="quiz"}).length,nU:mod.items.filter(function(x){return x.type==="unit"}).length,
dn:ls.filter(done).length,started:c.some(function(x){return lv0(x.id)>0}),fin:c.length>0&&c.every(done),min:mod.items.reduce(function(a,x){return a+mins(x)},0)}}
var nu=nextUp();
function curOf(mod){if(nu.x&&nu.x.mod===mod)return nu.x.it;return mod.items.filter(function(x){return core(x)&&!done(x)})[0]||null}
function bar(mod,s){var pct=s.nL?Math.round(100*s.dn/s.nL):0;return h("div",{class:"lbar"},[h("div",{class:"bar",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(s.nL),"aria-valuenow":String(s.dn),"aria-label":T(mod.title,mod.fil)},[h("span",{style:"width:"+pct+"%"})]),h("small",{text:s.started?s.dn+" "+T("of","sa")+" "+s.nL+" "+T("lessons done","aralin ang tapos"):T("Not started yet","Hindi pa nasisimulan")})])}
function row(it,n,mod,cur){var d=done(it),c=it===cur,meta=h("small",{text:metaText(it)});metaEls.push([meta,it]);
return h("li",{class:"lstep"+(d?" is-done":"")+(c?" is-cur":"")},[h("a",{class:"mrow "+it.type,href:href(it)},[h("span",{class:"pn","aria-hidden":"true"},d?[ico("check","")]:[String(n)]),h("span",{class:"t"},[h("strong",{text:itemTitle(it,mod)}),meta,d||c?h("span",{class:"pst",text:d?T("Done","Tapos na"):T("Up next","Susunod")}):null]),core(it)&&lv0(it.id)?lvlTag(it.id):null])])}
function path(mod,cur,only){var ol=h("ol",{class:"lpath"});mod.items.forEach(function(it,i){if(!only||only.indexOf(it)>=0)ol.appendChild(row(it,i+1,mod,cur))});return ol}
function pickCache(){return caches.keys().then(function(ks){var best=null,bn=-1;ks.forEach(function(k){var x=/^red-arrow-hub-v(\d+)$/.exec(k);if(x&&+x[1]>bn){bn=+x[1];best=k}});return caches.open(best||CACHE_FALLBACK)})}
function dlBox(mod){var ids=deepIds(mod);if(!ids.length)return null;var bytes=ids.reduce(function(a,k){return a+META[k][1]},(META._||[0,0])[1]),busy=false,msg="",bad=false;
var lab=h("span"),btn=h("button",{type:"button",class:"btn btn-outline ldl-btn",onclick:run},[ico("download",""),lab]),pb=h("span"),prog=h("div",{class:"bar",hidden:"hidden"},[pb]),note=h("p",{class:"ldl-st",role:"status"}),box=h("div",{class:"ldl"},[btn,prog,note]);
function paint(i,n){var have=ids.filter(function(k){return offMap[k]}).length;box.classList.toggle("is-done",have===ids.length&&!busy);box.classList.toggle("is-bad",bad);
if(!hasC){btn.hidden=true;note.textContent=T("This browser can't save courses for offline.","Hindi kayang mag-save ng kurso para sa offline ang browser na ito.");return}
if(busy){btn.disabled=true;prog.hidden=false;pb.style.width=Math.round(100*i/n)+"%";lab.textContent=T("Saving… ","Sine-save… ")+i+" "+T("of","sa")+" "+n;note.textContent=lab.textContent;return}
btn.disabled=false;prog.hidden=true;
if(have===ids.length){btn.hidden=true;note.innerHTML="";note.appendChild(ico("check",""));note.appendChild(document.createTextNode(T("Saved for offline. Works without internet.","Naka-save na para sa offline. Gumagana kahit walang internet.")));return}
btn.hidden=false;lab.textContent=msg?T("Try again","Subukan ulit"):T("Download for offline","I-download para sa offline")+" · "+kb(bytes);
note.textContent=msg||(have?have+" "+T("of","sa")+" "+ids.length+" "+T("files saved","file ang naka-save"):T("Use Wi-Fi if you can.","Gumamit ng Wi-Fi kung puwede."))}
dlBoxes.push(function(){paint()});
function fin(e){busy=false;bad=!!e;msg=e||"";paintMeta()}
function run(){if(busy)return;if(navigator.onLine===false){bad=true;msg=T("You're offline. Connect to Wi-Fi, then try again.","Offline ka. Kumonekta sa Wi-Fi, saka subukan ulit.");return paint()}
var list=["deep.js"].concat(ids.filter(function(k){return !offMap[k]}).map(function(k){return "deep/"+k+".js"})),i=0,fails=0;busy=true;bad=false;msg="";paint(0,list.length);
var est=navigator.storage&&navigator.storage.estimate?navigator.storage.estimate().catch(function(){return null}):Promise.resolve(null);
est.then(function(e){if(e&&e.quota&&e.quota-(e.usage||0)<bytes*4)throw {quota:1};return pickCache()}).then(function(c){
function next(){if(i>=list.length)return fails;var u=list[i++];paint(i,list.length);
return fetch(u,{cache:"reload"}).then(function(r){if(!r.ok)throw new Error("http");return c.put(u,r)}).then(function(){if(u!=="deep.js")offMap[u.slice(5,-3)]=true},function(e){if(e&&e.name==="QuotaExceededError")throw {quota:1};fails++}).then(next)}
return next()}).then(function(f){fin(f?T("Some files didn't download. Check your connection, then tap Try again.","May mga file na hindi na-download. Tingnan ang koneksyon, saka pindutin ang Subukan ulit."):"")},
function(e){fin(e&&e.quota?T("Not enough space on this phone. Free some space, then try again.","Kulang ang space sa phone na ito. Magbakante ng space, saka subukan ulit."):T("The download stopped. Check your connection, then tap Try again.","Huminto ang download. Tingnan ang koneksyon, saka pindutin ang Subukan ulit."))})}
paint();return box}
function countLine(s){return s.nL+" "+T(s.nL===1?"lesson":"lessons","na aralin")+" · "+s.nS+" "+T(s.nS===1?"sim":"sims","sim")+" · "+fmtMin(s.min)}
function units(mod){var u=UN[mod.id];if(!u)return [[0,mod.items.length,T(mod.title,mod.fil)]];return u.map(function(x,i){return [x[0],i+1<u.length?u[i+1][0]:mod.items.length,T(x[1],x[2])]})}
function upath(mod,cur){var w=h("div",{class:"lunits"});units(mod).forEach(function(u,k){var its=mod.items.slice(u[0],u[1]),ls=its.filter(function(x){return x.type==="lesson"}),dn=ls.filter(done).length,mn=its.reduce(function(a,x){return a+mins(x)},0),ol=h("ol",{class:"lpath",start:String(u[0]+1)}),here=cur&&its.indexOf(cur)>=0;
its.forEach(function(it,i){ol.appendChild(row(it,u[0]+i+1,mod,cur))});
w.appendChild(h("section",{class:"lunit"+(here?" is-here":"")},[h("h3",{class:"lunit-h"},[h("span",{class:"lunit-n",text:T("Unit ","Unit ")+(k+1)}),u[2]]),
h("p",{class:"lunit-m",text:dn+" "+T("of","sa")+" "+ls.length+" "+T("lessons done","aralin ang tapos")+" · "+fmtMin(mn)+(here?" · "+T("Up next is here","Narito ang susunod"):"")}),
h("div",{class:"bar","aria-hidden":"true"},[h("span",{style:"width:"+(ls.length?Math.round(100*dn/ls.length):0)+"%"})]),ol]))});return w}
function meta4(mod,s){return units(mod).length+" "+T("units","unit")+" · "+countLine(s)}
var BX=/*BRIDGE*/{"groups":6,"courses":23,"built":7,"lessons":138,"sims":23}/*END*/;
var BRT=["Red Arrow College Bridge","College-level AI courses that prepare you for AI programs at Philippine colleges. Best after Level 2 of the AI track.","Mga kursong pang-kolehiyo sa AI na maghahanda sa iyo para sa mga AI program sa mga kolehiyo sa Pilipinas. Pinakamainam pagkatapos ng Level 2 ng AI track.",BX.groups+" "+T("groups","grupo")+" · "+BX.courses+" "+T("courses","kurso")+" · "+BX.lessons+" "+T("lessons","aralin")+" · "+BX.sims+" "+T("sims","sim")];
var CT=/*CERT*/{"built":4,"s":"4 courses · 39 lessons · 3 sims"}/*END*/;
var CRT=["Certification","AI rules, standards and SecAI+ exam prep.",0,CT.s];CRT[2]=CRT[1];
function brHref(it){return it[0]==="lesson"?"lesson.html?id="+it[1]:it[0]==="sim"?"sim.html?id="+it[1]:"practice.html?id="+it[1]}
function brKind(k){return {lesson:T("Lesson","Aralin"),sim:T("Simulation","Simulasyon"),project:T("Capstone","Capstone"),unit:T("Unit test","Unit test")}[k[0]]}
function brDone(it){return (st.m[it[1]]||0)>=2}
function brRow(it,n,cur){var d=brDone(it),c=it===cur,k=brKind(it),t=it[2],lab=(t===k||t.indexOf(k+": ")===0)?t:k+": "+t,stt=d?T("Done","Tapos na"):c?T("Up next","Susunod"):T("Not started yet","Hindi pa nasisimulan");
return h("li",{class:"lstep"+(d?" is-done":"")+(c?" is-cur":"")},[h("a",{class:"mrow "+(it[0]==="project"?"project":it[0]),href:brHref(it),"aria-label":n+". "+lab+" · "+stt},[h("span",{class:"pn","aria-hidden":"true"},d?[ico("check","")]:[String(n)]),h("span",{class:"t"},[h("strong",{text:it[2]}),h("small",{text:brKind(it)+" · ~"+it[3]+" min"}),d||c?h("span",{class:"pst",text:stt}):null])])])}
function brPath(c){return c.path?h("span",{class:"lbadge cb-path-b"+(c.exam?" cb-chip-top":""),text:c.path}):null}
function brCourse(c,on){if(location.hash==="#"+c.id)on=true;if(!c.built)return h("li",{id:c.id,tabindex:"-1"},[c.title+" · ",brPath(c)||"",c.path?" ":"",soon(),c.blurb&&h("p",{class:"muted",text:c.blurb})]);
var its=c.items||[],n=its.length,dn=its.filter(brDone).length,cur=null,a={class:"lbr-open"};its.forEach(function(it){if(!cur&&!brDone(it))cur=it});if(on)a.open="";
return h("li",{id:c.id,tabindex:"-1"},[h("details",a,[h("summary",{},[c.exam?brPath(c):null,h("span",{class:"lbr-head"},[c.exam?null:brPath(c),h("strong",{text:c.title})]),h("p",{class:"muted",text:c.blurb}),h("div",{class:"lbar"},[h("div",{class:"bar",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(n),"aria-valuenow":String(dn),"aria-label":c.title+" · "+dn+" / "+n+" "+T("done","tapos")},[h("span",{style:"width:"+(n?Math.round(100*dn/n):0)+"%"})]),h("small",{text:dn+" "+T("of","sa")+" "+n+" "+T("done","tapos")+brParts(its)})])]),h("ol",{class:"lpath lbr-i"},its.map(function(it,i){return brRow(it,i+1,cur)}))]),brExam(c)])}
function brParts(its){var k=[0,0,0,0];its.forEach(function(it){k[["lesson","sim","project","unit"].indexOf(it[0])]++});return " · "+k[0]+" "+T("lessons","aralin")+(k[1]?", sim":"")+", capstone, test"}
function brExam(c){return c.exam?h("details",{class:"cb-exam"},[h("summary",{text:c.exam.label})].concat(c.exam.lines.map(function(x){return h("p",{text:x})}))):null}
function soon(){return h("span",{class:"lbadge lsoon",text:T("Coming soon","Malapit na")})}
var pid=new URLSearchParams(location.search).get("course"),pmod=D.modules.filter(function(x){return x.id===pid})[0];
function back(){return h("a",{class:"btn btn-outline lback",href:"learn.html"},[ico("back",""),T("All courses","Lahat ng kurso")])}
var CP=pid==="certification",K=CP?CRT:BRT;
if(pid==="college-bridge"||CP){m.appendChild(back());var bv=h("section",{class:"lpv lbridge"});m.appendChild(bv);
bv.appendChild(h("p",{class:"lbadges"},[h("span",{class:"lbadge",text:CP?"Advanced":T("College prep · Advanced","Paghahanda sa kolehiyo · Advanced")}),CP||BX.built?h("span",{class:"lbadge",text:T("Preview","Preview")}):soon()]));
bv.appendChild(h("h1",{class:"page-title",text:K[0]}));
bv.appendChild(h("img",{class:"course-cover",src:"art/courses/"+(CP?"certification":"bridge")+".svg",alt:"",width:"640",height:"240"}));
bv.appendChild(h("p",{class:"lpv-intro",text:T(K[1],K[2])}));
bv.appendChild(h("div",{class:"lnote",role:"note"},CP?["In English. Not an official certificate."]:[h("strong",{text:BX.built?T("Opening one course at a time.","Isa-isang binubuksan ang mga kurso."):T("Not open yet.","Hindi pa bukas.")})," "+(BX.built?T(BX.built+" of "+BX.courses+" courses are open. College Bridge courses are in English. Course names and the plan may still change.",BX.built+" sa "+BX.courses+" kurso ang bukas na. Nasa English ang mga kurso ng College Bridge. Puwede pang magbago ang mga pangalan at ang plano."):T("This page shows the plan. Course names and numbers may still change, and nothing here can be started yet.","Ipinapakita ng page na ito ang plano. Puwede pang magbago ang mga pangalan at bilang ng kurso, at wala pang puwedeng simulan dito."))]));
bv.appendChild(h("ul",{class:"lpv-stats","aria-label":T("Planned size","Planong laki")},K[3].split(" · ").map(function(c){return h("li",{text:c})})));
bv.appendChild(h("h2",{text:CP?"Courses":T("Groups and courses","Mga grupo at kurso")}));
var host=h("div");bv.appendChild(host);
function paintGroups(BR){if(!BR||!BR.groups){host.appendChild(h("p",{class:"fb-soft",role:"alert",text:T("This page couldn't load. Check your connection, then try again.","Hindi ma-load ang page. Tingnan ang koneksyon, saka subukan ulit.")}));return}
var groups=h("ol",{class:"lbr"}),focus=null;
BR.groups.forEach(function(g){g.courses.forEach(function(c){if(!focus&&c.built&&(c.items||[]).some(function(it){return !brDone(it)}))focus=c.id})});
BR.groups.forEach(function(g,i){if(CP){groups.appendChild(h("li",{class:"card"},[h("ul",{class:"lbr-c"},g.courses.map(function(c){return brCourse(c,c.id===focus)}))]));return}var n=g.courses.length,o=g.courses.filter(function(c){return c.built}).length,a={class:"lbr-g"};if(o)a.open="";
groups.appendChild(h("li",{class:"card"},[h("details",a,[h("summary",{},[h("h3",{},[h("span",{class:"lunit-n",text:(i+1)+". "}),T(g.name,g.fil)]),h("span",{class:"lbr-st",text:o?o+" "+T("of","sa")+" "+n+" "+T("open","bukas"):T("Coming soon","Malapit na")})]),h("p",{text:T(g.blurb[0],g.blurb[1])}),h("ul",{class:"lbr-c"},g.courses.map(function(c){return brCourse(c,c.id===focus)}))])]));});
host.appendChild(groups);var hx=location.hash&&document.getElementById(location.hash.slice(1));if(hx&&hx.closest(".lbr")){var gd=hx.closest("details.lbr-g");if(gd)gd.open=true;setTimeout(function(){hx.focus()},0)}}
var BK=CP?"RA2Cert":"RA2Bridge";if(window[BK])paintGroups(window[BK]);else{var se=document.createElement("script");se.src=CP?"bridge/certification.js":"bridge/catalog.js";se.onload=function(){paintGroups(window[BK])};se.onerror=function(){paintGroups(null)};document.head.appendChild(se)}
if(!CP){bv.appendChild(h("h2",{text:T("Get ready now","Maghanda na ngayon")}));
bv.appendChild(h("p",{text:T("Start with AI Basics. It's free and open today.","Magsimula sa Batayan ng AI. Libre ito at bukas na ngayon.")}));
bv.appendChild(h("a",{class:"btn btn-solid lgo lpv-go",href:"learn.html?course=ai"},[h("span",{text:T("See AI Basics","Tingnan ang Batayan ng AI")}),ico("next","")]))}return}
if(pmod){var s=stat(pmod),cur=curOf(pmod),o=OUT[pmod.id];
m.appendChild(back());
var pv=h("section",{class:"lpv"});m.appendChild(pv);
pv.appendChild(h("p",{class:"kicker",text:T("Course","Kurso")}));
pv.appendChild(h("h1",{class:"page-title",text:T(pmod.title,pmod.fil)}));
pv.appendChild(h("img",{class:"course-cover",src:"art/courses/"+pmod.id+".svg",alt:"",width:"640",height:"240"}));
if(o)pv.appendChild(h("p",{class:"lpv-intro",text:T(o[0],o[1])}));
var chips=[units(pmod).length+" "+T("units","unit"),s.nL+" "+T(s.nL===1?"lesson":"lessons","na aralin"),s.nS+" "+T(s.nS===1?"simulation":"simulations","simulation"),s.nQ+" "+T("checkpoint quizzes","checkpoint quiz"),s.nU+" unit test",fmtMin(s.min)];
pv.appendChild(h("ul",{class:"lpv-stats","aria-label":T("What's inside","Ano ang laman")},chips.map(function(c){return h("li",{text:c})})));
pv.appendChild(bar(pmod,s));
var tgt=cur||pmod.items[0];
pv.appendChild(h("a",{class:"btn btn-solid lgo lpv-go",href:href(tgt)},[h("span",{text:(s.started?T("Continue","Ituloy"):T("Start","Simulan"))+": "+itemTitle(tgt,pmod)}),ico("next","")]));
var db=dlBox(pmod);if(db)pv.appendChild(db);
if(o){pv.appendChild(h("h2",{text:T("What you'll learn","Ano ang matututunan mo")}));pv.appendChild(h("ul",{class:"lpv-out"},o[2].map(function(x){return h("li",{text:T(x[0],x[1])})})))}
var sims=pmod.items.filter(function(x){return x.type==="sim"});
if(sims.length){pv.appendChild(h("h2",{text:T("Simulations inside","Mga simulation sa loob")}));pv.appendChild(h("ul",{class:"lpv-out"},sims.map(function(x){return h("li",{},[h("strong",{text:title("sim",x.id)}),h("span",{class:"muted",text:" · "+fmtMin(mins(x))})])})))}
pv.appendChild(h("h2",{text:T("Course path","Landas ng kurso")}));
pv.appendChild(h("p",{class:"muted",text:T("Nothing is locked. Each unit ends with checkpoint quizzes; the unit test checks the whole course.","Walang naka-lock. Nagtatapos ang bawat unit sa checkpoint quiz; sinusuri ng unit test ang buong kurso.")}));
pv.appendChild(upath(pmod,cur));
pv.appendChild(h("section",{class:"card lteach"},[h("h2",{text:T("For teachers","Para sa mga guro")}),h("p",{text:T("Times are estimates from each lesson's length. Progress is saved only on each student's phone, so ask students to show their screen.","Tantiya ang mga oras batay sa haba ng bawat aralin. Sa phone lang ng bawat estudyante naka-save ang progress, kaya ipakita sa iyo ang screen nila.")}),h("a",{class:"btn btn-outline",href:"teacher.html",text:T("Teacher page","Page para sa guro")})]));
checkOffline();return}
var top=h("div",{class:"home-top"});m.appendChild(top);
var progressMod=null;if(st.last){D.modules.forEach(function(mod){if(mod.items.some(function(it){return it.id===st.last}))progressMod=mod.id})}
if(!progressMod){D.modules.forEach(function(mod){if(progressMod)return;if(mod.items.some(function(it){return core(it)&&lv0(it.id)>0}))progressMod=mod.id})}
var rl=[],svg='<svg viewBox="0 0 220 64" width="264" height="77" aria-hidden="true" focusable="false"><path d="M50 26h40M130 26h40" stroke="currentColor" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>';
D.modules.forEach(function(mod,i){var x=24+86*i,s=stat(mod),pc=s.nL?s.dn/s.nL:0,lab=mod.id==="ai"?"AI":mod.id==="cyber"?"Cyber":"IT";
svg+='<g transform="translate('+x+' 26)"><circle r="20" class="lr-c"/>'+(s.started?'<circle r="23" class="lr-p" transform="rotate(-90)" stroke-dasharray="'+(144.5*pc).toFixed(1)+' 145"/>':'')+'<path d="'+ROADI[mod.id]+'" class="lr-i"/>'+(progressMod===mod.id?'<circle cx="16" cy="-16" r="5" class="lr-d"/>':'')+'<text y="34" text-anchor="middle" class="lr-t">'+lab+'</text></g>';
rl.push(lab+": "+(s.fin?T("finished","tapos na"):s.started?s.dn+" "+T("of","sa")+" "+s.nL+" "+T("lessons done","aralin ang tapos"):T("not started","hindi pa nasisimulan"))+(progressMod===mod.id?" ("+T("you are here","narito ka")+")":""))});
top.appendChild(h("div",{class:"lhero"},[h("h1",{class:"page-title lh1",text:T("Learn","Matuto")}),h("span",{class:"lroad",role:"img","aria-label":T("Course road. ","Daan ng kurso. ")+rl.join("; "),html:svg+"</svg>"})]));
top.appendChild(h("p",{class:"lsub",text:T("Free lessons on AI, cyber safety and IT. Pick any course; nothing is locked.","Libreng aralin sa AI, cyber safety at IT. Pumili ng kahit anong kurso; walang naka-lock.")}));
var dest=h("div",{id:"home-ask-results",class:"home-ask-results","aria-live":"polite"});
var tstat=h("p",{class:"sr-live",role:"status"}),tres=h("div",{class:"ltres"}),crisisBox=h("div",{class:"home-crisis",hidden:"hidden"});
var tin=h("input",{class:"home-ask-in",type:"search",id:"ltopic",autocomplete:"off",autocorrect:"off",spellcheck:"false",placeholder:T('Try "deepfake" or "scam"','Subukan ang "deepfake" o "scam"')});
var form=h("form",{class:"home-ask lsearch",role:"search",autocomplete:"off",onsubmit:function(e){e.preventDefault();clearTimeout(ttimer);var raw=tin.value;if(!raw.trim())return;topic();if(!crisisBox.hidden)return;if(window.RA2AskSubmit)window.RA2AskSubmit(raw,dest);else{dest.innerHTML="";teacherCard({fromAsk:true})}}},[h("span",{class:"lsico","aria-hidden":"true"}),tin,h("button",{type:"submit",class:"btn btn-solid lask",text:T("Ask","Itanong")})]);
var tchips=h("div",{class:"lchips",role:"group","aria-label":T("Popular topics","Mga sikat na paksa")},TOPICS.map(function(w){return h("button",{type:"button",class:"news-chip lchip","aria-pressed":"false",text:T(w[0],w[1]),onclick:function(){tin.value=w[0];topic();tin.focus()}})}));
top.appendChild(h("div",{class:"ltopic"},[h("label",{class:"llab",for:"ltopic",text:T("Search lessons or ask Mar","Maghanap ng aralin o magtanong kay Mar")}),form,crisisBox,tchips]));top.appendChild(tstat);top.appendChild(tres);top.appendChild(dest);
var cc=null;
if(nu.mode!=="start"){cc=h("section",{class:"card continue-card","aria-labelledby":"continue-title"});
if(nu.mode==="done"){cc.appendChild(h("h2",{id:"continue-title",class:"continue-title",text:T("You finished every lesson. Nice work!","Natapos mo ang lahat ng aralin. Magaling!")}));cc.appendChild(h("p",{class:"muted",text:T("Try a unit test, or look at the College Bridge plan.","Subukan ang unit test, o tingnan ang plano ng College Bridge.")}))}
else{var it=nu.x.it,mod=nu.x.mod,ms=stat(mod),lsn=mod.items.filter(function(x){return x.type===it.type}),pos=lsn.indexOf(it)+1,cm=h("p",{class:"continue-meta",text:metaText(it)});metaEls.push([cm,it]);
cc.appendChild(h("p",{class:"kicker",text:T("Continue where you left off","Ituloy kung saan ka huminto")+" · "+T(mod.title,mod.fil)+" · "+kindLabel(it.type)+" "+pos+" "+T("of","sa")+" "+lsn.length}));
cc.appendChild(h("h2",{id:"continue-title",class:"continue-title",text:itemTitle(it,mod)+continueStepLabel(it)}));
cc.appendChild(cm);cc.appendChild(bar(mod,ms));
cc.appendChild(h("a",{class:"btn btn-solid continue-btn",href:href(it),"aria-describedby":"continue-title"},[h("span",{text:T("Continue","Ituloy")}),ico("next","")]))}
top.appendChild(cc)}
var wh=h("h2",{class:"section-title",text:T("Where do you want to start?","Saan mo gustong magsimula?")});m.appendChild(wh);
var grid=h("div",{class:"course-grid"});m.appendChild(grid);
function ccard(id,badges,ttl,desc,meta,extra,link){return h("section",{class:"card course-card","data-c":id},[h("img",{class:"course-cover",src:"art/courses/"+id+".svg",alt:"",width:"640",height:"240"}),h("div",{class:"lcb"},[badges.length?h("p",{class:"lbadges"},badges):null,ttl,h("p",{class:"ldesc",text:desc}),h("p",{class:"course-count",text:meta})].concat(extra,[link]))])}
D.modules.forEach(function(mod){var s=stat(mod),o=OUT[mod.id];
var ttl=h("h3",{class:"course-title"},[h("span",{text:T(mod.title,mod.fil)}),s.fin?h("span",{class:"lfin"},[ico("check",""),T("Finished","Tapos na")]):null]);
grid.appendChild(ccard(mod.id,mod.id==="ai"&&!s.started?[h("span",{class:"lbadge",text:T("Most students start here","Dito nagsisimula ang karamihan")})]:[],ttl,o?T(o[0],o[1]):"",meta4(mod,s),s.started?[bar(mod,s)]:[],
h("a",{class:"lsee",href:"learn.html?course="+mod.id},[T("See the course","Tingnan ang kurso")+" ",h("span",{"aria-hidden":"true",text:"→"})])))});
grid.appendChild(ccard("bridge",[h("span",{class:"lbadge",text:T("College prep · Advanced","Paghahanda sa kolehiyo · Advanced")}),BX.built?h("span",{class:"lbadge",text:BX.built+" "+T("open","bukas")}):soon()],h("h3",{class:"course-title",text:BRT[0]}),T(BRT[1],BRT[2]),BRT[3],[],
h("a",{class:"lsee",href:"learn.html?course=college-bridge"},[T("See the program","Tingnan ang programa")+" ",h("span",{"aria-hidden":"true",text:"→"})])));
grid.appendChild(ccard("certification",[h("span",{class:"lbadge",text:"Advanced"})],h("h3",{class:"course-title",text:CRT[0]}),CRT[1],CRT[3],[],
h("a",{class:"lsee",href:"learn.html?course=certification"},[T("See the program","Tingnan ang programa")+" ",h("span",{"aria-hidden":"true",text:"→"})])));
function bagOf(it){var L=it.type==="lesson"?D.lessons[it.id]:null;return (itemTitle(it,{title:"",fil:""})+" "+(L?(L.titleFil||"")+" "+(L.cards||[]).map(function(c){return (c.h||"")+" "+(c.t||"")+" "+(c.hf||"")+" "+(c.tf||"")}).join(" "):"")).toLowerCase()}
function topic(){var v=tin.value.trim();tres.innerHTML="";crisisBox.innerHTML="";crisisBox.hidden=true;dest.innerHTML="";
[].forEach.call(tchips.children,function(b,i){b.setAttribute("aria-pressed",TOPICS[i][0].toLowerCase()===v.toLowerCase()?"true":"false")});
function show(on){grid.hidden=!on;wh.hidden=!on;if(cc)cc.hidden=!on}
if(v.length<2){show(true);tstat.textContent="";return}
var g=runAskSafety(v);
if(g.closed||(g.verdict&&(g.verdict.label==="crisis"||g.verdict.label==="harmful"))){tstat.textContent="";show(true);crisisBox.hidden=false;
crisisBox.appendChild(h("button",{type:"button",class:"btn need-help-btn home-live-help","aria-label":"Need help? / Kailangan ng tulong?",onclick:function(){teacherCard()}},[ico("help",""),"Need help? / Kailangan ng tulong?"]));
crisisBox.appendChild(h("p",{class:"home-crisis-note"},[h("span",{lang:"fil",text:"Hindi ka nag-iisa. May makakausap ka. "}),h("span",{lang:"en",text:"You're not alone. There's someone to talk to."})]));return}
var ws=g.scrub.clean.toLowerCase().split(/\s+/).filter(function(w){return w.length>1}).map(function(w){return SYN[w]||[w]});if(!ws.length){show(true);return}
show(false);var n=0;
D.modules.forEach(function(mod){var hit=mod.items.filter(function(it){var b=bagOf(it);return ws.every(function(a){return a.some(function(w){return b.indexOf(w)>=0})})});if(!hit.length)return;n+=hit.length;
tres.appendChild(h("section",{class:"card ltres-c"},[h("h3",{class:"course-title",text:T(mod.title,mod.fil)}),path(mod,curOf(mod),hit)]))});
function addBr(B){if(!B||!B.groups)return;(B.groups||[]).forEach(function(g){(g.courses||[]).forEach(function(c){if(c.status&&c.status!=="built")return;var items=c.items||[];var hit=items.filter(function(it){var b=((it[2]||"")+" "+(it[1]||"")).toLowerCase();return ws.every(function(a){return a.some(function(w){return b.indexOf(w)>=0})})});if(!hit.length)return;n+=hit.length;tres.appendChild(h("section",{class:"card ltres-c"},[h("h3",{class:"course-title",text:c.title}),h("ul",{class:"lpath"},hit.map(function(it){return h("li",{},[h("a",{class:"mrow",href:brHref(it),text:it[2]||it[1]})])}))]))})})}
function ld(k,s){if(window[k])addBr(window[k]);else if(!ld[k]){ld[k]=1;var e=document.createElement("script");e.src=s;e.onload=function(){if(tin.value.trim().length>1)topic()};document.head.appendChild(e)}}
ld("RA2Bridge","bridge/catalog.js");ld("RA2Cert","bridge/certification.js");
var msg=n?n+" "+T(n===1?"lesson matches":"lessons match","na aralin ang tugma"):T("No lessons match this topic.","Walang araling tugma sa paksang ito.");tstat.textContent=msg;
if(!n){tres.appendChild(h("p",{class:"muted lempty",text:msg+" "+T("Tap Ask to ask Mar instead.","Pindutin ang Itanong para magtanong kay Mar.")}));show(true)}
else tres.appendChild(h("button",{type:"button",class:"btn btn-outline",text:T("Show all courses","Ipakita ang lahat ng kurso"),onclick:function(){tin.value="";topic();tin.focus()}}));paintMeta()}
var ttimer=null;tin.addEventListener("input",function(){clearTimeout(ttimer);ttimer=setTimeout(topic,250)});
checkOffline()};
})();
