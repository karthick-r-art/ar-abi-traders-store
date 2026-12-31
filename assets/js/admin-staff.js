/* ============================================================ ADMIN: Staff page
   Reads the orders that employees send from /staff. */
let sfRange="today";
function fillWho(){ const el=$("#oWho"), cur=el.value, m=new Map(); currentOrders().forEach(o=>{ if(o.by&&!m.has(o.by)) m.set(o.by,o.byName||o.by); });
  el.innerHTML=`<option value="">Taken by: all</option><option value="web">Website (customer)</option><option value="staff">All staff</option>`+Object.entries(CHL).map(([k,l])=>`<option value="ch:${k}">${l}</option>`).join("")+[...m].map(([k,n])=>`<option value="${k}">${n}</option>`).join("");
  el.value=cur; if(el.selectedIndex<0) el.value=""; }
const sfDay=()=>/^d:/.test(sfRange)?sfRange.slice(2).split("_"):null;   // chosen days: d:2026-12-30_2026-12-31
const sfTo=()=>{ const r=sfDay(); if(!r) return Infinity; const d=new Date(r[1]+"T00:00:00"); d.setDate(d.getDate()+1); return +d; };
const sfLabel=()=>{ const f=x=>new Date(x+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}), r=sfDay(), t=isoDate(new Date()); return r?(r[0]===r[1]?f(r[0]):f(r[0])+" to "+f(r[1])):sfRange==="today"?"Today, "+f(t):sfRange==="all"?"All orders until "+f(t):f(isoDate(new Date(sfFrom())))+" to "+f(t); };
const sfFrom=()=>{ const r=sfDay(); if(r) return +new Date(r[0]+"T00:00:00"); const d=new Date(); d.setHours(0,0,0,0); return sfRange==="today"?+d:sfRange==="week"?+d-6*864e5:sfRange==="month"?+d-29*864e5:0; };
const sfTime=t=>new Date(t).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
function staffPage(){
  const from=sfFrom(), to=sfTo(), os=currentOrders().filter(o=>o.at>=from&&o.at<to), by=new Map();
  const g=(k,n)=>{ if(!by.has(k)) by.set(k,{k,n,o:[]}); return by.get(k); };
  currentOrders().forEach(o=>{ if(o.by) g(o.by,o.byName||o.by); });
  os.forEach(o=>{ if(o.by) g(o.by).o.push(o); });
  const web=os.filter(o=>!o.by), st=os.filter(o=>o.by), list=[...by.values()].sort((a,b)=>sumRevenue(b.o)-sumRevenue(a.o));
  const ok=l=>l.filter(o=>o.status!=="cancelled");
  if(!$("#sfStats")){ $("#staffRoot").innerHTML='<div id="sfAcc"></div><div id="sfStats"></div>'; sfSync(); }
  $("#sfStats").innerHTML=`<div class="otabs" style="margin-bottom:16px">${[["today","Today"],["week","7 days"],["month","30 days"],["all","All"]].map(([k,l])=>`<button class="otab${sfRange===k?" on":""}" data-sf="${k}" style="--c:#0E7A54">${l}</button>`).join("")}<span class="otabs-sum">Staff <b>${money(sumRevenue(st))}</b> · Website <b>${money(sumRevenue(web))}</b></span></div>
  <div class="rep-d"><span>Or choose days:</span><label>From <input type="date" id="sfD1" max="${isoDate(new Date())}" value="${(sfDay()||[""])[0]}"></label><label>To <input type="date" id="sfD2" max="${isoDate(new Date())}" value="${(sfDay()||["",""])[1]}"></label></div>
  ${ordersLoaded?repPanel(os,from,to,sfLabel()):""}
  <div class="panel"><div class="ph"><div><h3>Orders taken by each employee</h3><div class="sub">Updates live when an order comes in</div></div></div>
  ${list.length?`<div class="sf-cards">${list.map(e=>{ const l=ok(e.o), shops=new Set(l.filter(o=>o.ch==="visit").map(o=>o.name.toLowerCase())), last=Math.max(0,...e.o.map(o=>o.at)), cx=e.o.length-l.length, cr=l.filter(o=>o.pay==="credit"), ch=Object.keys(CHL).map(c=>[c,l.filter(o=>o.ch===c).length]).filter(x=>x[1]), low=l.filter(o=>o.items.some(i=>i.lp&&i.price<i.lp)).length;
    return `<div class="sf-card"><h4>${e.n}</h4><small>${last?"Last activity "+sfTime(last):"No activity in this time"}</small><div class="sf-nums"><div><b>${l.length}</b>orders</div><div><b>${money(sumRevenue(e.o))}</b>value</div><div><b>${shops.size}</b>shops visited</div></div>
    <div class="sf-ch">${ch.map(([c,n])=>`<span class="taken st-${c}">${CHL[c]} ${n}</span>`).join("")}${cx?`<span class="taken" style="color:var(--adm-red)">Cancelled ${cx}</span>`:""}${cr.length?`<span class="taken st-counter">Credit ${money(sumRevenue(cr))}</span>`:""}${low?`<span class="taken" style="color:var(--adm-amber)">Lower price given ${low}</span>`:""}</div>
    <button class="btn btn-ghost" data-sfo="${e.k}" style="padding:8px 14px;font-size:13px">See orders</button></div>`; }).join("")}</div>`:`<div class="no-orders">No staff orders yet. They appear here when an employee sends the first order from arabitraders.in/staff.</div>`}</div>`;
}
$("#staffRoot").addEventListener("change",e=>{ if(e.target.id!=="sfD1"&&e.target.id!=="sfD2") return; let a=$("#sfD1").value, b=$("#sfD2").value; if(!e.target.value) return; if(!a||(e.target.id==="sfD2"&&a>b)) a=b; if(!b||(e.target.id==="sfD1"&&a>b)) b=a; sfRange=`d:${a}_${b}`; staffPage(); });
$("#staffRoot").addEventListener("click",e=>{ const x=e.target.closest("[data-rep]"); if(x){ const f=sfFrom(), t=sfTo(); repOut(x.dataset.rep,currentOrders().filter(o=>o.at>=f&&o.at<t),f,t,sfLabel()); return; } const a=e.target.closest("[data-sf]"), b=e.target.closest("[data-sfo]");
  if(a){ sfRange=a.dataset.sf; staffPage(); }
  else if(b){ showPage("orders"); resetOrderFilters(); fillWho(); $("#oWho").value=b.dataset.sfo; const f=sfFrom(); if(f){ $("#oDateFrom").value=isoDate(new Date(f)); $("#oDateTo").value=isoDate(new Date(Math.min(sfTo()-1,Date.now()))); } orders(); } });
/* ============================================================ WHO CAN USE THE STAFF PAGE
   The owner adds an employee, sends the link, and switches each one Allowed / Stopped.
   Public document productOverrides/_staff = {mode, since, list:{id:{on,n}}}: no names or codes can be read from it.
   Names and codes are kept as records in "orders" (kind:"staff", long random id), because the live database rules let only
   the logged-in owner list that collection. subscribeOrders() takes them out, so they never show as orders. */
const SF_URL="https://arabitraders-staff.vercel.app/staff", SF_ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let sfPeople=null, sfBusy=false, sfNew="";
const sfEnc=t=>new TextEncoder().encode(t), sfHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
const sfSha=async t=>sfHex(await crypto.subtle.digest("SHA-256",sfEnc(t)));
async function sfKey(code){ const k=await crypto.subtle.importKey("raw",sfEnc(code),"PBKDF2",false,["deriveBits"]);
  const m=sfHex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:sfEnc("ar-abi-staff-v1"),iterations:150000},k,256)); return {m,id:(await sfSha(m+"|id")).slice(0,32)}; }
async function sfLockName(m,name){ const pad=(await Promise.all([0,1,2].map(i=>sfSha(`${m}|n${i}`)))).join(""); return sfHex(sfEnc(name).slice(0,96).map((x,i)=>x^parseInt(pad.substr(i*2,2),16))); }
const sfCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>SF_ABC[x%32]).join(""), sfShow=c=>c.slice(0,4)+"-"+c.slice(4);
const sfDoc=()=>{ const d=lastRemote&&lastRemote._staff; return {mode:"open",since:0,...d,list:{...(d&&d.list)}}; };
const sfName=n=>cleanText(n).trim().replace(/\s+/g," ").slice(0,30).replace(/(^| )[a-z]/g,x=>x.toUpperCase());
const sfList=()=>{ const l=sfDoc().list; return [...new Map((sfPeople||[]).map(p=>[p.id,p])).values()].filter(p=>l[p.id]).map(p=>({...p,on:l[p.id].on!==false})).sort((a,b)=>a.name.localeCompare(b.name)); };
async function sfTake(recs){ const out=[];   // anyone can create an order, so a record counts only if its secret matches its id
  for(const d of recs){ if(d&&/^[0-9a-f]{32}$/.test(d.id)&&/^[0-9a-f]{64}$/.test(d.m)&&/^[A-Z0-9]{8}$/.test(d.code)&&(await sfSha(d.m+"|id")).slice(0,32)===d.id) out.push({id:d.id,m:d.m,code:d.code,name:sfName(d.name),ts:cleanNum(d.ts)}); }
  sfPeople=out; sfSync(); }

function sfAccess(){ const box=$("#sfAcc"); if(!box) return; const d=sfDoc(), lock=d.mode==="approved", l=sfList(), ready=!!sfPeople&&!!lastRemote, typed=$("#sfName")?$("#sfName").value:"", foc=document.activeElement&&document.activeElement.id==="sfName";
  const have=new Set(l.map(p=>p.name.toLowerCase())), sug=ready?[...new Map(currentOrders().filter(o=>o.src==="staff"&&o.byName).map(o=>[sfName(o.byName).toLowerCase(),sfName(o.byName)])).entries()].filter(([k])=>!have.has(k)).slice(0,8):[];
  box.innerHTML=`<div class="panel"><div class="ph"><div><h3>Who can use the staff page</h3><div class="sub">You decide. Allowed employees can take orders and see your customer list (name, phone, area).</div></div></div>
  <div class="sf-lock${lock?" on":""}"><div><b>${lock?"Locked: only employees marked Allowed can use it":"Open: anyone with the staff page address can use it"}</b><small>${lock?"Everyone else sees “The owner’s permission is needed”.":"Send the links below first. Then switch this on."}</small></div><button class="sf-sw" id="sfLock" role="switch" aria-checked="${lock}" aria-label="Only allowed employees"${ready&&!sfBusy?"":" disabled"}><span class="mini-toggle${lock?" on":""}"></span>${lock?"On":"Off"}</button></div>
  <form class="sf-give" id="sfGive" style="padding-bottom:14px"><input id="sfName" placeholder="Employee name, e.g. Ravi" maxlength="30" autocomplete="off" aria-label="Employee name"><button class="btn btn-primary"${ready&&!sfBusy?"":" disabled"}>${sfBusy?"Saving…":"+ Add employee"}</button></form>
  ${sug.length?`<div class="sf-sug">Already taking orders, not in your list: ${sug.map(([,n])=>`<button data-sfadd="${n}"${sfBusy?" disabled":""}>+ ${n}</button>`).join("")}</div>`:""}
  ${!ready?`<div class="no-orders">Loading your employees…</div>`:l.length?l.map(p=>`<div class="sf-row${p.on?"":" off"}" data-id="${p.id}"><div class="nm"><b>${p.name}</b><small>${sfNew===p.id?"Added. Now send the link →":"Code "+sfShow(p.code)}</small></div>
    <button class="sf-sw" data-sfon role="switch" aria-checked="${p.on}" aria-label="${p.name} can use the staff page"${sfBusy?" disabled":""}><span class="mini-toggle${p.on?" on":""}"></span>${p.on?"Allowed":"Stopped"}</button>
    <button class="btn ${sfNew===p.id?"btn-primary":"btn-ghost"}" data-sfwa>Send link on WhatsApp</button><button class="btn btn-ghost" data-sfcopy>Copy link</button><button class="btn btn-ghost" data-sfre${sfBusy?" disabled":""}>New link</button><button class="btn btn-ghost" data-sfdel style="color:var(--adm-red)"${sfBusy?" disabled":""}>Remove</button></div>`).join(""):`<div class="no-orders">No employees added yet. Type a name above.</div>`}</div>`;
  $("#sfName").value=typed; if(foc) $("#sfName").focus(); }
async function sfWrite(fn,done){ // one change at a time; the screen changes only after the database has it
  if(sfBusy) return false; if(!lastRemote||!sfPeople){ toast("Still loading. Please wait a moment",true); return false; } sfBusy=true; sfAccess(); let t, ok=false;
  try{ await Promise.race([fn(),new Promise((_,no)=>{ t=setTimeout(()=>no(new Error("timeout")),15000); })]); ok=true; toast(done); }
  catch(e){ console.warn("[A.R. Abi] staff access:",e); toast(e.code==="permission-denied"?"Not saved. Please log out and log in again":"Not saved yet. Check your internet, then look at the list again",true); }
  finally{ clearTimeout(t); sfBusy=false; sfAccess(); } return ok; }
async function sfSave(change){ const d=sfDoc(); change(d); const {db,doc,setDoc}=window.ARFire; await setDoc(doc(db,"productOverrides","_staff"),d); lastRemote={...lastRemote,_staff:d}; }
async function sfMake(name,oldId){ const code=sfCode(), k=await sfKey(code), n=await sfLockName(k.m,name), {db,doc,setDoc,updateDoc}=window.ARFire, rec={name,code,m:k.m,id:k.id,ts:Date.now()}, num="SF"+sfHex(crypto.getRandomValues(new Uint8Array(14)));
  await setDoc(doc(db,"orders",num),{num,kind:"staff",status:"received",at:0,name:"Staff access record",items:[],subtotal:0,delivery:0,total:0,staff:rec});
  updateDoc(doc(db,"orders",num),{status:"cancelled"}).catch(()=>{}); await sfSave(d=>{ const on=oldId&&d.list[oldId]?d.list[oldId].on!==false:true; if(oldId) delete d.list[oldId]; d.list[k.id]={on,n}; }); if(!sfPeople.some(p=>p.id===k.id)) sfPeople.push(rec); sfNew=k.id; }
async function sfAdd(raw){ const n=sfName(raw); if(!n){ $("#sfName").focus(); return; } if(sfList().some(p=>p.name.toLowerCase()===n.toLowerCase())){ toast(`${n} is already in the list. Add an initial, e.g. ${n} K`,true); return; }
  if(await sfWrite(()=>sfMake(n),`${n} added. Now send the link`)){ $("#sfName").value=""; } }
const sfLink=p=>`${SF_URL}?n=${encodeURIComponent(p.name)}#k=${p.code}&i=1`;
const sfMsg=p=>`*A.R. Abi Traders – Staff*\n${p.name}, ஆர்டர் எடுக்க இந்த link-ஐ Chrome-ல் open பண்ணி, மஞ்சள் பட்டனை தொட்டு “Install” அழுத்துங்க:\n${sfLink(p)}\n\nCode கேட்டால்: *${sfShow(p.code)}*\nஇது உங்களுக்கு மட்டும். யாருக்கும் அனுப்பாதீங்க.`;
$("#staffRoot").addEventListener("submit",e=>{ e.preventDefault(); if(e.target.id==="sfGive") sfAdd($("#sfName").value); });
$("#staffRoot").addEventListener("click",async e=>{ const b=e.target.closest("#sfAcc button"); if(!b||b.disabled||b.type==="submit"&&b.closest("form")) return; const d=b.dataset;
  if(d.sfadd) return sfAdd(d.sfadd);
  if(b.id==="sfLock"){ const on=sfDoc().mode==="approved", ok=sfList().filter(p=>p.on);
    if(!on&&!ok.length){ toast("Add at least one employee first",true); return; }
    if(await confirmDialog(on?"Open the staff page to everyone?":"Allow only your employees?",on?"Anyone with the staff page address will be able to take orders again. Employees you stopped stay stopped.":`These employees can use the staff page: ${ok.map(p=>p.name).join(", ")}. Each one must open the link you sent, or type the code. Everyone else is asked for a code.`)) sfWrite(()=>sfSave(x=>{ x.mode=on?"open":"approved"; if(!on) x.since=Date.now(); }),on?"Staff page is open to everyone":"Locked. Only allowed employees can use the staff page"); return; }
  const row=b.closest("[data-id]"), p=row&&sfList().find(x=>x.id===row.dataset.id); if(!p) return;
  if("sfwa" in d){ sfNew=""; window.open("https://wa.me/?text="+encodeURIComponent(sfMsg(p)),"_blank","noopener"); sfAccess(); }
  else if("sfcopy" in d){ try{ await navigator.clipboard.writeText(sfLink(p)); toast("Link copied"); }catch{ prompt("Copy this link",sfLink(p)); } }
  else if("sfon" in d) sfWrite(()=>sfSave(x=>{ x.list[p.id].on=!p.on; }),p.on?`${p.name} is stopped`:`${p.name} can use the staff page`);
  else if("sfre" in d){ if(await confirmDialog(`New link for ${p.name}?`,"Use this if the phone is lost or the link was shared. The old link and code stop working, so send the new one.")) sfWrite(()=>sfMake(p.name,p.id),"New link ready. Send it now"); }
  else if("sfdel" in d){ if(await confirmDialog(`Remove ${p.name}?`,`${p.name}’s link and code stop working. Old orders stay in your records.`)) sfWrite(()=>sfSave(x=>{ delete x.list[p.id]; }),`${p.name} removed`); } });
/* Orders sent after locking carry a mark made with the employee's code. No correct mark = shown as "Check: not approved". */
var sfMark=new Map();
function sfBad(o){ return sfMark.get(o.num)===false; }
/* CUSTOMER LIST FOR EMPLOYEES: every shop that ordered before (name, phone, area, last order), so a new employee finds the shops the
   owner served. The staff page has no login, so the list is locked: one record in "orders" (STAFFSHOPS, no "at", so it is never in the
   order list), encrypted with a new key each time, and that key is locked with the code of every employee who is Allowed.
   It is written while an admin page is open, only when something changed. */
let sfShopT=null, sfShopBusy=false;
function sfShopList(){ const m=new Map(), byName=new Map(); currentOrders().slice().sort((a,b)=>b.at-a.at).forEach(o=>{ const n=(o.name||"").trim(); if(!n||n==="Counter customer"||o.status==="cancelled") return;
    const mob=String(o.mobile||"").replace(/\D/g,"").slice(-10), low=n.toLowerCase(), k=mob.length===10?mob+"|"+low:byName.get(low)||low; let e=m.get(k); if(!e&&mob.length===10&&m.has(low)){ e=m.get(low); m.delete(low); m.set(k,e); e.m=mob; }
    if(!e){ e={n:n.slice(0,80),m:mob.length===10?mob:"",a:"",t:o.at,c:0}; m.set(k,e); } if(mob.length===10&&!byName.has(low)) byName.set(low,k); if(!e.a&&o.address&&o.address!=="Shop counter") e.a=o.address.slice(0,120); e.c++; });
  return [...m.values()].slice(0,4000); }
async function sfShops(){ if(sfShopBusy||!ordersLoaded||ordersCache===null||!sfPeople||!lastRemote||!(window.ARFire&&window.ARFire.ready)) return; const who=sfList().filter(p=>p.on), text=JSON.stringify(sfShopList()), mark=await sfSha(text+who.map(p=>p.id).join()), last=store.get("shoplist_mark","");
  if(mark===last||(!who.length&&!last)) return; sfShopBusy=true;
  try{ const {db,doc,setDoc}=window.ARFire, zip=typeof CompressionStream==="function"; let raw=sfEnc(text); if(zip) raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
    const K=crypto.getRandomValues(new Uint8Array(32)), iv=crypto.getRandomValues(new Uint8Array(12)), rev=sfHex(crypto.getRandomValues(new Uint8Array(8))), key=await crypto.subtle.importKey("raw",K,"AES-GCM",false,["encrypt"]), box=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,raw)), keys={};
    for(const p of who){ const pad=await sfSha(`${p.m}|shops|${rev}`); keys[p.id]=sfHex(K.map((x,i)=>x^parseInt(pad.substr(i*2,2),16))); }
    let data=""; for(let i=0;i<box.length;i+=8190) data+=btoa(String.fromCharCode(...box.subarray(i,i+8190))); if(data.length>900000) throw new Error("customer list too long");
    await setDoc(doc(db,"orders","STAFFSHOPS"),{num:"STAFFSHOPS",kind:"staff",status:"received",rev,iv:sfHex(iv),zip,keys,data}); store.set("shoplist_mark",mark);
  }catch(e){ console.warn("[A.R. Abi] customer list:",e); } finally{ sfShopBusy=false; } }
function sfSync(){ if(!sfBusy) sfAccess(); sfCheck(); clearTimeout(sfShopT); sfShopT=setTimeout(sfShops,2500); }   // new orders or a change made on another phone
async function sfCheck(){ const d=sfDoc(); if(d.mode!=="approved"||!sfPeople){ if(sfMark.size){ sfMark.clear(); } return; } let bad=false;
  for(const o of currentOrders()){ if(o.src!=="staff"||o.at<d.since||sfMark.has(o.num)) continue; let ok=false;
    for(const p of sfPeople) if(o.sig&&p.name.toLowerCase()===String(o.byName).toLowerCase()&&(await sfSha(`${p.m}|s|${o.num}`)).slice(0,16)===o.sig){ ok=true; break; }
    sfMark.set(o.num,ok); if(!ok) bad=true; }
  if(bad){ const a=$(".page-section.active"); if(a&&a.dataset.page==="orders") orders(); } }
