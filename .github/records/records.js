'use strict';
const $=id=>document.getElementById(id);
const {read,put,get,valid,endpoint,allowed}=window.visitStore;
const hour=3600000,day=24*hour;
let site=false, stats=null, page=0, rows=[], timer, generation=0, sessionKey='', synced='';
const when=t=>new Date(t+8*hour).toISOString().slice(0,16).replace('T',' ');
const label=p=>p?decodeURIComponent(p.slice(6)):'网页集首页';
const match=r=>[r.name,label(r.p)].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase());
const make=(tag,cls='',text='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
function toast(s){$('msg').textContent=s;$('msg').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('msg').hidden=true,2600)}
function update(k,v){
  if(!put(k,v)){alert('无法保存，请检查浏览器的本地存储权限。');return false}
  render();return true;
}
function mode(isSite){
  site=isSite;page=0;$('search').value='';
  $('mine').setAttribute('aria-pressed',!site);
  $('all').setAttribute('aria-pressed',site);
  $('sub').textContent=site?'按网页和时间汇总访问量，包含重复打开':'查看这台设备上打开过的网页';
  $('heading').textContent=site?'网页排行':'最近浏览';
  $('search').placeholder=site?'搜索文件名':'搜索标题或文件名';
  render();
}
function render(){
  const locked=site && !stats;
  $('notice').hidden=site || get('local')==='yes';
  $('refresh').hidden=!site||!stats;
  $('locked').hidden=!locked;$('data').hidden=!!locked;$('exit').hidden=!site||!stats;
  $('note').textContent=site?'按北京时间汇总 · 访问次数不等于独立人数'+(stats?' · 更新于 '+synced:''):'北京时间 · 历史仅保存在当前浏览器';
  if(locked){
    $('auth').hidden=!endpoint;
    $('locktitle').textContent=endpoint?'管理员查看':'全站统计尚未接通';
    $('reason').textContent=endpoint?'请输入统计口令，关闭页面后需重新验证。':'等待连接统计服务。个人历史可以正常使用。';
    return;
  }
  const span=Number($('period').value),step=span===1?hour:day;
  const start=Math.floor((Date.now()+8*hour)/day)*day-8*hour-(span-1)*day;
  const bins=new Array(span===1?24:span).fill(0);
  rows=(site?stats:read().map((r,i)=>({...r,i,n:1}))).filter(r=>r.t>=start && r.t<start+span*day && match(r));
  const ranks=new Map(),days=new Set();
  for(const r of rows){
    const j=Math.floor((r.t-start)/step);
    bins[j]+=r.n;days.add(when(r.t).slice(0,10));
    const rank=ranks.get(r.p)||{p:r.p,n:0,t:0};
    rank.n+=r.n;rank.t=Math.max(rank.t,r.t);ranks.set(r.p,rank);
  }
  $('total').textContent=bins.reduce((a,b)=>a+b,0).toLocaleString();
  $('distinct').textContent=ranks.size;$('active').textContent=days.size;
  const max=Math.max(1,...bins);
  $('graph').replaceChildren();
  bins.forEach((value,i)=>{
    const stamp=when(start+i*step);
    const x=span===1?stamp.slice(11,13):stamp.slice(5,10).replace('-','/');
    const bar=make('div','bar'),col=make('i');
    col.style.height=value/max*82+'%';
    if(!value)col.style.background='#d3e3d9';
    bar.dataset.tip=(span===1?x+':00':x)+' · '+value+' 次';
    bar.setAttribute('aria-label',bar.dataset.tip);bar.tabIndex=0;
    bar.append(col);
    if(i%Math.ceil(bins.length/7)===0)bar.append(make('em','',x));
    if(span===7 && value){const b=make('b','',value);b.style.bottom=value/max*82+'%';bar.append(b)}
    $('graph').append(bar);
  });
  const list=site?[...ranks.values()].sort((a,b)=>b.n-a.n || b.t-a.t):rows;
  $('list').replaceChildren();
  page=Math.min(page,Math.max(0,Math.ceil(list.length/12)-1));
  for(const r of list.slice(page*12,page*12+12)){
    const article=make('article','line'),left=make('div','row'),file=make('div','file'),desc=make('div','desc'),right=make('div','row right');
    file.innerHTML='<svg><use href="#file"/></svg>';
    const link=make('a','',site?label(r.p):r.name||label(r.p));
    link.href='./'+r.p;link.target='_blank';link.rel='noopener noreferrer';
    desc.append(link,make('small','',site?'最近访问 '+when(r.t).slice(0,13)+' 时':label(r.p)));
    left.append(file,desc);
    if(site)right.append(make('strong','',r.n.toLocaleString()+' 次'));
    else{
      right.append(make('small','',when(r.t).slice(5)));
      const btn=make('button');btn.innerHTML='<svg><use href="#trash"/></svg>';
      btn.title='删除此条历史';btn.setAttribute('aria-label','删除 '+label(r.p));
      btn.onclick=()=>{
        const all=read(),index=all.findIndex(x=>x.t===r.t&&x.p===r.p);
        if(index>=0 && confirm('删除这条浏览记录？')){all.splice(index,1);update('history',JSON.stringify(all))}
      };
      right.append(btn);
    }
    article.append(left,right);$('list').append(article);
  }
  $('footer').hidden=$('save').disabled=!list.length;$('empty').hidden=!!list.length;
  $('none').textContent=$('search').value?'没有匹配的网页':'这段时间暂无记录';
  $('hint').textContent=$('search').value?'请换个关键词或扩大时间范围。':site?'收到访问数据后将在这里显示。':get('local')==='yes'?'回到网页集，打开任意网页即可开始记录。':'开启本机历史后，这里会列出你浏览过的网页。';
  $('browse').hidden=site||get('local')!=='yes'||!!$('search').value;
  $('count').textContent='共 '+list.length+(site?' 个网页':' 条记录')+' · 第 '+(page+1)+' 页';
  $('prev').disabled=page===0;$('next').disabled=page*12+12>=list.length;
}
$('mine').onclick=()=>mode(false);$('all').onclick=()=>mode(true);
$('period').onchange=$('search').oninput=()=>{page=0;render()};
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};
$('enable').onclick=()=>{if(update('local','yes'))toast('已开启本机历史')};
$('set').onclick=()=>{
  $('local').checked=get('local')==='yes';
  $('remote').checked=!!endpoint && allowed();
  $('remote').disabled=!endpoint || navigator.doNotTrack==='1'||!!navigator.globalPrivacyControl;
  $('privacy').textContent=!endpoint?'统计服务尚未接通，目前不会发送浏览数据。':
    '按小时累计网页浏览次数。仅向统计服务发送网页路径，不含查询参数、标题和本机历史。浏览器的禁止跟踪设置优先。';
  $('options').showModal();
};
$('local').onchange=e=>{if(!update('local',e.target.checked?'yes':'no'))e.target.checked=!e.target.checked};
$('remote').onchange=e=>{if(!update('skip',e.target.checked?'no':'yes'))e.target.checked=!e.target.checked};
$('clear').onclick=()=>{
  if(confirm('确定清空当前浏览器内本网页集的全部历史？此操作无法撤销。') && update('history','[]')){
    $('options').close();toast('本机历史已清空')
  }
};
$('close').onclick=$('done').onclick=()=>$('options').close();
$('auth').onsubmit=async e=>{
  e.preventDefault();
  if(!endpoint)return;
  const ticket=++generation;
  $('reason').textContent='正在读取统计…';
  $('refresh').disabled=true;
  try{
    const key=($('key').value||sessionKey).trim();$('key').value='';
    const res=await fetch(endpoint+'/report',{method:'POST',body:key,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(18000)});
    if(!res.ok)throw Error(res.status===403?'口令不正确。':'统计服务暂不可用。');
    const data=await res.json();
    if(ticket!==generation)return;
    stats=data.filter(r=>valid(r.p)&&Number.isSafeInteger(r.n)&&r.n>0&&Number.isSafeInteger(r.t)&&r.t>0&&r.t<9e12);
    sessionKey=key;synced=when(Date.now()).slice(11);
    render();
  }catch(e){
    if(ticket!==generation)return;
    $('reason').textContent=e.message==='口令不正确。'?e.message:'无法获取统计，请检查网络或稍后重试。';
    if(stats)toast('刷新失败，当前显示上次结果');
  }finally{if(ticket===generation)$('refresh').disabled=false}
};
$('refresh').onclick=e=>$('auth').onsubmit(e);
function lock(){
  generation++;stats=null;sessionKey='';synced='';rows=[];$('key').value='';
  if(site){
    $('list').replaceChildren();$('graph').replaceChildren();
    for(const id of ['total','distinct','active','count'])$(id).textContent='';
    mode(true);
  }
}
$('exit').onclick=lock;
$('save').onclick=()=>{
  const csvCell=v=>'"'+String(v).replace(/^[\s]*[=+@\-\t\r]/,m=>"'"+m).replaceAll('"','""')+'"';
  const table=[['北京时间',site?'网页':'标题','路径','浏览次数'],...rows.map(r=>[when(r.t),site?label(r.p):r.name,r.p||'index.html',r.n])];
  const link=make('a');link.download=(site?'全站统计':'我的历史')+'-'+when(Date.now()).slice(0,10)+'.csv';
  link.href=URL.createObjectURL(new Blob(['\ufeff'+table.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
};
window.addEventListener('storage',()=>{if(!site)render()});
window.addEventListener('pageshow',()=>{if(!site)render()});
window.addEventListener('pagehide',lock);
mode(location.hash==='#stats');
if(location.hash==='#settings')$('set').click();
