/* ============================================================ ADMIN: order bill
   One tap from the new-order alert, the orders list or the open order. It is also the packing
   list: the employee ticks each item while filling.
   Made for the shop's TVS RP 3200 Plus (80 mm paper, prints 72 mm wide, 203 dpi, black only):
   everything is solid black. Never give @page a size here: when it differs from the paper set in
   Windows, Chrome centres the bill on that paper and leaves blank space above and below. Without a
   size the bill starts at the top, and margin 0 leaves no room for Chrome's date and link lines.
   The printer feeds the unused part of the paper before the bill, so a short bill is stretched to the
   full page (100vh is the paper height when printing) and the free part holds a bigger QR code. Every bill has the QR code, also when there is no free part. */
const BILL_SIZES={roll:{w:72,n:"Bill printer, 80 mm paper"},roll58:{w:48,n:"Bill printer, 58 mm paper"},a4:{w:0,n:"Normal printer, A4 paper"}};
const billSize=()=>BILL_SIZES[store.get("bill_printer","")]?store.get("bill_printer",""):"roll";
/* logo and vehicle are kept inside the page, so a bill never waits for them */
/* "203" pictures are drawn dot for dot for the 80 mm printer (8 dots = 1 mm): print them only at that exact size, or thin lines drop out */
const billPic={logo203:location.origin+"/assets/img/logo-bill-203.png",van203:location.origin+"/assets/img/van-bill-203.png",logo:location.origin+"/assets/img/logo-bill.png",van:location.origin+"/assets/img/van-bill.png",qr:location.origin+"/assets/img/qr-bill.png"};
Object.keys(billPic).forEach(k=>fetch(billPic[k]).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{ const f=new FileReader(); f.onload=()=>billPic[k]=f.result; f.readAsDataURL(b); }).catch(e=>console.warn("[admin] bill picture",e)));
/* item names in English and Tamil; older orders without the Tamil name take it from the product list */
const isTamil=t=>/[\u0B80-\u0BFF]/.test(t||"");   // a product without a Tamil name can hold the English name twice
const billTa=i=>{ if(isTamil(i.ta)) return i.ta; const p=P.find(x=>x.name===i.name)||P.find(x=>x.id==i.id&&val(x,"name")===i.name); return p&&isTamil(p.ta)?cleanText(p.ta):""; };
const isPrinted=n=>!!store.get("printed",{})[n];
function markPrinted(n){ const m=store.get("printed",{}); m[n]=Date.now(); const k=Object.keys(m); if(k.length>400) k.sort((a,b)=>m[a]-m[b]).slice(0,k.length-400).forEach(x=>delete m[x]); store.set("printed",m); }
function billBtn(o,cls){ const st=o.status||"received"; if(st==="cancelled") return ""; const sm=/ sm$/.test(cls||""), l=st==="received"?"Accept & print":isPrinted(o.num)?(sm?"Bill ✓":"Print again"):sm?"Bill":"Print bill";
  return `<button class="${cls||"nx bill"}" data-print-order="${o.num}" title="${isPrinted(o.num)?"Printed. Tap to print again":"Print bill"}">${window.icon("receipt")}<span>${l}</span></button>`; }
function billHTML(o,size){
  const w=BILL_SIZES[size].w, a4=!w, small=size==="roll58", n=v=>Number(v).toLocaleString("en-IN",{minimumFractionDigits:Number.isInteger(+v)?0:2,maximumFractionDigits:2});
  const pay={upi:"UPI",credit:"CREDIT (not paid)"}[o.pay]||"Cash", cnt=o.items.length, d=new Date(o.at);
  const when=d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})+"  "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
  const by=o.by?`${o.byName||o.by} (${CHL[o.ch]||"Staff"})`:"Website";
  const css=`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:#fff}
  .s{color:#000;width:${a4?"180mm":w+"mm"};padding:${a4?"0":small?"0 1mm 1mm":"0 2mm 1mm"};font:700 ${a4?"14.5px":small?"11.5px":"13px"}/1.18 Arial,"Nirmala UI","Noto Sans Tamil",Latha,sans-serif;text-rendering:geometricPrecision}
  .p{display:flex;justify-content:${a4?"space-between":"center"};align-items:center;gap:${small?"3mm":"6mm"}}.p img{display:block;height:auto}.lg{width:${a4?"34mm":small?"17mm":"calc(26mm/var(--z,1))"}}.vn{width:${a4?"32mm":small?"15mm":"calc(22mm/var(--z,1))"}}${a4||small?"":".p img{image-rendering:pixelated}"}
  .h{text-align:center;flex:1}h1{margin:.5mm 0 0;font:900 ${a4?"30px":small?"18px":"25px"}/1.1 "Arial Black",Arial,sans-serif;font-weight:900;white-space:nowrap}.h p{margin:.2mm 0 0}.big{font-size:1.18em}
  .t{background:#000;color:#fff;text-align:center;font-size:1.12em;letter-spacing:1px;padding:.6mm 0;margin:1mm 0}
  .m{display:grid;grid-template-columns:auto 1fr;gap:0 1.5mm;align-items:baseline}.m b{font-weight:900;overflow-wrap:anywhere;padding-left:2mm;text-indent:-2mm}.m .ad{text-indent:0}.m .c{font-size:1.2em}
  table{width:100%;border-collapse:collapse;margin-top:1mm}th{border:solid #000;border-width:.45mm 0;padding:.4mm 0;text-align:left;font-weight:900}td{padding:.7mm 0;vertical-align:top;border-bottom:.25mm dashed #000}tr{break-inside:avoid}
  .x{width:${small?"4.5mm":"6mm"}}.x i{display:block;width:${small?"3mm":"3.8mm"};height:${small?"3mm":"3.8mm"};border:.45mm solid #000;margin-top:.3mm}.nm{${a4||small?"overflow-wrap:anywhere":"width:100%;overflow-wrap:break-word"};padding-right:.6mm}${a4||small?"":"td.x{padding-right:1.4mm}"}.nm span{display:block;line-height:1.25}
  .q,.u,.r{white-space:nowrap;text-align:right;width:1%}.q,.u{font-size:1.06em}.q{padding-left:1mm;font-weight:900}.u{text-align:left;padding-left:${small?".6mm":"1mm"}}.r{padding-left:${small?"1.5mm":a4?"8mm":"2mm"}}th.q,th.u{font-size:1em}th.u{padding-left:${small?"2mm":"3.4mm"}}
  .l{display:flex;justify-content:space-between;padding-top:.5mm}.g{border:solid #000;border-width:.6mm 0;margin-top:.8mm;padding:.7mm 0;font-size:1.6em;font-weight:900;line-height:1.1}
  .nt{border:.4mm solid #000;padding:.8mm 1.4mm;margin-top:1.4mm}.f{display:flex;justify-content:space-between;gap:4mm;margin-top:${a4?"14mm":"7mm"}}.f span{flex:1;border-top:.35mm solid #000;text-align:center;padding-top:.5mm}.y{text-align:center;margin:.8mm 0 0}
  .qr{display:none;text-align:center;margin:0 auto;flex-direction:column;align-items:center;justify-content:center}.qr img,.k img{display:block;image-rendering:pixelated}.qr b{font-weight:900;font-size:1.12em}
  .k{display:flex;gap:2mm;margin-top:1.2mm;align-items:stretch}.k .c{text-align:center;font-size:.86em;line-height:1.1;flex:none}.k img{width:var(--q,20.6mm);height:var(--q,20.6mm);margin:0 auto}.k .w{flex:1;display:flex;flex-direction:column;justify-content:space-between}.k .w span{border-top:.35mm solid #000;text-align:center;padding-top:.5mm;margin-top:6.5mm}
  ${a4?"":"@media print{.s{min-height:calc(100vh - .6mm);display:flex;flex-direction:column}.s>*{flex:none!important}.s>.y{margin-top:auto}.k,.l,.f,.y{break-inside:avoid}}"}
  .bar{position:sticky;top:0;background:#0E5A3C;padding:10px;display:flex;gap:10px;margin-bottom:10px}.bar button{flex:1;font:700 17px Arial;padding:13px;border:0;border-radius:10px;background:#E3A11B}.bar button+button{background:#fff}@media print{.bar{display:none!important}}.s{margin:0 auto}`;
  const pics=`<img class="lg" src="${a4||small?billPic.logo:billPic.logo203}" alt="">`, van=`<img class="vn" src="${a4||small?billPic.van:billPic.van203}" alt="">`;
  const head=`<div class="h"><h1>A.R. ABI TRADERS</h1><p class="big">Wholesale Grocery Store</p><p>54/41C, Angalamman Koil Street,${a4?" ":"<br>"}Manjakuppam, Cuddalore - 607001</p>${small?`<p>Ph: 95665 61558</p><p>arabitraders.in</p>`:`<p>Ph: 95665 61558 | arabitraders.in</p>`}</div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bill ${o.num}</title><style>${css}</style><style>@page{margin:${a4?"12mm":"0"}}</style></head><body><div class="s">
  ${a4?`<div class="p">${pics}${head}${van}</div>`:`<div class="p">${pics}${van}</div>${head}`}
  <div class="t">ORDER BILL</div>
  <div class="m"><span>Bill No</span><b>: ${o.num}</b><span>Date</span><b>: ${when}</b><span>Taken by</span><b>: ${by}</b><span>Payment</span><b>: ${pay}</b><span>Customer</span><b class="c">: ${o.name}</b>${o.address||o.mobile?`<span></span><b class="ad">${[o.address,o.mobile&&"Ph\u00A0"+o.mobile].filter(Boolean).join(", ")}</b>`:""}</div>
  ${o.notes?`<div class="nt">Note: ${o.notes}</div>`:""}
  <table><tr><th></th><th>Item</th><th class="q">Qty</th><th class="u">Rate</th><th class="r">Amount</th></tr>
  ${o.items.map(i=>`<tr><td class="x"><i></i></td><td class="nm">${i.name}${(t=>t?`<span>${t.replace(/ (?=₹)/g,"\u00A0")}</span>`:"")(billTa(i))}</td><td class="q">${fmtQtyAdm(i.q)}</td><td class="u">x ${n(i.price)}</td><td class="r">${n(i.line)}</td></tr>`).join("")}</table>
  <div class="l"><span>Items: ${cnt}</span><span>${o.delivery?`Subtotal ${n(o.subtotal)}`:"Delivery Free"}</span></div>${o.delivery?`<div class="l" style="padding:0"><span></span><span>Delivery ${n(o.delivery)}</span></div>`:""}
  <div class="l g"><span>TOTAL</span><span>₹${n(o.total)}</span></div>
  ${a4?"":`<div class="qr"><b>Scan &amp; order from home</b><img src="${billPic.qr}" alt=""><span>arabitraders.in</span><span>Free delivery above ₹500</span></div>`}
  <div class="k"><div class="c"><img src="${billPic.qr}" alt=""><b>Scan &amp; order</b></div><div class="w"><span>Packed by</span><span>Received by</span></div></div>
  <div class="f" style="display:none"><span>Packed by</span><span>Received by</span></div><p class="y">Thank you! Please visit again.</p></div></body></html>`;
}
/* The shop printer pushes about 4 cm of blank paper at every new page, so a long bill must use as few pages
   as possible. A bill that fits one page keeps the normal look. A longer one gets tighter lines and is at
   most 16% smaller, on the fewest pages. The items of each page
   are then spread to its end, because unused length also comes out blank. 210 and 297 are the two paper
   lengths the printer offers. */
const PACK=["td{padding-top:.3mm;padding-bottom:.3mm;line-height:1.1}",".nm span{line-height:1.1}",".nm{padding-right:.5mm}"];
function fitBill(doc,size){
  const w=BILL_SIZES[size].w, el=doc.querySelector(".s"); if(!w||!el) return;
  const mm=96/25.4, st=doc.createElement("style"); doc.head.appendChild(st);
  const rows=[...el.querySelectorAll("tr")], roll=size==="roll";
  const measure=(pack,z)=>{ /* at the real print size, because small type wraps a little differently */ st.textContent=`.s{--z:${z};zoom:${z};width:${(w/z).toFixed(2)}mm!important}`+(pack&&roll?PACK.map(r=>".s "+r.replace(/^td/,"tr td")).join(""):""); const f=el.getBoundingClientRect().width/mm*z/w, ht=e=>e.getBoundingClientRect().height/mm/f, top=el.getBoundingClientRect().top, t=rows[0].getBoundingClientRect().top;
    const r=rows.map(ht), head=(t-top)/mm/f; return {head,r,foot:ht(el)-head-r.reduce((x,y)=>x+y,0)}; };
  const paginate=(m,H)=>{ const pages=[{from:0,used:m.head}]; m.r.forEach((h,i)=>{ let p=pages[pages.length-1]; if(p.used+h>H-3&&i>p.from){ p.to=i; pages.push(p={from:i,used:0}); } p.used+=h; });
    const p=pages[pages.length-1]; p.to=m.r.length; if(p.used+m.foot>H-5-4*(pages.length-1)) return null; return pages; };   // null: the total does not fit under the last items
  const zs=[1,.98,.96,.95,.94,.93,.92,.91,.9,.89,.88,.87,.86,.85,.84], full=[], packed=[]; let css="";
  for(const [H,q] of [[210,"(max-height:250mm)"],[297,"(min-height:250.1mm)"]]){
    const look=(pack,store)=>{ let c=null; zs.forEach((z,i)=>{ if(c&&c.g.length===1) return; const m=store[i]||(store[i]=measure(pack,z)), g=paginate(m,H/z); if(g&&(!c||g.length<c.g.length)) c={pack,z,m,g}; }); return c; };
    let best=look(false,full); if(!best||best.g.length>1||best.z<.97){ const t=look(true,packed); if(t&&(!best||t.g.length<best.g.length||t.g.length===best.g.length&&t.z>best.z+.02)) best=t; }   // fewest pages, then the largest letters
    if(!best){ best={pack:true,z:1,m:packed[0],g:null}; }
    const {pack,z,m,g}=best, L=H/z, base=pack&&roll?.3:.7, k=g?g.length:1; let c="";
    if(pack&&roll) c+=PACK.map(r=>".s "+r.replace(/^td/,"tr td")).join("");
    if(g){ const last=g[k-1], free=(L-last.used-m.foot-4-3*(k-1))*z, big=Math.min(10,Math.floor((free-1)/33*8));   // QR dots per square: whole numbers print sharp
      const dots=Math.min(5,Math.max(5,5+Math.floor((free-1)/33*8)));
      c+=big>=6?`.s>.qr{display:flex;flex-grow:1!important}.qr img{width:${33*big/8/z}mm;height:${33*big/8/z}mm}.k{display:none}.f{display:flex!important}`:`.s{--q:${(33*dots/8/z).toFixed(3)}mm}`;
      if(big<6) last.used=Math.max(last.used,L-3*(last.to-last.from)-1.6,last.used+m.foot+33*(dots-5)/8/z+4+3*(k-1));   // what is still free goes between the items, at most 3 mm each
      (big<6?g:g.slice(0,-1)).forEach(p=>{ const add=Math.max(0,(L-p.used-1.6-.05*(p.to-p.from))/(p.to-p.from)/2); c+=`.s tr:nth-child(n+${p.from+1}):nth-child(-n+${p.to}) :is(td,th){padding-top:${(add+base).toFixed(3)}mm;padding-bottom:${(add+base).toFixed(3)}mm}`; });
      c+=`.s{--z:${z};zoom:${z};width:${(w/z).toFixed(2)}mm;min-height:calc((${k*100}vh - ${(k===1&&z===1?1.2:2.4+3.6*(k-1)).toFixed(2)}mm)/${z})}`; }
    css+=`@media print and ${q}{${c}}`;
  }
  st.textContent=css;
}
/* DIRECT PRINTING: the Windows driver of the shop printer adds about 5 cm of blank paper before every page and allows
   21 or 30 cm pages only, so nothing on this page can remove that gap. With the helper program on the shop computer
   (http://localhost:17231, tools/bill-printer) the bill is drawn here as one black and white picture, 576 dots wide,
   and goes to the printer without pages. Off until "Connect direct printing" is pressed in Settings on that computer. */
const DIRECT="http://localhost:17231", DOTS=576;
const directOn=()=>store.get("bill_direct",false)===true&&billSize()==="roll";
async function directCall(path,body,ms){ const c=new AbortController(), t=setTimeout(()=>c.abort(),ms); try{ const r=await fetch(DIRECT+path,{method:body?"POST":"GET",body,headers:body?{"Content-Type":"application/octet-stream"}:{},signal:c.signal,cache:"no-store"}), x=await r.text(); if(!r.ok) throw new Error(x||r.status); return x; } finally{ clearTimeout(t); } }
async function billBits(doc){   // the bill as printer dots: 1 bit a dot, 72 bytes a line
  if(doc.querySelectorAll("tr").length>9){ const t=doc.createElement("style"); t.textContent=PACK.map(r=>".s "+r.replace(/^td/,"tr td")).join(""); doc.head.appendChild(t); }   // tighter lines on a longer bill
  const el=doc.querySelector(".s"), px=96/25.4, w=72*px, h=Math.ceil(el.getBoundingClientRect().height)+12, css=[...doc.querySelectorAll("style")].map(x=>x.textContent).join("\n");
  const box=doc.createElement("div"); box.setAttribute("xmlns","http://www.w3.org/1999/xhtml"); const st=doc.createElement("style"); st.textContent=css; box.append(st,el.cloneNode(true));
  const H=Math.round(h*DOTS/w), svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${DOTS}" height="${H}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
  const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); await im.decode();
  const c=document.createElement("canvas"); c.width=DOTS; c.height=H; const x=c.getContext("2d",{willReadFrequently:true}); x.fillStyle="#fff"; x.fillRect(0,0,DOTS,H); x.drawImage(im,0,0);
  const d=x.getImageData(0,0,DOTS,H).data, out=new Uint8Array(H*DOTS/8); let last=0;
  for(let i=0,n=DOTS*H;i<n;i++) if(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11<150){ out[i>>3]|=128>>(i&7); last=i; }
  if(!last) throw new Error("empty bill"); return out.slice(0,(Math.floor(last/DOTS)+1)*DOTS/8); }
let billBusy=false;
async function printBill(num,btn){
  if(billBusy) return; const o=currentOrders().find(x=>x.num===num); if(!o) return;
  billBusy=true; const old=btn&&btn.innerHTML; if(btn){ btn.disabled=true; btn.innerHTML='<i class="bspin"></i><span>Preparing…</span>'; }
  let frame=null;
  try{
    const size=billSize();
    const touch=matchMedia("(pointer:coarse)").matches; let win;
    if(!touch&&typeof updReady==="function"&&await updReady()&&updSS.set("arabi_print",num)&&updGo()) return;   // newer version on the site: load it, then print
    if(touch){ win=window.open("","_blank"); if(!win){ toast("Please allow pop-ups to print the bill",true); return; } }   // phones print a page, not a hidden frame
    else{ $("#billFrame")&&$("#billFrame").remove(); frame=document.createElement("iframe"); frame.id="billFrame"; frame.setAttribute("aria-hidden","true"); frame.style.cssText="position:fixed;left:-9999px;top:0;width:800px;height:1000px;border:0"; document.body.appendChild(frame); win=frame.contentWindow; }
    win.document.open(); win.document.write(billHTML(o,size)); win.document.close();
    if(touch){ const b=win.document.createElement("div"); b.className="bar"; b.innerHTML="<button>Print</button><button>Close</button>"; b.children[0].onclick=()=>win.print(); b.children[1].onclick=()=>win.close(); win.document.body.prepend(b); }
    if((o.status||"received")==="received") await Promise.race([handleStatusSelectChange({dataset:{onum:num,prev:"received"},value:"confirmed"}),new Promise(r=>setTimeout(r,4000))]);
    await Promise.race([Promise.all([...win.document.images].map(im=>im.decode?im.decode().catch(()=>{}):0)),new Promise(r=>setTimeout(r,3000))]);
    if(!touch&&directOn()){ let up=false; try{ await directCall("/ping",null,4000); up=true; }catch(e){ console.warn("[admin] direct print",e); toast("Direct printing did not answer, so the normal print window opens",true); }
      if(up){ const bits=await billBits(win.document); try{ await directCall("/print",bits,25000); markPrinted(num); toast("Bill sent to the printer"); }catch(e){ console.warn("[admin] direct print",e); toast("The printer did not confirm. Check the paper, then press Print again",true); } return; } }   // never print twice by itself
    fitBill(win.document,size); markPrinted(num); win.focus(); win.print();
  }catch(e){ console.warn("[admin] bill",e); toast("Couldn't open the bill. Please try again.",true); }
  finally{ billBusy=false; if(btn&&btn.isConnected){ btn.disabled=false; btn.innerHTML=old; } orders(); renderTodo(); if($("#orderDrawer").classList.contains("show")&&$("#orderDrawer").dataset.openNum===num) openOrderDrawer(num); }
}
/* alert: print the order that just came in */
$("#orderAlertPrint").addEventListener("click",async e=>{ const n=e.currentTarget.dataset.num; if(!n) return; await printBill(n,e.currentTarget); clearOrderAlert(); });
/* settings */
$("#setBill").innerHTML=Object.entries(BILL_SIZES).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join(""); $("#setBill").value=billSize();
$("#setBill").addEventListener("change",e=>{ store.set("bill_printer",e.target.value); toast("Bill printer saved"); });
function drawDirect(msg){ const on=store.get("bill_direct",false)===true; $("#setDirect").textContent=on?"Turn off direct printing":"Connect direct printing"; $("#setDirectMsg").textContent=msg||(on?"On: the bill goes straight to the printer in one piece, with no print window.":"Needs the small bill printer program on this computer. Removes the blank gaps in long bills."); }
$("#setDirect").addEventListener("click",async()=>{ if(store.get("bill_direct",false)===true){ store.set("bill_direct",false); drawDirect(); return; }
  $("#setDirect").disabled=true; drawDirect("Connecting… If Chrome asks for permission, press Allow.");
  try{ const p=await directCall("/ping",null,60000); store.set("bill_direct",true); store.set("bill_printer","roll"); $("#setBill").value="roll"; drawDirect("Connected to: "+p); toast("Direct printing is on"); }
  catch(e){ console.warn("[admin] direct print",e); let no=false; for(const name of ["loopback-network","local-network-access"]) try{ no=no||(await navigator.permissions.query({name})).state==="denied"; }catch{}
    drawDirect(no?"Chrome is blocking the printer. Click the icon at the left of the address bar, open Site settings, allow “Apps on device” (or “Local network access”), then try again.":"Not connected. Run the bill printer program on this computer, then try again. If Chrome asks, press Allow."); }
  $("#setDirect").disabled=false; });
drawDirect();
