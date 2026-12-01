/* Red Arrow Hub v36: Careers > Find your path. 8 questions, simple points you can see ("Why this match").
   Saved on this device only as 8 answer numbers in localStorage "ra-path" (no name or other personal info).
   Loaded on demand; precached by sw.js. FIL: DRAFT (A27). */
(window.RA2CP=window.RA2CP||{}).path=function(box,x){var h=x.h,T=x.T,L=x.L,C=x.C,panel=box.parentNode,K="ra-path";
 var JOBS=C.jobs.afterShs.concat(C.jobs.degree),NA=C.jobs.afterShs.length,JT=["it","it","it","ai","cyber","cyber","it","it","ai","cyber"],CR={ai:"co3",cyber:"co0",it:"co2"};
 /* [question, [option, {job index: points}]...] */
 var Q=[
  [T("Which track interests you most?","Aling track ang pinakagusto mo?"),[["AI",{3:2,8:3}],["Cyber",{4:3,5:2}],["IT",{0:2,1:2,6:3,7:2}],[T("Not sure yet","Hindi pa sigurado"),{0:1,2:1,9:1}]]],
  [T("What's your plan after senior high?","Ano ang plano mo pagkatapos ng senior high?"),[[T("College","Kolehiyo"),{4:2,5:2,6:2,7:2,8:2,9:2}],[T("Work first","Magtrabaho muna"),{0:2,1:2,2:2,3:2}],["TESDA",{0:2,1:3,6:1}],[T("Not sure yet","Hindi pa sigurado"),{}]]],
  [T("What can your family pay for school?","Magkano ang kaya ng pamilya mo para sa pag-aaral?"),[[T("Free only (public school)","Libre lang (pampublikong paaralan)"),{}],[T("We can pay some","May kaunting kaya kami"),{}],[T("I need a scholarship","Kailangan ko ng scholarship"),{}]]],
  [T("Where can you study or work?","Saan ka puwedeng mag-aral o magtrabaho?"),[[T("Near home (Pangasinan)","Malapit sa bahay (Pangasinan)"),{}],[T("Baguio is OK","Okay ang Baguio"),{}],[T("Online","Online"),{2:1,3:2,7:1}],[T("Abroad, with a scholarship","Sa ibang bansa, may scholarship"),{}]]],
  [T("What device do you use most?","Anong device ang madalas mong gamit?"),[[T("A phone","Phone"),{2:1,3:1}],[T("A shared computer","Computer na hiraman"),{0:1,1:1}],[T("My own laptop","Sariling laptop"),{4:1,7:2,8:1}]]],
  [T("How do you like to learn?","Paano mo gustong matuto?"),[[T("Hands-on, fixing things","Hands-on, nag-aayos ng gamit"),{0:1,1:3,6:1}],[T("Reading and writing","Pagbasa at pagsulat"),{5:3,9:1}],[T("Talking with people","Pakikipag-usap sa tao"),{0:2,2:3,9:2}],[T("Puzzles and numbers","Puzzle at numero"),{4:2,7:2,8:3}]]],
  [T("When do you want to start working?","Kailan mo gustong magsimulang magtrabaho?"),[[T("Within 1 year","Sa loob ng 1 taon"),{0:2,1:2,2:2,3:2}],[T("In 2 to 4 years","Sa 2 hanggang 4 na taon"),{4:1,5:1,6:1,7:1,8:1,9:1}],[T("Not sure yet","Hindi pa sigurado"),{}]]],
  [T("What would you like your work to do?","Ano ang gusto mong magawa ng trabaho mo?"),[[T("Help people","Tumulong sa tao"),{0:2,2:2,9:1}],[T("Protect people and data","Protektahan ang tao at data"),{4:3,5:2}],[T("Build things","Gumawa ng bagay"),{1:1,6:2,7:3}],[T("Teach others","Magturo sa iba"),{9:3}]]]];
 function get(){return x.saved()}
 function put(a){try{a?localStorage.setItem(K,JSON.stringify({a:a})):localStorage.removeItem(K)}catch(e){}x.refresh()}
 var ans=get()||[],qi=0,edit=-1;
 function score(a){return JOBS.map(function(j,k){var s=0,why=[];a.forEach(function(o,q){var v=(Q[q][1][o]||[0,{}])[1][k];if(v){s+=v;why.push(Q[q][1][o][0]+" (+"+v+")")}});return {k:k,s:s,why:why}}).sort(function(m,n){return n.s-m.s||m.k-n.k})}
 function btn(t,f,c){return h("button",{type:"button",class:c||"btn btn-outline",onclick:f,text:t})}
 function sch(k){var t=JT[k],a=get(),l=C.schools.filter(function(s){return s.tracks.indexOf(t)>=0&&(!a||x.onPath(s)||a[1]!==0)});return l.length?l:C.schools.filter(function(s){return s.tracks.indexOf(t)>=0})}
 function steps(k,a){var deg=k>=NA,t=JT[k],sc=sch(k),sh;
  if(a&&a[3]===3)sh=T("Look at MEXT (Japan) and GKS (Korea). Their calls open once a year.","Tingnan ang MEXT (Japan) at GKS (Korea). Isang beses sa isang taon nagbubukas ang mga ito.");
  else sh=T("Check DOST-SEI and free tuition (RA 10931) for public colleges.","Tingnan ang DOST-SEI at libreng tuition (RA 10931) sa pampublikong kolehiyo.");
  return [
   ["schools",deg||a&&a[1]===0?T("Pick a school: ","Pumili ng paaralan: ")+sc.slice(0,3).map(function(s){return s.name}).join(", "):T("You can start without college. TESDA or a short course is enough for this job.","Puwedeng magsimula nang walang kolehiyo. Sapat ang TESDA o maikling kurso para sa trabahong ito."),"sc-"+(sc[0]&&sc[0].id)],
   ["courses",T("Start a free course: ","Magsimula ng libreng kurso: ")+L(C.certs.concat(C.learn,C.videos)[+CR[t].slice(2)].name),CR[t]],
   ["scholarships",sh,""],
   ["jobs",T("Read about the job: ","Basahin ang tungkol sa trabaho: ")+L(JOBS[k].name),"jb"+k]]}
 function route(k,a){return h("ol",{class:"cr-route"},steps(k,a).map(function(s,i){return h("li",{},[h("span",{class:"cr-k","aria-hidden":"true",text:i+1}),h("span",{text:s[1]}),btn([T("Go to Schools","Pumunta sa Paaralan"),T("Go to Free courses","Pumunta sa Libreng kurso"),T("Go to Scholarships","Pumunta sa Scholarship"),T("Go to Jobs","Pumunta sa Trabaho")][i],function(){x.go(s[0],s[2])},"cr-mbtn")])}))}
 function quiz(){box.innerHTML="";var q=Q[qi];
  box.appendChild(h("p",{class:"cr-count",text:T("Question "+(qi+1)+" of 8","Tanong "+(qi+1)+" sa 8")}));
  box.appendChild(h("div",{class:"cr-prog","aria-hidden":"true"},[h("span",{style:"width:"+((qi+1)*12.5)+"%"})]));
  box.appendChild(h("fieldset",{class:"cr-q"},[h("legend",{text:q[0]})].concat(q[1].map(function(o,i){return h("button",{type:"button",class:"cr-fb cr-opt","aria-pressed":ans[qi]===i?"true":"false",text:o[0],onclick:function(){ans[qi]=i;if(edit>=0||qi===7){edit=-1;if(ans.length===8&&ans.every(function(v){return v!=null})){put(ans);return result()}}qi=Math.min(qi+1,7);quiz()}})}))));
  if(qi>0)box.appendChild(btn(T("← Back","← Bumalik"),function(){qi--;quiz()}));var l=box.querySelector("legend");if(l&&l.focus){l.tabIndex=-1;l.focus()}}
 function result(){box.innerHTML="";var a=get();if(!a){ans=[];qi=0;return start()}ans=a.slice();var r=score(a),top=r[0];
  box.appendChild(h("h2",{text:T("Your answers","Ang mga sagot mo")}));
  box.appendChild(h("div",{class:"cr-chips"},a.map(function(o,q){return h("button",{type:"button",class:"cr-chip","aria-label":T("Change: ","Baguhin: ")+Q[q][0],onclick:function(){edit=q;qi=q;quiz()}},[Q[q][1][o][0]," ✎"])})));
  box.appendChild(h("h2",{text:T("Your best matches","Ang pinakatugma sa iyo")}));
  r.slice(0,3).forEach(function(m,i){box.appendChild(h("div",{class:"cr-card cr-match"+(i?"":" cr-top")},[h("h3",{class:"cr-name",text:(i+1)+". "+L(JOBS[m.k].name)}),h("p",{class:"cr-bs"},[x.badge(m.k<NA?T("After senior high","Pagkatapos ng senior high"):T("Usually needs a degree","Kadalasang kailangan ng degree"),m.k<NA?"ok":""),x.badge(m.s+T(" points"," puntos"),"acc")]),
   h("details",{},[h("summary",{text:T("Why this match","Bakit ito tugma")}),h("p",{text:m.why.length?m.why.join(" · "):T("No strong signals yet. Try changing your answers.","Wala pang malakas na senyales. Subukang baguhin ang sagot mo.")})]),i?"":h("h4",{text:T("Your route","Ang ruta mo")}),i?"":route(m.k,a)]))});
  box.appendChild(h("p",{class:"cr-note",text:T("Saved on this device. Only your choices are saved, never your name. This is a starting point, not a test result. Talk it over with your guidance counselor.","Naka-save sa device na ito. Ang mga pinili mo lang ang naka-save, hindi ang pangalan mo. Panimula lang ito, hindi resulta ng test. Pag-usapan ito kasama ang guidance counselor mo.")}));
  box.appendChild(h("div",{class:"cr-row"},[btn(T("Start over","Magsimula ulit"),function(){ans=[];qi=0;edit=-1;quiz()}),btn(T("Delete my saved path","Burahin ang naka-save kong daan"),function(){put(null);ans=[];qi=0;start()})]));box.appendChild(x.askBar(T("Which IT job fits me?","Aling IT job ang bagay sa akin?")))}
 function job(k){box.innerHTML="";box.appendChild(h("h2",{text:T("A path to: ","Daan papunta sa: ")+L(JOBS[k].name)}));
  box.appendChild(h("p",{class:"cr-intro",text:k<NA?T("You can start this job after senior high. Here is a general path.","Puwede mong simulan ang trabahong ito pagkatapos ng senior high. Narito ang pangkalahatang daan."):T("This job usually needs a college degree. Here is a general path.","Kadalasang kailangan ng degree sa kolehiyo ang trabahong ito. Narito ang pangkalahatang daan.")}));
  box.appendChild(route(k,get()));box.appendChild(h("div",{class:"cr-row"},[btn(T("Find my own path","Hanapin ang sarili kong daan"),function(){get()?result():start()},"btn cr-go"),btn(T("Back to Jobs","Bumalik sa Trabaho"),function(){x.go("jobs","jb"+k)})]))}
 function start(){box.innerHTML="";box.appendChild(h("p",{class:"cr-intro",text:T("Answer 8 quick questions. You'll see the jobs that match you best, why they match, and 4 steps to get there.","Sagutin ang 8 mabilis na tanong. Makikita mo ang mga trabahong pinakatugma sa iyo, kung bakit, at 4 na hakbang papunta roon.")}));
  box.appendChild(x.askBar(T("Which IT job fits me?","Aling IT job ang bagay sa akin?")));box.appendChild(btn(T("Start","Simulan"),function(){qi=0;quiz()},"btn cr-go"))}
 function show(){var k=panel._job;panel._job=null;if(k!=null&&k!=="")return job(+k);get()?result():start()}
 panel._show=show;show()};
