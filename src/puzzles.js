/* 小猫出巷 · 两条接客路线与有解提示。 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'),require('./levels.js'));
  else root.Alleys = factory(root.NightEngine,root.LaneBuilder);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E,B) {
  'use strict';
  const names=['奶白猫','橘猫','薄荷猫','桃粉猫','紫猫','水蓝猫','月牙黑猫','金盏猫','樱桃猫'];
  const first=c=>({kind:'first',colors:[c],text:'第一组接'+names[c]});
  const second=c=>({kind:'second',colors:[-1,c],text:'第二组接'+names[c]});
  const pair=(a,b)=>({kind:'sequence',colors:[a,b],text:a===b?'前两组都接'+names[a]:'先'+names[a]+'，再接'+names[b]});
  const book=[null];
  for(let n=1;n<=E.COUNT;n++){
    const {a,b}=B.prop(n);
    book.push(n===1||n===9?{}:n===6||(n>10&&n%5===2)?{tea:second(b),sweet:second(a)}:
      n===7||B.prop(n).repeat?{tea:{kind:'different',colors:[-1,-1],text:'前两组颜色不同'},sweet:pair(a,a)}:
      n===8||n===10||(n>10&&n%5!==1)?{tea:pair(a,b),sweet:pair(b,a)}:{tea:first(a),sweet:first(b)})
  }
  const level=B.generate;
  function entry(n,shop) {
    if (shop !== 'tea' && shop !== 'sweet') return null;
    return book[n] && book[n][shop] || null;
  }
  function order(n,shop) {
    const goal = entry(n,shop);
    return goal ? {text:goal.text, kind:goal.kind, colors:goal.colors.slice()} : null;
  }
  // 消除后该颜色在托盘中暂时归零。只读最早的两次成团，不另存计数，撤回、读档均可复原。
  function groupsOf(run) {
    const groups = [];
    for (let i=0; i<run.history.length && groups.length<2 && groups.length<run.matches; i++) {
      const prev=run.history[i], next=run.history[i+1] || run;
      if (next.matches===prev.matches) continue;
      const gone = prev.tray.find(t=>!next.tray.some(x=>x.color===t.color));
      if (gone) groups.push(gone.color);
    }
    return groups;
  }
  function evaluate(goal,groups) {
    if (!goal) return 'none';
    for (let i=0; i<groups.length && i<goal.colors.length; i++) {
      if (goal.colors[i]!==-1 && goal.colors[i]!==groups[i]) return 'miss';
    }
    if (groups.length<goal.colors.length) return 'open';
    if (goal.kind==='different' && groups[0]===groups[1]) return 'miss';
    return 'done';
  }
  function status(run,shop) {
    const goal=entry(run.level.number,shop);
    return goal ? evaluate(goal,groupsOf(run)) : 'none';
  }
  // 委托只约束前一到两组。找到短前缀后，用原版求解器验证余下整盘。
  function seekOrder(run,goal,groups,shop) {
    const deadline=Date.now()+42, seen=new Set();
    const preferred=shop==='sweet' ? run.level.alternate : run.level.solution;
    // 若尚未偏离可证的委托路线，不必穷举。
    const available=new Set(run.tiles.map(t=>t.id));
    if(preferred&&preferred.slice(0,run.moves).every(id=>!available.has(id))){
      const next=preferred[run.moves];
      if(next&&E.canMove(run,next))return {path:[next],limited:false};
    }
    let limited=false, count=0;
    function visit(state,colors) {
      if (state.status==='lost') return null;
      const match=evaluate(goal,colors);
      if (match==='miss') return null;
      if (++count>1800 || Date.now()>=deadline) { limited=true;return null; }
      const key=colors.join('')+'|'+state.tiles.map(t=>t.id).join('.');
      if (seen.has(key)) return null;
      seen.add(key);
      if (match==='done') {
        const rest=E.solve(state,{maxNodes:8000,maxMs:Math.max(1,deadline-Date.now())});
        if (rest.limited) limited=true;
        return rest.solved ? rest.path : null;
      }
      const nextColor=goal.colors[colors.length], choices=E.legalMoves(state);
      function priority(t) {
        const index=preferred.indexOf(t.id);
        if (index>=0) return 100-index;
        const inTray=state.tray.filter(x=>x.color===t.color).length;
        return (t.color===nextColor?10:0)+inTray;
      }
      choices.sort((a,b)=>priority(b)-priority(a));
      for (const t of choices) {
        if (Date.now()>=deadline || count>=1800) { limited=true;break; }
        const next={...state,tiles:state.tiles.slice(),tray:state.tray.slice(),history:[]};
        const move=E.move(next,t.id);
        if (!move.ok || move.lost) continue;
        const tail=visit(next,move.matched.length ? colors.concat(t.color):colors);
        if (tail) return [t.id,...tail];
      }
      return null;
    }
    const path=visit(run,groups);
    return {path,limited:!path && limited};
  }
  function hint(run,shop) {
    if (run.status!=='playing') return {id:null,proven:false,limited:false,reason:'not_playing'};
    const goal=entry(run.level.number,shop);
    let orderLimited=false;
    if (goal) {
      const groups=groupsOf(run);
      if (evaluate(goal,groups)==='open') {
        const result=seekOrder(run,goal,groups,shop);
        if (result.path && result.path.length) return {id:result.path[0],proven:true,limited:false,order:true};
        orderLimited=result.limited;
      }
    }
    const plain=E.solve(run,{maxNodes:20000,maxMs:45});
    return {id:plain.solved ? plain.path[0]||null:null,proven:plain.solved,limited:plain.limited,
      reason:plain.reason, order:false,orderLimited};
  }
  // 只报已证实的可解局面。若当前分支尚不能确定无解，不主动要求玩家回退。
  function rewind(run) {
    if (run.status==='won' || !run.history.length) return 0;
    const deadline=Date.now()+70;
    if (run.status==='playing') {
      const now=E.solve(run,{maxNodes:20000,maxMs:35});
      if (now.solved || now.limited || now.reason!=='no_solution') return 0;
    }
    for (let i=run.history.length-1; i>=0 && Date.now()<deadline; i--) {
      const before={...run,...run.history[i],history:run.history.slice(0,i)};
      const result=E.solve(before,{maxNodes:20000,maxMs:Math.max(1,deadline-Date.now())});
      if (result.solved) return run.history.length-i;
      if (result.limited) return 0;
    }
    return 0;
  }
  return {level,order,status,hint,rewind,groupsOf,names,title:B.title,config:B.prop};
});
