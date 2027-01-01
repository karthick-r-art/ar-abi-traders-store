/* ============================================================ THE BILL, used by admin (print), /staff (WhatsApp) and bill.html (customer)
   One design in one place, so a printed bill and a WhatsApp bill always look the same. */
const BILL_SIZES={roll:{w:72,n:"Bill printer, 80 mm paper"},roll58:{w:48,n:"Bill printer, 58 mm paper"},a4:{w:0,n:"Normal printer, A4 paper"}};
const BILL_CH={visit:"Shop visit",phone:"Phone",whatsapp:"WhatsApp",counter:"Counter"};
const billFmtQ=q=>String(Math.round(q*1000)/1000);
const billRs=v=>Math.round(Math.round((+v||0)*100)/100);   // whole rupees on the bill only; the order keeps its exact amount
const billClean=v=>String(v??"").replace(/</g,"\u2039").replace(/>/g,"\u203A").replace(/"/g,"\u201D").replace(/`/g,"\u2019").replace(/'/g,"\u2019").slice(0,600), billNum=v=>Number.isFinite(+v)?+v:0;
/* an order as it was typed -> safe to put in the page (admin cleans its orders itself) */
const billOrder=o=>({...o,...Object.fromEntries(["num","name","mobile","address","notes","byName","by"].map(k=>[k,billClean(o[k])])),by:billClean(o.by||o.byName),at:billNum(o.at),subtotal:billNum(o.subtotal),delivery:billNum(o.delivery),total:billNum(o.total),paid:billNum(o.paid),oldBal:billNum(o.oldBal),
  items:(o.items||[]).map(i=>({...i,name:billClean(i.name),ta:billClean(i.ta),q:billNum(i.q),price:billNum(i.price),line:billNum(i.line)}))});
/* logo and vehicle are kept inside the page, so a bill never waits for them */
/* "203" pictures are drawn dot for dot for the 80 mm printer (8 dots = 1 mm): print them only at that exact size, or thin lines drop out */
const billPic={logo203:location.origin+"/assets/img/logo-bill-203.png",van203:location.origin+"/assets/img/van-bill-203.png",logo:location.origin+"/assets/img/logo-bill.png",van:location.origin+"/assets/img/van-bill.png",qr:location.origin+"/assets/img/qr-bill.png"};
const billPicReady=Promise.all(Object.keys(billPic).map(k=>fetch(billPic[k]).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{ return new Promise(ok=>{ const f=new FileReader(); f.onload=()=>{ billPic[k]=f.result; ok(); }; f.readAsDataURL(b); }); }).catch(e=>console.warn("[bill] picture",e))));
/* item names in English and Tamil; older orders without the Tamil name take it from the product list */
const billIsTamil=t=>/[\u0B80-\u0BFF]/.test(t||"");   // a product without a Tamil name can hold the English name twice
const billTa=i=>{ if(billIsTamil(i.ta)) return i.ta; const L=typeof P==="undefined"?window.PRODUCTS||[]:P, p=L.find(x=>x.name===i.name)||L.find(x=>x.id==i.id&&(typeof val==="function"?val(x,"name"):x.name)===i.name); return p&&billIsTamil(p.ta)?billClean(p.ta):""; };
function billHTML(o,size,sharp){   // sharp: for a screen or PDF, with the full pictures instead of the printer-dot ones
  const w=BILL_SIZES[size].w, a4=!w, small=size==="roll58", n=v=>Number(v).toLocaleString("en-IN",{minimumFractionDigits:Number.isInteger(+v)?0:2,maximumFractionDigits:2});
  const pay={upi:"UPI",credit:"CREDIT"}[o.pay]||"Cash", due=o.pay==="credit"?Math.max(0,billRs(o.total-(+o.paid||0))):0, old=o.pay==="credit"&&+o.oldBal>0?Math.max(0,billRs(Math.max(0,o.total-(+o.paid||0))+ +o.oldBal)-due):0, cnt=o.items.length, d=new Date(o.at);
  const when=d.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"numeric"})+"  "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
  const by=o.by?`${o.byName||o.by} (${BILL_CH[o.ch]||"Staff"})`:"Website";
  const css=`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:#fff;-webkit-text-size-adjust:100%;text-size-adjust:100%}
  .s{color:#000;width:${a4?"180mm":w+"mm"};padding:${a4?"0":small?"0 1mm 1mm":"0 2mm 1mm"};font:700 ${a4?"14.5px":small?"11.5px":"13px"}/1.18 Arial,"Nirmala UI","Noto Sans Tamil",Latha,sans-serif;text-rendering:geometricPrecision}
  .p{display:flex;justify-content:${a4?"space-between":"center"};align-items:center;gap:${small?"3mm":"6mm"}}.p img{display:block;height:auto}.lg{width:${a4?"34mm":small?"17mm":"calc(26mm/var(--z,1))"}}.vn{width:${a4?"32mm":small?"15mm":"calc(22mm/var(--z,1))"}}${a4||small||sharp?"":".p img{image-rendering:pixelated}"}
  .h{text-align:center;flex:1}h1{margin:.5mm 0 0;font:900 ${a4?"30px":small?"18px":"25px"}/1.1 "Arial Black",Arial,sans-serif;font-weight:900;white-space:nowrap}.h p{margin:.2mm 0 0}.big{font-size:1.18em}
  .t{background:#000;color:#fff;text-align:center;font-size:1.12em;letter-spacing:1px;padding:.6mm 0;margin:1mm 0}
  .m{display:grid;grid-template-columns:auto 1fr;gap:0 1.5mm;align-items:baseline}.m b{font-weight:900;overflow-wrap:anywhere;padding-left:2mm;text-indent:-2mm}.m .ad{text-indent:0}.m .c{font-size:1.2em}
  table{width:100%;border-collapse:collapse;margin-top:1mm}th{border:solid #000;border-width:.45mm 0;padding:.4mm 0;text-align:left;font-weight:900}td{padding:.7mm 0;vertical-align:top;border-bottom:.25mm dashed #000}tr{break-inside:avoid}
  .x{width:${small?"4.5mm":"6mm"}}.x i{display:block;width:${small?"3mm":"3.8mm"};height:${small?"3mm":"3.8mm"};border:.45mm solid #000;margin-top:.3mm}.nm{${a4||small?"overflow-wrap:anywhere":"width:100%;overflow-wrap:break-word"};padding-right:.6mm}${a4||small?"":"td.x{padding-right:1.4mm}"}.nm span{display:block;line-height:1.25}
  .q,.u,.r{white-space:nowrap;text-align:right;width:1%}.q,.u{font-size:1.06em}.q{padding-left:1mm;font-weight:900}.u{text-align:left;padding-left:${small?".6mm":"1mm"}}.r{padding-left:${small?"1.5mm":a4?"8mm":"2mm"}}th.q,th.u{font-size:1em}th.u{padding-left:${small?"2mm":"3.4mm"}}
  .l{display:flex;justify-content:space-between;padding-top:.5mm}.g{border:solid #000;border-width:.6mm 0;margin-top:.8mm;padding:.7mm 0;font-size:1.6em;font-weight:900;line-height:1.1}
  .cd{border:.6mm solid #000;padding:.4mm 1.4mm .8mm;margin-top:1.2mm;break-inside:avoid}.cb{font-size:1.25em;font-weight:900}
  .nt{border:.4mm solid #000;padding:.8mm 1.4mm;margin-top:1.4mm}.f{display:flex;justify-content:space-between;gap:4mm;margin-top:${a4?"14mm":"7mm"}}.f span{flex:1;border-top:.35mm solid #000;text-align:center;padding-top:.5mm}.y{text-align:center;margin:.8mm 0 0}
  .qr{display:none;text-align:center;margin:0 auto;flex-direction:column;align-items:center;justify-content:center}.qr img,.k img{display:block;image-rendering:pixelated}.qr b{font-weight:900;font-size:1.12em}
  .k{display:flex;gap:2mm;margin-top:1.2mm;align-items:stretch}.k .c{text-align:center;font-size:.86em;line-height:1.1;flex:none}.k img{width:var(--q,20.6mm);height:var(--q,20.6mm);margin:0 auto}.k .w{flex:1;display:flex;flex-direction:column;justify-content:space-between}.k .w span{border-top:.35mm solid #000;text-align:center;padding-top:.5mm;margin-top:6.5mm}
  ${a4?"":"@media print{.s{min-height:calc(100vh - .6mm);display:flex;flex-direction:column}.s>*{flex:none!important}.s>.y{margin-top:auto}.k,.l,.f,.y{break-inside:avoid}}"}
  .bar{position:sticky;top:0;background:#0E5A3C;padding:10px;display:flex;gap:10px;margin-bottom:10px}.bar button{flex:1;font:700 17px Arial;padding:13px;border:0;border-radius:10px;background:#E3A11B}.bar button+button{background:#fff}@media print{.bar{display:none!important}}.s{margin:0 auto}`;
  const pics=`<img class="lg" src="${a4||small||sharp?billPic.logo:billPic.logo203}" alt="">`, van=`<img class="vn" src="${a4||small||sharp?billPic.van:billPic.van203}" alt="">`;
  const head=`<div class="h"><h1>A.R. ABI TRADERS</h1><p class="big">Wholesale Grocery Store</p><p>54/41C, Angalamman Koil Street,${a4?" ":"<br>"}Manjakuppam, Cuddalore - 607001</p>${small?`<p>Ph: 95665 61558</p><p>arabitraders.in</p>`:`<p>Ph: 95665 61558 | arabitraders.in</p>`}</div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bill ${o.num}</title><style>${css}</style><style>@page{margin:${a4?"12mm":"0"}}</style></head><body><div class="s">
  ${a4?`<div class="p">${pics}${head}${van}</div>`:`<div class="p">${pics}${van}</div>${head}`}
  <div class="t">ORDER BILL</div>
  <div class="m"><span>Bill No</span><b>: ${o.num}</b><span>Date</span><b>: ${when}</b><span>Sales person</span><b>: ${by}</b><span>Payment</span><b>: ${pay}</b><span>Customer</span><b class="c">: ${o.name}</b>${o.address||o.mobile?`<span></span><b class="ad">${[o.address,o.mobile&&"Ph\u00A0"+o.mobile].filter(Boolean).join(", ")}</b>`:""}</div>
  ${o.notes?`<div class="nt">Note: ${o.notes}</div>`:""}
  <table><tr><th></th><th>Item</th><th class="q">Qty</th><th class="u">Rate</th><th class="r">Amount</th></tr>
  ${o.items.map(i=>`<tr><td class="x"><i></i></td><td class="nm">${i.name}${(t=>t?`<span>${t.replace(/ (?=₹)/g,"\u00A0")}</span>`:"")(billTa(i))}</td><td class="q">${billFmtQ(i.q)}</td><td class="u">x ${n(i.price)}</td><td class="r">${n(i.line)}</td></tr>`).join("")}</table>
  <div class="l"><span>Items: ${cnt}</span><span>${o.delivery?`Subtotal ${n(o.subtotal)}`:"Delivery Free"}</span></div>${o.delivery?`<div class="l" style="padding:0"><span></span><span>Delivery ${n(o.delivery)}</span></div>`:""}
  <div class="l g"><span>TOTAL</span><span>₹${n(billRs(o.total))}</span></div>
  ${o.pay==="credit"?`<div class="cd"><div class="l"><span>${due?"CREDIT BILL":"CREDIT BILL: PAID"}</span><span>${+o.paid?`Paid ₹${n(due?o.paid:billRs(o.paid))}`:""}</span></div>${due?`<div class="l cb"><span>${old?"This bill balance":"BALANCE TO PAY"}</span><span>₹${n(due)}</span></div>`:""}${old?`<div class="l"><span>Older balance</span><span>₹${n(old)}</span></div><div class="l cb"><span>TOTAL BALANCE</span><span>₹${n(due+old)}</span></div>`:""}</div>`:""}
  ${a4?"":`<div class="qr"><b>Scan &amp; order from home</b><img src="${billPic.qr}" alt=""><span>arabitraders.in</span><span>Free delivery above ₹500</span></div>`}
  <div class="k"><div class="c"><img src="${billPic.qr}" alt=""><b>Scan &amp; order</b></div><div class="w"><span>Packed by</span><span>Received by</span></div></div>
  <div class="f" style="display:none"><span>Packed by</span><span>Received by</span></div><p class="y">Thank you! Please visit again.</p></div></body></html>`;
}
/* The check part keeps someone who guesses order numbers from opening other shops' bills by link. */
const billKey=o=>(Math.round(+o.at||0)%1679616).toString(36).padStart(4,"0");
const billLink=o=>`https://arabitraders.in/bill.html#${o.num}.${billKey(o)}`;
/* The bill drawn once as a picture, so Tamil looks right on every phone. cuts = where a line of the list starts, in px. */
async function billDraw(raw){
  const o=billOrder(raw); await Promise.race([billPicReady,new Promise(r=>setTimeout(r,6000))]);
  const fr=document.createElement("iframe"); fr.setAttribute("aria-hidden","true"); fr.tabIndex=-1; fr.style.cssText="position:fixed;left:-9999px;top:0;width:800px;height:1000px;border:0"; document.body.appendChild(fr);
  try{
    const d=fr.contentDocument; d.open(); d.write(billHTML(o,"roll",true)); d.close(); await Promise.all([...d.images].map(im=>im.decode().catch(()=>{})));
    const el=d.querySelector(".s"), px=96/25.4, w=72*px, r=el.getBoundingClientRect(), h=Math.ceil(r.height)+4, cuts=[...d.querySelectorAll("tr")].slice(2).map(t=>t.getBoundingClientRect().top-r.top), box=d.createElement("div"), st=d.createElement("style");
    cuts.push(d.querySelector("table").getBoundingClientRect().bottom-r.top);
    st.textContent=[...d.querySelectorAll("style")].map(x=>x.textContent).join("\n"); box.setAttribute("xmlns","http://www.w3.org/1999/xhtml"); box.append(st,el.cloneNode(true));
    const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="${Math.round(h*1152/w)}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`); await im.decode();
    return {o,im,w,h,px,cuts}; } finally{ fr.remove(); } }
const billName=(o,x)=>`AR-Abi-Bill-${o.num.replace(/[^\w-]/g,"")}${x}`;
/* Photos for WhatsApp. WhatsApp makes a tall photo small and hard to read, so a bill longer than 30 cm is cut between two items:
   billPhotos -> 1/3, 2/3, 3/3 as separate photos (phone); billSheet -> the same parts side by side in one picture (computer, Ctrl+V). */
function billParts(b){ const max=300*b.px, n=Math.ceil(b.h/(270*b.px)); if(b.h<=max) return [[0,b.h]]; const p=[]; let y=0;
  while(b.h-y>max*.93){ const c=b.cuts.filter(v=>v>y+20&&v<=y+Math.max(b.h/n+25*b.px,200*b.px)&&v<=y+max).pop(); if(!c) break; p.push([y,c]); y=c; } p.push([y,b.h]); return p; }
function billPaint(b,parts,k,label){ const m=3*b.px, cw=b.w+2*m, hs=parts.map(([a,z])=>z-a), c=document.createElement("canvas"); c.width=Math.round(cw*parts.length*k); c.height=Math.round((Math.max(...hs)+2*m+(label?14:0))*k);
  const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height);
  parts.forEach(([a,z],i)=>{ x.save(); x.beginPath(); x.rect(cw*i*k,m*k,cw*k,(z-a)*k); x.clip(); x.drawImage(b.im,(cw*i+m)*k,(m-a)*k,b.w*k,b.h*k); x.restore(); if(i){ x.fillStyle="#999"; x.fillRect(Math.round(cw*i*k),m*k,Math.max(1,k*.5),c.height-2*m*k); } });
  if(label){ x.fillStyle="#000"; x.font=`700 ${11*k}px Arial,sans-serif`; x.textAlign="center"; x.fillText(label,c.width/2,c.height-m*k*.6); }
  const t=x.getImageData(0,0,c.width,Math.min(c.height,Math.round(400*k))).data; let ink=0; for(let i=0;i<t.length;i+=16) if(t[i]<90) ink++; if(ink<200&&!label) throw new Error("empty bill"); return c; }
const billBlob=(c,t,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("picture")),t,q));
async function billPhotos(raw){ const b=await billDraw(raw), p=billParts(b), out=[]; for(let i=0;i<p.length;i++) out.push(new File([await billBlob(billPaint(b,[p[i]],1080/(b.w+6*b.px),p.length>1?`Bill ${b.o.num}   ${i+1} / ${p.length}`:""),"image/jpeg",.92)],billName(b.o,p.length>1?`-${i+1}.jpg`:".jpg"),{type:"image/jpeg"})); return out; }
async function billSheet(raw){ const b=await billDraw(raw), p=billParts(b); return billBlob(billPaint(b,p,p.length>1?2.6:3.4,""),"image/png"); }
/* The bill as a PDF: one page exactly as long as the bill. */
async function billPDF(raw){
    const {o,im,w,h}=await billDraw(raw), W=1152, H=Math.round(h*W/w);
    const c=document.createElement("canvas"), strips=[]; c.width=W; let ink=0;
    for(let y=0;y<H;y+=2000){ const n=Math.min(2000,H-y); c.height=n; const x=c.getContext("2d",{willReadFrequently:true}); x.fillStyle="#fff"; x.fillRect(0,0,W,n); x.drawImage(im,0,-y,W,H);
      const p=x.getImageData(0,0,W,n).data, g=new Uint8Array(W*n); for(let i=0;i<g.length;i++){ g[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11; if(g[i]<90) ink++; }
      if(typeof CompressionStream==="function") strips.push({n,f:"FlateDecode",cs:"DeviceGray",b:new Uint8Array(await new Response(new Blob([g]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer())});
      else strips.push({n,f:"DCTDecode",cs:"DeviceRGB",b:Uint8Array.from(atob(c.toDataURL("image/jpeg",.85).split(",")[1]),z=>z.charCodeAt(0))}); }
    if(ink<W*H*.01) throw new Error("empty bill");
    const pt=72/25.4, m=4*pt, pw=72*pt, k=pw/W, ph=H*k, enc=new TextEncoder(), parts=[], at=[]; let len=0; const put=b=>{ const u=typeof b==="string"?enc.encode(b):b; parts.push(u); len+=u.length; }, obj=(n,f)=>{ at[n]=len; put(n+" 0 obj\n"); f(); put("\nendobj\n"); };
    put("%PDF-1.4\n"); obj(1,()=>put("<</Type/Catalog/Pages 2 0 R>>")); obj(2,()=>put("<</Type/Pages/Kids[3 0 R]/Count 1>>"));
    obj(3,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${(pw+2*m).toFixed(2)} ${(ph+2*m).toFixed(2)}]/Contents 4 0 R/Resources<</XObject<<${strips.map((_,i)=>`/I${i} ${5+i} 0 R`).join("")}>>>>>>`));
    let y=ph+m; const draw=strips.map((s,i)=>{ y-=s.n*k; return `q ${pw.toFixed(3)} 0 0 ${(s.n*k).toFixed(3)} ${m.toFixed(3)} ${y.toFixed(3)} cm /I${i} Do Q`; }).join("\n");
    obj(4,()=>put(`<</Length ${draw.length}>>stream\n${draw}\nendstream`));
    strips.forEach((s,i)=>obj(5+i,()=>{ put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${s.n}/ColorSpace/${s.cs}/BitsPerComponent 8/Filter/${s.f}/Length ${s.b.length}>>stream\n`); put(s.b); put("\nendstream"); }));
    const x0=len; put(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(a=>String(a).padStart(10,"0")+" 00000 n \n").join("")}trailer<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`);
    return new File(parts,billName(o,".pdf"),{type:"application/pdf"});
}
/* message with a link to the same bill, straight to the customer's number */
function billWa(o){ const d=String(o.mobile||"").replace(/\D/g,"").slice(-10); if(d.length<10) return ""; const t=billRs(o.total), owe=billRs(billNum(o.total)-billNum(o.paid));
  return `https://wa.me/91${d}?text=${encodeURIComponent(`*A.R. Abi Traders*\n${o.name}, உங்க ஆர்டர் bill தயார்.\n\nBill No: ${o.num}\n${(o.items||[]).length} பொருட்கள்\n*Total: ₹${t.toLocaleString("en-IN",{maximumFractionDigits:0})}* (${{upi:"UPI",credit:"Credit"}[o.pay]||"Cash"})${o.pay==="credit"&&owe>0?`\n*பாக்கி (Balance): ₹${owe.toLocaleString("en-IN")}*`:""}\n\nBill பார்க்க இதை தொடுங்க:\n${billLink(o)}\n\nPhone: 95665 61558`)}`; }
function billSave(f){ const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
