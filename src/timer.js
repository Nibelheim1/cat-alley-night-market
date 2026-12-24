/* 小猫出巷 · 限时规则。只持久化局内剩余毫秒，暂停和退出后没有墙钟债务。 */
(function(root,build){
  if(typeof module==='object'&&module.exports)module.exports=build(require('./levels.js'));
  else root.AlleyTime=build(root.LaneBuilder)
})(typeof globalThis==='undefined'?window:globalThis,function(B){
  'use strict';
  function rules(number){
    const p=B.prop(number),n=p.number;
    // 前十巷沿用双店版预算，兼容旧局。以后每多一只约给 1.2 秒，铃铛另留
    // 约半秒思考时间。总预算以五秒为单位，最多三分钟，重抽棋盘不增加时间。
    if(n>=10){
      const extra=1.2*(p.size-63)+.5*p.bells;
      return {seconds:Math.min(180,150+5*Math.round(extra/5)),penalty:5}
    }
    const pressure=(B.bands[n-1]+B.bands[n])/2;
    const estimate=15+1.6*p.size+.20*pressure+.45*(p.doubles+2*p.triples)+.8*p.sleep;
    return {seconds:5*Math.ceil(estimate/5),penalty:n<=3?3:n<=7?4:5}
  }
  function ready(r){
    const max=1000*(rules(r.level.number).seconds+(r.snackUsed==='tea'?5:0));
    r.timeLeftMs=Number.isFinite(r.timeLeftMs)?Math.min(max,Math.max(0,r.timeLeftMs)):max;
    r.mistakes=Number.isInteger(r.mistakes)&&r.mistakes>=0?r.mistakes:0;
    return r
  }
  function show(ms){
    const s=Math.max(0,Math.ceil(ms/1000));
    return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
  }
  function make(render,expired){
    let round=null,mark=0,ticket=null;
    function stop(){
      clearTimeout(ticket);ticket=null;round=null
    }
    function schedule(){
      // 刷新回调只负责唤醒。按单调时钟的实耗时间结算，掉帧不会变相赠时。
      const r=round;
      ticket=setTimeout(()=>{if(r===round)sample()},Math.max(4,Math.ceil(r.timeLeftMs%1000||1000)))
    }
    function sample(freeze=false,miss=false){
      if(!round)return !miss;
      const r=round,now=performance.now();
      clearTimeout(ticket);ticket=null;
      if(r.status!=='playing'){stop();return false}
      const seconds=Math.ceil(r.timeLeftMs/1000);
      r.timeLeftMs=Math.max(0,r.timeLeftMs-Math.max(0,now-mark));mark=now;
      let cost=0;
      if(miss&&r.timeLeftMs>0){
        ++r.mistakes;
        cost=rules(r.level.number).penalty;
        r.timeLeftMs=Math.max(0,r.timeLeftMs-cost*1000)
      }
      if(!r.timeLeftMs){
        stop();r.status='lost';
        render(r,0,0);expired(r);
        return false
      }
      if(seconds!==Math.ceil(r.timeLeftMs/1000)||cost)render(r,seconds,cost);
      if(freeze)stop();else schedule();
      return true
    }
    function start(r){
      if(round===r||!r||r.status!=='playing')return;
      stop();ready(r);
      if(r.timeLeftMs===0){r.status='lost';expired(r);return}
      round=r;mark=performance.now();render(r,0,0);schedule()
    }
    return {start,stop,check:()=>sample(),freeze:()=>sample(true),miss:()=>sample(false,true)}
  }
  return {rules,ready,show,make};
});

