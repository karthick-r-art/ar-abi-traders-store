/* ============================================================ ADMIN: always the latest version
   A tab left open for days keeps running old code. This looks for a newer version every 3 minutes, when the
   tab is opened again and just before a bill is printed, and loads it when nobody is in the middle of something. */
const UPD_FILES=["/admin.html","/assets/js/admin-bill.js","/assets/js/bill-view.js","/assets/js/admin-edit.js","/assets/js/admin-credit.js","/assets/js/admin-plus.js","/assets/js/admin-staff.js","/assets/js/admin-update.js","/assets/js/admin-photo.js","/assets/js/photos.js","/assets/js/data.js"];
const updTag=u=>{ const c=new AbortController(), t=setTimeout(()=>c.abort(),2500);
  return fetch(u,{method:"HEAD",cache:"no-store",signal:c.signal}).then(r=>r.ok?(r.headers.get("etag")||r.headers.get("last-modified")||"").replace(/^W\//,""):"").catch(()=>"").finally(()=>clearTimeout(t)); };
const updStart=Promise.all(UPD_FILES.map(updTag));
const updSS={get(k){ try{ return sessionStorage.getItem(k); }catch(e){ return null; } },set(k,v){ try{ sessionStorage.setItem(k,v); return true; }catch(e){ return false; } },del(k){ try{ sessionStorage.removeItem(k); }catch(e){} }};
async function updReady(){ // true when the site has newer code than this tab
  if(Date.now()-(+updSS.get("arabi_upd")||0)<120000) return false;            // never reload again and again
  const a=await updStart, b=await Promise.all(UPD_FILES.map(updTag)); return a.some((x,i)=>x&&b[i]&&x!==b[i]);
}
const updGo=()=>{ const p=document.querySelector(".page-section.active"); updSS.set("arabi_page",p?p.dataset.page:""); return updSS.set("arabi_upd",Date.now())&&(location.reload(),true); };
const updIdle=()=>{ const f=document.activeElement; return !(f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName))&&!document.querySelector(".confirm-overlay.show,.order-drawer.show,.order-drawer.open,#orderAlert.show")&&!billBusy&&!phNow&&!phJobs.length; };
async function updCheck(){ if(document.hidden||!updIdle()) return; if(await updReady()&&updIdle()) updGo(); }
setInterval(updCheck,180000); document.addEventListener("visibilitychange",()=>setTimeout(updCheck,400)); addEventListener("focus",()=>setTimeout(updCheck,400));
/* a bill asked for just before the update is printed right after it */
(()=>{ const num=updSS.get("arabi_print"); if(!num) return; updSS.del("arabi_print"); let n=0;
  const t=setInterval(()=>{ if(++n>80) return clearInterval(t); if(!currentOrders().some(o=>o.num===num)||$("#loginOverlay").style.display!=="none") return; clearInterval(t); printBill(num); },250); })();
(()=>{ const p=updSS.get("arabi_page"); updSS.del("arabi_page"); if(p&&p!=="dash"&&typeof PAGE_META==="object"&&PAGE_META[p]) showPage(p); })();   // back to the same page
