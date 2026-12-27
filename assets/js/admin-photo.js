/* ============================================================ ADMIN: Photos page
   One photo for all packs of the same product (strip, case, bundle, sizes). The camera stays open, the picture is
   cleaned to a white background when it was taken on plain paper, and uploads run while the next one is taken. */
const PH_WORD=/\b(CASE|KATTU|KATU|KATT|SARAM|SAR|PCS|PC|BOX|BAG|PKT|PACKET|PKTS|BOT|POUCH|CAS|ATA|ATAI)\b/g;
function phKey(p){
  let n=String(p.led||p.name).toUpperCase().replace(/₹\s*\d+(\.\d+)?/g," ").replace(/\[[^\]]*\]?|\([^)]*\)?/g," ").replace(/\bRS\.?\s*\d+(\.\d+)?|\b\d+(\.\d+)?\s*RS\b/g," ")
    .replace(/\b\d+([.\/]\d+)?\s*(KGS?|GMS?|G|ML|LTRS?|LTR|LITRE|L|PCS?)\b/g," ").replace(/\b1\/[24]\b/g," ").replace(PH_WORD," ").replace(/\b(STRIP|BUNDLE|CASE OF|PACK)\b/g," ").replace(/[^A-Z0-9&]+/g," ").trim();
  if(n.length<2) n=String(p.name).toUpperCase(); return p.cat+"|"+n; }
const phHas=p=>!!(val(p,"photo")||p.lib), phOk=p=>avail(p)&&p.cat!=="Tobacco & Pan";
let phCat="", phQ="", phSkip=new Set(), phJobs=[], phRun=0, phFail=0, phNow=null, phStream=null, phSaved=0;
function phGroups(){
  const m=new Map(); P.filter(phOk).forEach(p=>{ const k=phKey(p); if(!m.has(k)) m.set(k,[]); m.get(k).push(p); });
  const wait=new Set(phJobs.flatMap(j=>j.ids)); const out=[];
  m.forEach((all,k)=>{ const need=all.filter(p=>!phHas(p)&&!wait.has(p.id)); if(need.length) out.push({k,need,cat:all[0].cat,name:need.slice().sort((a,b)=>a.name.length-b.name.length)[0].name}); });
  const ord=[...new Set(out.map(g=>g.cat))]; return out.sort((a,b)=>ord.indexOf(a.cat)-ord.indexOf(b.cat)||b.need.length-a.need.length||a.name.localeCompare(b.name));
}
const phList=()=>{ const q=phQ.toLowerCase(); return phGroups().filter(g=>(!phCat||g.cat===phCat)&&(!q||g.need.some(p=>p.name.toLowerCase().includes(q)||(p.ta||"").includes(phQ)))); };
function photoPage(){
  const all=P.filter(phOk), done=all.filter(phHas).length, gs=phGroups(), cats=[...new Set(gs.map(g=>g.cat))], list=phList();
  if($("#phQ")&&document.activeElement===$("#phQ")){ $("#phList").innerHTML=phCards(list); return; }
  $("#photoRoot").innerHTML=`<div class="panel ph-top"><div class="ph-bar"><i style="width:${Math.round(done/all.length*100)}%"></i></div>
    <p><b>${done.toLocaleString("en-IN")}</b> of ${all.length.toLocaleString("en-IN")} products have a photo. <b>${gs.length.toLocaleString("en-IN")}</b> photos will finish the rest, because one photo covers all packs of the same product.</p>
    <button class="btn btn-primary ph-go" data-ph-start ${list.length?"":"disabled"}>${window.icon("camera")||""}<span>Start taking photos</span></button>
    <p class="sub">Place the product on a plain white paper near a window. The background becomes clean white by itself.</p><p class="ph-q" id="phState"></p></div>
  <div class="otabs">${[["","All"],...cats.map(c=>[c,c])].map(([k,l])=>`<button class="otab${phCat===k?" on":""}" data-ph-cat="${k}" style="--c:#0E7A54">${l}</button>`).join("")}</div>
  <input class="ph-search" id="phQ" type="search" placeholder="Search a product" value="${phQ.replace(/"/g,"&quot;")}" aria-label="Search a product">
  <div id="phList" class="ph-list">${phCards(list)}</div>`;
  phState();
}
const phCards=l=>l.length?l.slice(0,60).map(g=>`<button class="ph-card" data-ph-one="${g.k.replace(/"/g,"&quot;")}"><span class="im">${window.packFor?window.packFor(g.need[0]):""}</span><b>${g.name}</b><small>${g.need.length>1?`${g.need.length} packs, one photo`:g.need[0].unit||""}</small></button>`).join("")+(l.length>60?`<p class="no-orders">${l.length-60} more. They come as you take photos.</p>`:""):`<p class="no-orders">Nothing left here. All these products have a photo.</p>`;
function phState(){ const t=phFail?`${phFail} photo${phFail>1?"s":""} not uploaded yet. <button class="btn btn-ghost" data-ph-retry>Try again</button>`:phJobs.length?`Uploading ${phJobs.length} photo${phJobs.length>1?"s":""}…`:phSaved?`All photos uploaded. ${phSaved} product${phSaved>1?"s":""} updated just now.`:"";
  ["#phState","#phCamState"].forEach(x=>{ const e=$(x); if(e) e.innerHTML=t; }); }

/* ---- picture: even out the light, turn plain paper white, crop close to the product */
function phClean(src){
  const M=900, k=Math.min(1,M/Math.max(src.width,src.height)), w=Math.round(src.width*k), h=Math.round(src.height*k), c=document.createElement("canvas"); c.width=w; c.height=h;
  const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(src,0,0,w,h);
  const plain=()=>{ const o=document.createElement("canvas"), s=Math.min(w,h); o.width=o.height=Math.min(800,s); o.getContext("2d").drawImage(c,(w-s)/2,(h-s)/2,s,s,0,0,o.width,o.height); return o; };
  const im=x.getImageData(0,0,w,h), d=im.data, b=Math.max(4,Math.round(Math.min(w,h)*.03)), R=[],G=[],B=[];
  for(let y=0;y<h;y+=2) for(let i=0;i<w;i+=2) if(y<b||y>=h-b||i<b||i>=w-b){ const p=(y*w+i)*4; R.push(d[p]); G.push(d[p+1]); B.push(d[p+2]); }
  const med=a=>a.slice().sort((m,n)=>m-n)[a.length>>1], r=med(R), g=med(G), u=med(B), lum=(r+g+u)/3;
  let near=0; for(let i=0;i<R.length;i++) if(Math.abs(R[i]-r)+Math.abs(G[i]-g)+Math.abs(B[i]-u)<100) near++;
  if(lum<100||Math.max(r,g,u)-Math.min(r,g,u)>55||near/R.length<.7) return {canvas:plain(),clean:false};   // not on plain paper: keep the photo as it is
  const f=[246/r,246/g,246/u]; for(let p=0;p<d.length;p+=4){ d[p]=Math.min(255,d[p]*f[0]); d[p+1]=Math.min(255,d[p+1]*f[1]); d[p+2]=Math.min(255,d[p+2]*f[2]); }
  const bg=new Uint8Array(w*h), st=[], ok=i=>{ const p=i*4, a=d[p], e=d[p+1], o=d[p+2], lo=Math.min(a,e,o); return lo>172&&Math.max(a,e,o)-lo<34; };
  const push=i=>{ if(!bg[i]&&ok(i)){ bg[i]=1; st.push(i); } };
  for(let i=0;i<w;i++){ push(i); push((h-1)*w+i); } for(let y=0;y<h;y++){ push(y*w); push(y*w+w-1); }
  while(st.length){ const i=st.pop(), q=i%w; if(q) push(i-1); if(q<w-1) push(i+1); if(i>=w) push(i-w); if(i<w*(h-1)) push(i+w); }
  const cx=new Uint32Array(w), cy=new Uint32Array(h); let n=0;
  for(let i=0;i<bg.length;i++) if(bg[i]){ const p=i*4; d[p]=d[p+1]=d[p+2]=255; } else { cx[i%w]++; cy[i/w|0]++; n++; }
  if(n<w*h*.03||n>w*h*.97) return {canvas:plain(),clean:false};
  x.putImageData(im,0,0);
  const edge=(a,min)=>{ let i=0,j=a.length-1; while(i<j&&a[i]<min) i++; while(j>i&&a[j]<min) j--; return [i,j]; }, [x0,x1]=edge(cx,h*.012), [y0,y1]=edge(cy,w*.012), bw=x1-x0+1, bh=y1-y0+1, side=Math.max(bw,bh)*1.1;
  const o=document.createElement("canvas"), S=Math.min(800,Math.max(400,Math.round(side))); o.width=o.height=S; const z=o.getContext("2d"), t=S/side; z.fillStyle="#fff"; z.fillRect(0,0,S,S); z.imageSmoothingQuality="high";
  z.drawImage(c,x0,y0,bw,bh,(S-bw*t)/2,(S-bh*t)/2,bw*t,bh*t); return {canvas:o,clean:true,plain};
}

/* ---- camera */
async function phOpen(g){
  if(!g) return phClose(); phNow={g}; const el=$("#phCam"); el.hidden=false; document.body.style.overflow="hidden";
  el.innerHTML=`<div class="ph-h"><button class="ph-x" data-ph-close aria-label="Close">✕</button><div><b>${g.name}</b><small>${g.need.length>1?`${g.need.length} packs, one photo`:g.cat}</small></div><button class="ph-s" data-ph-skip>Skip</button></div>
  <div class="ph-v"><video id="phVid" playsinline muted autoplay></video><i class="ph-f"></i><p id="phMsg"></p></div>
  <div class="ph-b"><label class="ph-t">Gallery<input type="file" accept="image/*" id="phFile" hidden></label><button class="ph-sh" data-ph-shoot aria-label="Take photo"></button><span class="ph-t"></span></div><p class="ph-q" id="phCamState"></p>`;
  $("#phFile").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ phReview(await createImageBitmap(f,{imageOrientation:"from-image"})); }catch(x){ toast("This photo could not be opened. Please try another one.",true); } };
  phState();
  try{ if(!phStream||!phStream.active) phStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1440}},audio:false});
    if(el.hidden) return phStop(); const v=$("#phVid"); if(v){ v.srcObject=phStream; await v.play().catch(()=>{}); } }
  catch(x){ const m=$("#phMsg"); if(m) m.innerHTML=`The camera is not open. Allow the camera for this site, or use <b>Gallery</b>.`; const s=$("[data-ph-shoot]"); if(s) s.disabled=true; }
}
function phStop(){ if(phStream){ phStream.getTracks().forEach(t=>t.stop()); phStream=null; } }
function phClose(){ phStop(); phNow=null; $("#phCam").hidden=true; $("#phCam").innerHTML=""; document.body.style.overflow=""; photoPage(); }
const phNextG=()=>{ const l=phList(); return l.find(g=>!phSkip.has(g.k))||null; };
function phShoot(){ const v=$("#phVid"); if(!v||!v.videoWidth) return; const s=Math.min(v.videoWidth,v.videoHeight), c=document.createElement("canvas"); c.width=c.height=s; c.getContext("2d").drawImage(v,(v.videoWidth-s)/2,(v.videoHeight-s)/2,s,s,0,0,s,s); phReview(c); }
function phReview(src){
  const r=phClean(src), g=phNow.g; phNow.r=r; phNow.use=r.canvas;
  $("#phCam").innerHTML=`<div class="ph-h"><button class="ph-x" data-ph-close aria-label="Close">✕</button><div><b>${g.name}</b><small>Check the photo</small></div></div>
  <div class="ph-r"><div class="ph-im" id="phIm"></div>${r.clean?`<label class="ph-c"><input type="checkbox" id="phWhite" checked> White background</label>`:`<p class="ph-c">Background kept. Use a white paper for a cleaner photo.</p>`}
  ${g.need.length>1?`<fieldset><legend>Use this photo for. Untick any pack that looks different</legend>${g.need.map(p=>`<label><input type="checkbox" value="${p.id}" checked> ${p.name}${p.unit?` <small>${p.unit}</small>`:""}</label>`).join("")}</fieldset>`:""}</div>
  <div class="ph-b two"><button class="btn btn-ghost" data-ph-again>Take again</button><button class="btn btn-primary" data-ph-save>Save, next product</button></div><p class="ph-q" id="phCamState"></p>`;
  $("#phIm").append(r.canvas); phState();
  if(r.clean) $("#phWhite").onchange=e=>{ phNow.use=e.target.checked?r.canvas:(r.p=r.p||r.plain()); $("#phIm").replaceChildren(phNow.use); };
}
function phSave(btn){
  const g=phNow.g, ids=g.need.length>1?[...document.querySelectorAll("#phCam fieldset input:checked")].map(i=>g.need.find(p=>String(p.id)===i.value).id):[g.need[0].id];
  if(!ids.length){ toast("Tick at least one product",true); return; } btn.disabled=true;
  phNow.use.toBlob(b=>{ phJobs.push({ids,b,try:0}); phWork(); const n=phNextG(); n?phOpen(n):(phClose(),toast("Done. No more products here")); },"image/jpeg",.86);
}
async function phWork(){   // two uploads at a time; each is tried 3 times
  phState(); while(phRun<2){ const j=phJobs.find(x=>!x.on&&!x.bad); if(!j) break; j.on=true; phRun++;
    (async()=>{ try{
        if(!j.url){ const fd=new FormData(); fd.append("file",j.b,`${j.ids[0]}.jpg`); fd.append("upload_preset",CLOUDINARY_CONFIG.uploadPreset);
          const r=await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,{method:"POST",body:fd}); if(!r.ok) throw new Error("upload "+r.status); j.url=(await r.json()).secure_url; }
        const now=Date.now(); while(j.ids.length){ await pushOverride(j.ids[0],{photo:j.url,updatedAt:now}); j.ids.shift(); phSaved++; }
        phJobs.splice(phJobs.indexOf(j),1);
      }catch(e){ console.warn("[admin] photo",e); if(++j.try>=3){ j.bad=true; phFail++; } else await new Promise(r=>setTimeout(r,2500*j.try)); }
      j.on=false; phRun--; phWork(); if(!phNow&&!phJobs.length&&document.querySelector('.page-section.active[data-page="photos"]')) photoPage(); })(); }
}
addEventListener("beforeunload",e=>{ if(phJobs.length){ e.preventDefault(); e.returnValue=""; } });
document.addEventListener("visibilitychange",()=>{ if(document.hidden) phStop(); else if($("#phVid")&&phNow) phOpen(phNow.g); });
document.addEventListener("click",e=>{ const t=s=>e.target.closest(s); let b;
  if(b=t("[data-ph-start]")){ phSkip.clear(); phOpen(phNextG()); }
  else if(b=t("[data-ph-cat]")){ phCat=b.dataset.phCat; photoPage(); }
  else if(b=t("[data-ph-one]")) phOpen(phList().find(g=>g.k===b.dataset.phOne));
  else if(t("[data-ph-close]")) phClose();
  else if(t("[data-ph-skip]")){ phSkip.add(phNow.g.k); const n=phNextG(); n?phOpen(n):phClose(); }
  else if(t("[data-ph-shoot]")) phShoot();
  else if(t("[data-ph-again]")) phOpen(phNow.g);
  else if(b=t("[data-ph-save]")) phSave(b);
  else if(t("[data-ph-retry]")){ phJobs.forEach(j=>{ j.bad=false; j.try=0; }); phFail=0; phWork(); } });
document.addEventListener("input",e=>{ if(e.target.id==="phQ"){ phQ=e.target.value.trim(); $("#phList").innerHTML=phCards(phList()); } });
