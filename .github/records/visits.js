(() => {
  'use strict';
  if (window.top !== window.self || !location.pathname.startsWith('/ai-html/')) return;
  const prefix = 'ai-html:v1:';
  const get = k => { try {return localStorage.getItem(prefix+k)} catch {return null} };
  const put = (k,v) => {try {localStorage.setItem(prefix+k,v); return true} catch {return false}};
  const valid = p => {
    if(p==='') return true;
    if(typeof p!=='string' || !/^pages\/.+\.html?$/i.test(p)) return false;
    try {return p.split('/').every(s=>{
      const part=decodeURIComponent(s);
      return s && encodeURIComponent(part)===s && !/^\.{1,2}$|[\\/\x00-\x1f]/.test(part);
    })}
    catch {return false}
  };
  const read = () => {
    try {return JSON.parse(get('history')||'[]').filter(r=>r && valid(r.p) && Number.isSafeInteger(r.t) && r.t>0 && r.t<9e12 && typeof r.name==='string').slice(0,2000)}
    catch {return []}
  };
  const endpoint = 'https://ai-html-metrics.huaping-woo.workers.dev';
  const allowed = () => get('skip')!=='yes' && navigator.doNotTrack!=='1' && !navigator.globalPrivacyControl;
  if(location.pathname==='/ai-html/records.html'){
    window.visitStore={get,put,read,valid,endpoint,allowed};
    return;
  }
  function record(){
    let p=location.pathname.slice('/ai-html/'.length);
    if(p==='index.html') p='';
    if(p.endsWith('/')) p+='index.html';
    try {p=p.split('/').map(s=>encodeURIComponent(decodeURIComponent(s))).join('/')} catch {return}
    if(!valid(p)) return;
    if(get('local')==='yes'){
      const name=(document.title || decodeURIComponent(p.split('/').pop()) || 'HTML 网页集').slice(0,140);
      put('history',JSON.stringify([{p,name,t:Date.now()},...read()].slice(0,2000)));
    }
    if(endpoint && allowed()){
      fetch(endpoint+'/hit',{method:'POST',body:p||'index.html',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
    }
  }
  if(document.prerendering) document.addEventListener('prerenderingchange',record,{once:true});
  else record();
  window.addEventListener('pageshow',e=>{if(e.persisted) record()});
})();
