
/* H5 包没有原生宿主依赖。WebView 未暴露某项能力时保留浏览器行为。 */
(function(root){
  'use strict';
  const doc=document, html=doc.documentElement;
  let away=doc.hidden, lean=false, host=null;
  function quality(low){
    lean=!!low;
    html.classList.toggle('lean',lean);
  }
  const mem=navigator.deviceMemory, cores=navigator.hardwareConcurrency;
  quality((mem>0&&mem<=2)||(cores>0&&cores<=2));
  function metrics(){
    if(!host)return;
    try {
      const win=host.getWindowInfo?.();
      if(!win?.safeArea)return;
      const offset=Number(win.screenTop)||0;
      const top=win.safeArea.top-offset,bottom=(win.windowHeight||innerHeight)+offset-win.safeArea.bottom;
      function inset(name,n){
        html.style.setProperty(name,Math.ceil(Number.isFinite(n)&&n>=0&&n<=innerHeight*.2?n:0)+'px');
      }
      inset('--tap-top',top);inset('--tap-bottom',bottom);
    } catch(_){}
  }
  function watch(notify,resize){
    let page=false,frozen=false,covered=false,raf=0;
    function refresh(){
      const value=!!(doc.hidden||page||frozen||covered);
      if(away===value)return;
      away=value;notify(value);
      if(!value)queueFit();
    }
    function queueFit(){
      if(raf||away)return;
      raf=requestAnimationFrame(()=>{raf=0;metrics();resize()});
    }
    function bind(){
      if(host||!root.tap)return;
      host=root.tap;
      html.classList.add('tap-host');
      metrics();
      if(typeof host.onHide==='function'&&typeof host.onShow==='function'){
        try {
          host.onShow(()=>{covered=false;refresh()});
          host.onHide(()=>{covered=true;refresh()});
        }catch(_){}
      }
      try {
        const apply=info=>{
          const level=info?.benchmarkLevel;
          if(Number.isFinite(level)&&level>=0)quality(level<15);
        };
        const info=host.getDeviceBenchmarkInfo?.({success:apply,fail:()=>{}});
        if(typeof info?.then==='function')info.then(apply,()=>{});
        else apply(info);
      }catch(_){}
      queueFit();
    }
    root.addEventListener('pagehide',()=>{page=true;refresh()});
    root.addEventListener('pageshow',()=>{page=false;bind();refresh()});
    doc.addEventListener('visibilitychange',refresh);
    doc.addEventListener('freeze',()=>{frozen=true;refresh()});
    doc.addEventListener('resume',()=>{frozen=false;refresh()});
    root.addEventListener('resize',queueFit);
    if(root.ResizeObserver)new ResizeObserver(queueFit).observe(doc.getElementById('game'));
    bind();
    if(away)notify(true);
  }

  // 仅等当前局能用到的棋子与方向参照背景。CSS 和 Image 共享同一个资源地址。
  function boardArt(r){
    if(html.hasAttribute('data-inline'))return null;
    const names=new Set(['square','badges','cats']);
    for(const t of r.level.tiles){
      if(t.color>=5)names.add('kittens');
      if(t.bend)names.add('corners');
      else if(t.len===2)names.add(t.dir==='N'||t.dir==='S'?'standing':'lying');
    }
    return Promise.all(Array.from(names,name=>{
      const image=new Image();
      image.decoding='async';
      const ready=new Promise((resolve,reject)=>{
        image.onload=resolve;image.onerror=reject;
        image.src='assets/'+name+'.webp';
      });
      return ready.then(()=>image.decode?image.decode():undefined);
    }));
  }
  root.AlleyRuntime={watch,boardArt,get away(){return away},get lean(){return lean}};
})(window);
