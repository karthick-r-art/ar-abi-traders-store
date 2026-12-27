/* ============================================================ ADMIN: order bill
   One tap from the new-order alert, the orders list or the open order. It is also the packing
   list: the employee ticks each item while filling. Paper size is asked once and remembered. */
const BILL_SIZES={a4:"Normal printer (A4 / A5 paper)",roll:"Small bill printer (80 mm roll)",roll58:"Small bill printer (58 mm roll)"};
/* logo and vehicle are kept inside the page, so a bill never waits for them */
const billPic={logo:location.origin+"/assets/img/logo-bill.png",van:location.origin+"/assets/img/van-bill.png"};
Object.keys(billPic).forEach(k=>fetch(billPic[k]).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{ const f=new FileReader(); f.onload=()=>billPic[k]=f.result; f.readAsDataURL(b); }).catch(e=>console.warn("[admin] bill picture",e)));
/* item names in English and Tamil; older orders without the Tamil name take it from the product list */
const billTa=i=>{ if(i.ta) return i.ta; const p=P.find(x=>x.name===i.name)||P.find(x=>x.id==i.id&&val(x,"name")===i.name); return p&&p.ta?cleanText(p.ta):""; };
const billSize=()=>BILL_SIZES[store.get("bill_size","")]?store.get("bill_size",""):"";
function askBillSize(){
  const p=openForm(`<h3>Which printer do you use?</h3><p class="fc-sub">Asked only once. You can change it in Settings.</p><div class="fc-list">${Object.entries(BILL_SIZES).map(([k,l],i)=>`<label><input type="radio" name="bs" value="${k}" ${(billSize()||"a4")===k?"checked":""}>${l}</label>`).join("")}</div>${formBtns("Save and print")}`);
  $("#formCard").onsubmit=e=>{ e.preventDefault(); const v=$("#formCard [name=bs]:checked").value; store.set("bill_size",v); syncBillSetting(); closeForm(v); };
  return p;
}
const isPrinted=n=>!!store.get("printed",{})[n];
function markPrinted(n){ const m=store.get("printed",{}); m[n]=Date.now(); const k=Object.keys(m); if(k.length>400) k.sort((a,b)=>m[a]-m[b]).slice(0,k.length-400).forEach(x=>delete m[x]); store.set("printed",m); }
function billBtn(o,cls){ const st=o.status||"received"; if(st==="cancelled") return ""; const sm=/ sm$/.test(cls||""), l=st==="received"?"Accept & print":isPrinted(o.num)?(sm?"Bill ✓":"Print again"):sm?"Bill":"Print bill";
  return `<button class="${cls||"nx bill"}" data-print-order="${o.num}" title="${isPrinted(o.num)?"Printed. Tap to print again":"Print bill"}">${window.icon("receipt")}<span>${l}</span></button>`; }
function billHTML(o,size){
  const roll=size!=="a4", w=size==="roll58"?"50mm":"72mm", n=v=>Number(v).toLocaleString("en-IN",{maximumFractionDigits:2});
  const pay={upi:"UPI",credit:"CREDIT (not paid)"}[o.pay]||"Cash", total=o.items.length, when=new Date(o.at).toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
  const shop=`<h1>A.R. ABI TRADERS</h1><p class="k">Wholesale Grocery Store</p><p>54/41C, Angalamman Koil Street, Manjakuppam, Cuddalore 607001</p><p><b>95665 61558</b> &nbsp;|&nbsp; arabitraders.in</p>`;
  const css=`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0 auto;color:#000;background:#fff;font:${roll?"12.5px":"14px"}/1.35 Arial,"Nirmala UI","Noto Sans Tamil",Latha,sans-serif;${roll?`width:${w}`:"max-width:190mm;padding:6mm 0"}}
  @page{${roll?`size:${size==="roll58"?"58mm":"80mm"} auto;margin:3mm`:"margin:10mm"}}h1{margin:0;font-size:${roll?"17px":"25px"};letter-spacing:.5px}p{margin:1px 0}
  .hd{display:flex;align-items:center;gap:14px;padding-bottom:10px;text-align:center}.hd .lg{width:112px;height:auto}.hd .vn{width:92px;height:auto}.hd>div{flex:1}.k{font-weight:700;font-size:1.05em}
  .no{display:flex;justify-content:space-between;align-items:center;border:2px solid #000;border-width:2px 0;padding:6px 4px;font-size:15px}.no b{font-size:17px}
  .rh{text-align:center;border-bottom:1px dashed #000;padding-bottom:5px}.rh .pc{display:flex;justify-content:center;align-items:center;gap:${size==="roll58"?"4mm":"7mm"};margin-bottom:4px}.rh .lg{width:${size==="roll58"?"21mm":"27mm"};height:auto}.rh .vn{width:${size==="roll58"?"17mm":"21mm"};height:auto}
  .to{display:flex;gap:18px;justify-content:space-between;padding:9px 0}.to>div{flex:1}.roll .to{display:block;border-bottom:1px dashed #000;padding:5px 0}.to small{color:#333;display:block}.to b.n{font-size:${roll?"15px":"18px"}}
  table{width:100%;border-collapse:collapse}thead{display:table-header-group}tr{break-inside:avoid}th{font-size:.88em;text-align:left;border-bottom:1.5px solid #000;padding:4px 3px}td{padding:${roll?"4px 2px":"6px 4px"};vertical-align:top;border-bottom:1px solid #bbb;overflow-wrap:anywhere}.r{text-align:right;white-space:nowrap}.q{text-align:center;font-weight:700;font-size:1.15em;white-space:nowrap}td small{display:block;color:#222}.nm{font-weight:600}.nm span{display:block;font-weight:400;font-size:${roll?"1em":"1.03em"};line-height:1.4}.nm small{font-weight:400}
  .bx{width:${roll?"17px":"26px"}}.bx i{display:block;width:${roll?"12px":"16px"};height:${roll?"12px":"16px"};border:1.5px solid #000;margin-top:1px}
  .tt{margin-left:auto;${roll?"":"width:75mm;"}margin-top:6px;break-inside:avoid}.tt div{display:flex;justify-content:space-between;padding:2px 4px}.tt .g{border-top:2px solid #000;border-bottom:2px solid #000;font-size:${roll?"17px":"20px"};font-weight:700;padding:5px 4px;margin-top:3px}
  .sg{display:flex;gap:20px;margin-top:${roll?"16px":"34px"};break-inside:avoid}.sg div{flex:1;border-top:1px solid #000;padding-top:3px;font-size:.88em;text-align:center}.ty{text-align:center;margin-top:10px}
  .bar{position:sticky;top:0;background:#0E5A3C;padding:10px;display:flex;gap:10px;margin-bottom:10px}.bar button{flex:1;font:700 17px Arial;padding:13px;border:0;border-radius:10px;background:#E3A11B}.bar button+button{background:#fff}@media print{.bar{display:none}}@media screen and (max-width:700px){body{padding:0 10px}}`;
  const by=o.by?`${o.byName||o.by} (${CHL[o.ch]||"Staff"})`:"Website";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bill ${o.num}</title><style>${css}</style></head><body class="${roll?"roll":""}">
  ${roll?`<div class="rh"><div class="pc"><img class="lg" src="${billPic.logo}" alt=""><img class="vn" src="${billPic.van}" alt=""></div>${shop}</div>`:`<div class="hd"><img class="lg" src="${billPic.logo}" alt=""><div>${shop}</div><img class="vn" src="${billPic.van}" alt=""></div><div class="no"><span>Bill No: <b>${o.num}</b></span><b>ORDER BILL</b><span>${when}</span></div>`}
  <div class="to"><div><small>Customer</small><b class="n">${o.name}</b>${o.address?`<br>${o.address}`:""}${o.mobile?`<br>Phone: ${o.mobile}`:""}</div>
  <div${roll?"":' style="text-align:right"'}>${roll?`Bill no: <b>${o.num}</b><br>`:""}${roll?`Date: ${when}<br>`:""}Order taken by: <b>${by}</b><br>Payment: <b>${pay}</b></div></div>
  ${o.notes?`<p style="border:1.5px solid #000;padding:5px 7px;margin:4px 0 7px"><b>Note:</b> ${o.notes}</p>`:""}
  <table><thead><tr><th class="bx">✓</th>${roll?"":"<th>#</th>"}<th>Item</th><th style="text-align:center">Qty</th>${roll?"":'<th class="r">Rate</th>'}<th class="r">Amount</th></tr></thead><tbody>
  ${o.items.map((i,k)=>`<tr><td class="bx"><i></i></td>${roll?"":`<td>${k+1}</td>`}<td class="nm">${i.name}${(t=>t?`<span>${t}</span>`:"")(billTa(i))}${roll?`<small>@ ₹${n(i.price)}</small>`:""}</td><td class="q">${fmtQtyAdm(i.q)}</td>${roll?"":`<td class="r">₹${n(i.price)}</td>`}<td class="r">₹${n(i.line)}</td></tr>`).join("")}</tbody></table>
  <div class="tt"><div><span>${total} ${total===1?"item":"items"}</span><span>₹${n(o.subtotal)}</span></div><div><span>Delivery</span><span>${o.delivery?"₹"+n(o.delivery):"Free"}</span></div><div class="g"><span>TOTAL</span><span>₹${n(o.total)}</span></div></div>
  <div class="sg"><div>Packed by</div><div>Received by</div></div><p class="ty">Thank you! Please visit again.</p></body></html>`;
}
let billBusy=false;
async function printBill(num,btn){
  if(billBusy) return; const o=currentOrders().find(x=>x.num===num); if(!o) return;
  billBusy=true; const old=btn&&btn.innerHTML; if(btn){ btn.disabled=true; btn.innerHTML='<i class="bspin"></i><span>Preparing…</span>'; }
  let frame=null;
  try{
    const size=billSize()||await askBillSize(); if(!size) return;
    const touch=matchMedia("(pointer:coarse)").matches; let win;
    if(touch){ win=window.open("","_blank"); if(!win){ toast("Please allow pop-ups to print the bill",true); return; } }   // phones print a page, not a hidden frame
    else{ $("#billFrame")&&$("#billFrame").remove(); frame=document.createElement("iframe"); frame.id="billFrame"; frame.setAttribute("aria-hidden","true"); frame.style.cssText="position:fixed;left:-9999px;top:0;width:800px;height:1000px;border:0"; document.body.appendChild(frame); win=frame.contentWindow; }
    win.document.open(); win.document.write(billHTML(o,size)); win.document.close();
    if(touch){ const b=win.document.createElement("div"); b.className="bar"; b.innerHTML="<button>Print</button><button>Close</button>"; b.children[0].onclick=()=>win.print(); b.children[1].onclick=()=>win.close(); win.document.body.prepend(b); }
    if((o.status||"received")==="received") await Promise.race([handleStatusSelectChange({dataset:{onum:num,prev:"received"},value:"confirmed"}),new Promise(r=>setTimeout(r,4000))]);
    await Promise.race([Promise.all([...win.document.images].map(im=>im.decode?im.decode().catch(()=>{}):0)),new Promise(r=>setTimeout(r,3000))]);
    markPrinted(num); win.focus(); win.print();
  }catch(e){ console.warn("[admin] bill",e); toast("Couldn't open the bill. Please try again.",true); }
  finally{ billBusy=false; if(btn&&btn.isConnected){ btn.disabled=false; btn.innerHTML=old; } orders(); renderTodo(); if($("#orderDrawer").classList.contains("show")&&$("#orderDrawer").dataset.openNum===num) openOrderDrawer(num); }
}
/* alert: print the order that just came in */
$("#orderAlertPrint").addEventListener("click",async e=>{ const n=e.currentTarget.dataset.num; if(!n) return; await printBill(n,e.currentTarget); clearOrderAlert(); });
/* settings */
function syncBillSetting(){ $("#setBill").value=billSize()||"a4"; }
$("#setBill").addEventListener("change",e=>{ store.set("bill_size",e.target.value); toast("Bill size saved"); }); syncBillSetting();
