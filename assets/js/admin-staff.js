/* ============================================================ ADMIN: Staff page
   Reads the orders that employees send from /staff. */
let sfRange="today";
function fillWho(){ const el=$("#oWho"), cur=el.value, m=new Map(); currentOrders().forEach(o=>{ if(o.by&&!m.has(o.by)) m.set(o.by,o.byName||o.by); });
  el.innerHTML=`<option value="">Taken by: all</option><option value="web">Website (customer)</option><option value="staff">All staff</option>`+Object.entries(CHL).map(([k,l])=>`<option value="ch:${k}">${l}</option>`).join("")+[...m].map(([k,n])=>`<option value="${k}">${n}</option>`).join("");
  el.value=cur; if(el.selectedIndex<0) el.value=""; }
const sfFrom=()=>{ const d=new Date(); d.setHours(0,0,0,0); return sfRange==="today"?+d:sfRange==="week"?+d-6*864e5:sfRange==="month"?+d-29*864e5:0; };
const sfTime=t=>new Date(t).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
function staffPage(){
  const from=sfFrom(), os=currentOrders().filter(o=>o.at>=from), by=new Map();
  const g=(k,n)=>{ if(!by.has(k)) by.set(k,{k,n,o:[]}); return by.get(k); };
  currentOrders().forEach(o=>{ if(o.by) g(o.by,o.byName||o.by); });
  os.forEach(o=>{ if(o.by) g(o.by).o.push(o); });
  const web=os.filter(o=>!o.by), st=os.filter(o=>o.by), list=[...by.values()].sort((a,b)=>sumRevenue(b.o)-sumRevenue(a.o));
  const ok=l=>l.filter(o=>o.status!=="cancelled");
  $("#staffRoot").innerHTML=`<div class="otabs" style="margin-bottom:16px">${[["today","Today"],["week","7 days"],["month","30 days"],["all","All"]].map(([k,l])=>`<button class="otab${sfRange===k?" on":""}" data-sf="${k}" style="--c:#0E7A54">${l}</button>`).join("")}<span class="otabs-sum">Staff <b>${money(sumRevenue(st))}</b> · Website <b>${money(sumRevenue(web))}</b></span></div>
  <div class="panel"><div class="ph"><div><h3>Employees</h3><div class="sub">Updates live when an order comes in</div></div></div>
  ${list.length?`<div class="sf-cards">${list.map(e=>{ const l=ok(e.o), shops=new Set(l.filter(o=>o.ch==="visit").map(o=>o.name.toLowerCase())), last=Math.max(0,...e.o.map(o=>o.at)), cx=e.o.length-l.length, cr=l.filter(o=>o.pay==="credit"), ch=Object.keys(CHL).map(c=>[c,l.filter(o=>o.ch===c).length]).filter(x=>x[1]), low=l.filter(o=>o.items.some(i=>i.lp&&i.price<i.lp)).length;
    return `<div class="sf-card"><h4>${e.n}</h4><small>${last?"Last activity "+sfTime(last):"No activity in this time"}</small><div class="sf-nums"><div><b>${l.length}</b>orders</div><div><b>${money(sumRevenue(e.o))}</b>value</div><div><b>${shops.size}</b>shops visited</div></div>
    <div class="sf-ch">${ch.map(([c,n])=>`<span class="taken st-${c}">${CHL[c]} ${n}</span>`).join("")}${cx?`<span class="taken" style="color:var(--adm-red)">Cancelled ${cx}</span>`:""}${cr.length?`<span class="taken st-counter">Credit ${money(sumRevenue(cr))}</span>`:""}${low?`<span class="taken" style="color:var(--adm-amber)">Lower price given ${low}</span>`:""}</div>
    <button class="btn btn-ghost" data-sfo="${e.k}" style="padding:8px 14px;font-size:13px">See orders</button></div>`; }).join("")}</div>`:`<div class="no-orders">No staff orders yet. They appear here when an employee sends the first order from arabitraders.in/staff.</div>`}</div>
  <div class="panel"><div class="ph"><div><h3>Give the order page to an employee</h3><div class="sub">Type the name and send the link. No password needed.</div></div></div>
  <form class="sf-give" id="sfGive"><input id="sfName" placeholder="Employee name, e.g. Ravi" maxlength="30" autocomplete="off" aria-label="Employee name"><button class="btn btn-primary">Send link on WhatsApp</button><button type="button" class="btn btn-ghost" id="sfCopy">Copy link</button></form></div>`;
}
$("#staffRoot").addEventListener("click",e=>{ const a=e.target.closest("[data-sf]"), b=e.target.closest("[data-sfo]");
  if(a){ sfRange=a.dataset.sf; staffPage(); }
  else if(b){ showPage("orders"); resetOrderFilters(); fillWho(); $("#oWho").value=b.dataset.sfo; const f=sfFrom(); if(f){ $("#oDateFrom").value=isoDate(new Date(f)); $("#oDateTo").value=isoDate(new Date()); } orders(); } });
const sfLink=()=>{ const n=$("#sfName").value.trim(); if(!n){ $("#sfName").focus(); return ""; } return "https://ar-abi-traders-store.vercel.app/staff?n="+encodeURIComponent(n); };
$("#staffRoot").addEventListener("submit",e=>{ e.preventDefault(); const l=sfLink(); if(l) window.open("https://wa.me/?text="+encodeURIComponent(`A.R. Abi Traders ஆர்டர் எடுக்கும் page. இதை open பண்ணி Home screen-ல் சேர்த்துக்கோங்க:\n${l}`),"_blank","noopener"); });
$("#staffRoot").addEventListener("click",async e=>{ if(!e.target.closest("#sfCopy")) return; const l=sfLink(); if(!l) return; try{ await navigator.clipboard.writeText(l); toast("Link copied"); }catch{ prompt("Copy this link",l); } });
