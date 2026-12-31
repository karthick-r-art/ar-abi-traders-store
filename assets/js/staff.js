/* ============================================================
   STAFF ORDER PAGE (/staff): shop → items → send. No password: the owner sends each employee
   a link (admin → Staff) or, while the page is open to all, the employee types a name once.
   Orders go to the same "orders" list as the website, marked src:"staff" with byName (who) and
   ch (visit, phone, whatsapp, counter). The owner sees and accepts them in admin.
   ============================================================ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const FREE_OVER=500, DELIVERY=40, STEP=40;
let ME=null, shown=STEP, cat="", range="today", view="vShop";
const key=k=>"arabi_staff_"+k;
const get=(k,d)=>{ try{ const v=localStorage.getItem(key(k)); return v?JSON.parse(v):d; }catch{ return d; } };
const put=(k,v)=>{ try{ localStorage.setItem(key(k),JSON.stringify(v)); return true; }catch{ return false; } };
const blank=()=>({ch:"visit",items:{},extra:[],c:{name:"",mobile:"",address:"",notes:""},pay:"cod",fee:null,loc:null});
let D=blank();
const save=()=>put("draft",D);

const TX={ta:{
 hello:"கடை கடையாக ஆர்டர் எடுக்க",yourName:"உங்க பெயர் என்ன?",start:"ஆரம்பிக்கலாம்",nameQ:"உங்க பெயர்",s1:"கடை",s2:"பொருட்கள்",s3:"அனுப்பு",
 shopQ:"எந்த கடை?",shopN:"கடை பெயர்",shopPh:"உதா: முருகன் ஸ்டோர்ஸ்",mobile:"Phone number",area:"ஏரியா / முகவரி",opt:"(தெரிந்தால்)",needName:"கடை பெயர் எழுதுங்க",badMob:"10 இலக்க phone number சரியா எழுதுங்க, இல்லனா காலியா விடுங்க",recent:"முன்பு எடுத்த கடைகள்",repeat:"கடைசி ஆர்டரை மீண்டும் போடு",how:"ஆர்டர் எப்படி வந்தது?",visit:"கடைக்கு நேரில்",phone:"Phone call",whatsapp:"WhatsApp",counter:"நம்ம கடையில்",toItems:"பொருட்கள் எடு →",
 search:"தேடுங்க: அரிசி, rice, surf",all:"எல்லாம்",items:"பொருட்கள்",more:"இன்னும் காட்டு",none:"இந்த பொருள் இல்லை. வேற பெயரில் தேடுங்க.",add:"சேர்",oos:"Stock இல்லை",noprice:"விலை போடுங்க",next:"அடுத்து",
 back:"← இன்னும் பொருள் சேர்க்க",other:"+ பட்டியலில் இல்லாத பொருள்",pay:"பணம் எப்படி?",cod:"Cash",upi:"UPI",credit:"கடன்",opts:"குறிப்பு, delivery, இடம்",note:"குறிப்பு",fee:"Delivery",total:"மொத்தம்",submit:"ஆர்டரை அனுப்பு ✓",each:"ஒன்று",rateQ:"புது விலை (₹)",was:"பட்டியல் விலை",otherN:"பொருளின் பெயர்",otherP:"ஒன்றின் விலை (₹)",otherQ:"எத்தனை?",loc:"📍 கடையின் இடத்தை சேர்",locOk:"✓ இடம் சேர்க்கப்பட்டது",locNo:"இடம் கிடைக்கவில்லை. Phone-ல் Location on பண்ணுங்க.",
 sent:"ஆர்டர் போயிடுச்சு!",sentSub:"முதலாளி இப்போதே பார்க்கலாம்.",waitT:"Phone-ல் பத்திரமா இருக்கு",waitSub:"Internet வந்ததும் தானாக போகும். இந்த page-ஐ மூடாதீங்க.",billImg:"WhatsApp-ல் bill photo அனுப்பு",billPdf:"PDF ஆக அனுப்பு",billHint:"WhatsApp-ஐ தொட்டு, கடை பெயரை தேர்ந்தெடுங்க",billTo:"-க்கு link",billMake:"Bill தயாராகிறது…",billReady:"Bill தயார். திரும்ப தொடுங்க",billSaved:"Bill phone-ல் save ஆனது. WhatsApp-ல் attach பண்ணுங்க",billBad:"Bill செய்ய முடியவில்லை. Internet பார்த்து திரும்ப முயற்சி பண்ணுங்க",newO:"அடுத்த கடை →",sending:"அனுப்புகிறது…",fail:"Save ஆகவில்லை. திரும்ப முயற்சி பண்ணுங்க.",
 gTitle:"முதலாளி அனுமதி வேண்டும்",gSub:"முதலாளி அனுப்பிய link-ஐ open பண்ணுங்க, அல்லது 8 எழுத்து code-ஐ இங்கே போடுங்க.",gCode:"உங்க code",gGo:"திற",gAsk:"முதலாளியிடம் code கேள்",gWrong:"இந்த code சரியில்லை அல்லது பழையது. முதலாளியிடம் புது code கேளுங்க.",gWait:"Code-ஐ சரிபார்க்கிறது… Internet தேவை.",gOff:"உங்க அனுமதி நிறுத்தப்பட்டுள்ளது",gOffSub:"Staff page திறக்க முதலாளியிடம் பேசுங்க. அனுமதி கொடுத்ததும் இது தானாக திறக்கும்.",gKept:"அனுப்பாத ஆர்டர் phone-ல் பத்திரமா இருக்கு:",nameFix:"பெயரை முதலாளி வைத்திருக்கிறார்",sel:"✓ எடுத்தது",fav:"★ அடிக்கடி",month:"30 நாள்",mSearch:"தேடுங்க: கடை, phone, பொருள்",seeItems:"பொருட்களை பார்",
 navCust:"கடைகள்",cTitle:"எல்லா கடைகளும்",cSearch:"கடை பெயர் அல்லது phone",cRecent:"சமீபம்",cAz:"A – Z",cNone:"இந்த பெயரில் கடை இல்லை",cEmpty:"இன்னும் கடைகள் இல்லை. ஆர்டர் எடுத்ததும் இங்கே வரும்.",cHint:"இப்போது இந்த phone-ல் எடுத்த கடைகள் மட்டும் தெரியும். எல்லா கடைகளும் தெரிய, முதலாளி அனுப்பிய உங்க link-ஐ open பண்ணுங்க.",cOrder:"ஆர்டர் எடு",cLast:"கடைசி ஆர்டர்",cMore:"இன்னும் காட்டு",cNew:"+ புது கடை",cSwap:"{n} கடைக்கு எடுத்த பொருட்கள் இன்னும் அனுப்பவில்லை. அதை நீக்கிவிட்டு இந்த கடைக்கு புது ஆர்டர் தொடங்கவா?",shopCnt:"கடைகள்",anyDay:"தேதி",bal:"கடன் பாக்கி",balPaid:"கடன் கட்டியாச்சு ✓",edited:"முதலாளி திருத்தினார். இது புது bill.",navNew:"புது ஆர்டர்",navMine:"என் ஆர்டர்கள்",today:"இன்று",week:"7 நாள்",allT:"எல்லாம்",orders:"ஆர்டர்",value:"மதிப்பு",shops:"கடைகள்",empty:"இங்கே ஆர்டர் எதுவும் இல்லை.",change:"மாற்றவோ cancel பண்ணவோ முதலாளிக்கு சொல்லுங்க.",waiting:"ஆர்டர் இன்னும் போகவில்லை. Internet-ஐ பாருங்க.",denied:"ஆர்டரை server ஏற்கவில்லை. முதலாளிக்கு call பண்ணுங்க.",online:"Online",offline:"Internet இல்லை",notSent:"போகவில்லை",
 install:"App ஆக phone-ல் வைக்க",instSub:"அடுத்த முறை link தேட வேண்டாம்",instA:"Chrome-ல் மேலே உள்ள ⋮ அழுத்தி, “Add to Home screen” தொட்டு, “Install” தேர்வு பண்ணுங்க (“Create shortcut” வேண்டாம்).",instNow:"இந்த மஞ்சள் பட்டனை தொட்டு “Install” அழுத்துங்க.",instC:"இந்த browser-ல் app install ஆகாது. Link copy ஆகிவிட்டது: Chrome-ஐ open பண்ணி, மேலே paste பண்ணுங்க.",instB:"இந்த browser-ல் app install ஆகாது. இந்த link-ஐ Chrome-ல் open பண்ணுங்க.",instW:"அனுப்பாத ஆர்டர் இருக்கு. அது போன பிறகு திரும்ப தொடுங்க.",instI:"Safari-ல் கீழே உள்ள Share பட்டனை அழுத்தி, “Add to Home Screen” தேர்வு பண்ணுங்க.",installed:"App phone-ல் சேர்ந்தாச்சு",clear:"அழி",prices:"புது விலைகளை எடுக்கிறது…",checking:"நிலையை பார்க்கிறது…",item:"பொருள்",st:{received:"புதுசு",confirmed:"ஏற்கப்பட்டது",preparing:"Packing",out:"Delivery-ல்",delivered:"கொடுத்தாச்சு",cancelled:"Cancel"}},
en:{hello:"Take orders shop by shop",yourName:"What is your name?",start:"Start",nameQ:"Your name",s1:"Shop",s2:"Items",s3:"Send",
 shopQ:"Which shop?",shopN:"Shop name",shopPh:"e.g. Murugan Stores",mobile:"Phone number",area:"Area / address",opt:"(if you know)",needName:"Enter the shop name",badMob:"Enter a correct 10-digit number, or leave it empty",recent:"Shops you took orders from",repeat:"Repeat the last order",how:"How did this order come?",visit:"Shop visit",phone:"Phone call",whatsapp:"WhatsApp",counter:"At our shop",toItems:"Choose items →",
 search:"Search: rice, arisi, surf",all:"All",items:"items",more:"Show more",none:"No product with that name. Try another word.",add:"Add",oos:"Out of stock",noprice:"Set price",next:"Next",
 back:"← Add more items",other:"+ Item not in the list",pay:"How will they pay?",cod:"Cash",upi:"UPI",credit:"Credit",opts:"Note, delivery, location",note:"Note",fee:"Delivery",total:"Total",submit:"Send order ✓",each:"each",rateQ:"New price (₹)",was:"List price",otherN:"Item name",otherP:"Price for one (₹)",otherQ:"How many?",loc:"📍 Add this shop's location",locOk:"✓ Location added",locNo:"Couldn't get the location. Turn on Location on the phone.",
 sent:"Order sent!",sentSub:"The owner can see it now.",waitT:"Saved on this phone",waitSub:"It will go by itself when internet is back. Keep this page open.",billImg:"Send bill photo on WhatsApp",billPdf:"Send as PDF",billHint:"Tap WhatsApp, then choose the shop",billTo:": send link",billMake:"Making the bill…",billReady:"Bill is ready. Tap again",billSaved:"Bill saved. Attach it in WhatsApp",billBad:"Couldn't make the bill. Check the internet and try again",newO:"Next shop →",sending:"Sending…",fail:"Not saved. Please try again.",
 gTitle:"The owner's permission is needed",gSub:"Open the link the owner sent you, or type your 8-letter code here.",gCode:"Your code",gGo:"Open",gAsk:"Ask the owner for a code",gWrong:"This code is wrong or old. Ask the owner for a new one.",gWait:"Checking the code… Internet is needed.",gOff:"Your access is stopped",gOffSub:"Please talk to the owner. This page opens by itself when access is given again.",gKept:"Orders not sent yet, safe on this phone:",nameFix:"The owner has set this name",sel:"✓ Chosen",fav:"★ Often",month:"30 days",mSearch:"Search: shop, phone, item",seeItems:"See items",
 navCust:"Customers",cTitle:"All customers",cSearch:"Shop name or phone",cRecent:"Recent",cAz:"A – Z",cNone:"No shop with this name",cEmpty:"No shops yet. They appear here after an order.",cHint:"Only shops from this phone are shown now. To see all shops, open your own link from the owner.",cOrder:"Take order",cLast:"Last order",cMore:"Show more",cNew:"+ New shop",cSwap:"Items for {n} are not sent yet. Delete them and start a new order for this shop?",shopCnt:"shops",anyDay:"Date",bal:"Credit balance",balPaid:"Credit paid ✓",edited:"Corrected by the owner. This is the new bill.",navNew:"New order",navMine:"My orders",today:"Today",week:"7 days",allT:"All",orders:"Orders",value:"Value",shops:"Shops",empty:"No orders here.",change:"To change or cancel an order, tell the owner.",waiting:"order not sent yet. Check your internet.",denied:"The server did not accept an order. Please call the owner.",online:"Online",offline:"No internet",notSent:"Not sent",
 install:"Keep this as an app on the phone",instSub:"No need to look for the link next time",instA:"In Chrome, press ⋮ at the top, tap “Add to Home screen”, then “Install” (not “Create shortcut”).",instNow:"Tap this yellow button, then press “Install”.",instC:"This browser can't install the app. The link is copied: open Chrome and paste it at the top.",instB:"This browser can't install the app. Please open this link in Chrome.",instW:"An order is still waiting to be sent. Tap again after it has gone.",instI:"In Safari, press the Share button, then “Add to Home Screen”.",installed:"The app is on your phone",clear:"Clear",prices:"Getting the latest prices…",checking:"Checking status…",item:"item",st:{received:"New",confirmed:"Accepted",preparing:"Packing",out:"Out for delivery",delivered:"Delivered",cancelled:"Cancelled"}}};
const T=k=>TX[S.lang][k]??TX.en[k]??k;
let toastT; const toast=m=>{ const e=$("#toast"); e.textContent=m; e.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove("show"),2600); };
const nItems=n=>`${n.toLocaleString("en-IN")} ${T(n===1?"item":"items")}`;
const r2=n=>Math.round(n*100)/100, num=v=>{ const n=parseFloat(String(v).replace(/,/g,"")); return Number.isFinite(n)&&n>0?r2(n):0; };
const PM=()=>{ if(!PM.m){ PM.m=new Map(P.map(p=>[String(p.id),p])); } return PM.m; };
const ICO={visit:'<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',phone:'<path d="M5 3h4l2 5-2.5 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',whatsapp:'<path d="M21 11.500a8.5 8.5 0 0 1-12.6 7.400L3 21l2.1-5.400A8.5 8.5 0 1 1 21 11.500z"/>',counter:'<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2 3h3l2.7 11.500h10.600L21 7H6"/>'};

/* ---------- language and moving between steps ---------- */
function setLang(l){ S.lang=l; try{ localStorage.setItem("arabi_staff_lang",l); }catch{} document.documentElement.lang=l;
  $$("[data-t]").forEach(e=>e.textContent=T(e.dataset.t)); $$("[data-lang]").forEach(e=>e.textContent=l==="ta"?"English":"தமிழ்"); $("#q").placeholder=T("search"); $("#q").setAttribute("aria-label",T("search")); if(ME) redraw(); }
$$("[data-lang]").forEach(b=>b.onclick=()=>{ keep(); setLang(S.lang==="ta"?"en":"ta"); });
function redraw(){ net(); drawCats(); drawList(); drawBar(); if(view==="vShop") drawShop(); if(view==="vBill") drawBill(); if(view==="vMine") drawMine(); }
const STEPS=["vShop","vNew","vBill"];
function go(v){ view=v; ["vShop","vNew","vBill","vDone","vCust","vMine"].forEach(x=>$("#"+x).hidden=x!==v); const n=STEPS.indexOf(v); $("#steps").hidden=n<0; $("#instBox").hidden=v!=="vShop";
  $$("#steps button").forEach((b,k)=>{ b.className=k===n?"on":k<n?"ok":""; }); $("#shopNow").textContent=v==="vNew"?D.c.name||T(D.ch):"";
  $$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===(v==="vMine"||v==="vCust"?v:"vShop"))); drawBar(); window.scrollTo(0,0); }
function open_(v){ keep(); if(v!=="vShop"&&v!=="vMine"&&v!=="vCust"&&!shopOk()) v="vShop"; if(v==="vBill"&&!lines().length) v="vNew"; ({vShop:drawShop,vNew:drawList,vBill:drawBill,vCust:drawCust,vMine:drawMine})[v](); go(v); if(v==="vMine") refresh(); }
$$("#steps button").forEach((b,k)=>b.onclick=()=>open_(STEPS[k]));
$$("#nav button").forEach(b=>b.onclick=()=>open_(b.dataset.v!=="vShop"?b.dataset.v:lines().length?"vNew":"vShop"));
const cleanMob=v=>v.replace(/\D/g,"").replace(/^(91|0)(?=\d{10}$)/,"");
function keep(){ if(view==="vShop"&&$("#fN")){ D.c.name=$("#fN").value.trim(); D.c.mobile=cleanMob($("#fM").value); D.c.address=$("#fA").value.trim(); } if(view==="vBill"&&$("#fO")) D.c.notes=$("#fO").value.trim(); save(); }
const mobOk=m=>/^[6-9]\d{9}$/.test(m), shopOk=()=>(!!D.c.name||D.ch==="counter")&&(!D.c.mobile||mobOk(D.c.mobile));

/* ---------- step 1: which shop ---------- */
const sentList=()=>get("sent",[]);
/* shops for the suggestions and the Customers tab: the ones from this phone, and the shop's full list (see SHOPS below) */
let shops=[get("shops",[])].flat().filter(x=>x&&x.n), pplKey="", ppl=[];
const mob10=v=>{ const d=String(v||"").replace(/\D/g,"").slice(-10); return d.length===10?d:""; };
function people(){ const k=(localStorage.getItem(key("sent"))||"")+"|"+shops.length+"|"+(shops[0]?shops[0].t+shops[0].n:""); if(k===pplKey) return ppl; pplKey=k; const m=new Map(), at=new Map();
  const add=o=>{ const n=(o.name||"").trim(); if(!n||n==="Counter customer") return; const mob=mob10(o.mobile), low=n.toLowerCase(), was=m.get(mob+"|"+low)||(!mob&&at.get(low))||m.get("|"+low); if(was){ if(!was.mobile&&mob) was.mobile=mob; if(!was.address&&o.address) was.address=o.address; if(o.items&&!was.items){ was.items=o.items; was.subtotal=o.subtotal; } was.at=Math.max(was.at,o.at||0); if(!at.has(low)) at.set(low,was); return; }
    const e={k:mob+"|"+low,name:n,mobile:mob||o.mobile||"",address:o.address||"",at:o.at||0,items:o.items,subtotal:o.subtotal}; m.set(e.k,e); at.set(low,at.get(low)||e); };
  sentList().slice().sort((a,b)=>b.at-a.at).forEach(o=>{ if(o.status!=="cancelled") add({...o,address:o.address==="Shop counter"?"":o.address}); }); shops.forEach(x=>add({name:x.n,mobile:x.m,address:x.a,at:x.t}));
  return ppl=[...m.values()].sort((a,b)=>b.at-a.at); }
function findPeople(v){ v=v.toLowerCase().trim(); const l=people(); if(!v) return l; const d=v.replace(/\D/g,""), rank=o=>{ const n=o.name.toLowerCase(); return n.startsWith(v)?0:n.split(/\s+/).some(w=>w.startsWith(v))?1:v.length>1&&n.includes(v)?2:d.length>2&&d.length===v.replace(/[\s+-]/g,"").length&&String(o.mobile).includes(d)?1:v.length>2&&o.address.toLowerCase().includes(v)?3:9; };
  return l.map(o=>[o,rank(o)]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||b[0].at-a[0].at).map(x=>x[0]); }
let pick=null;
function drawShop(){ const c=D.c; $("#vShop").innerHTML=`<h2>${T("shopQ")}</h2><div class="card">
  <label for="fN" style="margin-top:0">${T("shopN")}</label><input id="fN" class="xl" autocomplete="off" placeholder="${T("shopPh")}" value="${esc(c.name)}"><div id="sug"></div>
  <label for="fM">${T("mobile")} <i>${T("opt")}</i></label><input id="fM" type="tel" maxlength="20" autocomplete="off" value="${esc(c.mobile)}">
  <label for="fA">${T("area")} <i>${T("opt")}</i></label><input id="fA" autocomplete="off" value="${esc(c.address)}">
  <p class="err" id="sErr" role="alert"></p><button class="big" data-items>${T("toItems")}</button></div>
  <p class="cap">${T("how")}</p><div class="chs">${["visit","phone","whatsapp","counter"].map(k=>`<button data-ch="${k}" class="${D.ch===k?"on":""}" aria-pressed="${D.ch===k}"><svg viewBox="0 0 24 24">${ICO[k]}</svg>${T(k)}</button>`).join("")}</div>`; sug(); }
function sug(){ const v=$("#fN").value.trim(), low=v.toLowerCase(), m=pick&&pick.name.toLowerCase()===low?[]:findPeople(v).slice(0,v?7:5);
  $("#sug").innerHTML=(pick&&pick.name.toLowerCase()===low&&(pick.items||[]).length?`<button class="link" data-rep>${T("repeat")} (${money(pick.subtotal)})</button>`:"")+(m.length?`<small class="rc">${v?T("shopCnt"):T("recent")}</small>`+m.map(o=>`<button class="old" data-use="${esc(o.k)}"><b>${esc(o.name)}</b><small>${esc([o.mobile,o.address].filter(Boolean).join(" · "))}</small></button>`).join(""):""); }
function usePerson(k){ pick=people().find(o=>o.k===k); if(!pick) return; $("#fN").value=pick.name; $("#fM").value=pick.mobile||""; $("#fA").value=pick.address||""; keep(); sug(); }
$("#vShop").addEventListener("input",e=>{ e.target.classList.remove("bad"); $("#sErr").textContent=""; if(e.target.id==="fN") sug(); });
$("#vShop").addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.tagName==="INPUT") $("[data-items]").click(); });
$("#vShop").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const d=b.dataset;
  if(d.ch){ keep(); D.ch=d.ch; save(); drawShop(); }
  else if(d.use!=null) usePerson(d.use);
  else if("rep" in d){ keep(); (pick.items||[]).forEach(i=>{ if(PM().has(String(i.id))) D.items[i.id]={q:i.q}; }); save(); open_("vBill"); }
  else if("items" in d){ keep(); if(shopOk()){ open_("vNew"); return; } const bad=!D.c.name&&D.ch!=="counter"; const f=$(bad?"#fN":"#fM"); f.classList.add("bad"); f.focus(); $("#sErr").textContent=T(bad?"needName":"badMob"); } });

/* ---------- Customers tab: every shop, newest first; one tap starts its order ---------- */
(()=>{ const m=document.createElement("main"); m.id="vCust"; m.hidden=true; $("#vMine").before(m); const b=document.createElement("button"); b.dataset.v="vCust"; b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M10 20v-5h4v5"/></svg><span data-t="navCust"></span>'; $('#nav [data-v="vMine"]').before(b); b.onclick=()=>open_("vCust"); })();
let cq="", cSort="new", cShown=50, cT;
const dayText=t=>t?new Date(t).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:"numeric"}):"";
function drawCust(){ if(!$("#cL")){ $("#vCust").innerHTML=`<h2 id="cH"></h2><div class="qw"><input id="cQ" type="search" enterkeyhint="search" autocomplete="off"></div><div class="seg" id="cS" style="margin:10px 0"></div><div id="cL"></div>`; $("#cQ").value=cq; }
  $("#cQ").placeholder=T("cSearch"); $("#cQ").setAttribute("aria-label",T("cSearch")); $("#cS").innerHTML=[["new","cRecent"],["az","cAz"]].map(([k,n])=>`<button data-cs="${k}" class="${cSort===k?"on":""}">${T(n)}</button>`).join("");
  const all=people(); let l=findPeople(cq); if(cSort==="az"&&!cq.trim()) l=l.slice().sort((a,b)=>a.name.localeCompare(b.name)); $("#cH").textContent=`${T("cTitle")} (${all.length})`;
  $("#cL").innerHTML=(shops.length?"":`<p class="note">${T("cHint")}</p>`)+(l.slice(0,cShown).map(o=>`<div class="card cu"><div class="cu-t"><b>${esc(o.name)}</b>${o.mobile?`<span>${esc(o.mobile)}</span>`:""}${o.address?`<small>${esc(o.address)}</small>`:""}${o.at?`<small>${T("cLast")}: ${dayText(o.at)}</small>`:""}</div><div class="acts"><button class="pri" data-co="${esc(o.k)}">${T("cOrder")}</button>${mob10(o.mobile)?`<a href="tel:${esc(o.mobile)}">Call</a>`:""}</div></div>`).join("")||`<p class="empty">${T(cq.trim()?"cNone":"cEmpty")}</p>`)+(l.length>cShown?`<button class="big alt" data-cm>${T("cMore")}</button>`:"")+(cq.trim()?`<button class="big alt" data-cn>${T("cNew")}</button>`:""); }
function custOrder(o){ if(lines().length&&D.c.name&&D.c.name.toLowerCase()!==o.name.toLowerCase()&&!confirm(T("cSwap").replace("{n}",D.c.name))) return; if(D.c.name.toLowerCase()!==o.name.toLowerCase()){ const ch=D.ch; D=blank(); D.ch=ch; } D.c={...D.c,name:o.name,mobile:o.mobile||"",address:o.address||""}; pick=o.k?o:null; save(); drawShop(); go("vShop"); drawCats(); }
$("#vCust").addEventListener("input",e=>{ if(e.target.id==="cQ"){ cq=e.target.value; cShown=50; clearTimeout(cT); cT=setTimeout(drawCust,90); } });
$("#vCust").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const d=b.dataset; if(d.cs){ cSort=d.cs; cShown=50; drawCust(); } else if("cm" in d){ cShown+=100; drawCust(); } else if("cn" in d) custOrder(/^[\d\s+-]{6,}$/.test(cq.trim())?{name:"",mobile:mob10(cq)}:{name:cq.trim()}); else if(d.co){ const o=people().find(x=>x.k===d.co); if(o) custOrder(o); } });

/* ---------- SHOPS: the full customer list from admin, locked for approved employees (admin-staff.js, sfShops) ---------- */
let shopDoc=null;
async function openShops(){ const d=shopDoc, k=get("key",null), drop=()=>{ if(shops.length){ shops=[]; localStorage.removeItem(key("shops")); shopsNew(); } };
  if(accLive&&(!entry()||access()!=="ok")) return drop(); if(!d||!k) return; if(!d.keys||!d.keys[k.id]) return drop();
  try{ const un=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)), pad=un(await sha(`${k.m}|shops|${d.rev}`)), K=un(d.keys[k.id]).map((x,i)=>x^pad[i]);
    let raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:un(d.iv)},await crypto.subtle.importKey("raw",K,"AES-GCM",false,["decrypt"]),Uint8Array.from(d.data.match(/.{1,10920}/g).map(atob).join(""),c=>c.charCodeAt(0)));
    if(d.zip) raw=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
    const l=JSON.parse(new TextDecoder().decode(raw)); if(shopDoc!==d||!Array.isArray(l)) return; shops=l.filter(x=>x&&typeof x.n==="string").map(x=>({n:x.n,m:String(x.m||""),a:String(x.a||""),t:+x.t||0})); put("shops",shops); shopsNew();
  }catch(e){ console.warn("[staff] customer list",e); } }
function shopsNew(){ if(!ME) return; if(view==="vCust") drawCust(); else if(view==="vShop"&&$("#fN")) sug(); }

/* ---------- step 2: items ---------- */
const selN=()=>Object.keys(D.items).filter(id=>PM().has(id)).length;
function favIds(){ const m=new Map(); sentList().forEach(o=>(o.items||[]).forEach(i=>{ const k=String(i.id); if(!i.other&&PM().has(k)) m.set(k,(m.get(k)||0)+1); })); return [...m].sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[0]); }
function drawCats(){ countCats(); const n=selN(); if(cat==="@sel"&&!n) cat=""; $("#cats").innerHTML=[["",T("all")],...(n?[["@sel",`${T("sel")} (${n})`]]:[]),...(favIds().length?[["@fav",T("fav")]]:[]),...catsInOrder().map(c=>[c,catName(c)])].map(([c,n])=>`<button data-c="${esc(c)}" class="${cat===c?"on":""}">${esc(n)}</button>`).join(""); }
$("#cats").onclick=e=>{ const b=e.target.closest("[data-c]"); if(!b) return; cat=b.dataset.c; shown=STEP; $$("#cats button").forEach(x=>x.classList.toggle("on",x===b)); drawList(); $("#vNew").scrollIntoView(); };
const qOf=id=>(D.items[id]||{}).q||0;
const rateOf=p=>{ const it=D.items[p.id]; return it&&it.r!=null?it.r:p.price; };
function ctrl(p){ const q=qOf(p.id); return q?`<div class="qt"><button data-d="${p.id}" aria-label="−1">−</button><input data-q="${p.id}" inputmode="decimal" value="${fmtQty(q)}" aria-label="${esc(titleOf(p))}"><button data-i="${p.id}" aria-label="+1">+</button></div>`:`<button class="add" data-i="${p.id}">${T("add")}</button>`; }
function row(p){ const s=rateOf(p); return `<div class="row${qOf(p.id)?" has":""}" data-row="${p.id}"><div class="pic">${productImg(p)}</div><div class="inf"><b>${esc(titleOf(p))}</b><small>${esc(subOf(p))}</small><span class="pr">${s>0?money(s):T("noprice")}</span> <small style="display:inline">/ ${esc(unitOf(p))}</small>${inStock(p)||!(p.stock<=0)?"":`<span class="oos">${T("oos")}</span>`}</div><div class="ct">${ctrl(p)}</div></div>`; }
function found(){ let l=P; const own=cat[0]==="@", q=$("#q").value.trim(); if(cat&&!own) l=l.filter(p=>p.cat===cat); if(q) return searchProducts(q,l);
  if(own) return (cat==="@sel"?Object.keys(D.items):favIds()).map(id=>PM().get(id)).filter(Boolean); l=l.slice().sort(popSort); if(cat||!recent.length) return l;
  const top=recent.filter(id=>qOf(id)).slice(0,4), set=new Set(top); return top.map(id=>PM().get(id)).filter(Boolean).concat(l.filter(p=>!set.has(String(p.id)))); }
let recent=[];   // ids added in this order, newest first
function drawList(){ const l=found(); $("#count").textContent=nItems(l.length); $("#qx").hidden=!$("#q").value;
  $("#list").innerHTML=l.length?l.slice(0,shown).map(row).join(""):`<p class="empty">${T("none")}</p>`; $("#more").hidden=l.length<=shown; }
let qT; $("#q").oninput=()=>{ clearTimeout(qT); qT=setTimeout(()=>{ shown=STEP; drawList(); },130); };
$("#q").onkeydown=e=>{ if(e.key==="Enter") e.target.blur(); };
$("#more").onclick=()=>{ shown+=STEP; drawList(); };
if("IntersectionObserver" in window) new IntersectionObserver(es=>{ if(es[0].isIntersecting && !$("#more").hidden) $("#more").click(); },{rootMargin:"500px"}).observe($("#more"));
function setQty(id,q){ const p=PM().get(String(id)); if(!p) return; q=r3(q);
  if(q>0 && !(rateOf(p)>0)){ const v=num(prompt(`${titleOf(p)}\n${T("rateQ")}`)||0); if(!v) return; D.items[id]={q,r:v,lp:0}; }
  else if(q>0) D.items[id]={...(D.items[id]||{}),q}; else delete D.items[id];
  save(); const r=$(`#list [data-row="${id}"]`); if(r) r.outerHTML=row(p); drawCats(); drawBar(); }
$("#list").onclick=e=>{ const i=e.target.closest("[data-i]"), d=e.target.closest("[data-d]"); if(i){ const id=i.dataset.i, p=PM().get(id), q=qOf(id); setQty(id,q+(q?qtyStep(p):1)); if(!q&&qOf(id)) nextSearch(id); } if(d){ const p=PM().get(d.dataset.d); setQty(d.dataset.d,qOf(d.dataset.d)-qtyStep(p)); } };
/* after adding: empty the search box, show the added item on top so its quantity can be set, ready for the next name */
const finePointer=matchMedia("(hover:hover) and (pointer:fine)");
function nextSearch(id){ id=String(id); recent=[id,...recent.filter(x=>x!==id)]; toast(`✓ ${titleOf(PM().get(id))}`); if(!$("#q").value) return;
  clearTimeout(qT); $("#q").value=""; shown=STEP; drawList(); window.scrollTo(0,0); const e=$(`#list [data-row="${id}"]`); if(e) e.classList.add("new"); if(finePointer.matches) $("#q").focus(); }
$("#qx").onclick=()=>{ clearTimeout(qT); $("#q").value=""; shown=STEP; drawList(); $("#q").focus(); };
function lines(){ const o=[]; Object.entries(D.items).forEach(([id,it])=>{ const p=PM().get(id); if(!p) return; const r=rateOf(p); o.push({id:p.id,name:p.name,ta:p.ta||"",q:it.q,price:r,line:r2(r*it.q),...(r!==p.price?{lp:p.price}:{})}); });
  D.extra.forEach((x,k)=>o.push({id:"x"+(k+1),name:x.n,ta:"",q:x.q,price:x.r,line:r2(x.r*x.q),other:true})); return o; }
const subT=()=>r2(lines().reduce((s,i)=>s+i.line,0));
const feeT=()=>D.fee!=null?D.fee:(D.ch==="counter"||subT()>=FREE_OVER?0:DELIVERY);
function drawBar(){ const l=lines(), b=$("#bar"); b.hidden=!(view==="vNew"&&l.length); b.innerHTML=`<span>${nItems(l.length)} · ${money(subT())}</span><span>${T("next")} →</span>`; }
$("#bar").onclick=()=>open_("vBill");

/* ---------- typed quantity: any item can be 0.5, 0.100 or 12.25 (three decimals = grams) ----------
   It is saved while typing. An empty or wrong entry puts the earlier quantity back: only the − button removes an item. */
const r3=n=>Math.round(n*1000)/1000;
function readQty(v){ v=String(v).trim(); if(!v.includes(".")&&/^(0?,\d+|\d+,(\d{1,2}|\d{4,}))$/.test(v)) v=v.replace(",","."); const n=parseFloat(v.replace(/,/g,"")); return Number.isFinite(n)&&n>0&&n<100000?r3(n):0; }   // 0,5 is 0.5; 1,000 is 1000
const idOf=e=>e.dataset.q||e.dataset.bq;
function typeQty(id,q){ if(id[0]==="x"){ const x=D.extra[+id.slice(1)-1]; if(x) x.q=q; } else if(D.items[id]) D.items[id].q=q; save(); drawBar(); }
function showBill(e){ const i=lineOf(e.dataset.bq); if(!i) return; const a=$(".amt",e.closest(".ln")); if(a) a.textContent=money(i.line); if(D.fee==null) $("#fF").value=feeT(); $("#feeV").textContent=money(feeT()); $("#tot").textContent=money(r2(subT()+feeT())); }
for(const w of ["#list","#vBill"]){ const W=$(w);
  W.addEventListener("focusin",e=>{ if(idOf(e.target)){ e.target.dataset.old=e.target.value; e.target.select(); } });
  W.addEventListener("input",e=>{ const id=idOf(e.target), q=id&&readQty(e.target.value); if(q){ typeQty(id,q); if(e.target.dataset.bq) showBill(e.target); } });
  W.addEventListener("change",e=>{ const id=idOf(e.target); if(!id) return; const q=readQty(e.target.value)||readQty(e.target.dataset.old); if(!q) return; typeQty(id,q); e.target.value=e.target.dataset.old=fmtQty(q); if(e.target.dataset.bq) showBill(e.target); });
  W.addEventListener("keydown",e=>{ if(e.key==="Enter"&&idOf(e.target)) e.target.blur(); }); }

/* ---------- step 3: check and send ---------- */
function drawBill(){ const l=lines(); $("#vBill").innerHTML=`<h2>${esc(D.c.name||T("counter"))}</h2><div class="card">${l.map(i=>`<div class="ln"><div><b>${esc(i.other?i.name:titleOf(PM().get(String(i.id))))}</b><br><button class="rate" data-rate="${i.id}">${money(i.price)} ${T("each")} ✎</button>${i.lp?`<div class="chg">${T("was")} ${money(i.lp)}</div>`:""}</div>
    <div class="qt"><button data-bd="${i.id}" aria-label="−">−</button><input data-bq="${i.id}" inputmode="decimal" value="${fmtQty(i.q)}" aria-label="${esc(i.name)}"><button data-bi="${i.id}" aria-label="+">+</button></div><div class="amt">${money(i.line)}</div></div>`).join("")}
   <button class="link" data-other style="padding:12px 0">${T("other")}</button><br><button class="back" data-back>${T("back")}</button></div>
  <p class="cap">${T("pay")}</p><div class="seg">${["cod","upi","credit"].map(k=>`<button data-pay="${k}" class="${D.pay===k?"on":""}">${T(k)}</button>`).join("")}</div>
  <details class="card" style="margin-top:12px"${D.c.notes||D.loc||D.fee!=null?" open":""}><summary>${T("opts")}</summary><label for="fO">${T("note")}</label><input id="fO" autocomplete="off" value="${esc(D.c.notes)}"><label for="fF">${T("fee")} (₹)</label><input id="fF" inputmode="decimal" value="${feeT()}">${D.ch==="visit"?`<button class="locb${D.loc?" ok":""}" data-loc>${T(D.loc?"locOk":"loc")}</button>`:""}</details>
  <div class="card"><div class="sum"><span>${T("fee")}</span><span id="feeV">${money(feeT())}</span></div><div class="sum t"><span>${T("total")}</span><span id="tot">${money(r2(subT()+feeT()))}</span></div></div>
  <p class="err" id="bErr" role="alert"></p><button class="big" data-send>${T("submit")}</button>`; }
const B=$("#vBill"), keepScroll=f=>{ const y=scrollY; f(); scrollTo(0,y); }, lineOf=id=>lines().find(i=>String(i.id)===id);
function billQty(id,q){ keep(); if(id[0]==="x"){ const k=+id.slice(1)-1; q=r3(q); if(q>0) D.extra[k].q=q; else D.extra.splice(k,1); save(); } else setQty(id,q); if(!lines().length) open_("vNew"); else keepScroll(drawBill); }
B.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const d=b.dataset;
  if("back" in d) open_("vNew");
  else if(d.bi||d.bd){ const id=d.bi||d.bd, st=id[0]==="x"?1:qtyStep(PM().get(id)); billQty(id,lineOf(id).q+(d.bi?st:-st)); }
  else if(d.rate){ const id=d.rate, i=lineOf(id), v=num(prompt(`${i.name}\n${T("rateQ")}`,i.price)||0); if(!v) return; keep(); if(id[0]==="x") D.extra[+id.slice(1)-1].r=v; else if(v===PM().get(id).price) delete D.items[id].r; else D.items[id].r=v; save(); keepScroll(drawBill); }
  else if("other" in d){ const n=(prompt(T("otherN"))||"").trim().slice(0,80); if(!n) return; const r=num(prompt(`${n}\n${T("otherP")}`)||0); if(!r) return; const q=readQty(prompt(`${n}\n${T("otherQ")}`,"1")||0); if(!q) return; keep(); D.extra.push({n,r,q}); save(); keepScroll(drawBill); }
  else if(d.pay){ D.pay=d.pay; save(); $$("[data-pay]",B).forEach(x=>x.classList.toggle("on",x===b)); }
  else if("loc" in d){ if(!navigator.geolocation){ toast(T("locNo")); return; } b.disabled=true; navigator.geolocation.getCurrentPosition(g=>{ D.loc={lat:+g.coords.latitude.toFixed(6),lng:+g.coords.longitude.toFixed(6)}; save(); b.disabled=false; b.classList.add("ok"); b.textContent=T("locOk"); },()=>{ b.disabled=false; toast(T("locNo")); },{enableHighAccuracy:true,timeout:15000}); }
  else if("send" in d) submit(b); });
B.addEventListener("input",e=>{ if(e.target.id==="fF"){ D.fee=e.target.value.trim()===""?null:num(e.target.value); save(); $("#feeV").textContent=money(feeT()); $("#tot").textContent=money(r2(subT()+feeT())); } });

/* ---------- sending: every order is kept on the phone until the server confirms it ---------- */
const flying=new Set(), box=()=>get("outbox",{});
function drawWait(){ const o=Object.values(box()), w=$("#wait"); w.hidden=!o.length; w.textContent=o.some(x=>x.denied)?T("denied"):`${o.length} ${T("waiting")}`; }
function outDel(id){ const o=box(); delete o[id]; put("outbox",o); }
function flag(id,k){ const o=box(); if(o[id]){ o[id][k]=true; put("outbox",o); } }
async function push(id){ const e=box()[id]; if(!e||flying.has(id)||access()!=="ok"||!(window.ARFire&&window.ARFire.ready)) return false; flying.add(id);
  const {db,doc,getDoc,setDoc,serverTimestamp}=window.ARFire, ref=doc(db,"orders",id);
  try{
    if(e.tried){ const s=await getDoc(ref); if(s.exists()){ const m=s.metadata||{}; if(m.hasPendingWrites||m.fromCache) return false; outDel(id); return true; } }   // already there: never send twice
    const k=get("key",null), sig=k?await sha(`${k.m}|s|${id}`).then(h=>h.slice(0,16)).catch(()=>""):"";   // shows admin that an approved employee sent it
    flag(id,"tried"); await setDoc(ref,{...e.data,...(sig?{sig}:{}),createdAt:serverTimestamp()}); outDel(id); return true;
  }catch(x){ console.warn("[staff] not sent",x); if(x.code==="permission-denied") flag(id,"denied"); return false; }
  finally{ flying.delete(id); drawWait(); if(view==="vMine") drawMine(); } }
const pushAll=()=>{ if(navigator.onLine!==false) Object.keys(box()).forEach(push); };
function net(){ $("#net").textContent=T(navigator.onLine===false?"offline":"online"); drawWait(); }
addEventListener("online",()=>{ net(); pushAll(); }); addEventListener("offline",net); setInterval(pushAll,30000);
const within=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(false),ms))]);
async function submit(btn){ keep(); if(!shopOk()){ open_("vShop"); return; } const l=lines(), c=D.c; if(!l.length) return; btn.disabled=true; btn.innerHTML=`<i class="spin"></i>${T("sending")}`; $("#busy").hidden=false;
  const s=subT(), f=feeT(), id="AB"+Date.now().toString().slice(-6)+Math.floor(10+Math.random()*90);
  const o={num:id,at:Date.now(),status:"received",name:c.name||"Counter customer",mobile:c.mobile,address:c.address||(D.ch==="counter"?"Shop counter":""),notes:c.notes,pay:D.pay,items:l,subtotal:s,delivery:f,total:r2(s+f),src:"staff",ch:D.ch,byName:ME.name,...(D.loc&&D.ch==="visit"?{loc:D.loc}:{})};
  const ob=box(); ob[id]={data:o}; if(!put("outbox",ob)){ $("#busy").hidden=true; btn.disabled=false; btn.textContent=T("submit"); $("#bErr").textContent=T("fail"); return; }
  put("sent",[o,...sentList()].slice(0,400)); const ch=D.ch; D=blank(); D.ch=ch; pick=null; save(); $("#q").value=""; cat=""; recent=[]; shown=STEP; drawCats();
  const ok=await within(push(id),9000); $("#busy").hidden=true; drawWait(); done(o,ok); }
function done(o,ok){ $("#vDone").innerHTML=`<div class="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${ok?"":'style="color:#B57A00"'}><circle cx="12" cy="12" r="10"/>${ok?'<path d="m7.5 12.5 3 3 6-6.5"/>':'<path d="M12 7v5l3 2"/>'}</svg>
  <h2>${T(ok?"sent":"waitT")}</h2><p><b>${esc(o.name)}</b> · ${money(o.total)}<br><small>#${o.num}</small></p><p>${T(ok?"sentSub":"waitSub")}</p><button class="big" id="again">${T("newO")}</button><button class="big wa" data-img="${esc(o.num)}">${T("billImg")}</button><p class="count" style="text-align:center;margin:6px 0 0">${T("billHint")}</p><div class="acts"><button data-pdf="${esc(o.num)}">${T("billPdf")}</button>${o.mobile&&ok?`<a target="_blank" rel="noopener" href="${waBill(o)}">${esc(o.mobile)}${T("billTo")}</a>`:""}</div></div>`; makeBill(o.num,"img").catch(()=>{});
  $("#again").onclick=()=>open_("vShop"); go("vDone"); }
/* ---------- the bill for WhatsApp: the same bill as the printer (bill-view.js), as a photo or PDF ----------
   A website cannot put a file into the chat of a chosen number, only WhatsApp's own share list can. So there are two ways:
   a photo or PDF (employee chooses the chat) and a message with a link to the same bill, straight to the shop's number. */
const billKeyOf=o=>(Math.round(+o.at||0)%1679616).toString(36).padStart(4,"0");   // same as billKey in bill-view.js
function waBill(o){ const pay={cod:"Cash",upi:"UPI",credit:"Credit"}[o.pay]||"Cash";
  const m=`*A.R. Abi Traders*\n${o.name}, உங்க ஆர்டர் bill தயார்.\n\nBill No: ${o.num}\n${(o.items||[]).length} பொருட்கள்\n*Total: ${money(o.total)}* (${pay})${balOf(o)?`\n*பாக்கி (Balance): ${money(balOf(o))}*`:""}\n\nBill பார்க்க இதை தொடுங்க:\nhttps://arabitraders.in/bill.html#${o.num}.${billKeyOf(o)}\n\nPhone: 95665 61558`;
  return `https://wa.me/91${o.mobile}?text=${encodeURIComponent(m)}`; }
let libP=null; const bills=new Map();
const billLib=()=>libP=libP||new Promise((ok,no)=>{ const s=document.createElement("script"); s.src="assets/js/bill-view.js"; s.onload=ok; s.onerror=()=>{ libP=null; s.remove(); no(new Error("bill-view")); }; document.head.appendChild(s); });
function makeBill(n,kind){ const num=n+"|"+kind; if(!bills.has(num)){ const o=sentList().find(x=>x.num===n); if(!o) return Promise.reject(new Error("no order")); if(bills.size>5) bills.delete(bills.keys().next().value);
  bills.set(num,billLib().then(()=>kind==="pdf"?billPDF(o).then(f=>[f]):billPhotos(o)).catch(e=>{ bills.delete(num); throw e; })); } return bills.get(num); }
async function sendPdf(b){ if(b.disabled) return; const old=b.innerHTML; b.disabled=true; b.innerHTML=`<i class="spin"></i>${T("billMake")}`;
  try{ const f=b.dataset.pdf?await makeBill(b.dataset.pdf,"pdf"):await makeBill(b.dataset.img,"img");
    if(navigator.canShare&&navigator.canShare({files:f})){ try{ await navigator.share({files:f}); }catch(e){ if(e.name==="NotAllowedError") toast(T("billReady")); else if(e.name!=="AbortError") throw e; } }
    else{ f.forEach(billSave); toast(T("billSaved")); } }
  catch(e){ console.warn("[staff] bill",e); toast(T("billBad")); }
  b.disabled=false; b.innerHTML=old; }
document.addEventListener("click",e=>{ const b=e.target.closest("[data-pdf],[data-img]"); if(b) sendPdf(b); });

/* ---------- my orders: kept on this phone, status read from the shop ---------- */
const dayOf=()=>range.startsWith("d:")?+new Date(range.slice(2)+"T00:00:00"):0, inTimeOf=o=>{ const d=dayOf(); if(!d) return o.at>=since(); const e=new Date(d); e.setDate(e.getDate()+1); return o.at>=d&&o.at<+e; };
const since=()=>{ const d=new Date(); d.setHours(0,0,0,0); return range==="today"?+d:range==="week"?+d-6*864e5:range==="month"?+d-29*864e5:0; };
let mf="", mq="";   // my orders: chosen status, search words
const balOf=o=>o.pay==="credit"&&o.status!=="cancelled"?Math.max(0,r2(o.total-(o.paid||0))):0;
async function refresh(){ if(!(window.ARFire&&window.ARFire.ready)) return; const {db,doc,getDoc}=window.ARFire, w=box(), st={}; $("#load").textContent=T("checking"); $("#load").hidden=false;
  await Promise.all(sentList().filter(o=>!w[o.num]&&(o.status!=="cancelled"&&(o.status!=="delivered"||balOf(o)>0))).slice(0,40).map(async o=>{ try{ const s=await getDoc(doc(db,"orders",o.num)); if(s.exists()){ const v=s.data(); st[o.num]={status:v.status,why:String(v.cancelReason||"").slice(0,200)};
    if((v.paid||0)!==(o.paid||0)){ st[o.num].paid=+v.paid||0; bills.clear(); }
    if(v.editedAt&&v.editedAt!==o.editedAt&&Array.isArray(v.items)){ ["items","subtotal","delivery","total","name","mobile","address","notes","pay","editedAt"].forEach(k=>{ if(v[k]!==undefined) st[o.num][k]=v[k]; }); bills.clear(); } } }catch(x){ console.warn("[staff] status",x); } }));
  put("sent",sentList().map(o=>st[o.num]?{...o,...st[o.num]}:o)); if(view==="vMine") drawMine(); $("#load").hidden=true; }
function drawMine(){ if(!$("#mL")){ $("#vMine").innerHTML=`<div class="seg" id="mR"></div><label class="dt" id="mDl"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span id="mDt"></span><input type="date" id="mD"></label><div class="qw" style="margin:10px 0"><input id="mQ" type="search" enterkeyhint="search" autocomplete="off"></div><div class="cats" id="mF"></div><div id="mL"></div>`; $("#mQ").value=mq; }
  $("#mQ").placeholder=T("mSearch"); $("#mQ").setAttribute("aria-label",T("mSearch"));
  $("#mR").innerHTML=[["today","today"],["week","week"],["month","month"],["all","allT"]].map(([k,n])=>`<button data-r="${k}" class="${range===k?"on":""}">${T(n)}</button>`).join("");
  { const d=dayOf(), n=new Date(), i=$("#mD"); i.max=[n.getFullYear(),String(n.getMonth()+1).padStart(2,"0"),String(n.getDate()).padStart(2,"0")].join("-"); if(!d) i.value=""; $("#mDt").textContent=d?new Date(d).toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"}):T("anyDay"); $("#mDl").classList.toggle("on",!!d); }
  const w=box(), stOf=o=>w[o.num]?"wait1":o.status, inTime=sentList().filter(inTimeOf), q=mq.trim().toLowerCase();
  const has=o=>!q||[o.name,o.mobile,o.address,o.num,...(o.items||[]).flatMap(i=>[i.name,i.ta])].join(" ").toLowerCase().includes(q);
  const all=inTime.filter(has), tabs=[["",T("allT"),all.length],...["wait1","received","confirmed","preparing","out","delivered","cancelled"].map(k=>[k,k==="wait1"?T("notSent"):T("st")[k],all.filter(o=>stOf(o)===k).length]),["credit",T("credit"),all.filter(o=>o.pay==="credit"&&o.status!=="cancelled").length]].filter(t=>!t[0]||t[2]);
  if(!tabs.some(t=>t[0]===mf)) mf="";
  $("#mF").innerHTML=tabs.map(([k,n,c])=>`<button data-f="${k}" class="${mf===k?"on":""}">${n} ${c}</button>`).join("");
  const l=all.filter(o=>!mf||(mf==="credit"?o.pay==="credit"&&o.status!=="cancelled":stOf(o)===mf)), live=l.filter(o=>o.status!=="cancelled");
  $("#mL").innerHTML=`<div class="stat"><div><b>${live.length}</b>${T("orders")}</div><div><b>${money(r2(live.reduce((s,o)=>s+o.total,0)))}</b>${T("value")}</div><div><b>${new Set(live.filter(o=>o.ch==="visit").map(o=>o.name.toLowerCase())).size}</b>${T("shops")}</div></div>
  ${l.map(o=>{ const st=stOf(o); return `<div class="card o"><div class="top"><div><b>${esc(o.name)}</b><br><small>${new Date(o.at).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})} · ${T(o.ch)} · #${esc(o.num)}</small></div><span class="st ${st}">${st==="wait1"?T("notSent"):T("st")[st]||esc(st)}</span></div>${o.status==="cancelled"&&o.why?`<div class="chg">${esc(o.why)}</div>`:""}${o.editedAt?`<div class="chg">${T("edited")}</div>`:""}${o.pay==="credit"&&o.status!=="cancelled"?`<div class="chg">${balOf(o)?`${T("bal")}: <b>${money(balOf(o))}</b>`:T("balPaid")}</div>`:""}
   <details><summary><span>${nItems(o.items.length)} · ${T(o.pay)} <u>${T("seeItems")}</u></span><b>${money(o.total)}</b></summary>${o.items.map(i=>`<div class="sum"><span>${esc(i.other?i.name:PM().has(String(i.id))?titleOf(PM().get(String(i.id))):i.name)} × ${fmtQty(i.q)}</span><span>${money(i.line)}</span></div>`).join("")}</details><div class="acts">${o.status==="cancelled"?"":`<button class="pic" data-img="${esc(o.num)}">Bill photo</button><button data-pdf="${esc(o.num)}">PDF</button>${o.mobile&&st!=="wait1"?`<a target="_blank" rel="noopener" href="${waBill(o)}">Link</a>`:""}`}${o.mobile?`<a href="tel:${esc(o.mobile)}">Call</a>`:""}</div></div>`; }).join("")||`<p class="empty">${T("empty")}</p>`}<p class="count" style="text-align:center">${T("change")}</p>`; }
$("#vMine").addEventListener("click",e=>{ const b=e.target.closest("[data-r],[data-f]"); if(!b) return; if(b.dataset.r) range=b.dataset.r; else mf=b.dataset.f; drawMine(); });
let mT; $("#vMine").addEventListener("input",e=>{ if(e.target.id==="mQ"){ mq=e.target.value; clearTimeout(mT); mT=setTimeout(drawMine,150); } });
$("#vMine").addEventListener("change",e=>{ if(e.target.id==="mD"){ range=e.target.value?"d:"+e.target.value:"today"; drawMine(); } });
$("#vMine").addEventListener("click",e=>{ if(e.target.id==="mD"&&e.target.showPicker) try{ e.target.showPicker(); }catch{} });

/* ---------- who may use this page: the owner decides in admin → Staff ----------
   Admin keeps one public document (productOverrides/_staff): {mode:"open"|"approved", list:{id:{on,n}}}.
   id comes from the employee's code, n is the name locked with the same code, so neither can be read from it.
   The last answer is kept on the phone, so an approved employee can work with no signal. */
const enc=t=>new TextEncoder().encode(t), hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
const sha=async t=>hex(await crypto.subtle.digest("SHA-256",enc(t)));
const cleanCode=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
async function keyFrom(code){ const k=await crypto.subtle.importKey("raw",enc(code),"PBKDF2",false,["deriveBits"]);
  return keyOf(hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc("ar-abi-staff-v1"),iterations:150000},k,256))); }
async function keyOf(m){ return {m,id:(await sha(m+"|id")).slice(0,32)}; }
async function unlockName(m,n){ const pad=(await Promise.all([0,1,2].map(i=>sha(`${m}|n${i}`)))).join(""), at=(h,i)=>parseInt(h.substr(i*2,2),16);
  return tidy(new TextDecoder().decode(Uint8Array.from({length:Math.min(n.length,192)/2},(_,i)=>at(n,i)^at(pad,i)))); }
let accLive=false, accErr="";
const entry=()=>{ const a=get("acc",null), k=get("key",null); return a&&k&&a.list&&a.list[k.id]||null; };
function access(){ const a=get("acc",null), e=entry(); if(e) return e.on===false?"off":"ok"; return a&&a.mode==="approved"?"code":"ok"; }
const gate=document.createElement("form"); gate.className="login"; gate.id="gate"; gate.hidden=true; gate.noValidate=true; $("#login").after(gate);
function drawGate(st){ const n=Object.keys(box()).length, old=$("#gC")&&!gate.hidden?$("#gC").value:"", off=st==="off", who=ME&&ME.name||get("name","");
  const ask=`https://wa.me/919566561558?text=${encodeURIComponent(`Staff page: ${who||"____"} – please give me access / அனுமதி கொடுங்க`)}`;
  gate.innerHTML=`<img src="assets/img/icon-192.png" alt="" width="84" height="84"><h1>${T(off?"gOff":"gTitle")}</h1><p>${T(off?"gOffSub":"gSub")}</p>
  <label for="gC">${T("gCode")}</label><input id="gC" class="xl code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="XXXX-XXXX"><p class="err" role="alert">${accErr?T(accErr):""}</p>
  <button class="big">${T("gGo")}</button><a class="big wa" style="margin-top:10px;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="${ask}">${T("gAsk")}</a>${n?`<p style="margin-top:14px"><b>${T("gKept")} ${n}</b></p>`:""}<button type="button" class="link" data-gl>${S.lang==="ta"?"English":"தமிழ்"}</button>`;
  $("#gC").value=old; }
gate.addEventListener("click",e=>{ if(e.target.closest("[data-gl]")){ setLang(S.lang==="ta"?"en":"ta"); drawGate(access()); } });
gate.onsubmit=async e=>{ e.preventDefault(); const c=cleanCode($("#gC").value); accErr=c.length===8?"":"gWrong"; if(!accErr) await useKey(()=>keyFrom(c),true); applyAccess(); };
async function useKey(make,typed){ let k; try{ k=await make(); }catch(x){ console.warn("[staff] code",x); accErr="gWrong"; return; }
  const a=get("acc",null), known=a&&a.list&&a.list[k.id]; if(accLive&&!known){ if(typed||access()!=="ok") accErr="gWrong"; return; }   // never replace a working code with a wrong one
  if(!known&&entry()){ pend=k; return; } put("key",k); accErr=known?"":"gWait"; }
let pend=null, wasOk=true;
async function applyAccess(){ const e=entry(), k=get("key",null); if(e&&e.n){ try{ const n=await unlockName(k.m,e.n); if(n){ put("name",n); if(ME){ ME.name=n; $("#who").textContent=n; } } }catch{} }
  const st=access(), n=get("name","");
  if(st!=="ok"){ if(wasOk&&ME) keep(); wasOk=false; $("#login").hidden=true; $("#app").hidden=true; drawGate(st); gate.hidden=false; return; }
  accErr=""; gate.hidden=true; const back=!wasOk; wasOk=true;
  if(ME){ $("#app").hidden=false; if(back) redraw(); pushAll(); } else if(n) start(n); else $("#login").hidden=false; }
async function newAccess(d){ accLive=true; put("acc",d&&d.list?{mode:d.mode==="approved"?"approved":"open",list:d.list}:{mode:"open",list:{}});
  const l=get("acc",{list:{}}).list; if(pend){ if(l[pend.id]) put("key",pend); pend=null; }
  const k=get("key",null); if(k&&!l[k.id]) accErr="gWrong"; await applyAccess(); openShops(); }

/* ---------- start: a name, typed once (or in the link: /staff?n=Ravi) ---------- */
const tidy=n=>n.trim().replace(/\s+/g," ").slice(0,30).replace(/(^| )[a-z]/g,x=>x.toUpperCase());
function start(n){ ME={name:n}; put("name",n); $("#who").textContent=n; D={...blank(),...get("draft",{})}; $("#login").hidden=true; $("#app").hidden=false; setLang(S.lang); drawShop(); go("vShop"); live(); pushAll(); }
$("#whoB").onclick=()=>{ if(entry()){ toast(T("nameFix")); return; } const n=tidy(prompt(T("nameQ"),ME.name)||""); if(n){ ME.name=n; put("name",n); $("#who").textContent=n; } };
$("#login").onsubmit=e=>{ e.preventDefault(); const n=tidy($("#lgName").value); if(!n){ $("#lgName").classList.add("bad"); $("#lgName").focus(); return; } start(n); };
let on=false; function live(){ if(on||!(window.ARFire&&window.ARFire.ready)) return; on=true; const {db,collection,onSnapshot}=window.ARFire; importOrders().catch(e=>console.warn("[staff] old orders",e)); $("#load").textContent=T("prices"); $("#load").hidden=false; const lt=setTimeout(()=>$("#load").hidden=true,8000);
  onSnapshot(collection(db,"productOverrides"),s=>{ if(!s.docs.length&&s.metadata&&s.metadata.fromCache) return;   // no answer from the shop yet: keep the saved prices
    clearTimeout(lt); $("#load").hidden=true; const m={}; s.docs.forEach(d=>m[d.id]=d.data()); const ac=m._staff; delete m._staff; newAccess(ac); applyProductOverrides(m); PM.m=null; if(s.docs.length) try{ localStorage.setItem("arabi_saved",JSON.stringify(m)); }catch{}
    if(!ME) return; const a=document.activeElement; if(!(a&&a.dataset&&a.dataset.q)) drawList(); drawCats(); drawBar(); },e=>{ $("#load").hidden=true; console.warn("[staff] products",e); }); onSnapshot(window.ARFire.doc(db,"orders","STAFFSHOPS"),d=>{ if(d.exists()){ shopDoc=d.data(); openShops(); } },e=>console.warn("[staff] customer list",e)); pushAll(); }
try{ S.lang=localStorage.getItem("arabi_staff_lang")==="en"?"en":"ta"; const s=JSON.parse(localStorage.getItem("arabi_saved")||"null"); if(s) applyProductOverrides(s); }catch{}
/* ---------- keep it on the phone as an app, and open even without internet ---------- */
/* The staff app has its own address. On arabitraders.in Android counts it as part of the shop app and does not
   install it separately, so there the install button opens the staff address first. */
const STAFF_HOST="https://arabitraders-staff.vercel.app", onShop=/(^|\.)arabitraders\.in$/.test(location.hostname);
let ownHost=false; if(onShop){ const i=new Image(); i.onload=()=>ownHost=true; i.src=STAFF_HOST+"/assets/img/staff-192.png?t="+Date.now(); }   // used only when that address really works
let instEvt=null; const isApp=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true, isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
/* only these browsers make a real app; the others (Mi, Vivo, Oppo, UC, in-app) make a link */
const UA=navigator.userAgent, badBrowser=/android/i.test(UA)&&(!/chrome\//i.test(UA)||/; wv\)|MiuiBrowser|VivoBrowser|HeyTapBrowser|OppoBrowser|RealmeBrowser|UCBrowser|UCWEB|OPR\/|Firefox|FBAN|FBAV|Instagram|DuckDuckGo|PhoenixBrowser/i.test(UA));
const moveLink=()=>{ const k=get("key",null), h=["i=1"]; if(k) h.push("m="+k.m); const l=sentList().slice(0,100).map(o=>o.num); if(l.length) h.push("s="+l.join(".")); return `${STAFF_HOST}/staff?n=${encodeURIComponent(ME&&ME.name||get("name",""))}#${h.join("&")}`; };
$$("[data-install]").forEach(b=>{ b.hidden=isApp&&!onShop; b.onclick=async()=>{ const h=b.nextElementSibling, say=t=>{ h.textContent=t; h.hidden=false; h.scrollIntoView({block:"center"}); };
  if(badBrowser){ let c=false; try{ await navigator.clipboard.writeText(moveLink()); c=true; }catch{} say(T(c?"instC":"instB")); return; }
  if(ownHost){ if(Object.keys(box()).length){ pushAll(); say(T("instW")); return; } location.href=moveLink(); return; }
  if(!instEvt&&!isIOS){ b.disabled=true; for(let i=0;i<20&&!instEvt;i++) await new Promise(x=>setTimeout(x,150)); b.disabled=false; }
  if(instEvt){ const e=instEvt; try{ await e.prompt(); await e.userChoice; instEvt=null; return; }catch{ instEvt=e; } }
  say(T(isIOS?"instI":"instA")); }; });
/* orders taken before moving to the staff address: their numbers came in the link, the orders are read again */
async function importOrders(){ const l=get("imp",null); if(!Array.isArray(l)||!l.length) return; const {db,doc,getDoc}=window.ARFire, have=new Set(sentList().map(o=>o.num));
  const got=await Promise.all(l.filter(n=>!have.has(n)).map(n=>getDoc(doc(db,"orders",n)).then(s=>s.exists()?s.data():null).catch(()=>0))); if(got.includes(0)) return;   // no internet: again next time
  const f=["num","at","status","name","mobile","address","notes","items","subtotal","delivery","total","pay","ch","byName","paid","editedAt"], add=got.filter(o=>o&&o.src==="staff"&&Array.isArray(o.items)).map(o=>Object.fromEntries(f.filter(k=>o[k]!==undefined).map(k=>[k,o[k]])));
  localStorage.removeItem(key("imp")); if(add.length){ put("sent",[...sentList(),...add].sort((a,b)=>b.at-a.at).slice(0,400)); if(view==="vMine") drawMine(); else if(view==="vShop"&&ME) sug(); } }
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); instEvt=e; });
addEventListener("appinstalled",()=>{ $$("[data-install]").forEach(b=>{ b.hidden=true; b.nextElementSibling.hidden=true; }); toast(T("installed")); });
if("serviceWorker" in navigator) navigator.serviceWorker.register("/staff-sw.js",{scope:"/staff"}).catch(e=>console.warn("[staff] offline copy",e));

clearTimeout(window.bootT); $("#boot").hidden=true; setLang(S.lang);
async function boot(){ const n=tidy(new URLSearchParams(location.search).get("n")||""), h=new URLSearchParams(location.hash.slice(1)), c=cleanCode(h.get("k")), m=h.get("m")||"", imp=(h.get("s")||"").split(".").filter(x=>/^AB[A-Z0-9]{3,18}$/i.test(x));
  if(imp.length) put("imp",imp.slice(0,100));
  if(n&&(!get("name","")||c||m)) put("name",n);
  if(location.hash) history.replaceState(null,"",location.pathname);
  if(c||m){ await useKey(()=>m?keyOf(m):keyFrom(c)); }
  await applyAccess(); live(); if(h.get("i")&&!isApp&&!onShop){ const b=$$("[data-install]").find(x=>x.offsetParent); if(b){ b.classList.add("now"); if(b.closest("#instBox")){ const x=b.closest("#instBox"); x.classList.add("top"); $("#vShop").before(x); if(document.activeElement) document.activeElement.blur(); scrollTo(0,0); } const p=b.nextElementSibling; p.textContent=T("instNow"); p.hidden=false; } } }
addEventListener("hashchange",()=>{ if(/[#&][km]=/.test(location.hash)) boot(); });
boot();
addEventListener("arfire-ready",live);
