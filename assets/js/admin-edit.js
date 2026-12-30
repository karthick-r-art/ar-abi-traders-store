/* ============================================================ ADMIN: correct an order before billing
   Open an order → "Edit items, qty & rate". The owner can change quantity and rate, remove or add items, and correct delivery,
   payment and customer details. The bill, WhatsApp bill, reports and the employee's app then all use the corrected order.
   What was first sent is kept once in order.orig, so the owner can always see what changed. */
let ed=null, edSaving=false;
const ED_KEYS=["name","mobile","address","notes"], edR2=n=>Math.round(n*100)/100, edR3=n=>Math.round(n*1000)/1000;
function edNum(v,round){ v=String(v).trim(); if(!v.includes(".")&&/^(0?,\d+|\d+,(\d{1,2}|\d{4,}))$/.test(v)) v=v.replace(",","."); const n=parseFloat(v.replace(/[,₹\s]/g,"")); return Number.isFinite(n)&&n>=0&&n<1e7?round(n):NaN; }   // 0,5 is 0.5; 1,000 is 1000
const edPrint=o=>JSON.stringify([(o.items||[]).map(i=>[String(i.id),+i.q||0,+i.price||0]),+o.delivery||0,+o.total||0,o.status||"received",o.name||"",o.mobile||"",o.address||"",o.notes||"",o.pay||""]);
const edSub=()=>edR2(ed.items.reduce((s,i)=>s+edR2(i.q*i.price),0)), edTot=()=>edR2(edSub()+ed.delivery);
const edState=()=>JSON.stringify([ed.items.map(i=>[i.k,i.q,i.price]),ed.delivery,ed.pay,ed.c]), edDirty=()=>!!ed&&edState()!==ed.start;
function edInfo(o){ const st=o.status||"received"; let h=""; if(o.editedAt&&o.orig){ const b=o.orig.items||[], key=i=>String(i.id), now=new Map(o.items.map(i=>[key(i),i])), old=new Map(b.map(i=>[key(i),i])), L=[];
    b.forEach(i=>{ const n=now.get(key(i)), nm=cleanText(i.name), q=cleanNum(i.q), p=cleanNum(i.price); if(!n) L.push(`<b>${nm}</b>: removed (was ${fmtQtyAdm(q)} × ${money(p)})`); else if(n.q!==q||n.price!==p) L.push(`<b>${nm}</b>: ${fmtQtyAdm(q)} × ${money(p)} → ${fmtQtyAdm(n.q)} × ${money(n.price)}`); });
    o.items.forEach(i=>{ if(!old.has(key(i))) L.push(`<b>${i.name}</b>: added`); });
    h=`<details class="ed-was"><summary>Corrected by the shop · first total ${money(cleanNum(o.orig.total))}</summary>${L.length?L.map(x=>`<div>${x}</div>`).join(""):"<div>Only the delivery, payment or customer details were changed.</div>"}</details>`; }
  return (st==="cancelled"?"":`<button class="ed-open" data-ed-open="${o.num}">${window.icon("receipt")}Edit items, qty &amp; rate</button>`)+h; }
function edStart(num){ const o=currentOrders().find(x=>x.num===num); if(!o||o.status==="cancelled") return; if(!$("#orderDrawer").classList.contains("show")||$("#orderDrawer").dataset.openNum!==num) openOrderDrawer(num);
  ed={num,base:edPrint(o),items:o.items.map((i,k)=>({k,id:i.id,name:i.name,ta:i.ta,q:i.q,price:i.price})),delivery:o.delivery,pay:payOf(o),c:Object.fromEntries(ED_KEYS.map(k=>[k,o[k]||""])),n:0}; ed.start=edState(); edDraw(); $("#odBody").scrollTop=0; }
const edRow=i=>`<div class="ed-it" data-k="${i.k}"><div class="ed-nm"><b>${i.name}</b>${i.ta?`<small>${i.ta}</small>`:""}<button class="ed-x" data-ed-del aria-label="Remove ${i.name}">Remove</button></div>
  <div class="ed-ctl"><div class="ed-q"><button data-ed-step="-1" aria-label="Less">−</button><input data-ed-q inputmode="decimal" value="${fmtQtyAdm(i.q)}" aria-label="Quantity of ${i.name}"><button data-ed-step="1" aria-label="More">+</button></div><span>×</span><label class="ed-r">₹<input data-ed-p inputmode="decimal" value="${edR2(i.price)}" aria-label="Rate of ${i.name}"></label><strong data-ed-l>${money(edR2(i.q*i.price))}</strong></div></div>`;
function edDraw(){ $("#odBody").innerHTML=`<div class="ed"><p class="ed-tip">Correct the quantity or rate, then save. The bill is made from what you save here.</p>
  <div id="edList">${ed.items.map(edRow).join("")}</div>
  <div class="ed-add"><input id="edQ" type="search" placeholder="+ Add an item: type its name" autocomplete="off" aria-label="Add an item"><div id="edS"></div></div>
  <label class="ed-f">Delivery charge (₹)<input id="edD" inputmode="decimal" value="${edR2(ed.delivery)}"></label>
  <label class="ed-f">Payment<select id="edPay">${[["cod","Cash"],["upi","UPI"],["credit","Credit (not paid)"]].map(([k,l])=>`<option value="${k}"${ed.pay===k?" selected":""}>${l}</option>`).join("")}</select></label>
  <details class="ed-c"><summary>Customer name, phone, address, note</summary>${[["name","Name"],["mobile","Phone"],["address","Address"],["notes","Note"]].map(([k,l])=>`<label class="ed-f">${l}<input data-ed-c="${k}" value="${ed.c[k]}"${k==="mobile"?' inputmode="tel"':""} maxlength="${k==="address"||k==="notes"?300:80}"></label>`).join("")}</details></div>
  <div class="ed-bar"><div class="ed-tot"><span id="edN"></span><b id="edT"></b></div><p id="edE" role="alert"></p><div class="ed-b"><button class="btn btn-ghost" data-ed-cancel>Cancel</button><button class="btn btn-ghost" data-ed-save>Save</button><button class="btn btn-primary" data-ed-save="print">Save &amp; print</button></div></div>`; edSum(); }
function edSum(){ $("#edN").textContent=`${ed.items.length} item${ed.items.length===1?"":"s"} · items ${money(edSub())}${ed.delivery?` + delivery ${money(ed.delivery)}`:""}`; $("#edT").textContent=money(edTot()); }
const edSay=m=>{ const e=$("#edE"); if(e) e.textContent=m||""; };
function edLine(row,i){ $("[data-ed-l]",row).textContent=money(edR2(i.q*i.price)); edSum(); edSay(); }
const edOf=t=>{ const row=t.closest(".ed-it"); return row?[row,ed.items.find(i=>String(i.k)===row.dataset.k)]:[]; };
function edFind(){ const w=$("#edQ").value.toLowerCase().trim().split(/\s+/).filter(Boolean), box=$("#edS"); if(!w.length){ box.innerHTML=""; return; }
  const nm=p=>String(val(p,"name")||""), l=P.filter(p=>{ const t=(nm(p)+" "+p.name+" "+(p.ta||"")).toLowerCase(); return w.every(x=>t.includes(x)); }).sort((a,b)=>nm(b).toLowerCase().startsWith(w[0])-nm(a).toLowerCase().startsWith(w[0])||nm(a).length-nm(b).length).slice(0,12);
  box.innerHTML=l.map(p=>`<button data-ed-add="${p.id}"><span>${cleanText(nm(p))}${p.ta?`<small>${cleanText(p.ta)}</small>`:""}</span><b>${money(cleanNum(val(p,"price")))}</b></button>`).join("")+`<button data-ed-new><span>Not in the list: add “${cleanText($("#edQ").value.trim())}”</span><b>+</b></button>`; }
function edPut(it){ const same=it.id!=null&&!it.other&&ed.items.find(i=>String(i.id)===String(it.id)); let i=same; if(same) same.q=edR3(same.q+1); else{ i={k:"n"+(++ed.n),q:1,...it}; ed.items.push(i); }
  if(same) $(`#edList [data-k="${i.k}"]`).outerHTML=edRow(i); else $("#edList").insertAdjacentHTML("beforeend",edRow(i)); $("#edQ").value=""; $("#edS").innerHTML=""; edSum(); edSay(); const r=$(`#edList [data-k="${i.k}"]`); r.classList.add("new"); r.scrollIntoView({block:"center"}); const f=$(i.price>0?"[data-ed-q]":"[data-ed-p]",r); f.focus(); f.select(); }
/* leaving with unsaved changes asks first; true = free to go on */
function edLeave(next){ if(!ed) return true; if(edSaving) return false; if(!edDirty()){ ed=null; return true; } confirmDialog("Leave without saving?","The changes you made to this order will be lost.").then(y=>{ if(y){ ed=null; next(); } }); return false; }
const edWait=(p,ms)=>{ let t; return Promise.race([p,new Promise((_,no)=>{ t=setTimeout(()=>no(new Error("timeout")),ms); })]).finally(()=>clearTimeout(t)); };
async function edSave(print){ if(edSaving) return; $$("#odBody .ed input").forEach(x=>x.blur());
  if(!ed.items.length){ edSay("An order needs at least one item. To stop this order, press Cancel here and reject it."); return; }
  const z=ed.items.find(i=>!(i.price>0)); if(z){ edSay(`Type the rate of ${z.name}.`); const f=$(`#edList [data-k="${z.k}"] [data-ed-p]`); f.focus(); f.select(); return; }
  if(ed.c.mobile.replace(/\D/g,"").length>0&&ed.c.mobile.replace(/\D/g,"").length<10){ edSay("The phone number is too short."); $(".ed-c").open=true; return; }
  const num=ed.num; if(!edDirty()){ ed=null; openOrderDrawer(num); if(print) printBill(num,$(`#odBody [data-print-order="${num}"]`)); return; }
  edSaving=true; edSay(); $$(".ed-b button").forEach(b=>b.disabled=true); const pb=$("[data-ed-save=print]"), old=pb.textContent; pb.textContent="Saving…"; let ok=false;
  const build=raw=>{ const src=raw.items||[], items=ed.items.map(i=>{ const line=edR2(i.q*i.price); if(typeof i.k==="number"){ const r={...src[i.k],q:i.q,price:i.price,line}; if(r.lp===r.price) delete r.lp; return r; } return {id:i.id,name:i.name,ta:i.ta||"",q:i.q,price:i.price,line,...(i.other?{other:true}:{})}; });
    const was=cleanOrder(raw), c={}; ED_KEYS.forEach(k=>{ if(ed.c[k]!==(was[k]||"")) c[k]=cleanText(ed.c[k]).trim(); }); if("name" in c&&!c.name) delete c.name;
    return {items,subtotal:edSub(),delivery:ed.delivery,total:edTot(),pay:ed.pay===payOf(was)?raw.pay||"cod":ed.pay,...c,editedAt:Date.now(),...(raw.orig?{}:{orig:{items:src,subtotal:cleanNum(raw.subtotal),delivery:cleanNum(raw.delivery),total:cleanNum(raw.total)}})}; };
  try{
    if(ordersCache!==null&&window.ARFire&&window.ARFire.ready){ const {db,doc,getDoc,updateDoc}=window.ARFire, ref=doc(db,"orders",num), s=await edWait(getDoc(ref),12000), raw=s.exists()&&s.data();
      if(!raw||(s.metadata&&s.metadata.fromCache)) throw new Error("offline"); if(edPrint(cleanOrder(raw))!==ed.base){ const e=new Error("changed"); e.changed=true; throw e; }   // someone else changed it meanwhile
      const d=build(raw); await edWait(updateDoc(ref,d),15000).catch(e=>{ if(e.message==="timeout") e.late=true; throw e; }); ordersCache=ordersCache.map(x=>x.num===num?cleanOrder({...raw,...d}):x); }
    else{ const l=store.get("orders",[]), i=l.findIndex(x=>x.num===num); if(i<0) throw new Error("missing"); l[i]={...l[i],...build(l[i])}; store.set("orders",l); }
    ok=true;
  }catch(e){ console.warn("[admin] edit order",e);
    if(e.changed){ const st=(currentOrders().find(x=>x.num===num)||{}).status; edSay(st==="cancelled"?"This order was cancelled meanwhile.":"This order was changed on another device or its status moved. Press Cancel, open it again and correct it."); }
    else edSay(e.late?"The internet is slow. The change goes by itself when the connection is back. Check this order again before printing.":e.code==="permission-denied"?"Not saved. Please log out and log in again.":"Not saved. Check your internet and press Save again. Your changes are still here."); }
  edSaving=false; if(!ok){ $$(".ed-b button").forEach(b=>b.disabled=false); pb.textContent=old; return; }
  const m=store.get("printed",{}), again=!!m[num]; if(again){ delete m[num]; store.set("printed",m); }   // the paper bill is now old
  ed=null; toast(again&&!print?"Saved. The earlier bill is old now, print a new one":"Order corrected"); kpis(); orders(); charts(); renderTodo(); openOrderDrawer(num); if(print) printBill(num,$(`#odBody [data-print-order="${num}"]`)); }
document.addEventListener("click",e=>{ const o=e.target.closest("[data-ed-open]"); if(o){ closeOrderActionsMenu(); edStart(o.dataset.edOpen); return; }
  if(!ed||edSaving) return; const b=e.target.closest("#odBody button"); if(!b) return; const d=b.dataset, [row,i]=edOf(b);
  if("edStep" in d){ const f=$("[data-ed-q]",row), q=edR3(i.q+ +d.edStep); if(q<=0){ edSay("To take this item out, press Remove."); return; } i.q=q; f.value=fmtQtyAdm(q); edLine(row,i); }
  else if("edDel" in d){ ed.items=ed.items.filter(x=>x!==i); row.remove(); edSum(); edSay(); }
  else if("edAdd" in d){ const p=P.find(x=>String(x.id)===d.edAdd); if(p) edPut({id:p.id,name:cleanText(val(p,"name")),ta:cleanText(p.ta),price:cleanNum(val(p,"price"))}); }
  else if("edNew" in d){ const n=cleanText($("#edQ").value).trim().slice(0,80); if(n) edPut({id:"x"+Date.now().toString(36),name:n,ta:"",price:0,other:true}); }
  else if("edCancel" in d){ const n=ed.num, go=()=>openOrderDrawer(n); if(edLeave(go)) go(); }
  else if("edSave" in d) edSave(d.edSave==="print"); });
$("#odBody").addEventListener("focusin",e=>{ if(ed&&e.target.matches("[data-ed-q],[data-ed-p],#edD")) e.target.select(); });
$("#odBody").addEventListener("input",e=>{ if(!ed) return; const t=e.target, [row,i]=edOf(t); if(t.id==="edQ") edFind(); else if(t.dataset.edC) ed.c[t.dataset.edC]=t.value;
  else if(t.id==="edD"){ const v=t.value.trim()===""?0:edNum(t.value,edR2); if(v===v){ ed.delivery=v; edSum(); } }
  else if(i&&t.matches("[data-ed-q]")){ const v=edNum(t.value,edR3); if(v>0){ i.q=v; edLine(row,i); } } else if(i&&t.matches("[data-ed-p]")){ const v=edNum(t.value,edR2); if(v>0){ i.price=v; edLine(row,i); } } });
$("#odBody").addEventListener("change",e=>{ if(!ed) return; const t=e.target, [,i]=edOf(t); if(t.id==="edPay") ed.pay=t.value; else if(t.id==="edD") t.value=edR2(ed.delivery); else if(i&&t.matches("[data-ed-q]")) t.value=fmtQtyAdm(i.q); else if(i&&t.matches("[data-ed-p]")) t.value=edR2(i.price); });   // empty or wrong: the last good number comes back
$("#odBody").addEventListener("keydown",e=>{ if(!ed||e.key!=="Enter") return; if(e.target.id==="edQ"){ const b=$("#edS button"); if(b) b.click(); } else if(e.target.tagName==="INPUT") e.target.blur(); });
addEventListener("beforeunload",e=>{ if(edDirty()) e.preventDefault(); });
