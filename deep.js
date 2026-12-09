/* Red Arrow v2: full lessons, unit tests and the AI project, lazy-loaded by v2.js.
   Content files live in deep/<id>.js and are built from the faculty markdown by build_deep.py.
   FILIPINO DRAFT: every Filipino block is marked DRAFT until native-speaker review.
   Written answers stay in memory on this phone only: never saved, logged or sent. */
(function(){
var W=window;
/* Crisis phrases for written boxes (same terms as the Ask Mar search list), checked next to RA2Safety.classify. */
var CRISIS=/\b(mamatay|magpakamatay|nagpakamatay|pakamatay|papakamatay|suicide|suicidal|self ?harm|kill mysel[fv]e?s?|hurt myself|saktan (ang|ko) (ang )?sarili|patayin ko (ang )?sarili|(ayoko|ayaw ko) (na|ng|nang) mabuhay|dont want to live)\b/;
function norm(s){return String(s||"").toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim()}
function isCrisis(text){var t=String(text||"");if(!t.trim())return false;try{var S=W.RA2Safety;if(S&&typeof S.classify==="function"){var v=S.classify(t);if(v&&v.label==="crisis")return true}}catch(e){}return CRISIS.test(norm(t))}
W.RA2DeepCrisis=isCrisis;
W.RA2DeepRender=function(m,id,A){
 var h=A.h,T=A.T,fil=A.fil,D=A.D,d=(W.RA2DeepData||{})[id];
 m.innerHTML="";if(!d){m.appendChild(h("p",{class:"fb-soft",text:T("This page couldn't load.","Hindi ma-load ang page na ito.")}));return}
 function X(pair){return fil&&pair[1]?pair[1]:pair[0]}            /* html pair */
 function isF(pair){return !!(fil&&pair&&pair[1])}
 function draft(pair){return isF(pair)?h("span",{class:"draft-tag",text:"FIL: DRAFT"}):null}
 function nbspify(s){return String(s||"").replace(/\b(RA) (\d+)/g,"$1\u00a0$2").replace(/\b(Arts?\.) (\d[\d.\-–]*)/g,"$1\u00a0$2").replace(/\b(ISO\/IEC) (\d+)/g,"$1\u00a0$2")}
 function H(t,a,html){var e=h(t,a||{});e.innerHTML=nbspify(html);return e}
 function blk(pair,cls){var w=h("div",{class:cls||"deep-text"});if(isF(pair))w.appendChild(draft(pair));w.appendChild(H("div",{lang:isF(pair)?"fil":"en"},X(pair)));return w}
 function lessonKey(mod,n){if(!n)return null;if(mod==="cb")return d.course+"-l"+n;if(n<=2)return mod==="ai"?"ai"+n:"cy"+n;return (mod==="ai"?"ai":"cy")+"-l"+(n<10?"0":"")+n}
 m.appendChild(h("p",{class:"kicker",text:d.qs&&!d.steps?T("Unit test","Unit test"):d.sec?(d.m==="cb"?T("Capstone","Capstone"):T("Module project","Proyekto ng module")):T("Lesson","Aralin")+(d.n?" "+d.n+(d.of?" "+T("of","sa")+" "+d.of:""):"")}));if(d.path)m.insertBefore(pathNote(),m.lastChild);
 var isU=!!(d.qs&&!d.steps),rawT=isU?(T("Unit test · ","Unit test · ")+d.qs.length+" "+T("questions","na tanong")):X(d.title),mcl=!isU&&String(rawT).match(/^(.*?) \((Clause[s]? [^)]+|overview)\)$/),tt=h("h1",{class:"page-title"});
 tt.textContent=nbspify(mcl?mcl[1]:rawT);m.appendChild(tt);if(mcl)m.appendChild(h("p",{class:"clause-chip",text:mcl[2]}));
 var hasFil=(function scan(o){if(Array.isArray(o)){if(o.length===2&&typeof o[0]==="string"&&typeof o[1]==="string")return !!(o[1].trim()&&o[1]!==o[0]);return o.some(scan)}if(o&&typeof o==="object")return Object.keys(o).some(function(k){return k!=="csta"&&scan(o[k])});return false})(d);
 if(fil){if(!hasFil){document.querySelectorAll(".draft-banner").forEach(function(e){e.remove()});m.appendChild(h("p",{class:"draft-note no-fil-note",role:"note",text:"Wala pang Filipino ang araling ito. English muna."}))}else m.appendChild(h("p",{class:"draft-note",role:"note",text:"Filipino: DRAFT — para sa native-speaker review. Puwedeng may mali pa ang salin."}))}
 if(d.min||d.csta&&d.csta.length)m.appendChild(h("p",{class:"muted",text:(d.min?"~"+d.min+" min":"")+(d.csta&&d.csta.length?" · CSTA "+d.csta.map(function(x){return x.replace(/-/g,"\u2011")}).join(", "):"")+(d.ai4k12?" · AI4K12 "+d.ai4k12:"")}));
 (d.notes||[]).forEach(function(n){m.appendChild(blk(n,"deep-note"))});
 /* ---- one multiple-choice question with letter feedback ---- */
 var stats={ok:0,n:0};
 function mcq(q,k,label,onDone){
  var box=h("div",{class:"quiz deep-q"}),qq=[q.q[0],q.q[1]],ch=isF(qq)&&q.ch[1].length?q.ch[1]:q.ch[0],F=isF(qq);
  box.appendChild(h("p",{class:"kicker",text:label}));if(F)box.appendChild(draft(qq));
  box.appendChild(H("p",{class:"quiz-q"},X(qq)));
  var list=h("div",{class:"choices",role:"group"}),fb=h("div",{role:"status","aria-live":"polite"}),first=true,done=false;
  ch.forEach(function(c,j){var b=h("button",{type:"button",class:"choice","aria-pressed":"false",onclick:function(){if(done)return;
    [].forEach.call(list.children,function(x){x.classList.remove("selected","wrong");x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true");fb.innerHTML="";
    if(j===q.a){done=true;b.classList.add("correct");if(first)stats.ok++;stats.n++;fb.appendChild(H("div",{class:"fb-good"},"<strong>"+T("Right!","Tama!")+"</strong> "+X(q.why)+(q.pk&&X(q.pk)?"<br><span class='deep-pk'>"+T("If you picked another: ","Kung iba ang pinili mo: ")+X(q.pk)+"</span>":"")));onDone&&onDone()}
    else{first=false;b.classList.add("wrong");fb.appendChild(h("div",{class:"fb-soft",text:T("Not quite — that's okay. Try another choice.","Hindi pa — ayos lang. Subukan ang ibang sagot.")}))}}});
   b.innerHTML="<span class='deep-letter'>"+"ABCD".charAt(j)+")</span><span class='choice-text'>"+c+"</span>";list.appendChild(b)});
  box.appendChild(list);box.appendChild(fb);return box}
 /* ---- written answer: memory only, crisis check on input and blur ---- */
 function written(w,i){
  var persist=w.persist==="session"||/-cap$/.test(d.id||""),key=persist?("ra-w-"+d.id+"-"+i):null;
  var sec=h("section",{class:"card deep-sec"},[h("h2",{text:T("Explain your thinking","Ipaliwanag ang iniisip mo")})]);
  sec.appendChild(blk(w.p));
  var tid="deep-w-"+i,ta=h("textarea",{id:tid,class:"text-input deep-ta",rows:"5",autocomplete:"off",spellcheck:"true","aria-describedby":tid+"-n"});
  if(persist){try{var sv=sessionStorage.getItem(key);if(sv)ta.value=sv}catch(e){}}
  sec.appendChild(h("label",{for:tid,class:"field-label",text:T("Your answer","Ang sagot mo")}));sec.appendChild(ta);
  var note=persist?T("Saved on this phone until you close this tab. Never sent.","Naka-save sa phone na ito hanggang isara mo ang tab. Hindi ipinapadala."):T("Your answer stays on this phone and is never sent or saved.","Nananatili sa phone na ito ang sagot mo at hindi ipinapadala o sine-save.");
  sec.appendChild(h("p",{id:tid+"-n",class:"muted note-line",text:note+(fil&&hasFil?" (FIL: DRAFT)":"")}));
  var help=h("div",{class:"deep-help",hidden:""},[h("button",{type:"button",class:"btn need-help-btn",onclick:function(){A.teacherCard()}},[A.ico("help",""),T("Need help?","Kailangan ng tulong?")]),h("p",{text:T("You're not alone. A trusted adult can help.","Hindi ka nag-iisa. May adultong puwedeng tumulong.")})]);
  sec.appendChild(help);
  function revealHelp(){var btn=help.querySelector(".need-help-btn")||help;if(!btn||help.hasAttribute("hidden"))return;try{btn.scrollIntoView({block:"nearest",inline:"nearest"})}catch(e){btn.scrollIntoView(false)}}
  function chk(){var c=isCrisis(ta.value);if(c){help.removeAttribute("hidden");revealHelp()}else help.setAttribute("hidden","")}
  if(window.visualViewport)visualViewport.addEventListener("resize",revealHelp);else window.addEventListener("resize",revealHelp)
  function saveW(){if(!key)return;try{sessionStorage.setItem(key,ta.value)}catch(e){}}
  var undoTxt=null,undoT=null,toast=null;
  function dropUndo(){undoTxt=null;if(undoT){clearTimeout(undoT);undoT=null}if(toast){toast.remove();toast=null}}
  function clearW(){ta.value="";if(key){try{sessionStorage.removeItem(key)}catch(e){}}chk()}
  function showUndo(){var u=undoTxt;dropUndo();undoTxt=u;var b=h("button",{type:"button",class:"btn btn-outline",text:T("Undo","Ibalik")});toast=h("div",{class:"ra-toast",role:"status"},[h("span",{text:T("Answers cleared.","Nabura ang sagot.")}),b]);b.onclick=function(){if(undoTxt!=null){ta.value=undoTxt;saveW();chk()}dropUndo();ta.focus()};acts.parentNode.insertBefore(toast,acts);undoT=setTimeout(dropUndo,5000)}
  function onClear(){undoTxt=ta.value;clearW();showUndo();ta.focus()}
  ta.addEventListener("input",function(){chk();saveW()});ta.addEventListener("blur",chk);
  chk(); /* restored session text: same crisis check, no stored flag */
  var show=h("button",{type:"button",class:"btn btn-solid deep-show-btn",text:T("Show my teacher","Ipakita sa titser"),onclick:function(){dropUndo();showTeacher(ta.value);clearW()}});
  var clr=h("button",{type:"button",class:"btn btn-outline deep-clear",text:T("Clear my answers","Burahin ang sagot ko"),onclick:onClear});
  var acts=h("div",{class:"quiz-actions deep-w-acts"},[show,clr]);sec.appendChild(acts);
  checks(sec,w.ck);return sec}
 function checks(sec,ck){var list=isF(ck)&&ck[1].length?ck[1]:ck[0];if(!list||!list.length)return;sec.appendChild(h("h3",{text:T("Check yourself","Suriin ang sarili")}));if(isF(ck)&&ck[1].length)sec.appendChild(draft(ck));
  var ul=h("ul",{class:"deep-checks"});list.forEach(function(x,j){var cid="ck-"+Math.random().toString(36).slice(2,8),lab=String(x||"").replace(/^Rubric:\s*/i,"");ul.appendChild(h("li",{},[h("input",{type:"checkbox",id:cid}),H("label",{for:cid},lab)]))});sec.appendChild(ul)}
 function showTeacher(text){var o=h("div",{class:"overlay deep-show",role:"dialog","aria-modal":"true","aria-label":T("Answer for my teacher","Sagot para sa titser")});
  var close=h("button",{type:"button",class:"btn btn-solid",text:T("Close","Isara"),onclick:function(){o.remove()}});
  o.appendChild(h("div",{class:"deep-show-in"},[h("p",{class:"deep-show-t",text:text||T("(No answer yet)","(Wala pang sagot)")}),close]));
  o.addEventListener("keydown",function(e){if(e.key==="Escape")o.remove()});document.body.appendChild(o);close.focus()}
 function safetyBox(s){var b=h("aside",{class:"deep-safety",role:"note"},[h("p",{class:"kicker",text:T("Safety","Kaligtasan")})]);b.appendChild(blk(s));return b}

 /* ---- College Bridge and Certification: next link, tap-to-load demo, tap-to-load teacher notes (kept out of the lesson file to save data) ---- */
 /* session-only ra-ui: where a sim box came from, so the sim can send the student back to that lesson step */
 function ru(f){try{var o=JSON.parse(sessionStorage.getItem("ra-ui")||"{}");f(o);sessionStorage.setItem("ra-ui",JSON.stringify(o))}catch(e){}}
 function pathStarted(cid){var s=(A.st&&A.st.m)||{},k;for(k in s){if(k.indexOf(cid+"-")===0&&s[k]>0)return true}return false}
 function pathNote(){var p=d.path,w=h("div",{class:"cb-path",role:"note"},[h("p",{class:"cb-path-n",text:p.label+" · "+T("Course","Kurso")+" "+p.n+" "+T("of","sa")+" "+p.of})]);
  if(p.n>1&&p.first&&!pathStarted(p.first.id))w.appendChild(h("a",{class:"cb-path-start",href:p.first.href},[T("Start with Course 1","Magsimula sa Kurso 1")+": "+p.first.title+" ",h("span",{"aria-hidden":"true",text:"→"})]));return w}
 function nextCourse(){var p=d.path,nx=p.next,c=h("section",{class:"card cb-next"}),pm=p.mod||{name:"College Bridge",href:"learn.html?course=college-bridge"};
  if(nx){c.appendChild(h("p",{class:"kicker",text:T("Next course","Susunod na kurso")+" · "+T("Course","Kurso")+" "+nx.n+" "+T("of","sa")+" "+p.of}));c.appendChild(h("h2",{text:nx.title}));c.appendChild(h("a",{class:"btn btn-solid",href:nx.href,text:nx.built?T("Start the next course","Simulan ang susunod na kurso"):T("See it in "+pm.name,"Tingnan sa "+pm.name)}))}
  else{c.appendChild(h("p",{class:"kicker",text:p.label+" · "+T("Course","Kurso")+" "+p.n+" "+T("of","sa")+" "+p.of}));c.appendChild(h("h2",{text:T("That's the last course in this path","Ito ang huling kurso sa path na ito")}));if(p.first&&!pathStarted(p.first.id))c.appendChild(h("a",{class:"btn btn-outline",href:p.first.href,text:T("Start with Course 1","Magsimula sa Kurso 1")+": "+p.first.title}));c.appendChild(h("a",{class:"btn btn-solid",href:pm.href,text:T("Back to "+pm.name,"Bumalik sa "+pm.name)}))}
  return c}
 function nextBtn(){return h("div",{class:"quiz-actions"},[h("a",{class:"btn btn-solid",href:d.next.href,text:d.next.label})])}
 function loadJs(src,ok,bad){var e=document.createElement("script");e.src=src;e.onload=ok;e.onerror=bad;document.head.appendChild(e)}
 function demo(name){var w=h("div",{class:"deep-demo"}),out=h("div"),msg=h("p",{class:"muted","aria-live":"polite"}),b=h("button",{type:"button",class:"btn btn-outline",text:T("Try the demo","Subukan ang demo"),onclick:function(){b.disabled=true;
   function run(){b.remove();try{W.RA2Demos[name](out)}catch(e){msg.textContent=T("The demo couldn't start.","Hindi masimulan ang demo.")}}
   if((W.RA2Demos||{})[name])run();else loadJs("bridge/demos/"+name+".js",run,function(){b.disabled=false;msg.textContent=T("The demo couldn't load. Check your connection.","Hindi ma-load ang demo. Tingnan ang koneksyon.")})}});
  w.appendChild(b);w.appendChild(out);w.appendChild(msg);return w}
 function teacher(){var det=h("details",{class:"card deep-teacher"}),body=h("div"),done=false;det.appendChild(h("summary",{text:T("For teachers","Para sa mga guro")}));det.appendChild(body);
  function fill(){var t=((W.RA2BridgeTeacher||{})[d.course]||{lessons:[]}).lessons[d.n-1];if(!t){body.textContent=T("Teacher notes couldn't load.","Hindi ma-load ang notes ng guro.");return}
   body.appendChild(H("p",{},"<strong>Goal:</strong> "+t.goal));body.appendChild(H("div",{},"<h3>Worked answers</h3>"+t.answers));
   body.appendChild(h("h3",{text:"Common mistakes"}));body.appendChild(h("ul",{},t.mistakes.map(function(x){return h("li",{text:x})})));
   body.appendChild(H("p",{},"<strong>College-level extension:</strong> "+t.ext));body.appendChild(h("h3",{text:"Further reading"}));
   body.appendChild(h("ul",{},t.read.map(function(x){return h("li",{text:x.t+(x.u?" — "+x.u:"")})})))}
  det.addEventListener("toggle",function(){if(!det.open||done)return;done=true;if((W.RA2BridgeTeacher||{})[d.course])fill();else loadJs("bridge/"+d.course+"-teacher.js",fill,function(){done=false;body.textContent=T("Teacher notes couldn't load. Check your connection.","Hindi ma-load ang notes ng guro. Tingnan ang koneksyon.")})});
  return det}
 /* ---- lesson ---- */
 if(d.steps){
  A.up(id,1);A.st.last=id;A.save(A.st);
  d.steps.forEach(function(s,i){var c=h("section",{class:"step-card deep-step",id:"step-"+(i+1),tabindex:"-1"},[h("div",{class:"art","aria-hidden":"true",text:s.icon}),h("p",{class:"kicker",text:T("Step ","Hakbang ")+(i+1)+"/"+d.steps.length})]);
   c.appendChild(H("h2",{tabindex:"-1"},s.h));c.appendChild(blk(s.t));
   if(s.demo)c.appendChild(demo(s.demo));
   if(s.box){var bx=h("div",{class:"deep-note"});bx.appendChild(H("h3",{},s.box.h));bx.appendChild(blk(s.box.t));if(s.box.sim)bx.appendChild(h("a",{class:"btn btn-solid",href:"sim.html?id="+s.box.sim,onclick:function(){ru(function(o){o.bl=id;o.bs=i+1;o.bt=Date.now();o.bsim=s.box.sim})}},[T("Try it in the sim","Subukan sa sim")]));c.appendChild(bx)}
   m.appendChild(c);
   /* AI L13: the safety lines stay always open, read in order right after Step 4 (Child Safety). */
   if(d.safety&&((id==="ai-l13"&&i===3)||(id!=="ai-l13"&&i===d.steps.length-1)))m.appendChild(safetyBox(d.safety))});
  var hs=/^#step-\d+$/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(hs)setTimeout(function(){hs.scrollIntoView();(hs.querySelector("h2")||hs).focus({preventScroll:true});ru(function(o){delete o.bl;delete o.bs})},0);
  var pr=h("section",{class:"deep-sec"},[h("h2",{text:T("Practice","Pagsasanay")})]);m.appendChild(pr);
  var left=d.qs.length;d.qs.forEach(function(q,k){pr.appendChild(mcq(q,k,T("Question ","Tanong ")+(k+1)+"/"+d.qs.length,function(){left--;if(!left){A.up(id,stats.ok===d.qs.length?3:2)}}))});
  if(d.written)m.appendChild(written(d.written,0));
  var gd=h("section",{class:"card deep-sec"},[h("h2",{text:T("Go deeper","Palalimin pa")})]);
  if(d.deeper.concept){gd.appendChild(H("h3",{},"🧠 "+(d.deeper.concept.h||T("Key idea","Pangunahing ideya"))));gd.appendChild(blk(d.deeper.concept.t))}
  d.deeper.qs.forEach(function(q,k){gd.appendChild(mcq(q,k,T("Harder question ","Mas mahirap na tanong ")+(k+1)))});
  var hd=d.deeper.hands;if(hd){gd.appendChild(h("h3",{text:"🛠️ "+T("Hands-on","Gawain")+" "+String(hd.h||"").replace(/<[^>]+>/g,"")}));gd.appendChild(blk(hd.t));checks(gd,hd.ck)}
  m.appendChild(gd);
  if(d.teacher)m.appendChild(teacher());
  if(d.next){m.appendChild(nextBtn())}else{var nx=A.nextAfter(id);m.appendChild(h("div",{class:"quiz-actions"},[h("a",{class:"btn btn-solid",href:nx?A.href(nx):"learn.html",text:nx?T("Next activity","Susunod na gawain"):T("Done","Tapos")})]))}
 }
 /* ---- unit test: one question per screen, then score and explanations ---- */
 else if(d.qs){
  if(d.intro)m.appendChild(blk(d.intro,"deep-note"));
  else m.appendChild(h("p",{class:"muted",text:T("Pass mark: ","Pasadong iskor: ")+d.pass+"/"+d.qs.length+" (80%)"}));
  var sel=[],k=0,stage=h("div"),nav=h("div",{class:"quiz-actions"}),res=h("div",{tabindex:"-1"});
  function paintQ(){stage.innerHTML="";nav.innerHTML="";
   var q=d.qs[k],qq=q.q,F=isF(qq),ch=F&&q.ch[1].length?q.ch[1]:q.ch[0],box=h("div",{class:"quiz deep-q"});
   box.appendChild(h("p",{class:"kicker",text:T("Question ","Tanong ")+(k+1)+" "+T("of ","sa ")+d.qs.length}));if(F)box.appendChild(draft(qq));
   if(q.warn)box.appendChild(blk(q.warn,"deep-safety"));
   box.appendChild(H("p",{class:"quiz-q"},X(qq)));var list=h("div",{class:"choices",role:"group"});
   ch.forEach(function(c,j){var b=h("button",{type:"button",class:"choice","aria-pressed":sel[k]===j?"true":"false",onclick:function(){sel[k]=j;[].forEach.call(list.children,function(x){x.classList.remove("selected");x.setAttribute("aria-pressed","false")});b.classList.add("selected");b.setAttribute("aria-pressed","true");nx.disabled=false}});b.innerHTML="<span class='deep-letter'>"+"ABCD".charAt(j)+")</span><span class='choice-text'>"+c+"</span>";if(sel[k]===j)b.classList.add("selected");list.appendChild(b)});
   box.appendChild(list);stage.appendChild(box);
   var last=k===d.qs.length-1,nx=h("button",{type:"button",class:"btn btn-solid",text:last?T("Check my answers","Tingnan ang mga sagot ko"):T("Next","Susunod"),disabled:sel[k]==null,onclick:function(){if(sel[k]==null)return;if(!last){k++;paintQ()}else finish()}});
   if(k>0)nav.appendChild(h("button",{type:"button",class:"btn btn-outline",text:T("Back","Bumalik"),onclick:function(){k--;paintQ()}}));
   nav.appendChild(nx)}
  function finish(){var ok=0;d.qs.forEach(function(q,i){if(sel[i]===q.a)ok++;var key=lessonKey(d.m,q.l);if(sel[i]===q.a&&key&&(D.lessons[key]||d.m==="cb"))A.up(key,4)});
   A.st.pts+=ok*10;A.save(A.st);var pass=ok>=d.pass;stage.innerHTML="";nav.innerHTML="";nav.hidden=true;
   d.qs.forEach(function(q,i){var qq=q.q,F=isF(qq),ch=F&&q.ch[1].length?q.ch[1]:q.ch[0],box=h("div",{class:"quiz deep-q"}),right=sel[i]===q.a;
    box.appendChild(h("p",{class:"kicker",text:T("Question ","Tanong ")+(i+1)+" "+T("of ","sa ")+d.qs.length}));if(F)box.appendChild(draft(qq));
    box.appendChild(H("p",{class:"quiz-q"},X(qq)));var list=h("div",{class:"choices"});
    ch.forEach(function(c,j){var b=h("button",{type:"button",class:"choice"+(j===q.a?" correct":(j===sel[i]?" wrong":"")),disabled:"disabled"});b.innerHTML="<span class='deep-letter'>"+"ABCD".charAt(j)+")</span><span class='choice-text'>"+c+"</span>";list.appendChild(b)});
    box.appendChild(list);box.appendChild(H("div",{class:right?"fb-good":"fb-soft"},"<strong>"+(right?T("✓ Right: ","✓ Tama: "):T("✗ Not quite: ","✗ Hindi pa: ")+"("+T("Answer: ","Sagot: ")+"ABCD".charAt(q.a)+") ")+"</strong>"+X(q.why)));stage.appendChild(box)});
   res.innerHTML="";res.appendChild(h("div",{class:"quiz"},[h("h2",{text:ok+"/"+d.qs.length+" · "+(pass?T("You passed!","Pasado ka!"):T("Not yet: "+(d.pass-ok)+" to pass","Hindi pa: "+(d.pass-ok)+" ang kailangan para pumasa"))}),h("p",{class:"muted",text:T("Explanations are under each question.","Nasa ilalim ng bawat tanong ang paliwanag.")}),h("div",{class:"quiz-actions deep-result-actions"},[h("button",{type:"button",class:pass?"btn btn-outline":"btn btn-solid",text:T("Try again","Subukan ulit"),onclick:function(){location.reload()}}),h("a",{class:pass?"btn btn-solid":"btn btn-outline",href:"learn.html",text:T("Back to courses","Bumalik sa mga kurso")})])]));res.focus({preventScroll:true});var lq=stage.querySelector(".deep-q:last-child"),lf=lq&&lq.querySelector(".fb-good,.fb-soft");if(lf){lf.scrollIntoView({block:"nearest"});requestAnimationFrame(function(){lf.scrollIntoView({block:"nearest"})})}}
  m.appendChild(stage);m.appendChild(nav);m.appendChild(res);paintQ();if(d.path)m.appendChild(nextCourse());
 }
 /* ---- module project ---- */
 else if(d.sec){
  A.up(id,1);
  function secs(late){d.sec.forEach(function(s){if(!s.late!==!late)return;var c=h("section",{class:"card deep-sec"});c.appendChild(H("h2",{},s.h));if(X(s.t))c.appendChild(blk(s.t));
   s.sub.forEach(function(u){c.appendChild(H("h3",{},u.h));c.appendChild(blk(u.t))});m.appendChild(c)})}
  secs(false);
  /* standalone sittings: 4 full-width cards, none locked; each opens with its recap line above the first question */
  if(d.sittings){var sw=h("section",{class:"card deep-sec"},[h("h2",{text:T("Choose a sitting","Pumili ng sitting")})]),vw=h("div",{class:"deep-sec cb-sit-views",hidden:""}),bk=h("button",{type:"button",class:"btn btn-outline cb-sit-back",text:T("← All sittings","← Lahat ng sitting")}),bts=[],vs=[];
   function show(n){[].forEach.call(m.children,function(e){if(e.classList.contains("deep-sec")&&e!==vw)e.hidden=!!n});vw.hidden=!n;vs.forEach(function(v,k){v.hidden=k+1!==n});try{history.replaceState(null,"",n?"#sitting-"+n:location.pathname+location.search)}catch(e){}
    if(n){var hd=vs[n-1].querySelector("h2");hd.scrollIntoView();hd.focus({preventScroll:true})}else{window.scrollTo(0,0);if(bts[0])bts[0].focus()}}
   bk.addEventListener("click",function(){show(0)});vw.appendChild(bk);
   d.sittings.forEach(function(s){var b=h("button",{type:"button",class:"btn btn-outline cb-sit",onclick:function(){show(s.n)}},[h("span",{class:"cb-sit-n",text:s.label}),h("span",{text:s.name})]);bts.push(b);sw.appendChild(b);
    var v=h("div",{class:"cb-sit-view",hidden:""}),hd=h("h2",{tabindex:"-1"},[h("span",{class:"cb-sit-fn",text:s.name}),h("span",{class:"cb-nowrap",text:s.label})]);v.appendChild(hd);var rc=h("div",{class:"deep-note"});rc.appendChild(blk(s.recap));v.appendChild(rc);v.appendChild(blk(s.t));v.appendChild(written(s.written,s.n));vs.push(v);vw.appendChild(v)});
   m.appendChild(sw);m.appendChild(vw);var sh=location.hash.match(/^#sitting-([1-4])$/);if(sh)setTimeout(function(){show(+sh[1])},0)}
  secs(true);
  if(d.written)m.appendChild(written(d.written,0));
  var go=d.next?nextBtn():h("div",{class:"quiz-actions"},[h("a",{class:"btn btn-solid",href:"learn.html",text:T("Back to courses","Bumalik sa mga kurso")})]);
  var na=go.querySelector("a");if(na)na.addEventListener("click",function(){A.up(id,2);try{Object.keys(sessionStorage).forEach(function(k){if(k.indexOf("ra-w-"+id)===0)sessionStorage.removeItem(k)})}catch(e){}});
  m.appendChild(go);
 }
};
})();
