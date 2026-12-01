/* Red Arrow Hub v36: Careers > Resume. Everything stays on this device; nothing is sent anywhere.
   Non-contact parts autosave to localStorage "ra-resume". Name and contact details are saved ("ra-resume-contact")
   ONLY if the student ticks the opt-in box (off by default). "Delete everything" removes both. FIL: DRAFT (A27). */
(window.RA2CP=window.RA2CP||{}).resume=function(p,x){var h=x.h,T=x.T,K="ra-resume",KC="ra-resume-contact",F={},CF=["name","phone","email","town"];
 function ld(k){try{return JSON.parse(localStorage.getItem(k)||"null")||{}}catch(e){return {}}}
 var D=ld(K),DC=ld(KC),opt=!!localStorage.getItem(KC);
 var DEF={school:"Red Arrow High School",place:"San Nicolas, Pangasinan",refs:T("Available on request.","Ibibigay kapag hiniling.")};
 function fld(id,lab,o){o=o||{};var big=o.rows,el=h(big?"textarea":"input",{class:"text-input",id:"rs-"+id,autocomplete:"off",spellcheck:"true"});if(big)el.rows=o.rows;else el.type=o.type||"text";if(o.ph)el.placeholder=o.ph;
  var c=CF.indexOf(id)>=0,v=c?DC[id]:D[id];el.value=v!=null?v:(DEF[id]||"");el.addEventListener("input",save);F[id]=el;return h("label",{class:"cr-fl",for:"rs-"+id},[h("span",{text:lab}),el,o.hint?h("small",{class:"cr-note",text:o.hint}):""])}
 function step(n,t,kids){return h("fieldset",{class:"cr-step"},[h("legend",{},[h("span",{class:"cr-k",text:n}),t])].concat(kids))}
 var oc=h("input",{type:"checkbox",id:"rs-opt"});oc.checked=opt;oc.addEventListener("change",save);
 var SUG=["Microsoft Word and Google Docs","Spreadsheets (Excel or Google Sheets)","Typing","Basic computer troubleshooting","Installing apps and updates","Basic networking","Canva","Customer service","Teamwork","Clear English and Filipino"];
 function addSkill(s){var v=F.skills.value.trim();if(v.toLowerCase().indexOf(s.toLowerCase())<0)F.skills.value=v?v.replace(/[,\s]*$/,"")+", "+s:s;save()}
 function objective(){var j=F.job.value.trim()||T("an entry-level IT job","isang entry-level na IT job");F.obj.value=T("A senior high graduate looking for work as "+j+". I want to use my computer skills and patience to help people, and to keep learning on the job.","Senior high graduate na naghahanap ng trabaho bilang "+j+". Gusto kong gamitin ang kaalaman ko sa computer at pasensya para tumulong sa tao, at patuloy na matuto sa trabaho.");save()}
 var form=h("div",{class:"cr-rform"},[
  step(1,T("Contact","Contact"),[fld("name",T("Full name","Buong pangalan")),fld("phone",T("Mobile number","Mobile number"),{type:"tel",ph:"0917 000 0000"}),fld("email",T("Email","Email"),{type:"email",ph:"name@mail.example"}),fld("town",T("Town or city only","Bayan o lungsod lang"),{ph:"San Nicolas, Pangasinan",hint:T("Don't add your street, house number or barangay.","Huwag ilagay ang kalye, numero ng bahay o barangay.")}),
   h("label",{class:"cr-optin",for:"rs-opt"},[oc,h("span",{text:T("Also remember my name and contact details on this device","Tandaan din ang pangalan at contact details ko sa device na ito")})])]),
  step(2,T("Job you want","Trabahong gusto mo"),[fld("job",T("Job title","Pangalan ng trabaho"),{ph:T("IT support / help desk","IT support / help desk")}),fld("obj",T("Objective (1 or 2 sentences)","Objective (1 o 2 pangungusap)"),{rows:3}),h("button",{type:"button",class:"btn btn-outline",onclick:objective,text:T("Write a starter objective for me","Gumawa ng panimulang objective para sa akin")})]),
  step(3,T("Education","Edukasyon"),[fld("school",T("School","Paaralan")),fld("place",T("Town","Bayan")),fld("strand",T("Strand","Strand"),{ph:"TVL-ICT"}),fld("years",T("Years","Mga taon"),{ph:"2021 – 2027"}),fld("honors",T("Honors or awards (optional)","Karangalan o award (opsyonal)"))]),
  step(4,T("Projects and activities","Mga proyekto at aktibidad"),[fld("proj",T("One per line","Isa bawat linya"),{rows:4,ph:T("Fixed the school library's printers with the ICT club","Inayos ang mga printer ng library kasama ang ICT club")})]),
  step(5,T("Skills","Mga skill"),[fld("skills",T("Separate with commas","Paghiwalayin ng kuwit"),{rows:2}),h("div",{class:"cr-row cr-sug","aria-label":T("Suggestions","Mga mungkahi")},SUG.map(function(s){return h("button",{type:"button",class:"cr-fb",onclick:function(){addSkill(s)},text:"+ "+s})}))]),
  step(6,T("Certificates and training","Mga certificate at training"),[fld("certs",T("One per line","Isa bawat linya"),{rows:3,ph:"Cisco Networking Academy: Introduction to Cybersecurity (2026)"})]),
  step(7,T("Languages and references","Mga wika at reference"),[fld("langs",T("Languages","Mga wika"),{ph:"English, Filipino, Pangasinan, Ilocano"}),fld("refs",T("References","Mga reference"),{rows:2})])]);
 var paper=h("div",{class:"cr-paper",id:"cr-paper","aria-label":T("Resume preview","Preview ng resume")}),fit=h("span",{class:"cr-b"}),out=h("div",{class:"cr-res",role:"status","aria-live":"polite"}),msg=h("p",{class:"cr-note",role:"status"});
 function lines(id){return (F[id].value||"").split(/\n+/).map(function(s){return s.trim()}).filter(Boolean)}
 function v(id){return (F[id].value||"").trim()}
 function draw(){paper.innerHTML="";var c=[v("phone"),v("email"),v("town")].filter(Boolean).join(" · ");
  paper.appendChild(h("h3",{class:"cr-pn",text:v("name")||T("Your name","Pangalan mo")}));if(c)paper.appendChild(h("p",{class:"cr-pc",text:c}));
  function part(t,kids){if(kids.length)paper.appendChild(h("section",{},[h("h4",{text:t})].concat(kids)))}
  function ul(a){return a.length?[h("ul",{},a.map(function(s){return h("li",{text:s})}))]:[]}
  part(T("Objective","Objective"),v("obj")?[h("p",{text:v("obj")})]:[]);
  part(T("Education","Edukasyon"),v("school")?[h("p",{},[h("strong",{text:v("school")}),v("place")?", "+v("place"):""]),h("p",{text:[v("strand"),v("years")].filter(Boolean).join(" · ")})].concat(v("honors")?[h("p",{text:v("honors")})]:[]):[]);
  part(T("Projects and activities","Mga proyekto at aktibidad"),ul(lines("proj")));
  part(T("Skills","Mga skill"),v("skills")?[h("p",{text:v("skills")})]:[]);
  part(T("Certificates and training","Mga certificate at training"),ul(lines("certs")));
  part(T("Languages","Mga wika"),v("langs")?[h("p",{text:v("langs")})]:[]);
  part(T("References","Mga reference"),v("refs")?[h("p",{text:v("refs")})]:[]);
  var ok=paper.scrollHeight<=paper.offsetWidth*1.414||!paper.offsetWidth;fit.className="cr-b "+(ok?"ok":"no");fit.textContent=ok?T("Fits on one page","Kasya sa isang pahina"):T("Longer than one page","Lampas sa isang pahina")}
 function save(){var d={},c={};Object.keys(F).forEach(function(k){(CF.indexOf(k)>=0?c:d)[k]=F[k].value});
  try{localStorage.setItem(K,JSON.stringify(d));if(oc.checked)localStorage.setItem(KC,JSON.stringify(c));else localStorage.removeItem(KC)}catch(e){}draw()}
 var R=[
  [function(){return !v("name")||!(v("phone")||v("email"))},"Add your name and a phone number or email so they can reach you.","Ilagay ang pangalan mo at phone number o email para makontak ka nila."],
  [function(t){return /\b(age|edad|birth ?day|birth ?date|born|kapanganakan|years old|taong gulang)\b/.test(t)},"Leave out your age and birthday. Under RA 10911, employers can't require them when you apply.","Huwag ilagay ang edad at kaarawan mo. Ayon sa RA 10911, hindi ito puwedeng i-require ng employer sa pag-apply."],
  [function(t){return /\b(religion|relihiyon|catholic|katoliko|christian|iglesia|muslim|born again)\b/.test(t)},"Leave out your religion. It isn't needed on a resume.","Huwag ilagay ang relihiyon mo. Hindi ito kailangan sa resume."],
  [function(t){return /\blrn\b|\b\d{12}\b/.test(t)},"Remove your LRN (learner reference number). Keep it private.","Alisin ang LRN mo. Panatilihin itong pribado."],
  [function(t){return /\b(purok|street|brgy|barangay|zone|sitio|house no|blk)\b|#\s?\d/.test(t)},"Your town is enough. Don't put your full home address.","Sapat na ang bayan mo. Huwag ilagay ang buong address ng bahay."],
  [function(t){return /\b(civil status|height|weight|taas|timbang|single|married)\b/.test(t)},"Leave out height, weight and civil status.","Huwag ilagay ang taas, timbang at civil status."],
  [function(){var o=v("obj");return o.length<40||/(any job|kahit ano|to get a job)/i.test(o)},"Make your objective say which job you want and what you can bring.","Sabihin sa objective kung anong trabaho ang gusto mo at ano ang maiaambag mo."],
  [function(){return !v("skills")},"Add a few skills. Tap the suggestions to start.","Maglagay ng ilang skill. I-tap ang mga mungkahi para magsimula."],
  [function(){return fit.classList.contains("no")},"Keep it to one page. Cut the oldest or weakest lines.","Isang pahina lang. Tanggalin ang pinakaluma o pinakamahinang linya."]];
 function chk(){var t=Object.keys(F).map(function(k){return F[k].value}).join("\n").toLowerCase(),hit=R.filter(function(r){return r[0](t)});out.innerHTML="";
  out.appendChild(hit.length?h("div",{class:"cr-flags"},[h("p",{},[h("strong",{text:hit.length+T(" things to fix"," dapat ayusin")})]),h("ul",{},hit.map(function(r){return h("li",{text:T(r[1],r[2])})}))]):h("p",{class:"cr-ok",text:T("Looks good. Ask a teacher to read it once before you send it.","Mukhang maayos. Ipabasa muna sa guro bago ipadala.")}))}
 function txt(){return paper.innerText||paper.textContent}
 function copy(){var t=txt();function done(){msg.textContent=T("Copied. Paste it where you need it.","Nakopya. I-paste kung saan kailangan.")}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();
  function fb(){var a=h("textarea",{});a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");done()}catch(e){msg.textContent=T("Couldn't copy. Select the preview and copy it.","Hindi nakopya. Piliin ang preview at kopyahin.")}a.remove()}}
 function wipe(){try{localStorage.removeItem(K);localStorage.removeItem(KC)}catch(e){}Object.keys(F).forEach(function(k){F[k].value=DEF[k]||""});oc.checked=false;out.innerHTML="";draw();try{localStorage.removeItem(K)}catch(e){}msg.textContent=T("Deleted. Nothing from your resume is left on this device.","Nabura na. Wala nang natira sa resume mo sa device na ito.")}
 p.appendChild(h("div",{class:"cr-warm cr-priv",role:"note"},[h("strong",{text:T("Your resume stays on this device. Nothing is sent anywhere.","Nasa device na ito lang ang resume mo. Walang ipinapadala kahit saan.")})," "+T("On a shared phone, tap \"Delete everything\" when you're done.","Sa hiraman na phone, i-tap ang \"Burahin lahat\" kapag tapos ka na.")]));
 p.appendChild(x.askBar(T("What should I put on my first resume?","Ano ang dapat kong ilagay sa una kong resume?")));
 p.appendChild(h("div",{class:"cr-rgrid"},[form,h("div",{class:"cr-rprev"},[h("div",{class:"cr-rhead"},[h("h2",{text:T("Preview","Preview")}),fit]),paper,
  h("div",{class:"cr-row"},[h("button",{type:"button",class:"btn cr-go",onclick:chk,text:T("Check my resume","Suriin ang resume ko")}),h("button",{type:"button",class:"btn btn-outline",onclick:function(){window.print()},text:T("Print or save as PDF","I-print o i-save bilang PDF")})]),
  h("div",{class:"cr-row"},[h("button",{type:"button",class:"btn btn-outline",onclick:copy,text:T("Copy as text","Kopyahin bilang text")}),h("button",{type:"button",class:"btn btn-outline cr-del",onclick:wipe,text:T("Delete everything","Burahin lahat")})]),msg,out])]));
 var G=[["RA 10911 (Anti-Age Discrimination in Employment Act)","https://lawphil.net/statutes/repacts/ra2016/ra_10911_2016.html",["Employers can't require you to state your age or birthday when you apply.","Hindi puwedeng i-require ng employer na ilagay mo ang edad o kaarawan mo sa pag-apply."]],
  ["RA 11261 (First Time Jobseekers Assistance Act)","https://lawphil.net/statutes/repacts/ra2019/ra_11261_2019.html",["First-time jobseekers don't pay government fees for documents like NBI and police clearance, barangay clearance, PSA birth certificate and TIN. Get a barangay certification first. You can use it once, within one year.","Walang bayad sa gobyerno ang first-time jobseeker para sa mga dokumento gaya ng NBI at police clearance, barangay clearance, PSA birth certificate at TIN. Kumuha muna ng barangay certification. Isang beses lang ito magagamit, sa loob ng isang taon."]],
  [T("About photos","Tungkol sa litrato"),"",["Add a photo only if the job post asks for one. Use a recent, neat photo on a plain background. Never send ID photos to someone you haven't checked.","Maglagay lang ng litrato kung hinihingi ng job post. Gumamit ng bago at maayos na litrato na plain ang background. Huwag magpadala ng litrato ng ID sa taong hindi mo pa nasusuri."]]];
 var gu=x.grid();G.forEach(function(g,i){gu.appendChild(x.card("rs-g"+i,{},[h("h3",{class:"cr-name",text:g[0]}),h("p",{text:x.L(g[2])}),g[1]?x.link(g[1]):"",g[1]?x.checked("2026-12-01"):""]))});
 p.appendChild(h("section",{},[h("h2",{text:T("Good to know","Mabuting malaman")}),gu]));draw()};
