/* ============================================================ ADMIN: order bill
   One tap from the new-order alert, the orders list or the open order. It is also the packing
   list: the employee ticks each item while filling.
   Made for the shop's TVS RP 3200 Plus (80 mm paper, prints 72 mm wide, 203 dpi, black only):
   everything is solid black. Never give @page a size here: when it differs from the paper set in
   Windows, Chrome centres the bill on that paper and leaves blank space above and below. Without a
   size the bill starts at the top, and margin 0 leaves no room for Chrome's date and link lines.
   The printer feeds the unused part of the paper before the bill, so a short bill is stretched to the
   full page (100vh is the paper height when printing) and the free part holds a bigger QR code. Every bill has the QR code, also when there is no free part. */
const billSize=()=>BILL_SIZES[store.get("bill_printer","")]?store.get("bill_printer",""):"roll";
const isPrinted=n=>!!store.get("printed",{})[n];
function markPrinted(n){ const m=store.get("printed",{}); m[n]=Date.now(); const k=Object.keys(m); if(k.length>400) k.sort((a,b)=>m[a]-m[b]).slice(0,k.length-400).forEach(x=>delete m[x]); store.set("printed",m); }
function billBtn(o,cls){ const st=o.status||"received"; if(st==="cancelled") return ""; const sm=/ sm$/.test(cls||""), l=st==="received"?"Accept & print":isPrinted(o.num)?(sm?"Bill ✓":"Print again"):sm?"Bill":"Print bill";
  return `<button class="${cls||"nx bill"}" data-print-order="${o.num}" title="${isPrinted(o.num)?"Printed. Tap to print again":"Print bill"}">${window.icon("receipt")}<span>${l}</span></button>`; }
/* billHTML, the bill itself, is in bill-view.js: the staff page and bill.html use the same one */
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
    win.document.open(); win.document.write(billHTML(billOf(o),size)); win.document.close();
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
/* SEND THE BILL ON WHATSAPP. Phone: the photo goes to the share list. Computer: a website cannot attach a file in WhatsApp,
   so the picture is copied and the customer's chat opens; Ctrl+V puts it in. The message already has a link to the same bill. */
async function sendBill(num,btn){ const o0=currentOrders().find(x=>x.num===num); if(!o0||btn.disabled) return; const o=billOf(o0); btn.disabled=true;
  try{
    if(matchMedia("(pointer:coarse)").matches&&navigator.canShare){ const f=await billPhotos(o); if(navigator.canShare({files:f})){ try{ await navigator.share({files:f}); }catch(e){ if(e.name==="NotAllowedError") toast("Bill is ready. Tap again"); else if(e.name!=="AbortError") throw e; } return; } }
    const pic=await billSheet(o), wa=billWa(o); let copied=false; try{ await navigator.clipboard.write([new ClipboardItem({"image/png":pic})]); copied=true; }catch(e){ console.warn("[admin] copy bill",e); billSave(new File([pic],billName(o,".png"),{type:"image/png"})); }
    if(await confirmDialog(copied?"Bill picture is copied":"Bill picture is saved",(copied?"In the WhatsApp chat press Ctrl + V, then Enter.":"In the WhatsApp chat attach the picture from Downloads, then send.")+(wa?"":" This order has no phone number, so choose the chat yourself."),"Open WhatsApp")) window.open(wa||"https://web.whatsapp.com/","_blank","noopener");
  }catch(e){ console.warn("[admin] send bill",e); toast("Couldn't make the bill picture. Please try again",true); } finally{ btn.disabled=false; } }
document.addEventListener("click",e=>{ const b=e.target.closest("[data-wabill]"); if(b){ sendBill(b.dataset.wabill,b); closeOrderActionsMenu(); } });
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
