/* Admin: live product sync, product editor, price-list import, order steps, bill printing.
   Loaded after the main script in admin.html and shares its helpers ($, P, edits, val, toast…). */

/* ============================================================ PRODUCTS FROM THE DATABASE
   The database is the truth. Before this, admin only knew the edits made in the same browser, so a
   new phone (or the new web address) showed old prices and no photos while the shop was correct. */
var lastRemote=null, prodUnsub=null;
const BASE_A=P.map(p=>({...p})), OBJ_A=new Map(P.map(p=>[String(p.id),p]));
const TEXT_F=["name","ta","cat","unit","wprice","about"], LIVE_F=["price","mrp","stock","avail","photo","updatedAt"];
function applyRemoteProducts(map){
  lastRemote=map;
  Object.keys(edits).forEach(k=>delete edits[k]);
  const next=[];
  const put=(id,base,o)=>{
    if(o && o.deleted) return;
    let p=OBJ_A.get(id); if(!p){ p={}; OBJ_A.set(id,p); }
    Object.assign(p,base);
    if(o){
      TEXT_F.forEach(k=>{ if(o[k]!=null && o[k]!=="") p[k]=k==="wprice"?cleanNum(o[k]):cleanText(o[k]); });
      const e={}; LIVE_F.forEach(k=>{ if(o[k]!=null) e[k]=k==="photo"?String(o[k]).replace(/["'<>\s]/g,""):k==="avail"?o[k]!==false:cleanNum(o[k]); });
      edits[id]=e;
    }
    next.push(p);
  };
  Object.keys(map).forEach(id=>{ const o=map[id];
    if(o.custom && o.name && /^\d+$/.test(id)) put(id,{id:Number(id),name:"",ta:"",cat:"General Store",unit:"1 unit",pack:null,type:/^[a-z]+$/i.test(o.type||"")?o.type:"generic",price:0,mrp:0,wprice:0,stock:0,about:"",custom:true},o); });
  BASE_A.forEach(b=>put(String(b.id),b,map[b.id]));
  P.splice(0,P.length,...next);
  store.set("admin_edits",edits);
}
let prodStale=false;
function redrawProducts(){
  const a=document.activeElement;
  if(a && a.matches && a.matches("input[data-id]")){ prodStale=true; return; }   // never redraw under someone's typing
  prodStale=false;
  const page=$(".page-section.active").dataset.page;
  kpis(); prodCats();
  if(page==="products") products();
  else if(page==="inventory") inventoryPage();
  else if(page==="settings") renderDeleted();
  else if(page==="dash") charts();
}
document.addEventListener("focusout",()=>setTimeout(()=>{ if(prodStale) redrawProducts(); },400));
function subscribeProducts(){
  if(!(window.ARFire && window.ARFire.ready)) return;
  const {db,collection,onSnapshot}=window.ARFire;
  if(prodUnsub) prodUnsub();
  const old=store.get("admin_edits",{}); if(Object.keys(old).length && !store.get("admin_edits_backup",null)) store.set("admin_edits_backup",old);
  prodUnsub=onSnapshot(collection(db,"productOverrides"), snap=>{
    if(!snap.docs.length && snap.metadata && snap.metadata.fromCache) return;       // offline, nothing real yet
    const map={}; snap.docs.forEach(d=>map[d.id]=d.data());
    applyRemoteProducts(map); redrawProducts();
  }, err=>{ console.warn("[A.R. Abi] admin products listener error:",err); toast("Couldn't load your saved products. Please reload the page",true); });
}

/* ============================================================ SMALL FORM DIALOG */
let formDone=null;
function openForm(html){ $("#formCard").innerHTML=html; $("#formOverlay").classList.add("show"); return new Promise(r=>formDone=r); }
function closeForm(v){ $("#formOverlay").classList.remove("show"); const f=formDone; formDone=null; if(f) f(v); }
$("#formOverlay").addEventListener("mousedown",e=>{ if(e.target.id==="formOverlay" && !$("#formCard").dataset.keep) closeForm(null); });
$("#formCard").addEventListener("click",e=>{ if(e.target.closest("[data-form-cancel]")){ e.preventDefault(); closeForm(null); } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && $("#formOverlay").classList.contains("show")) closeForm(null); });
const formBtns=(ok,danger)=>`<p class="fc-err" id="fcErr" role="alert"></p><div class="confirm-actions"><button type="button" class="btn btn-ghost" data-form-cancel>Cancel</button><button type="submit" class="btn btn-primary" id="fcOk"${danger?' style="background:#B42318"':""}>${ok}</button></div>`;

/* ============================================================ ORDERS: next step, reject with reason, bill */
const NEXT_STEP={received:["confirmed","Accept"],confirmed:["preparing","Start packing"],preparing:["out","Send out"],out:["delivered","Mark delivered"]};
function nextStepHTML(o){
  const st=o.status||"received", n=NEXT_STEP[st]; if(!n) return "";
  return `<button class="nx" data-next="${n[0]}" data-num="${o.num}">${n[1]}</button>${st==="received"?`<button class="nx no" data-reject="${o.num}">Reject</button>`:""}`;
}
document.addEventListener("click",async e=>{
  const n=e.target.closest("[data-next]"), r=e.target.closest("[data-reject]"), pr=e.target.closest("[data-print-order]"), ed=e.target.closest("[data-edit-product]"), op=e.target.closest("[data-open-order]");
  if(n||r||pr||ed||op) e.stopPropagation();
  if(n){ n.disabled=true;
    try{ await handleStatusSelectChange({dataset:{onum:n.dataset.num,prev:""},value:n.dataset.next}); } finally{ n.disabled=false; } }
  else if(r) requestCancelOrder(r.dataset.reject);
  else if(pr) printBill(pr.dataset.printOrder);
  else if(ed){ closeProductActionsMenu(); closeProductDrawer(); editProduct(ed.dataset.editProduct); }
  else if(op) openOrderDrawer(op.dataset.openOrder);
},true);
const REASONS=["Some items are out of stock","We don't deliver to this address","Couldn't reach you by phone","Customer asked to cancel"];
async function askCancelReason(o){
  const p=openForm(`<h3>${(o.status||"received")==="received"?"Reject":"Cancel"} order #${o.num}?</h3><p class="fc-sub">${o.name} will see this reason on their order page.</p>
    <div class="fc-list">${REASONS.map((x,i)=>`<label><input type="radio" name="rs" value="${x}" ${i?"":"checked"}>${x}</label>`).join("")}<label><input type="radio" name="rs" value="">Other reason</label></div>
    <input class="fc-in" id="rsOther" maxlength="140" placeholder="Type the reason" hidden>${formBtns("Cancel order",true)}`);
  $("#fcOk").textContent=(o.status||"received")==="received"?"Reject order":"Cancel order"; $("[data-form-cancel]").textContent="Keep order";
  $$("#formCard [name=rs]").forEach(x=>x.onchange=()=>{ $("#rsOther").hidden=!!x.value; if(!x.value) $("#rsOther").focus(); });
  $("#formCard").onsubmit=e=>{ e.preventDefault(); const v=$("#formCard [name=rs]:checked").value||$("#rsOther").value.trim();
    if(!v){ $("#fcErr").textContent="Please type a reason."; return; } closeForm(cleanText(v)); };
  return p;
}
function printBill(num){
  const o=currentOrders().find(x=>x.num===num); if(!o) return;
  const w=window.open("","_blank","width=420,height=720"); if(!w){ toast("Please allow pop-ups to print the bill",true); return; }
  w.document.write(`<!DOCTYPE html><meta charset="utf-8"><title>Bill ${o.num}</title><style>body{font:14px/1.45 system-ui,sans-serif;max-width:360px;margin:14px auto;padding:0 10px;color:#000}h1{font-size:19px;margin:0;text-align:center}.c{text-align:center;font-size:12.5px}hr{border:0;border-top:1px dashed #000;margin:10px 0}table{width:100%;border-collapse:collapse}td,th{padding:3px 0;text-align:left;vertical-align:top}td:last-child,th:last-child{text-align:right;white-space:nowrap}td:nth-child(2),th:nth-child(2){text-align:center;padding:3px 8px}.t{font-size:17px;font-weight:700}@media print{button{display:none}}</style>
  <h1>A.R. Abi Traders</h1><div class="c">54/41C, Angalamman Koil St, Manjakuppam, Cuddalore 607001<br>Phone 95665 61558 · arabitraders.in</div><hr>
  <b>Order ${o.num}</b><br>${new Date(o.at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}<br>${o.name}${o.mobile?", "+o.mobile:""}<br>${o.address||""}${o.notes?`<br>Note: ${o.notes}`:""}<hr>
  <table><tr><th>Item</th><th>Qty</th><th>₹</th></tr>${o.items.map(i=>`<tr><td>${i.name}<br><small>${money(i.price)} each</small></td><td>${fmtQtyAdm(i.q)}</td><td>${i.line.toLocaleString("en-IN")}</td></tr>`).join("")}</table><hr>
  <table><tr><td>Subtotal</td><td>${money(o.subtotal)}</td></tr><tr><td>Delivery</td><td>${o.delivery?money(o.delivery):"Free"}</td></tr><tr class="t"><td>Total</td><td>${money(o.total)}</td></tr></table>
  <p class="c">Payment: ${({upi:"UPI",credit:"Credit"})[o.pay]||"Cash on delivery"}${o.by?`<br>Order taken by ${o.byName||o.by}`:""}<br>Thank you. Please visit again.</p><p class="c"><button onclick="print()">Print</button></p>`);
  w.document.close(); w.focus(); setTimeout(()=>{ try{ w.print(); }catch{} },350);
}

/* ============================================================ DASHBOARD: what needs doing now */
function renderTodo(){
  const el=$("#todo"); if(!el) return;
  const fresh=ordersLoaded?currentOrders().filter(o=>(o.status||"received")==="received"):[];
  const noPhoto=P.filter(p=>avail(p)&&p.cat!=="Tobacco & Pan"&&!val(p,"photo")&&!p.lib).length;
  const h=!ordersLoaded?["Loading orders…",""]:fresh.length?[`${fresh.length} new order${fresh.length>1?"s":""} waiting`,"Accept quickly. The customer sees it live"]:["No orders waiting","New orders appear here with a sound"];
  el.innerHTML=`<section class="todo"><div class="todo-h"><div><h2>${h[0]}</h2><p>${h[1]}</p></div>
    <div class="todo-q"><button class="pri" data-q="add">+ Add product</button><button data-q="photo">${noPhoto.toLocaleString("en-IN")} need photos</button><button data-q="shop">Open shop</button></div></div>
    ${fresh.slice(0,5).map(o=>`<div class="todo-o"><button class="w" data-open-order="${o.num}"><b>#${o.num} · ${o.name}</b><small>${timeAgo(o.at)} · ${o.items.length} product${o.items.length===1?"":"s"} · ${o.address||""}</small></button><strong>${money(o.total)}</strong><div class="ra">${nextStepHTML(o)}</div></div>`).join("")}</section>`;
  $$("[data-q]",el).forEach(b=>b.onclick=()=>{
    if(b.dataset.q==="add") editProduct(null);
    else if(b.dataset.q==="shop") window.open("/","_blank","noopener");
    else{ resetProductFilters(); $("#pStock").value="nophoto"; showPage("products"); }
  });
}
function resetProductFilters(){ ["#pSearch","#pCat","#pStock","#pAvail","#pOffer","#pUpdated","#pPriceMin","#pPriceMax"].forEach(x=>$(x).value=""); resetProductView(); }
$$("#admNav [data-go]").forEach(b=>b.onclick=()=>b.dataset.go==="more"?openSidebar():showPage(b.dataset.go));

/* ============================================================ ADD / EDIT / DELETE PRODUCT */
const CAT_TYPE={"Rice & Atta":"rice","Dal & Pulses":"dal","Oils":"oil","Masala & Spices":"spice","Snacks & Biscuits":"biscuit","Beverages":"soda","Dairy & Ghee":"milk","Home Care":"cleaner","Personal Care":"cream","Chocolates & Candy":"candy","Baby Care":"baby","Stationery & General":"pen","Tobacco & Pan":"tobacco"};
const UNITS=["g","kg","ml","L","Piece","Packet","Box","Bundle","Strip"];
function splitUnit(u){
  const m=String(u||"").trim().match(/^([\d.]+)\s*(.*)$/), low=(m?m[2]:String(u||"")).toLowerCase();
  const k={g:"g",gm:"g",gram:"g",kg:"kg",ml:"ml",l:"L",ltr:"L",litre:"L",pc:"Piece",pcs:"Piece",piece:"Piece",unit:"Piece",packet:"Packet",pack:"Packet",box:"Box",case:"Box",bundle:"Bundle",strip:"Strip"}[low];
  return {n:m?m[1]:"1",u:k||"Piece",known:!!k};
}
async function uploadPhotoFile(file,id){
  const blob=await compressImage(file,900,.82), fd=new FormData();
  fd.append("file",blob,`${id}.jpg`); fd.append("upload_preset",CLOUDINARY_CONFIG.uploadPreset);
  const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,{method:"POST",body:fd});
  if(!r.ok) throw new Error("upload "+r.status);
  return (await r.json()).secure_url;
}
function editProduct(id){
  const p=id?P.find(x=>x.id==id):null; if(id&&!p) return;
  const u=splitUnit(p?p.unit:"1 Packet"), photo=p?(val(p,"photo")||p.lib):"", cats=Object.keys(M).sort();
  const v=(k,d="")=>p?(val(p,k)||d):d;
  openForm(`<h3>${p?"Edit product":"Add a product"}</h3><p class="fc-sub">${p?`Code ${p.id}. Changes show in the shop straight away.`:"It appears in the shop as soon as you save."}</p>
  <div class="fg">
    <div class="fc-photo"><div class="im" id="fpIm">${photo?`<img src="${photo}" alt="">`:"No photo"}</div><label class="btn btn-ghost" style="cursor:pointer">Choose photo<input type="file" id="fpFile" accept="image/*" hidden></label></div>
    <label>Name<input id="fpName" maxlength="80" placeholder="Aachi Sambar Powder 100g" value="${p?p.name:""}"></label>
    <label class="h">Tamil name <em>(optional)</em><input id="fpTa" maxlength="80" value="${p&&p.ta||""}"></label>
    <label class="h">Category<select id="fpCat">${p?"":`<option value="">Choose</option>`}${cats.map(c=>`<option ${p&&p.cat===c?"selected":""}>${c}</option>`).join("")}</select></label>
    <label class="t">Selling price ₹<input id="fpPrice" type="number" inputmode="decimal" min="0" step="any" value="${v("price")}"></label>
    <label class="t">MRP ₹ <em>(optional)</em><input id="fpMrp" type="number" inputmode="decimal" min="0" step="any" value="${v("mrp")}"></label>
    <label class="t">Bulk price ₹ <em>(optional)</em><input id="fpW" type="number" inputmode="decimal" min="0" step="any" value="${p&&p.wprice||""}"></label>
    <label class="t">Quantity<input id="fpUn" type="number" inputmode="decimal" min="0" step="any" value="${u.n}"></label>
    <label class="t">Unit<select id="fpUu">${UNITS.map(x=>`<option ${x===u.u?"selected":""}>${x}</option>`).join("")}</select></label>
    <label class="t">Stock<input id="fpStock" type="number" inputmode="numeric" min="0" value="${p?val(p,"stock"):""}"></label>
    <label>Description <em>(optional)</em><textarea id="fpAbout" rows="2" maxlength="300">${p&&p.about||""}</textarea></label>
    <label style="display:flex;align-items:center;gap:9px"><input type="checkbox" id="fpShow" ${!p||avail(p)?"checked":""} style="width:18px;height:18px"> Show in the shop</label>
  </div>${formBtns(p?"Save changes":"Add product")}`);
  $("#formCard").dataset.keep="1"; $("#formCard").scrollTop=0;
  let file=null; const unit0=`${u.n}|${u.u}`;
  $("#fpFile").onchange=e=>{ file=e.target.files[0]||null; if(file) $("#fpIm").innerHTML=`<img alt="" src="${URL.createObjectURL(file)}">`; };
  $("#formCard").onsubmit=async e=>{
    e.preventDefault(); const err=$("#fcErr"), ok=$("#fcOk"), num=x=>Math.max(0,parseFloat($(x).value)||0);
    const name=cleanText($("#fpName").value.trim().replace(/\s+/g," ")), cat=$("#fpCat").value, price=num("#fpPrice"), mrp=num("#fpMrp"), stock=Math.round(num("#fpStock"));
    err.textContent=!name?"Please type the product name.":!cat?"Please choose a category.":!(price>0)?"Please type the selling price.":mrp&&mrp<price?"MRP can't be lower than the selling price.":
      !p&&P.some(x=>x.name.toLowerCase()===name.toLowerCase())?"A product with this name already exists.":"";
    if(err.textContent) return;
    ok.disabled=true; ok.textContent=file?"Uploading photo…":"Saving…";
    const nid=p?String(p.id):String(Math.floor(Date.now()/1000)), now=Date.now();
    const f={name,ta:cleanText($("#fpTa").value.trim()),cat,price,mrp,wprice:num("#fpW"),stock,avail:$("#fpShow").checked,about:cleanText($("#fpAbout").value.trim()),updatedAt:now};
    const un=$("#fpUn").value||"1", uu=$("#fpUu").value;
    if(!p || `${un}|${uu}`!==unit0) f.unit=`${un} ${uu}`;
    if(!p) Object.assign(f,{custom:true,deleted:false,type:CAT_TYPE[cat]||"generic"});
    try{
      if(file) f.photo=await uploadPhotoFile(file,nid);
      ok.textContent="Saving…";
      const prev=p?val(p,"stock"):0;
      await pushOverride(nid,f);
      if(stock!==prev) logStockMovement(nid,{type:"adjustment",qty:stock-prev,prevStock:prev,newStock:stock,reason:p?"Edited product":"New product"});
      closeForm(true); toast(p?"Product saved. The shop is updated":"Product added to the shop");
    }catch(x){ err.textContent=x instanceof SaveError?"Not saved. Please check your internet and try again.":"The photo didn't upload. Please try again or choose another photo."; ok.disabled=false; ok.textContent=p?"Save changes":"Add product"; }
  };
  if(!p) setTimeout(()=>$("#fpName").focus(),60);
}
const _closeForm=closeForm; closeForm=function(v){ delete $("#formCard").dataset.keep; _closeForm(v); };
$("#pAddBtn").addEventListener("click",()=>editProduct(null));
async function deleteProduct(id){
  const p=P.find(x=>x.id==id); if(!p) return;
  if(!await confirmDialog(`Delete ${p.name}?`,"It disappears from the shop and from this list. You can bring it back from Settings, Deleted products.")) return;
  await pushOverride(id,{deleted:true,deletedAt:Date.now(),delName:p.name});
  selectedIds.delete(p.id); closeProductDrawer(); toast("Product deleted");
}
function renderDeleted(){
  const list=Object.entries(lastRemote||{}).filter(([,o])=>o.deleted);
  $("#restorePanel").hidden=!list.length;
  $("#restoreList").innerHTML=list.map(([id,o])=>`<div class="od-item"><div class="odi-name">${cleanText(o.delName||o.name||id)}</div><button class="btn btn-ghost" data-restore="${cleanText(id)}" style="padding:7px 14px;font-size:12.5px">Bring back</button></div>`).join("");
  $$("[data-restore]").forEach(b=>b.onclick=async()=>{ b.disabled=true; await pushOverride(b.dataset.restore,{deleted:false,updatedAt:Date.now()}); toast("Product is back in the shop"); });
}

/* ============================================================ BULK PRICE + PRICE-LIST IMPORT */
async function saveMany(rows,btn){   // rows: [id, fields]; returns how many were saved
  let k=0, done=0, bad=null;
  await Promise.all(Array.from({length:12},async()=>{ while(k<rows.length && !bad){ const [id,f]=rows[k++]; try{ await pushOverride(id,f); done++; if(btn) btn.textContent=`Saving ${done} of ${rows.length}`; }catch(e){ bad=e; } } }));
  return done;
}
$("#bulkPrice").addEventListener("click",()=>{
  const list=[...selectedIds].map(i=>P.find(p=>p.id===i)).filter(p=>p&&val(p,"price")>0); if(!list.length){ toast("Select products that have a price"); return; }
  openForm(`<h3>Change price of ${list.length} product${list.length>1?"s":""}</h3><p class="fc-sub">Type 5 to raise prices by 5%, or -5 to lower them. Prices are rounded to the nearest rupee.</p>
    <input class="fc-in" id="bpPct" type="number" step="any" placeholder="5"><p class="fc-sub" id="bpEx" style="margin:10px 0 0"></p>${formBtns("Change prices")}`);
  const calc=p=>Math.max(1,Math.round(val(p,"price")*(1+(parseFloat($("#bpPct").value)||0)/100)));
  $("#bpPct").oninput=()=>{ $("#bpEx").textContent=`${list[0].name}: ${money(val(list[0],"price"))} to ${money(calc(list[0]))}`; }; setTimeout(()=>$("#bpPct").focus(),60);
  $("#formCard").onsubmit=async e=>{ e.preventDefault(); const pct=parseFloat($("#bpPct").value);
    if(!pct||pct<-90||pct>200){ $("#fcErr").textContent="Type a number between -90 and 200."; return; }
    const now=Date.now(), rows=list.map(p=>[p.id,{price:calc(p),updatedAt:now}]); $("#fcOk").disabled=true;
    const n=await saveMany(rows,$("#fcOk")); closeForm(true); if(n===rows.length){ toast(`${n} prices changed`); selectedIds.clear(); } else toast(`Only ${n} of ${rows.length} prices were saved. Please check and try again`,true); };
});
function parseCSV(t){
  t=t.replace(/^\uFEFF/,""); const sep=(t.split("\n")[0].match(/;/g)||[]).length>(t.split("\n")[0].match(/,/g)||[]).length?";":(t.split("\n")[0].includes("\t")?"\t":",");
  const out=[]; let r=[], c="", q=false;
  for(let i=0;i<t.length;i++){ const h=t[i];
    if(q){ if(h==='"'){ if(t[i+1]==='"'){ c+='"'; i++; } else q=false; } else c+=h; }
    else if(h==='"') q=true; else if(h===sep){ r.push(c); c=""; } else if(h==="\n"){ r.push(c.replace(/\r$/,"")); out.push(r); r=[]; c=""; } else c+=h; }
  if(c||r.length){ r.push(c); out.push(r); }
  return out.filter(x=>x.some(y=>y.trim()));
}
function planImport(text){
  const rows=parseCSV(text), head=(rows.shift()||[]).map(h=>h.trim().toLowerCase()), at=n=>head.indexOf(n);
  const ci=at("product code"), cols={price:at("selling price"),mrp:at("mrp"),stock:at("stock")};
  if(ci<0||(cols.price<0&&cols.stock<0&&cols.mrp<0)) return {error:"This file needs the columns Product Code and Selling Price, MRP or Stock. Use Export to Excel first, then change that file."};
  const upd=[], skipped=[], byId=new Map(P.map(p=>[String(p.id),p]));
  rows.forEach((r,i)=>{
    const p=byId.get((r[ci]||"").trim()); if(!p){ skipped.push(`Row ${i+2}: product code not found`); return; }
    const f={}; let bad=false;
    Object.entries(cols).forEach(([k,c])=>{ if(c<0) return; const raw=(r[c]||"").replace(/[₹,\s]/g,""); if(raw==="") return; const n=Number(raw);
      if(!Number.isFinite(n)||n<0||(k==="price"&&!n&&val(p,"price")>0)){ bad=true; return; } if(n!==(val(p,k)||0)) f[k]=k==="stock"?Math.round(n):n; });
    if(bad) skipped.push(`Row ${i+2}: ${p.name} has a wrong number`); else if(Object.keys(f).length) upd.push([p.id,f]);
  });
  return {upd,skipped,total:rows.length};
}
$("#pImportBtn").addEventListener("click",()=>{
  openForm(`<h3>Import a price list</h3><p class="fc-sub">1. Tap Export to Excel and open the file.<br>2. Change prices, MRP or stock. Keep the Product Code column.<br>3. Save it as CSV and choose it here.</p>
    <input class="fc-in" type="file" id="imFile" accept=".csv,text/csv"><div id="imOut" style="margin-top:14px;font-size:14px;line-height:1.5"></div>${formBtns("Update products")}`);
  let plan=null; $("#fcOk").disabled=true;
  $("#imFile").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; $("#fcErr").textContent=""; plan=null; $("#fcOk").disabled=true; $("#imOut").textContent="";
    if(/\.xlsx?$/i.test(f.name)){ $("#fcErr").textContent="Please save the file as CSV in Excel (File, Save As, CSV UTF-8) and choose that."; return; }
    plan=planImport(await f.text()); if(plan.error){ $("#fcErr").textContent=plan.error; return; }
    const ex=plan.upd.slice(0,4).map(([id,x])=>{ const p=P.find(q=>q.id===id); return `<li>${p.name}: ${Object.entries(x).map(([k,n])=>`${k==="mrp"?"MRP":k} ${val(p,k)||0} to ${n}`).join(", ")}</li>`; }).join("");
    $("#imOut").innerHTML=`<b>${plan.upd.length} of ${plan.total} products will change.</b>${ex?`<ul style="margin:6px 0 0 18px;list-style:disc">${ex}</ul>`:""}${plan.skipped.length?`<p style="margin-top:8px;color:#B42318">${plan.skipped.length} skipped. ${plan.skipped.slice(0,3).join(". ")}</p>`:""}`;
    $("#fcOk").disabled=!plan.upd.length; };
  $("#formCard").onsubmit=async e=>{ e.preventDefault(); if(!plan||!plan.upd) return; $("#fcOk").disabled=true; const now=Date.now();
    const n=await saveMany(plan.upd.map(([id,f])=>[id,{...f,updatedAt:now}]),$("#fcOk")); closeForm(true);
    if(n===plan.upd.length) toast(`${n} products updated`); else toast(`Only ${n} of ${plan.upd.length} products were saved. Please import again`,true); };
});

/* ============================================================ FORGOT PASSWORD */
$("#lg-forgot").addEventListener("click",async()=>{
  const email=$("#lg-email").value.trim(), err=$("#lg-err"); err.style.display="block"; err.style.color="";
  if(!email){ err.textContent="Type your email above first."; $("#lg-email").focus(); return; }
  try{ await window.ARFire.sendPasswordResetEmail(window.ARFire.auth,email); err.style.color="var(--green)"; err.textContent="If this email has an admin login, a reset link is on its way. Check spam too."; }
  catch(e){ err.textContent="Couldn't send the reset email. Check the address and your internet."; }
});
