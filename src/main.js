(function(){
'use strict';

  const E=window.NightEngine, A=window.Alleys, S=window.Street, M=window.Melody;
  const $=(q,p=document)=>p.querySelector(q), all=(q,p=document)=>[...p.querySelectorAll(q)];
  const game=$('#game'), screen=$('#screen'), overlay=$('#overlay'), fx=$('#fx'), snack=$('#toast');

  const runtime=window.AlleyRuntime;
  const P=window.PetArt,ad=window.SeatReward,MAX=E.COUNT,chapterSize=E.CHAPTER_SIZE;
  const m=location.protocol==='file:'?/^#try=(\d{1,3})$/.exec(location.hash):null;
  const chooseTrial=location.protocol==='file:'&&location.hash==='#select';
  let trial=chooseTrial?1:m&&Number(m[1])>=1&&Number(m[1])<=MAX?Number(m[1]):0;
  const d=trial?S.fresh():S.load(),ids=S.ids,foods=['tea','sweet'];
  const shops={tea:'月亮茶铺',sweet:'团子甜屋',fish:'小鱼烧铺',flower:'花信小筑',bakery:'麦香面包',star:'摘星灯坊'};
  const districts=['月亮桥','莲花渡','星河湾'];
  const shopStories={tea:'薄荷喝上了第一杯月光茶！',sweet:'汤圆吃上了第一串团子！',fish:'刚出炉的小鱼烧，尾巴最脆！',flower:'第一束芍药，送给守桥的小猫。',bakery:'面包还烫着，橘猫先闻了三遍！',star:'小黑举起星灯，水面也亮了！'};
  const catNames=['汤圆','橘子','薄荷','阿浪','芍药','麦麦','星墨','小鲤','叶舟','金桔','铃子','月白'],colors=A.names;
  const catWords=[
    ['每天第一盏灯，都要我们一起点。','桥上那只橘猫，又在偷看啦。','三只同色，正好一桌。'],
    ['我说只吃一口……一大口！','一串三颗团子，刚刚好。','这次给你留了最后一颗。'],
    ['头顶这片小叶子，也能泡茶吗？','我给你留了靠窗的位子。','趁热喝，杯里还有个月亮。'],
    ['我捞到一条会掉渣的鱼！','渡口的船，听铃声才开。','鱼尾巴酥得咔嚓响。'],
    ['这束花配你的围巾正好。','粉色那朵，明早才肯开。','甜屋的窗台还缺一盆花。'],
    ['要听面包刚出炉的声音吗？','闻到香气，就不会迷路啦。','发面的时候，别戳它的肚子。'],
    ['天上少的那颗星，在我怀里。','小灯亮，远方的船就敢靠岸了。','我想送月亮一盏灯。'],
    ['鱼灯游过桥，就到家啦。','提低一点，水里的鱼会跟着走。','今晚换我带路！'],
    ['一片叶子能坐几只猫？','船划得慢，荷花也看得清。','小船停稳了，快上来！'],
    ['码头上最甜的那一颗留给你。','我从早晨等到了晚霞。','闻见桔子香，船就要靠岸了。'],
    ['听，铃铛替我找到朋友了。','走慢些，铃声才不会吵醒小猫。','今晚街角有小小的演奏会。'],
    ['走了这么远，月亮一直在等你。','海面也藏着一座灯火通明的城。','下次出门，记得把我带上。']
  ];
  const guestGates=[0,0,0,0,0,0,0,30,60,90,120,180];
  const chapterTales=[
    ['桥边第一盏灯','小鲤把鱼灯放进河里。灯绕过桥墩，停在了你的小店前。','去莲花渡，找找叼着小船的三花猫。'],
    ['荷叶上的信','叶舟送来一只绿纸船。拆开一看，里面画着满载金桔的码头。','船要开了，下一站去找金桔。'],
    ['与晚霞靠岸','最后一筐金桔上了岸。掀开盖布，里面竟然藏着一只打盹的猫。','顺着铜铃声，去逛星光市集。'],
    ['铃声响满街','铃子走到哪儿，灯就亮到哪儿。街角的石阶一直通向云里。','穿过云桥，去看看谁家的花开了。'],
    ['一院花开','每盏灯里都飘进一片花瓣。风吹过，花灯连成了通往夜港的小路。','越过最后三十条巷子，送月白回家。'],
    ['月亮也回家了','最后一只小猫跳上岸，六处街巷的灯一起亮了。你在桥头留的那个位子，终于坐满了。','灯火会留在这里。想念大家时，就回来走走吧。']
  ];
  const which=id=>id?S.line(id):null;
  const goalFor=(n,id)=>id?A.order(n,which(id)):null;
  const filled=(id,n)=>!!id&&S.delivered(d,id,n);
  const shopPage=id=>Math.max(0,Math.floor(ids.indexOf(id)/2));
  const variant=r=>r?.variant==='daily'||r?.variant==='endless'?r.variant:'';
  function restoreMain(){
    if(!d.run&&d.parked){d.run=d.parked;d.parked=null}
  }
  restoreMain();
  if(trial){for(const id of ids)d.shops[id]=1;d.guests=catNames.map((_,i)=>i);d.active='tea'}

  const dirs={N:'上',S:'下',W:'左',E:'右'}, vec={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
  const icons=['coin','star','gear','map','album','lamp','undo','idea','seat'];
  const svg=(type,extra='')=>`<svg aria-hidden="true" class="symbol ${extra}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path d="${({close:'M8 8L24 24M8 24L24 8',back:'M20 6L10 16L20 26',next:'M12 6L22 16L12 26',restart:'M5 14A11 11 0 1 1 9 25M5 5V14H14',pause:'M11 7V25M21 7V25',plus:'M6 16H26M16 6V26',ok:'M5 17L12 24L27 8',home:'M4 14L16 4L28 14M8 13V27H24V13',help:'M10 11a6 6 0 1 1 10 4c-3 2-4 2-4 5M16 26h.01',play:'M10 6L25 16L10 26Z',swap:'M4 10H26L20 4M28 22H6L12 28',heart:'M16 27L5 16C-2 7 9 0 16 9C23 0 34 7 27 16Z'})[type]}" ${type==='play'||type==='heart'?'fill="currentColor"':''}/></svg>`;
  const spr=(base,n,extra='')=>`<i class="spr ${base} ${extra}" aria-hidden="true" style="--x:${n%3*50}%;--y:${Math.floor(n/3)*(base==='item'?50:100)}%"></i>`;
  const cat=(n,extra='')=>n<5?spr('kitty',n,extra):`<i class="spr kitty kitten2 ${extra}" aria-hidden="true" style="--x:${(n-5)%2*100}%;--y:${Math.floor((n-5)/2)*100}%"></i>`, prop=(n,extra='')=>spr('visitor',n,extra),
    guest=(n,extra='')=>n<3?prop(n,extra):`<i class="spr visitor friend-sprite ${extra}" aria-hidden="true" style="--x:${(n-3)%3*50}%;--y:${Math.floor((n-3)/3)*50}%"></i>`, item=(key,extra='')=>spr('item',icons.indexOf(key),extra);
  const keepsake=(name)=>`<i aria-hidden="true" class="spr keepsake ${name}"></i>`;
  const stall=(id,open=true)=>`<i class="shopart ${id} ${open?'open':'closed'}" aria-hidden="true"></i>`;
  const storeGuest=id=>S.shops[id]?.guest??0, rate=id=>S.shops[id].hourly;
  const enough=(c)=>c&&!c.locked&&c.coins<=d.coins&&c.stars<=d.stars;
  const cost=(c)=>`<span class="cost">${item('coin')}${c.coins} ${item('star')}${c.stars}</span>`;
  const btn=(label,action,arg='',cls='cta',disabled=false)=>`<button class="${cls}" data-act="${action}" data-val="${arg}" ${disabled?'disabled':''}>${label}</button>`;
  const orb=(type,act,title,extra='',value='')=>`<button aria-label="${title}" data-act="${act}" data-val="${value}" class="orb ${extra}">${svg(type)}</button>`;
  const sparkle=()=>`<div class="dust" aria-hidden="true">${Array.from({length:runtime.lean?7:19},(_,i)=>`<i style="left:${(13+i*47)%99}%;top:${(4+i*29)%95}%;animation-delay:-${i*.69}s;animation-duration:${3+i%5}s"></i>`).join('')}</div>`;
  const count=()=>Object.keys(d.levels).length;
  let view='home', run=null, modal='', hintId='', traceTimer=0, toastTimer=0, settled=null, transition=0, actor=0, bubbleIndex=0, guide='', hold=null, suppress=null, lastPop=0;
  let persistenceWarned=false,loading=null,incomeTick=0;
  const persist=()=>{if(trial)return;if(!S.save(d)&&!persistenceWarned){persistenceWarned=true;toast('浏览器没有保存权限，暂时只能在本次游玩中保留进度。',3900)}};
  function configure(){M.set(d);game.classList.toggle('still',!d.motion)}
  configure();
  function toast(text,ms=2200){clearTimeout(toastTimer);snack.textContent=text;snack.classList.toggle('show',!!text);if(text)toastTimer=setTimeout(()=>snack.classList.remove('show'),ms)}
  function sound(name,n=0){M.fx(name,n)}
  const T=window.AlleyTime, clock=T.make(drawTime,onTimeout);
  function clockFace(r){
    const loss=T.rules(r.level.number).penalty;
    return `<div class="timehud" aria-label="本局计时">
      <svg class="dial" viewBox="0 0 64 68" aria-hidden="true">
        <defs>
          <linearGradient id="bellmetal" x1="0" x2="0.55" y2="1"><stop stop-color="#fff5bb"/><stop offset=".43" stop-color="#ffd047"/><stop offset=".8" stop-color="#ff9324"/><stop offset="1" stop-color="#e16123"/></linearGradient>
          <linearGradient id="clockblue" x1="0" x2=".35" y2="1"><stop stop-color="#308fc3"/><stop offset=".85" stop-color="#07375e"/></linearGradient>
        </defs>
        <g stroke="#8c381c" stroke-linejoin="round" stroke-width="2.2" fill="url(#bellmetal)">
          <path d="M8 30Q3 15 7 6Q17 5 28 15M56 30Q61 15 57 6Q47 5 36 15"/>
          <path fill="#ff7966" stroke="none" d="M10 19L10 10Q15 11 21 16M54 19L54 10Q49 11 43 16"/>
          <circle cx="32" cy="37" r="28"/>
        </g>
        <circle cx="32" cy="36" r="23.5" fill="url(#clockblue)" stroke="#fff5b7" stroke-width="1.6"/>
        <circle cx="32" cy="36" r="19.8" fill="none" stroke="#042c5180" stroke-width="4.2"/>
        <circle class="clock-arc" cx="32" cy="36" r="19.8" pathLength="100" fill="none" stroke="currentColor" stroke-width="4.2" stroke-dasharray="100" transform="rotate(-90 32 36)" stroke-linecap="round"/>
        <path d="M32 23v13l9 5" stroke="#fff6cb" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="36" r="3.2" fill="#ffd147"/>
        <path fill="none" stroke="#ffffd3" stroke-width="2.2" stroke-linecap="round" d="M11 22Q18 11 31 10"/>
      </svg>
      <div class="readout"><b id="timeleft" role="timer" aria-live="off">${T.show(r.timeLeftMs)}</b><small>点错 −${loss} 秒</small></div>
      <span class="time-cost" aria-hidden="true"></span></div>`
  }
  function drawTime(r,previous,loss){
    const hud=$('.timehud');
    if(!hud||view!=='play'||r!==run)return;
    const remaining=Math.ceil(r.timeLeftMs/1000);
    $('#timeleft').textContent=T.show(r.timeLeftMs);
    hud.classList.toggle('low',remaining<=10);
    hud.classList.toggle('last',remaining<=5&&remaining>0);
    hud.querySelector('.clock-arc').style.strokeDashoffset=100-100*r.timeLeftMs/((T.rules(r.level.number).seconds+(r.snackUsed==='tea'?5:0))*1000);
    if(loss){
      const cost=hud.querySelector('.time-cost');
      cost.textContent='−'+loss+'秒';
      cost.getAnimations().forEach(a=>a.cancel());
      cost.animate(d.motion?[{opacity:1,transform:'translateY(-28%) scale(.74)'},{offset:.23,opacity:1,transform:'translateY(7%) scale(1.18)'},{offset:.73,opacity:1,transform:'translateY(10%) scale(1)'},{opacity:0,transform:'translateY(28%)'}]:[{opacity:1},{opacity:1,offset:.85},{opacity:0}],{duration:920});
      if(d.motion)hud.querySelector('.dial').animate([{transform:'rotate(0)'},{transform:'rotate(-16deg)'},{transform:'rotate(13deg)'},{transform:'rotate(0)'}],{duration:305});
      sound('penalty')
    }else if(previous&&remaining&&remaining!==previous&&(remaining===10||remaining<=5))sound('tick',remaining);
  }
  function resumeClock(){
    if(!runtime.away&&!loading&&view==='play'&&!modal&&run?.status==='playing')clock.start(run)
  }
  function clockSummary(r){
    const missed=r.mistakes||0;
    return `<p class="roundtime"><b>剩余 ${T.show(r.timeLeftMs)}</b>　${missed?'点错 '+missed+' 次':'零失误'}</p>`
  }
  function onTimeout(r){
    if(view!=='play'||r!==run)return;
    clearTimeout(transition);clearHold();clearTrace();markHint('');suppress=null;
    fx.replaceChildren();d.run=run;persist();if(!trial)harbor.record(run);timeoutPanel()
  }
  function timeoutPanel(){
    const q=T.rules(run.level.number);
    const lost=run.mistakes*q.penalty;
    sound('timeup');
    sheet('timeout',overline(`${specialLabel(run)} · 限时 ${T.show(q.seconds*1000)}`)+title('时间到啦')+
      cat(5,'solo')+`<p class="roundtime"><b>还剩 ${run.tiles.length} 只</b>　${run.mistakes?'点错 '+run.mistakes+' 次':'零失误'}</p>`+
      note(lost?`点错一次扣 ${q.penalty} 秒。长按小猫先看路线，不会额外扣时。`:run.variant==='endless'?'这站没赶上。重新出发会从第一站开始。':'再试一次原局，刚才的路线还记得吗？')+
      retryButtons()+
      `<div class="lost-menu">${trial?btn('换一巷','trialmap','','under compact-link'):''}${btn(trial?'退出试关':'回夜市','home','','under compact-link')}</div>`,false)
  }


  function close(resume=true){
    overlay.replaceChildren();modal='';screen.inert=false;game.classList.remove('layered');toast('');
    if(resume){syncIncome();resumeClock()}
  }
  function sheet(kind,html,allowClose=true,extra=''){
    if(!clock.freeze())return;
    if(view==='play'&&!modal&&run?.status==='playing'){clearHold();persist()}
    close(false);modal=kind;syncIncome();screen.inert=true;game.classList.add('layered');
    overlay.innerHTML=`<div class="shade ${extra}" data-can-close="${+allowClose}"><section class="float-body ${kind}" role="dialog" aria-modal="true" aria-label="${({win:'过关奖励',lost:'座位满了',choose:'开张选店',map:'小巷地图',shop:'摊位',cats:'猫册',order:'今晚的委托',setup:'设置',help:'怎么玩',photo:'桥头合照',seat:'看视频加座',watching:'激励视频',timeout:'时间到啦',ribbon:'揭彩开张',opening:'开张大吉',pantry:'爪印换茶点',trade:'确认兑换',traded:'茶点已兑换'})[kind]||'小猫出巷'}">${html}</section>${allowClose?orb('close','close','关闭','dismiss'):''}</div>`;
  }
  const overline=x=>`<div class="overline">${x}</div>`,title=x=>`<h2>${x}</h2>`,note=x=>`<p class="note">${x}</p>`;
  const harbor=window.Harbor.create({d,S,sheet,overline,title,note,btn,item,cat,toast,home,persist,configure,close});
  function mode(kind){
    cancelLoading();boardCells.clear();clock.stop();clearTimeout(transition);clearTimeout(traceTimer);traceTimer=0;close(false);fx.replaceChildren();clearHold();suppress=null;hintId='';guide='';view=kind;
    game.dataset.mode=kind;document.body.dataset.mode=kind;M.scene(kind);syncIncome();
  }
  
  function gather(t,index,geo){
    if(!d.motion||index<0)return;
    const {slots:row,stage}=geo,where=row[index],w=where.width;
    const trio=document.createElement('div');trio.className='trio';fx.appendChild(trio);
    trio.innerHTML=[0,1,2].map(()=>cat(t.color)).join('');
    trio.style.cssText=`top:${where.top-stage.top}px;left:${where.left-stage.left}px;width:${row[index+2].right-where.left}px;height:${w}px`;
    all('.kitty',trio).forEach((kitty,i)=>{
      kitty.style.width=w+'px';
      const delay=i===2?232:0;
      kitty.animate([{opacity:i===2?0:1,transform:'scale(1)'},{opacity:1,transform:'scale(1.02)',offset:i===2?.1:.45},{opacity:1,transform:`translate(${(1-i)*w*.08}px,-${w*(i===1?1.04:.79)}px) scale(1.08) rotate(${(i-1)*12}deg)`,offset:.7},{opacity:0,transform:`translate(${(1-i)*w}px,-${w*1.35}px) scale(.25)`}],{duration:575-delay,delay,fill:'both',easing:'ease-in-out'})
    });
    setTimeout(()=>trio.remove(),585)
  }
  function peekClient(id){
    const el=$('.kiosk.'+id+' .client');
    if(!el||!d.motion)return;
    const dx=(which(id)==='tea'?1:-1)*game.clientWidth*.29;
    el.animate([{transform:`translate(${dx}px,38%) scale(1.25)`,opacity:0},{transform:`translate(${dx*.74}px,0%) rotate(8deg) scale(1.14)`,opacity:1,offset:.25},{transform:`translate(${dx*.48}px,16%) rotate(-5deg) scale(1.1)`,offset:.48},{transform:`translate(${dx*.22}px,-12%) scale(1.05)`,offset:.78},{transform:'none'}],{duration:820,easing:'ease-out'});
    setTimeout(()=>{if(el.isConnected)spark(el,14)},770)
  }
  function orderGuide(o,s){
    if(!o||s!=='open'||run.matches!==1||o.colors.length<2)return o?.text||'';
    if(o.kind==='different'){
      const i=run.history.findIndex((h,k)=>(run.history[k+1]||run).matches>h.matches);
      const r=run.history[i],after=run.history[i+1]||run;
      const v=r?.tray.find(t=>!after.tray.some(k=>k.color===t.color));
      return v?'下组别接'+colors[v.color]:'下组换个颜色'
    }
    return '再接一组'+colors[o.colors[1]]
  }

  function spark(el,n=14){
    if(!el||!d.motion||runtime.away)return;
    if(runtime.lean)n=Math.ceil(n*.4);
    const a=el.getBoundingClientRect(),b=game.getBoundingClientRect();
    for(let i=0;i<n;i++){
      const node=document.createElement('i'),r=Math.random()*6.28,len=(.09+Math.random()*.18)*b.width;
      node.className='spark';node.style.cssText=`left:${a.left-b.left+a.width/2}px;top:${a.top-b.top+a.height/2}px;background:${['#fff7ba','#65f6ff','#ff9412','#fbf5ff','#ff698a'][i%5]}`;
      fx.appendChild(node);const x=len*Math.sin(r),y=len*Math.cos(r);const anim=node.animate([{transform:'scale(.35)'},{offset:.6,opacity:1,transform:`translate(${x*.8}px,${y*.8-15}px) rotate(80deg) scale(1.1)`},{opacity:0,transform:`translate(${x}px,${y+25}px) rotate(140deg) scale(.4)`}],{duration:550+Math.random()*265,easing:'ease-out'});
      anim.onfinish=()=>node.remove()
    }
  }
  // 印章只用于兑换两款茶点。开店和通关发章，入袋、使用分开确认。
  const snackNames={tea:'月光茶',sweet:'回步团子'};
  const effects={tea:'倒计时增加 5 秒',sweet:'额外撤回 1 步'};
  const shortEffect={tea:'加时 5 秒',sweet:'撤回 1 步'};
  const treat=(type,extra='')=>`<i aria-hidden="true" class="treat treat-${type} ${extra}"></i>`;
  const seal=(n,extra='')=>`<span class="seal-value ${extra}">${treat('stamp')}<b>${n}</b></span>`;
  const treatsCount=()=>d.snacks.tea+d.snacks.sweet;
  const nextOrder=id=>{const n=S.next(d);return n&&goalFor(n,id)};
  function purseStamps(interactive){
    return interactive?`<button class="open-book" data-act="pantry" aria-label="印章 ${d.stamps} 枚，查看茶点兑换">${seal(d.stamps)}${treatsCount()?'<em></em>':''}</button>`:seal(d.stamps,'balance')
  }
  function selectFirst(){
    sheet('choose',overline(S.preview?'试营业 · 预存 8 枚体验印章':'用第一颗星点亮夜市')+title('先开哪一家？')+money()+
      `<div class="duo shop-duo">${foods.map(id=>btn(`<span class="showcase">${stall(id)}${treat(id)}</span><b>${shops[id]}</b><small>${snackNames[id]} · ${shortEffect[id]}</small><strong>${S.price(id)} 枚印章可兑</strong>`+cost(S.cost(d,id)),'shop',id,'pick-shop')).join('')}</div>`+
      `<p class="stamp-line">${treat('stamp')} 每家开张收 4 枚印章</p>`+note('选好店，去小巷接客。新客通关盖章，攒够就能换茶点。')+
      btn('先去下一巷','start','','under'),true)
  }
  function ribbon(id){
    if(!ids.includes(id)||d.shops[id]||!enough(S.cost(d,id)))return;
    sheet('ribbon',overline('吉时已到 · 等你揭彩')+title(shops[id])+
      `<button class="curtain" data-act="snip" data-val="${id}" aria-label="点开彩结，开张营业">
       ${stall(id,false)}<i class="sash s-left"></i><i class="sash s-right"></i>${treat('bow')}
      </button>`+`<p class="pitch">轻点红绸结，让客人进店吧！</p>`+
      note('揭彩后开张，收下第一批印章。')+
      btn('揭彩开张'+cost(S.cost(d,id)),'snip',id,'cta shop-buy')+btn('再想想','shop',id,'under'),false,'fair')
  }
  function serviceModel(id,color,group=false){
    return `<div class="service ${id} ${group?'group':'single'}"><i class="halo"></i>${stall(id)}
      <i class="shop-smoke"></i>${group?[0,1,2].map(k=>cat(color,'arrive pos'+k)).join(''):cat(color,'arrive pos0')}
      ${treat(which(id),'sample-treat')}</div>`
  }
  function cutRibbon(id){
    if(modal!=='ribbon'||!ids.includes(id)||d.shops[id])return;
    const res=S.build(d,id);if(!res.ok){shop(id);return}
    d.lastCat=storeGuest(id);persist();home();
    const customer=d.visitors[id]??0,f=which(id);
    const order=nextOrder(id);
    sheet('opening',overline(shops[id]+' · 第一位客人到啦')+title('开张大吉！')+
      serviceModel(id,customer)+
      `<div class="open-reward">${Array.from({length:res.stamps},(_,i)=>treat('stamp','mark mark'+i)).join('')}<b>+${res.stamps} 枚印章</b></div>`+
      `<p class="pitch">${shopStories[id]}</p>`+
      note(`已攒 ${d.stamps} 枚。${!d.shops[f]?'开张'+shops[f]+'后可兑'+snackNames[f]+'。':d.stamps>=S.price(f)?'现在就能换'+snackNames[f]+'。':'再攒 '+(S.price(f)-d.stamps)+' 枚，可换'+snackNames[f]+'。'}`)+
      (order&&!d.run?`<small class="caption">下巷 · ${order.text}，通关多收 2 枚</small>`:'')+
      btn(d.run?'回夜市':S.next(d)?'去小巷接客':'回小巷补单',d.run?'home':S.next(d)?'start':'map')+
      btn('看看茶点兑换','pantry',id,'alt-action')+btn('逛逛夜市','home','','under'),false,'fair');
    sound('ribbon');party();
    setTimeout(()=>{if(modal!=='opening')return;sound('stamp');spark($('.open-reward'),18)},650)
  }
  function party(){
    if(!d.motion||runtime.away)return;
    const total=runtime.lean?16:42;
    const layer=$('.shade');if(!layer)return;
    const paper=document.createElement('i');paper.className='paperburst';layer.appendChild(paper);
    for(let i=0;i<total;i++){
      const p=document.createElement('i');paper.appendChild(p);
      const angle=(i/total)*Math.PI*2,dist=24+Math.random()*48, x=Math.cos(angle)*dist, y=Math.sin(angle)*dist;
      p.style.background=['#ffc727','#ff6261','#ffecab','#39eac6','#ff9dc0','#9dbdff'][i%6];
      p.animate([{transform:'translate(0,0) scale(.6)',opacity:0},{offset:.12,opacity:1},
        {transform:`translate(${x*.68}cqw,${y*.62-9}cqw) rotate(${180+i*15}deg)`,offset:.46,opacity:1},
        {transform:`translate(${x}cqw,${y+35}cqw) rotate(${530+i*20}deg)`,opacity:0}],
        {duration:900+Math.random()*790,delay:Math.random()*150,easing:'ease-out',fill:'both'})
    }
    setTimeout(()=>paper.remove(),1900)
  }
  function deliveryColor(r){
    const groups=A.groupsOf(r),o=goalFor(r.level.number,r.shop);
    const index=o&&A.status(r,which(r.shop))==='done'?o.colors.length-1:0;
    return groups[index]??groups[0]??0
  }
  function deliveryToast(){
    const guestColor=deliveryColor(run);
    const seen=filled(run.shop,run.level.number);
    const target=$('#mission .orderline');
    if(target&&d.motion){
      const b=target.getBoundingClientRect(),g=game.getBoundingClientRect();
      const row=document.createElement('i');row.className='delivery';
      row.innerHTML=[0,1,2].map(()=>cat(guestColor)).join('');
      row.style.cssText=`left:${b.left-g.left+b.width*.50}px;top:${b.top-g.top+b.height*.5}px`;
      fx.appendChild(row);
      row.animate([{transform:'translate(-50%,22%) scale(.4)',opacity:0},{offset:.25,transform:'translate(-50%,-46%) scale(1)',opacity:1},{offset:.65,transform:'translate(-50%,-52%) scale(1)',opacity:1},{transform:'translate(-135%,-75%) scale(.27)',opacity:0}],{duration:990,fill:'both'}).onfinish=()=>row.remove()
    }
    tip(seen||trial?'客人到齐了，接着送小猫回家！':'客人到齐！通关后多盖 2 枚印章。','warm');sound('order')
  }
  function canSnack(id){
    if(view!=='play'||!run||run.status!=='playing'||run.timeLeftMs<=0)return '进小巷后使用';
    if(run.snackUsed)return '本局已用过茶点';
    if(id==='sweet'&&run.uses.undo>0)return '先用完免费撤回';
    if(id==='sweet'&&!run.history.length)return '还没走第一步';
    return ''
  }
  function trayButton(){
    if(trial||!ids.some(id=>d.shops[id]))return '';
    const stored=d.snacks.tea?'tea':d.snacks.sweet?'sweet':null,art=stored||'stamp';
    return `<button data-act="pantry" class="tool canteen" aria-label="茶点与印章"><i class="tool-art">${treat(art)}<b>${treatsCount()||d.stamps}</b></i><strong>茶点</strong></button>`
  }
  function refreshSnacks(){
    const bar=$('.tools'),button=$('.canteen');
    if(!bar)return;
    if(button)button.remove();
    const html=trayButton();
    if(html)bar.querySelector('.rescue').insertAdjacentHTML('beforebegin',html);
    bar.classList.toggle('five',!!html);
    if(html&&run?.snackUsed)$('.canteen').classList.add('used')
  }
  function pantry(from=''){
    if(trial){toast('自由试关不消耗背包里的茶点。');return}
    if(view==='play'&&run?.status!=='playing')return;
    const street=view==='home';
    const list=foods.map(id=>{
      const owned=d.shops[id]>0,price=S.price(id),stored=!!d.snacks[id],short=price-d.stamps;
      const lock=canSnack(id);
      const action=stored?
        (street?`<div class="kept">已装进背包</div>`:btn(lock||'使用'+snackNames[id],'eat',id,'alt-action',!!lock)):
        !owned?(street?btn('去开店','shop',id,'alt-action'):`<div class="kept muted">还没开店</div>`):
        btn(short>0?'还差 '+short+' 枚':'兑换一份','asktrade',id,'cta',short>0);
      return `<div class="snack-choice ${id}"><span>${shops[id]}</span>
        <i class="platter">${treat(id)}${stored?'<em>×1</em>':''}</i>
        <b>${snackNames[id]}</b><small>${effects[id]}</small>
        ${seal(price,'tag-price')}${action}</div>`
    }).join('');
    const bottom=street?(d.run?'继续小巷':S.next(d)?'去小巷接客':'回小巷补单'):'继续小巷';
    sheet('pantry',overline(S.preview?'试营业 · 印章只在本次体验有效':'六家小店 · 印章通用')+title('爪印换茶点')+
      `<div class="saved-stamps">我的印章${seal(d.stamps)}</div><div class="food-line">${list}</div>`+
      note('每款限存一份，每局最多用一份。团子在免费撤回用完后使用。')+
      `<p class="ruleline">开店 +4　带客首通 +1　新委托 +2</p>`+
      btn(bottom,street?(S.next(d)||d.run?'start':'map'):'close')+
      (street?btn('回夜市','close','','under'):''),true,'fair')
  }
  function askTrade(id){
    if(modal!=='pantry'||!foods.includes(id)||!d.shops[id]||d.snacks[id]||d.stamps<S.price(id))return;
    sheet('trade',overline(shops[id])+title('换一份'+snackNames[id]+'？')+
      treat(id,'single-dish')+`<p class="pitch">${effects[id]}</p>`+
      note(id==='tea'?'使用后立刻加 5 秒。超时后不能使用。':'免费撤回用完后，再退一步。满座失败后不能使用。')+
      `<div class="after-price">${seal(d.stamps)}${svg('next')}${seal(d.stamps-S.price(id))}</div>`+
      btn(`花 ${S.price(id)} 枚印章兑换`,'trade',id)+btn('再想想','pantry','','under'),false,'fair')
  }
  function trade(id){
    if(modal!=='trade'||!foods.includes(id))return;
    const result=S.exchange(d,id);
    if(!result.ok){pantry();toast('兑换条件变了，请重新选择。');return}
    if(view==='home')home();else refreshSnacks();
    const playNow=view==='play',ready=playNow&&!canSnack(id);
    sheet('traded',overline('已收进背包 · 剩余 '+d.stamps+' 枚印章')+title(snackNames[id]+'到手！')+
      treat(id,'single-dish')+`<p class="pitch">${effects[id]}</p>`+
      note(ready?'现在就用，或留到更需要的时候。':playNow?canSnack(id)+'，这份会留在背包里。':'进小巷后，点下方的「茶点」使用。')+
      (ready?btn('现在使用','eat',id):'')+
      btn(playNow?(ready?'先收好':'继续小巷'):(d.run?'继续小巷':S.next(d)?'带上茶点出发':'回小巷补单'),playNow?'close':d.run||S.next(d)?'start':'map','',ready?'under':'cta')+
      (!playNow?btn('回夜市','close','','under'):''),true,'fair');
    sound('stamp');spark($('.single-dish'),20)
  }
  function eat(id){
    if(!['traded','pantry'].includes(modal)||trial||!foods.includes(id)||!d.snacks[id]||canSnack(id))return;
    if(id==='sweet'){
      const copy={...run,uses:{...run.uses}};
      if(!E.undo(copy).ok){toast('这一步无法撤回，团子已保留。');return}
      run=d.run=copy
    }else{
      run.timeLeftMs+=5000;run.toolsUsed++
    }
    run.snackUsed=id;d.snacks[id]--;persist();
    clearTrace();markHint('');close();refreshBoard();refreshSnacks();
    sound(id==='tea'?'pour':'sweet');
    const text=id==='tea'?'月光茶暖暖的，时间 +5 秒！':'吃颗回步团子，回到上一步！';
    tip(text,'warm');spark($(id==='tea'?'.dial':'.bench'),15);
    const f=document.createElement('span');f.className='snack-feedback';f.textContent=id==='tea'?'+5 秒':'退 1 步';
    fx.appendChild(f);setTimeout(()=>f.remove(),1100);
  }

  function stampTrack(id,receipt){
    const price=S.price(id),enough=d.stamps>=price,remaining=Math.max(0,price-d.stamps);
    const next=!d.shops[id]?'开张'+shops[id]+'，可换'+snackNames[id]:d.snacks[id]?snackNames[id]+'已在背包里':enough?'印章够了，去换'+snackNames[id]:'再攒 '+remaining+' 枚，换'+snackNames[id];
    const from=Math.max(0,d.stamps-receipt.stamps);
    const marks=Array.from({length:price},(_,i)=>`<i class="${i<d.stamps?'filled':''} ${i>=from&&i<d.stamps?'new-seal':''}" style="--d:${Math.max(0,i-from)*.13+.35}s">${paw()}</i>`).join('');
    return `<button class="printing" data-act="winbook" aria-label="查看爪印兑换">${treat(id)}<span><small>${next}${svg('next')}</small><span class="track" aria-hidden="true">${marks}</span></span></button>`
  }


  function money(interactive=false){return `<div class="purse"><span aria-label="鱼币 ${d.coins}">${item('coin')}<b data-coins>${d.coins}</b></span><span aria-label="建设星 ${d.stars}">${item('star')}<b>${d.stars}</b></span>${purseStamps(interactive)}</div>`}

  function addOns(id,lv){
    const left=which(id)==='tea';
    return (lv>=2?prop(left?3:4,'table'):'')+(lv>=3?item('lamp','tassel'):'')+
      (lv>=4?prop(5,'blossom'):'')+(lv===5?`<i class="royal">${item('star')}${item('star')}${item('star')}</i>`:'')
  }
  function booth(id,animate){
    const lv=d.shops[id],c=S.cost(d,id),orders=d.orders[id].length,visit=d.visitors[id],open=lv>0;
    return `<button class="kiosk ${id} ${open?'serving':'idle'} ${animate===id?'new-shop':''} ${which(id)==='sweet'?'right-side':'left-side'}" data-act="shop" data-val="${id}" aria-label="${shops[id]}，${open?lv+' 级':c?.locked?'第 '+c.unlock+' 巷后开张':'待开张'}">
      <i class="ground"></i>${open?'<i class="lit"></i>':''}${stall(id,open)}
      ${open?'<i class="smoke s1"></i><i class="smoke s2"></i>':''}
      ${addOns(id,lv)}${open&&visit!==null?cat(visit,'client'):''}
      ${open&&orders?`<span class="customer-book">${orders} 单</span>`:''}
      <span class="sign">${shops[id]}${enough(c)?`<i class="add">${svg('plus')}</i>`:open?`<small>${lv}级</small>`:c?.locked?`<small>${c.unlock}巷</small>`:''}</span></button>`
  }
  function home(animate='',speech=''){
    if(trial){trial=0;history.replaceState(null,'',location.href.split('#')[0]);Object.assign(d,S.load());configure()}
    restoreMain();mode('home');run=d.run;
    if(S.tour&&!run&&!speech&&!d.shops.star)speech='揭开摘星灯坊的红绸，一起点亮最后一巷！';
    const p=d.streetPage||0,n=run?run.level.number:S.next(d),allDone=!n;
    const b=d.active,side=variant(run),over=run?.timeLeftMs===0,book=S.journal(d);
    actor=d.guests.includes(d.lastCat)?d.lastCat:0;
    const timeText=allDone?'':run&&!over?'剩余 '+T.show(run.timeLeftMs):'限时 '+T.show(T.rules(n).seconds*1000);
    const order=run?goalFor(n,run.shop):b&&goalFor(n,b);
    const greeting=speech||(run?over?'再跑一次，这回长按先看路！':side?'夜游还没结束，等你回来！':'还没接完，快回来呀！':allDone?'六处灯火都亮啦，来合影吧！':!count()?'点小猫出巷，同色三只成团！':!b?'挑一家小店，挂起第一盏灯。':order?order.text+'，留好座哦！':catWords[actor][0]);
    const todayDot=!book.checked||[...book.tasks,...book.achievements].some(t=>!t.claimed&&t.now>=t.goal);
    const districtBtn=(direction,v)=>`<button data-act="district" data-val="${v}" aria-label="切换到${districts[v]}">${svg(direction)}</button>`;
    const marker=side==='daily'?'每日一巷':side==='endless'?`夜游第 ${run.distance} 站`:`第 ${n} 巷`;
    document.body.dataset.district=p;
    screen.innerHTML=`<div class="scene street district-${p}"><div class="river"></div>${sparkle()}
      <div class="skybar">${money(true)}<button class="gear" data-act="settings" aria-label="设置">${item('gear')}</button></div>
      <h1 class="logo" aria-label="小猫出巷"></h1>
      <button data-act="explore" class="sky-shortcut excursion" aria-label="每日一巷和无尽夜游">${keepsake('balloon')}<strong>夜游</strong></button>
      <button data-act="journal" class="sky-shortcut ledger" aria-label="夜市手帐">${keepsake('diary')}${todayDot?'<i class="dot"></i>':''}<strong>手帐</strong></button>
      ${d.photo!==null?`<button class="memo" data-act="viewphoto" aria-label="查看纪念合照">${guest(d.photo)}</button>`:''}
      <div id="income"></div>
      <div class="stalls">${ids.slice(p*2,p*2+2).map(id=>booth(id,animate)).join('')}</div>
      <nav class="district-nav">${districtBtn('back',(p+2)%3)}<button class="district-name" data-act="district" data-val="${(p+1)%3}">${districts[p]}<span>${districts.map((name,i)=>`<i class="${p===i?'here':''}"></i>`).join('')}</span></button>${districtBtn('next',(p+1)%3)}</nav>
      <div class="greeting"><button class="host" data-act="pet" aria-label="和${catNames[actor]}打招呼">${actor?guest(actor):spr('kitty',5)}</button><button class="talk" data-act="${S.tour&&!d.shops.star&&!run?'tourshop':order&&!side?'homeorder':'pet'}"><b>${catNames[actor]}</b><span>${greeting}</span></button></div>
      <div class="dock">
        <button class="quick mapquick" data-act="map">${item('map')}<strong>小巷</strong></button>
        <button data-act="${allDone?'photo':'start'}" class="cta start"><span class="maintext">${run?over?(side==='endless'?'查看夜游':'重试原局'):side?'继续夜游':'继续小巷':allDone?'灯火合照':!count()?'开始游戏':'去接小猫'}${allDone?'':svg('play')}</span><small>${allDone?'六章全通 · 180 巷':`${marker} · ${timeText}`}</small></button>
        <button class="quick bookquick" data-act="cats">${item('album')}<strong>猫册</strong></button>
      </div></div>`;
    refreshIncome();
    if(S.preview)screen.querySelector('.street').insertAdjacentHTML('beforeend',`<button class="preview-note" data-act="leavepreview">${S.tour?'漫游体验':'试营业'} · 退出</button>`);
    if(animate){sound('build');spark($('.kiosk.'+animate),28)}
  }
  function district(n){
    if(view!=='home'||n<0||n>2)return;
    const dir=n===(d.streetPage+1)%3?1:-1;
    d.streetPage=n;persist();home();
    if(d.motion)$('.stalls').animate([{transform:`translateX(${dir*42}%)`,opacity:.1},{transform:'none',opacity:1}],{duration:285,easing:'ease-out'});
  }
  function refreshIncome(){
    if(view!=='home'||!$('#income'))return;
    const amount=S.income(d);
    if(Number($('#income').dataset.value)===amount)return;
    $('#income').dataset.value=amount;
    $('#income').innerHTML=amount?btn(item('coin')+'+'+amount,'collect','','earning'):''
  }
  function pet(){
    sound('meow',actor%3);spark($('.host'),6);
    $('.talk span').textContent=catWords[actor][bubbleIndex++%3];$('.talk').dataset.act='pet';
  }
  function collect(){const v=S.collect(d);if(v){$('[data-coins]').textContent=d.coins;refreshIncome();sound('coin');spark($('.purse'));toast('收到 '+v+' 枚鱼币')}}
  function choose(){selectFirst()}
  const levelsText=['开张营业','添张小桌','点亮灯笼','摆上鲜花','挂星招牌'];
  function shop(id){
    if(!ids.includes(id))return;
    const lv=d.shops[id],c=S.cost(d,id),n=S.next(d),o=nextOrder(id),active=d.active===id,f=which(id);
    const headline=lv?`${d.orders[id].length} 份委托已送达 · 每小时 ${lv*rate(id)} 鱼币`:`揭彩收 4 枚印章 · 每小时 ${rate(id)} 鱼币`;
    const mission=o?`第 ${n} 巷 · ${o.text} · ${filled(id,n)?'这条线已送达':'新单 +2 印'}`:n?'下巷自由接客，首通可收 1 枚印章。':'去小巷补单，还能收集印章。';
    const special=S.offer(id);
    const extra=special.rule&&o&&!filled(id,n)?`<small class="special-offer">${special.rule}，新单多得 ${special.extra} 鱼币</small>`:'';
    const picture=`<div class="model">${stall(id)}${lv>=2?prop(f==='tea'?3:4,'sample-table'):''}${lv>=3?item('lamp','tassel'):''}${lv>=4?prop(5,'sample-flower'):''}${lv===5?`<i class="royal">${item('star')}${item('star')}${item('star')}</i>`:''}${lv?cat(d.visitors[id]??0,'sample-cat'):guest(storeGuest(id),'sample-cat')}${treat(f,'mini-dish')}</div>`;
    if(c?.locked){
      sheet('shop',overline(districts[shopPage(id)]+' · 即将到来')+title(shops[id])+picture+
        `<p class="pitch">通关第 ${c.unlock} 巷后可开张</p>`+note(`还有 ${Math.max(0,c.unlock-count())} 巷就能认识${catNames[storeGuest(id)]}。开张送 4 枚印章，${f==='tea'?'茶铺':'甜屋'}的委托也能在这里接。`)+
        btn('去点亮小巷','map')+btn('逛逛别处','close','','under'));return
    }
    sheet('shop',overline(lv?`${lv} / 5 级${active?'　·　正在接客':''}`:districts[shopPage(id)]+' · 新店')+title(shops[id])+money()+picture+
      `<p class="pitch">${headline}</p>`+note(mission)+extra+
      `<button class="flavour" data-act="pantry">${treat(f)}${snackNames[f]} · ${shortEffect[f]}　${seal(S.price(f))}${svg('next')}</button>`+
      (c?btn(levelsText[lv]+cost(c),'build',id,'cta shop-buy',!enough(c)):note('星星挂上屋檐，小店已满级。'))+
      (c&&!enough(c)?`<small class="shortage">还差${[c.coins>d.coins?(c.coins-d.coins)+' 鱼币':'',c.stars>d.stars?(c.stars-d.stars)+' 颗建设星':''].filter(Boolean).join('、')}</small>`:'')+
      (lv?btn(active&&!d.run?'去小巷接客':'选这家接下单','select',id,'alt-action'):!enough(c)?btn('去小巷赚星星','start','','alt-action'):btn('再看看另一家','shop',ids[ids.indexOf(id)^1],'under'))+
      (lv&&d.run&&run?.shop!==id?note('进行中的委托不变，下局生效。'):''));
  }
  function build(id){
    if(!d.shops[id]){ribbon(id);return}
    const res=S.build(d,id);if(!res.ok){toast('再去小巷接几位客人吧。');return}
    const lv=d.shops[id];d.lastCat=storeGuest(id);d.streetPage=shopPage(id);persist();
    home(id,['','','桌子摆好了，正好坐下我们。','挂好灯笼，晚点回家也能看见。','今天开得最好的花，摆在窗边。','三颗金星，远远就能找到这儿！'][lv]);
    toast(`${shops[id]}升到了 ${lv} 级 · 每小时 ${lv*rate(id)} 鱼币`)
  }
  function selectShop(id){
    d.active=id;d.lastCat=storeGuest(id);d.streetPage=shopPage(id);persist();if(d.run){home();toast('已选'+shops[id]+'，下一局开始接单。')}else if(S.next(d)){start()}else{home();map()}
  }


  function friendFaces(n,act,choices){
    return `<div class="faces gallery">${choices.map(i=>btn(guest(i,d.guests.includes(i)?'':'ghost')+`<b>${catNames[i]}</b>`,act,i,'friend '+(i===n?'current':''))).join('')}</div>`
  }
  function album(n=actor){
    const owned=d.guests.includes(n),id=ids.find(k=>storeGuest(k)===n);
    const memory=id?`在${shops[id]}迎接了 ${d.orders[id].length} 份委托`:guestGates[n]?`在${E.CHAPTERS[guestGates[n]/30-1]}与你相遇`:`一起点亮了 ${count()} 条小巷`;
    const guide=id?`开张${shops[id]}后相遇`:`点亮第 ${guestGates[n]} 巷后相遇`;
    sheet('cats',overline('夜市常客　'+d.guests.length+' / 12')+title(catNames[n])+
      `<div class="catshow">${orb('back','cats','上一位常客','low',String((n+11)%12))}${guest(n,owned?'':'ghost')}${orb('next','cats','下一位常客','low',String((n+1)%12))}</div>`+
      `<p class="pitch">${owned?'“'+catWords[n][0]+'”':guide}</p>`+note(owned?memory:'还没有相遇')+
      friendFaces(n,'cats',catNames.map((_,i)=>i))+
      (owned?btn(n===actor?'一起回夜市':'让'+catNames[n]+'来迎客','greet',n):id?btn('看看'+shops[id],'shop',id):btn('去看看这条巷','jumpmap',guestGates[n]))+
      (owned&&count()>=30?btn('一起拍张合照','photo',n,'under'):''));
  }

  function photoGroup(friends){
    if(friends.length<3)return friends.map((x,i)=>guest(x,'accomplice pos'+i)).join('');
    const rows=[friends.slice(0,2),friends.slice(2,6),friends.slice(6)];
    return rows.map((r,k)=>r.map((x,i)=>{
      const size=[29,23,19][k],bottom=[2,27,47][k];
      const pos=k===0?(i?83:17):50+(i-(r.length-1)/2)*(size+.5);
      return `<i style="width:${size}%;left:${pos-size/2}%;bottom:${bottom}%;z-index:${3-k}" class="squad">${guest(x)}</i>`
    }).join('')).join('')
  }
  function photo(selected){
    if(count()<30){map();return}
    const n=d.guests.includes(selected)?selected:d.guests.includes(d.photo)?d.photo:d.guests.includes(d.lastCat)?d.lastCat:0;
    const c=Math.min(5,Math.floor(count()/30)-1),friends=d.guests.filter(x=>x!==n);
    sheet('photo',overline(`${E.CHAPTERS[c]}　·　纪念留影`)+title(count()===MAX?'灯火大团圆':'咔嚓，靠近些！')+
      `<div class="snapprint"><div class="snapshot scenepic sky-${c} ${friends.length>=3?'reunion':''}">${guest(n,'portrait')}${photoGroup(friends)}${keepsake('camera snaplamp')}</div><strong>${catNames[n]}和朋友们　·　小猫出巷</strong></div>`+
      friendFaces(n,'photo',d.guests.slice().sort((a,b)=>a-b))+
      btn(d.photo===n?'回夜市':'挂到夜市','hang',n)+btn(count()===MAX?'回小巷补星':'继续出巷',count()===MAX?'map':'start','','under'));
  }
  function hang(n){if(!d.guests.includes(n))return;d.photo=n;d.lastCat=n;persist();home('','照片挂好啦，抬头看看！');sound('photo');spark($('.memo'),18)}
  const chapterName=c=>'第'+'一二三四五六'[c]+'章';
  function chapterStars(c){
    return Array.from({length:chapterSize},(_,i)=>d.levels[c*chapterSize+i+1]||0).reduce((a,b)=>a+b,0)
  }
  function chapterScene(c){
    if(c<0||c>5||count()<(c+1)*chapterSize||trial)return;
    const tale=chapterTales[c],who=[7,8,9,10,4,11][c],last=c===5;
    const newShop=ids.find(i=>S.shops[i].unlock===(c+1)*chapterSize);
    const detail=newShop?`${shops[newShop]}可以开张了`:last?'月白加入猫册':'月亮夜港已开放';
    const controls=last?btn('拍一张大合照','photo',11)+btn('回小巷补星','map','','under'):
      btn('前往'+E.CHAPTERS[c+1],'level',(c+1)*chapterSize+1)+
      (newShop?btn('去看看'+shops[newShop],'shop',newShop,'alt-action'):btn('来张合照','photo','','alt-action'));
    sheet('postcard',overline(chapterName(c)+'　·　'+E.CHAPTERS[c]+'　'+chapterStars(c)+'/90 星')+
      title(tale[0])+`<div class="story-cat">${guest(who)}<i></i></div><b class="encounter">${detail}</b>`+
      note(tale[1])+`<small class="afterword">${tale[2]}</small>`+controls+
      btn('回夜市','home','','under'),true,`post-shade sky-${c}`);
    sound('ribbon');party()
  }
  function map(page){
    const n=trial?run.level.number:S.next(d)||MAX+1;
    const focus=trial?n:d.parked?.level.number||(!variant(d.run)&&d.run?.level.number)||Math.min(MAX,n);
    if(!Number.isInteger(page))page=Math.floor((focus-1)/10);
    page=Math.max(0,Math.min(17,page));const c=Math.floor(page/3),start=page*10+1;
    const coords=[[20,89],[52,83],[80,75],[62,62],[28,61],[16,44],[48,39],[80,32],[62,16],[29,11]];
    const path='M'+coords.map(p=>p.join(' ')).join(' L');
    const routes=coords.map(([x,y],i)=>{
      const j=start+i,done=d.levels[j],current=j===focus,locked=!trial&&j>n;
      const mark=!trial&&done&&d.active&&goalFor(j,d.active)&&!filled(d.active,j);
      return `<button style="left:${x}%;top:${y}%" class="stop ${current?'current':''}" data-act="level" data-val="${j}" aria-label="第${j}巷 ${A.title(j)}${mark?' · 可补单':''}" ${locked?'disabled':''}>${item('lamp')}<b>${j}</b>${done?stars(done,'tinystars'):''}${mark?'<i class="order-dot"></i>':''}</button>`
    }).join('');
    const marked=ids.some(k=>d.shops[k])&&d.active;
    const caption=trial?'任选一盏灯笼试关，不影响正式进度':n<start?`先点亮第 ${start-1} 巷`:
      `${n>=start&&n<start+10?'第 '+n+' 巷 · '+A.title(n):marked?'金点可补'+shops[marked]+'委托':'重玩点亮的小巷可以补星'}`;
    const flip=(t,step)=>orb(t,'turnpage',(t==='back'?'上一章':'下一章'),'low',String(((c+step+6)%6)*3));
    sheet('map',overline(trial?'自由试关　·　'+chapterName(c):`${chapterName(c)}　·　${chapterStars(c)} / 90 星`)+
      `<div class="chapter-name">${flip('back',-1)}${title(E.CHAPTERS[c])}${flip('next',1)}</div>`+
      `<div class="chapter-pages">${[0,1,2].map(i=>btn(`${c*30+i*10+1} – ${c*30+(i+1)*10}`,'turnpage',c*3+i,'map-section '+(i===page%3?'cur':''))).join('')}</div>`+
      `<div class="lanes"><svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="none" stroke="#ffeab3" stroke-width="1.2" stroke-linecap="round" stroke-dasharray=".1 3.4"/></svg>${routes}</div>`+
      `<div class="road-base">${note(caption)}${!trial&&d.levels[(c+1)*30]?btn('重温本章故事','chapter',c,'map-link'):!trial&&focus>=start&&focus<start+10?`<span class="map-link">已点亮 ${count()} / ${MAX} 巷</span>`:btn('回到当前巷','currentmap','','map-link')}</div>`+
      (trial?btn('退出试关','home','','under'):''),
      !(trial&&run.status!=='playing'),`road-shade sky-${c}`);
  }

  let bookMode=0;
  function journal(page=0,scroll=0){
    bookMode=page;
    const j=S.journal(d),gift=j.gifts[j.day-1],badges=j.achievements.filter(x=>x.claimed).length;
    const dots=p=>p.some(q=>!q.claimed&&q.now>=q.goal)?'<i class="dot"></i>':'';
    const tabs=`<div class="chapter-pages book-tabs">${btn('今日'+(!j.checked?'<i class="dot"></i>':dots(j.tasks)),'journal',0,'map-section '+(page===0?'cur':''))}${btn('成就 '+badges+'/12'+dots(j.achievements),'journal',1,'map-section '+(page===1?'cur':''))}</div>`;
    const rewards=(page?j.achievements:j.tasks).map(q=>{
      const ok=q.now>=q.goal,mark=q.claimed?'claimed':ok?'available':'';
      return `<div class="quest ${mark}">${page?keepsake('cup'):item('lamp')}<div><b>${q.title}</b><small>${q.now} / ${q.goal}<i><i style="width:${100*q.now/q.goal}%"></i></i></small></div>${btn(q.claimed?'已领取':item('coin')+'+'+q.coins,'claim',q.id,'get-gift',q.claimed||!ok)}</div>`
    }).join('');
    const gifts=`<div class="attendance">${j.gifts.map((k,i)=>`<div class="${i+1===j.day?'today':''} ${i+1<j.day||i+1===j.day&&j.checked?'checked':''}"><small>${i+1}日</small>${item('coin')}<b>${k}</b>${svg('ok')}</div>`).join('')}</div>`;
    sheet('journal',overline(`${S.today().replaceAll('-',' · ')}　夜市手帐`)+title(page?'我的成就':'今晚有约')+tabs+
      (page?'':gifts+btn(j.checked?'今天已签到':'签到领 '+gift+' 鱼币','claim','checkin','cta',j.checked))+
      `<div class="quest-list">${rewards}</div>`+
      (page?btn('回到小巷','map','','alt-action'):btn('去玩每日一巷','extra','daily','under')));
    $('.float-body.journal').scrollTop=scroll
  }
  function claim(id){
    const y=$('.journal')?.scrollTop||0,v=S.claim(d,id);
    if(!v){journal(bookMode,y);return}
    home();journal(bookMode,y);sound('coin');
    spark(all('button[data-act=claim]').find(t=>t.dataset.val===id),12);toast('收下了 '+v+' 枚鱼币')
  }
  function specialLabel(r){
    return r.variant==='daily'?'每日一巷':r.variant==='endless'?`夜游第 ${r.distance} 站`:`第 ${r.level.number} 巷`
  }
  function dayPuzzle(day){
    const seed=Math.imul(Number(day.replaceAll('-','')),2654435761)>>>0;
    return {n:4+(seed%6),seed}
  }
  function explore(){
    const today=S.today(),done=d.dailyWins.includes(today),lev=dayPuzzle(today).n,kind=variant(d.run);
    const picture=(n)=>`<div class="mode-cat">${guest(n)}</div>`;
    const facts=kind==='daily'?`正在挑战 ${d.run.day.slice(5)} 的谜题`:done?'今日已领鱼币，可再玩一次':`今日首胜 +120 鱼币 · 限时 ${T.show(T.rules(lev).seconds*1000)}`;
    sheet('explore',overline('夜市散步　·　'+today.slice(5).replace('-',' 月 ')+' 日')+title('今晚去哪儿？')+
      `<div class="journeys"><button data-act="extra" data-val="daily">${picture(8)}<span><b>每日一巷</b><small>${facts}</small><em>${kind==='daily'?'继续今日谜题':'今日同一盘棋'} ${svg('next')}</em></span></button>
      <button data-act="extra" data-val="endless">${picture(6)}<span><b>无尽夜游</b><small>已连过 ${d.streak} 站　最远 ${d.bestStreak} 站</small><em>${d.streak||kind==='endless'?'继续第 '+(d.streak+1)+' 站':'第一站出发'} ${svg('next')}</em></span></button></div>`+
      note('每日谜题按本地日期更新。无尽夜游越走越难，放弃或重开这一站会中断连胜。两种夜游都只奖励鱼币。')+
      (kind?btn('结束本局，回到主线','endask','','alt-action'):btn(d.run?'继续主线':'回到夜市',d.run?'start':'close','','under'))+
      `<small class="caption">${kind?'当前夜游进度已自动保存':'出发前会为你保留主线进度'}</small>`);
  }
  function exitSpecial(after='main',n=0){
    const now=variant(d.run);
    if(!now)return;
    const info=now==='daily'?'本局进度会清空。今天的谜题还可以从头再玩。':`这趟已连过 ${d.streak} 站，结束后从第一站重新出发。`;
    sheet('endask',title('结束这趟夜游？')+guest(6,'solo')+note(info)+btn('继续夜游','start')+
      btn(after==='main'?'结束，回到主线':after==='lane'?'结束，前往所选小巷':'结束，换个玩法','leaveextra',after==='lane'?String(n):after,'under'))
  }
  function leaveSpecial(target){
    if(!variant(d.run))return;
    if(variant(d.run)==='endless')S.endTrip(d);else d.run=null;
    restoreMain();persist();home();
    if(target==='daily'||target==='endless')extra(target);
    else if(target!=='main')begin(Number(target))
  }
  function extra(kind){
    if(!['daily','endless'].includes(kind)||trial)return;
    const ongoing=variant(d.run);
    if(ongoing===kind){play(d.run);return}
    if(ongoing){exitSpecial(kind);return}
    const day=S.today(),daily=kind==='daily',p=dayPuzzle(day),station=d.streak+1;
    const rank=station<=7?3+station:Math.min(MAX,10+(station-7)*5);
    const l=daily?A.level(p.n,p.seed):A.level(rank);
    const r=T.ready(E.createRun(l));
    r.variant=kind;r.day=day;r.shop=null;if(!daily)r.distance=station;
    r.uses={hint:3,undo:3};d.parked=d.run||null;d.run=r;persist();play(r)
  }
  function extraWin(r){
    const daily=r.variant==='daily',again=daily&&r.day!==S.today();
    const msg=daily?(r.first?'这份首胜奖励已收入钱袋，明天换一盘新谜题。':'这道谜题已领过首胜奖励。'): `连过 ${r.streak} 站，最远纪录 ${r.bestStreak} 站。下一站会换一盘新的布局。`;
    sheet('win',overline(daily?r.day+' · 每日一巷':`无尽夜游　·　第 ${r.streak} 站`)+title(daily?'今日谜题解开啦！':r.record?'刷新最远纪录！':'又点亮一站！')+
      guest(daily?8:6,'hero-cat')+clockSummary(run)+(r.coins?`<div class="reward">${item('coin')}+${r.coins}</div>`:'')+
      note(msg)+(daily?btn('回到夜市','home')+btn(again?'挑战今天这盘':'再玩一次','extra','daily','under'):btn('前往下一站','extra','endless')+btn('保存连胜，回夜市','home','','under')),false);
    sound('win');spark($('.hero-cat'),30)
  }
  function backToFirst(){
    if(variant(run)!=='endless')return;
    S.endTrip(d);restoreMain();extra('endless')
  }
  function retryButtons(){
    return run.variant==='endless'?btn('回到第一站','firststation'):btn('重试原局','retry')+(run.variant==='daily'?'':btn('换个随机布局','shuffle','','alt-action'))
  }


  function openSettings(){
    sheet('setup',overline('小猫出巷　·　3.1')+title('灯下小憩')+
      `<div class="options">${[['music','夜市小调'],['sound','游戏音效'],['motion','动画效果']].map(([k,x])=>`<button data-act="toggle" data-val="${k}" role="switch" aria-checked="${d[k]}"><b>${x}</b><i></i></button>`).join('')}</div>`+
      (view==='home'&&!trial&&!S.preview?btn('存档与换机','harbor-open','','alt-action'):'')+
      btn('玩法指南','help','','alt-action')+(view==='play'?btn('继续小巷','close')+btn('保存并回夜市','home','','under'):btn('回夜市','close'))+
      `<small class="caption">${trial?'自由试关不影响闯关进度':S.preview?'试营业不保存进度 · 刷新重新体验':'进度自动保存在当前浏览器'}</small>`);
  }
  function help(){
    sheet('help',overline('汤圆的小提示')+title('怎么玩？')+
      `<div class="pose-demo">${[{color:1,len:2,dir:'N'},{color:4,len:2,dir:'W'},{color:2,len:3,dir:'N',bend:1},{color:3,len:3,dir:'W',bend:1}].map(t=>`<i class="pose-sample ${P.shape(t)}">${P.figure({...t,row:0,col:0},false)}</i>`).join('')}</div>
      <div class="manual">
      <p><b>限时出巷</b>　点到受阻的小猫会扣时间，第 1–3 巷扣 3 秒，4–7 巷扣 4 秒，从第 8 巷开始扣 5 秒。长按预览不扣秒。</p>
      <p><b>沿箭头走</b>　头、身体、尾巴都能点。拐弯猫占三格，两条路都要空。</p>
      <p><b>同色三只成团</b>　姿势不限，一只一座。最后一座刚好成团就安全。</p>
      <p><b>月亮和铃铛</b>　月亮数字是睡猫醒来前还要凑的组数。铃铛上有小猫头像，先接齐头像那种猫一组。长按可看花色名。</p>
      <p><b>四座出发</b>　看完一次视频加一座，最多六座。看视频时停表。</p>
      <p><b>小店接客</b>　开店送 4 枚印章，带客首通加 1 枚。六店共用两条委托路线，每巷每条路线第一次完成加 2 枚。每局最多用一份茶点。</p>
      <p><b>过关星星</b>　不用帮手得三星，用一两次得两星，更多得一星。茶点和加座也算。重玩可补星。</p></div>`+btn('知道啦','close'));
  }
  function orderUI(){
    if(view==='play'&&variant(run)){help();return}
    const n=view==='play'?run.level.number:(!variant(d.run)&&d.run?.level.number)||S.next(d)||MAX,sel=view==='play'?run.shop:d.active,lock=view==='play'&&run.moves>0;
    const choices=ids.filter(id=>d.shops[id]&&goalFor(n,id));
    if(!choices.length){help();return}
    const locations=choices.map(id=>{
      const q=S.offer(id,lock?run:null),paid=filled(id,n);
      const plus=q.extra&&!paid?`<em class="side-job">${q.met===false?'加奖已错过':q.rule+' +'+q.extra+' 币'}</em>`:'';
      return btn(stall(id)+`<b>${shops[id]}</b><small>${goalFor(n,id).text}</small><strong>${paid?'这单已送达':'+'+q.base+' 鱼币 · +2 印'}</strong>${plus}`,'task',id,'pick-shop '+(sel===id?'selected':''),lock)
    }).join('');
    sheet('order',overline(`第 ${n} 巷 · ${A.title(n)}`)+title(lock?'本巷委托':'今晚接哪一单？')+
      `<div class="duo job-list ${choices.length>2?'many':''}">${locations}</div>`+
      note(lock?'已经出发，错过委托也能正常通关。':view==='home'&&d.run?'选择将从下局生效。':choices.length>2?'相同委托只领一次。带客首通可再盖 1 枚印章。':'带客首通加 1 枚，首次完成这条委托再得 2 枚。')+
      (lock?btn('继续小巷','close'):btn('本局自由玩','task','none','alt-action')));
  }
  function setTask(id){
    const choice=id==='none'?null:id;
    if(choice&&!d.shops[choice])return;
    if(view==='play'&&!run.moves&&!variant(run)){run.shop=choice;close();markHint('');refreshBoard();tutorial();persist()}
    else if(view==='home'){d.active=choice;persist();home();if(d.run)toast('下局生效')}
  }
  function keyBell(color){
    return `<span class="key-bell" aria-hidden="true"><svg viewBox="0 0 64 64"><defs></defs><path d="M25 14V9a7 7 0 0 1 14 0v5M22 52a10 10 0 0 0 20 0" stroke="#6f3106" stroke-width="6" fill="#ffbf20"/><path stroke-linejoin="round" d="M32 9C15 9 11 20 10 34L4 49Q1 55 9 55H55Q63 55 60 49L54 34Q53 9 32 9Z" fill="#ffc733" stroke="#823e09" stroke-width="4"/><path d="M13 39Q10 10 35 11" fill="none" stroke-linecap="round" stroke="#fff79c" stroke-width="5"/><path d="M6 48H58" stroke="#e47710" stroke-width="5"/></svg>${cat(color)}</span>`
  }
  function bellSchool(t){
    sheet('bellschool',overline('小巷新朋友')+title('听，铃铛响了')+
      `<div class="bell-learn">${cat(t.color)}${keyBell(t.keyColor)}</div><div class="bell-trio">${cat(t.keyColor).repeat(3)}${svg('next')}${cat(t.color)}</div>`+
      `<p class="pitch">先接一组${colors[t.keyColor]}</p>`+
      note('铃铛里的小头像告诉你先接谁。凑齐三只，铃铛就会解开。长按小猫也能看清花色。')+btn('开始出巷','bellready'),false)
  }
  function placeBell(el,t,locked){
    const badge=el.querySelector('.key-bell');
    if(locked&&!badge)el.insertAdjacentHTML('beforeend',keyBell(t.keyColor));
    else if(!locked&&badge){badge.remove();if(d.motion)requestAnimationFrame(()=>{if(el.isConnected)spark(el,7)})}
    return locked
  }

  function stars(n,cls='stars'){return `<span class="${cls}">${[1,2,3].map(i=>item('star',i>n?'unearned':'')).join('')}</span>`}



  function start(){
    restoreMain();
    if(d.run?.timeLeftMs===0&&d.run.variant!=='endless'){run=d.run;reset();return}
    if(d.run)play(d.run);else if(S.next(d))begin(S.next(d));else photo()
  }
  function begin(n,force=false,shop=d.active){
    if(!Number.isInteger(n)||n<1||n>MAX||(!trial&&n>(S.next(d)||MAX)))return;
    if(!trial&&variant(d.run)){exitSpecial('lane',n);return}
    if(d.run&&!force&&!trial){
      if(d.run.level.number===n){start();return}
      sheet('replace',title('换一条小巷？')+cat(0,'solo')+note(`第 ${d.run.level.number} 巷还有小猫在等你。换巷后，这盘将从头开始。`)+btn('继续原来的小巷','start')+btn(`去第 ${n} 巷`,'force',n,'under'));return
    }
    const r=T.ready(E.createRun(A.level(n)));r.shop=shop&&d.shops[shop]?shop:null;r.uses={hint:3,undo:3};d.run=r;persist();play(r)
  }

  function play(r){
    mode('play');run=T.ready(r);settled=null;run.uses=run.uses||{hint:3,undo:3};
    const l=r.level;document.body.dataset.chapter=l.chapter;
    screen.innerHTML=`<div class="scene play ${l.cols>=7?'crowded':''}">
      <header class="gamehead">${orb('back','pause','暂停与返回')}<button data-act="help" class="gamename"><b>${specialLabel(run)}</b><small>${trial?'试关 · ':S.preview?'试营业 · ':''}${l.name}</small></button>${clockFace(r)}${orb('pause','pause','暂停')}</header>
      <div class="mission" id="mission"></div>
      <div class="playfield"><div id="board" class="board" role="group" aria-label="出巷棋盘" style="--cols:${l.cols};--rows:${l.rows}"><div class="dots">${'<i></i>'.repeat(l.cols*l.rows)}</div><div id="pieces"></div><svg id="trail" viewBox="0 0 ${l.cols*100} ${l.rows*100}" preserveAspectRatio="none"></svg></div></div>
      <div class="tip" role="status"></div>
      <div class="traywrap"><div class="benchLabel"><span>等候位 <b id="space"></b></span><small>${l.cols}×${l.rows} · ${A.config(l.number).kinds}种</small><span>剩 <b id="remaining"></b> 只</span></div><div class="bench"></div></div>
      <div class="tools">${[['undo','撤回',item('undo')],['hint','灵感',item('idea')],['rescue','加座',item('seat')+`<i class="movie" aria-hidden="true">${svg('play')}</i>`],['restart','重来',svg('restart')]].map(([id,label,icon])=>`<button data-act="${id}" aria-label="${label}" class="tool ${id}"><i class="tool-art">${icon}${id==='restart'?'':`<b data-count="${id}"></b>`}</i><strong>${label}</strong></button>`).join('')}</div>
    </div>`;
    refreshBoard();refreshSnacks();fit();tutorial();drawTime(run,0,0);
    loadBoard(r);
  }

  function loadBoard(r){
    // 首次联网进巷时先绘制布局并解码本关所需素材，期间不接受落子、不扣时间。
    const wait=runtime.boardArt(run);
    if(!wait){boardReady(r);return}
    const scene=$('.play'),token={};
    loading=token;scene.inert=true;
    game.classList.add('loading');
    screen.insertAdjacentHTML('beforeend',`<div class="prepare" role="status"><i></i>小猫正在集合…${btn('返回夜市','home','','under')}</div>`);
    function finish(ok){
      if(loading!==token||view!=='play'||r!==run)return;
      cancelLoading();
      if(ok)boardReady(r);
      else sheet('loaderror',title('小猫还没到齐')+note('图片没能加载完成，倒计时还没有开始。请检查网络后再试。')+
        btn('重新加载','reloadart')+btn('回夜市','home','','under'),false)
    }
    token.timer=setTimeout(()=>finish(false),15000);
    wait.then(()=>requestAnimationFrame(()=>finish(true)),()=>finish(false));
  }
  function cancelLoading(){
    if(!loading)return;
    clearTimeout(loading.timer);loading=null;
    game.classList.remove('loading');
    $('.prepare')?.remove();
    const play=$('.play');if(play)play.inert=false;
  }
  function boardReady(r){
    if(run.timeLeftMs===0)timeoutPanel();
    else if(run.status==='lost')fail();
    else {
      const lock=r.tiles.find(t=>E.isLocked(r,t));
      if(lock&&!d.bellTaught)bellSchool(lock);else resumeClock()
    }
  }
  function fit(){
    if(view!=='play'||!run)return;
    const f=$('.playfield'),board=$('#board');if(!f||!board)return;
    const l=run.level,s=Math.min(f.clientWidth/l.cols,f.clientHeight/l.rows);
    if(board.cellSize===s)return;
    board.cellSize=s;board.style.width=(s*l.cols)+'px';board.style.height=(s*l.rows)+'px';
  }
  function arrow(dir){
    return `<svg aria-hidden="true" class="arrow dir${dir}" viewBox="0 0 48 48"><g transform="rotate(${({N:0,E:90,S:180,W:270})[dir]} 24 24)"><path class="edge" d="M24 4 43 24H32V42H16V24H5Z"/><path class="rim" d="M24 4 43 24H32V42H16V24H5Z"/><path class="gem" d="M24 4 43 24H32V42H16V24H5Z"/><path class="shine" d="m12 21 12-13 11 12-11-7Z"/></g></svg>`
  }
  function piece(t){
    const l=run.level;
    const cell=document.createElement('button');cell.className='piece';cell.dataset.id=t.id;cell.dataset.dir=t.dir;
    cell.style.cssText=`left:${t.col*100/l.cols}%;top:${t.row*100/l.rows}%;`;
    cell.dataset.pose=P.shape(t);
    cell.innerHTML=`<i class="pad"></i>${t.len>1?P.figure(t):cat(t.color,'body')}${arrow(t.dir)}`;
    return cell
  }
  const findTile=id=>run?.tiles.find(t=>t.id===id);

  const boardCells=new Map();
  const tileEl=id=>boardCells.get(id)?.el;
  const remainingUse=id=>id==='rescue'?6-run.capacity:run.uses[id];
  const updateText=(el,value)=>{if(el.textContent!==String(value))el.textContent=value};
  // 同一局猫的造型和位置不变。撤回只补回刚出巷的猫，不重建整盘。
  function refreshBoard(){
    const pieces=$('#pieces');if(!pieces)return;
    const open=new Set(E.legalMoves(run).map(t=>t.id));
    const live=new Set(run.tiles.map(t=>t.id));
    for(const [id,cell] of boardCells){
      if(!live.has(id)){cell.el.remove();boardCells.delete(id)}
    }
    let batch=null;
    for(const t of run.tiles){
      let cell=boardCells.get(t.id);
      if(!cell){
        if(!batch)batch=document.createDocumentFragment();
        cell={el:piece(t),sleep:0,locked:false};
        batch.appendChild(cell.el);boardCells.set(t.id,cell);
      }
      const free=open.has(t.id),sleep=Math.max(0,(t.wake||0)-run.matches),locked=E.isLocked(run,t);
      if(cell.free===free&&cell.sleep===sleep&&cell.locked===locked)continue;
      const el=cell.el;
      if(cell.free!==free){
        el.classList.toggle('free',free);
        el.classList.toggle('blocked',!free);
        cell.free=free;
      }
      if(cell.sleep!==sleep){P.sleep(el,sleep);cell.sleep=sleep}
      if(cell.locked!==locked){placeBell(el,t,locked);cell.locked=locked}
      el.setAttribute('aria-label',`第${t.row+1}行第${t.col+1}列，${colors[t.color]}，${P.labels[el.dataset.pose]}，向${dirs[t.dir]}，${locked?'先接一组'+colors[t.keyColor]:sleep?'还要消除'+sleep+'组':free?'可以出发':'前面有猫'}`);
    }
    if(batch)pieces.appendChild(batch);
    const tray=$('.bench');
    if(tray.childElementCount!==run.capacity){
      tray.parentElement.style.setProperty('--places',run.capacity);
      while(tray.childElementCount<run.capacity)tray.appendChild(document.createElement('i'));
    }
    tray.classList.toggle('danger',run.tray.length>=run.capacity-1);
    for(let i=0;i<run.capacity;i++){
      const el=tray.children[i],t=run.tray[i];
      if(el.className&&el.dataset.wait===t?.id)continue;
      el.className=t?'hollow occupied':'hollow';
      if(t)el.dataset.wait=t.id;else delete el.dataset.wait;
      el.innerHTML=t?cat(t.color):paw();
    }
    updateText($('#space'),run.tray.length+' / '+run.capacity);updateText($('#remaining'),run.tiles.length);
    for(const el of all('[data-count]')){
      const n=remainingUse(el.dataset.count);updateText(el,n);
      el.parentElement.parentElement.classList.toggle('used',!n);
    }
    drawOrder()
  }
  function paw(){return '<svg class="paw" aria-hidden="true" viewBox="0 0 40 40" fill="currentColor"><ellipse cx="6" cy="18" rx="4.3" ry="5.5" transform="rotate(-25 6 18)"/><ellipse cx="14.5" cy="9" rx="4.4" ry="6"/><ellipse cx="25.5" cy="9" rx="4.4" ry="6"/><ellipse cx="34" cy="18" rx="4.3" ry="5.5" transform="rotate(25 34 18)"/><path d="M20 18C12 18 6 27 7 33C9 40 16 35 20 35S31 40 33 33C34 27 28 18 20 18"/></svg>'}
  function drawOrder(){
    const n=run.level.number,id=run.shop,o=goalFor(n,id),s=A.status(run,which(id));
    const canSelect=!variant(run)&&!!A.order(n,'tea')&&ids.some(k=>d.shops[k]);
    const add=S.offer(id,run);
    const more=add.extra&&!filled(id,n)&&s!=='miss'&&!trial?(add.met===false?'已错过加奖':add.met===true?'已加 '+add.extra+' 币':add.rule+' +'+add.extra+'币'):'';
    const side=s==='done'?(trial||filled(id,n)?'已接到':'待盖章'):s==='miss'?'已错过':o?(filled(id,n)?'已领赏':'+'+add.coins):'';
    const mission=$('#mission'),html=o?`<button class="orderline ${s}" data-act="order">${guest(storeGuest(id))}<span><small>${shops[id]} · ${more|| (s==='open'&&run.matches===1&&o.colors.length>1?'已接 1 / 2 组':(!run.moves&&ids.filter(k=>d.shops[k]).length>1?'点此换单':trial||filled(id,n)?'委托':'新单 +2 印'))}</small><b>${orderGuide(o,s)}</b></span><strong>${s==='open'&&side[0]==='+'?item('coin'):''}${side}</strong></button>`:
      `<button class="objective" data-act="${canSelect?'order':'help'}">${cat(0)}<span>${variant(run)==='daily'?'今日同一盘 · 首胜领 120 鱼币':variant(run)==='endless'?'已连过 '+d.streak+' 站 · 最远 '+d.bestStreak+' 站':canSelect?'自由出巷 · 点这里接单':n===1?'沿箭头出巷，同色三只成团':n===9?'河风捉影，自由成团':'同色三只成团，送所有小猫回家'}</span>${svg(canSelect?'swap':'help')}</button>`;
    if(mission.lastOrder!==html){mission.lastOrder=html;mission.innerHTML=html}
  }
  function tip(t='',mood=''){
    const el=$('.tip');if(!el)return;el.className='tip '+mood;
    el.textContent=t||(run.tray.length>=run.capacity-1?'快坐满啦，先凑齐一组。':run.matches===0?'长按小猫可以预览路线':'沿箭头走，前面不能有猫')
  }
  function tutorial(){
    if(run.status!=='playing')return;
    const n=run.level.number;
    if(n===1&&run.moves<3&&!d.tutorial){
      tip(run.moves?'凑齐三只同色小猫，就能腾出座位。':'点错扣 3 秒，长按小猫先看路。','warm');return
    }
    if(!run.moves){
      const tips=['','','站着、趴着都占两格，入座只算一只。','拐弯猫占三格，长按看两条路。','月亮上的数字，表示还要消几组才能叫醒它。','长按拐弯猫，看看尾巴有没有被挡。','月牙黑猫来啦，认准额头的小月亮。','先看两步，再用最后一个座位。','小金盏戴着白花，别把它认成橘猫。','先清出一条通道，再接被挡的猫。','点错扣 5 秒，长按拐弯猫看两条路。'];
      if(tips[n]){tip(tips[n],'warm');return}
      if(run.tiles.some(t=>E.isLocked(run,t))){tip('先凑齐铃铛上的花色，长按可看名字。','warm');return}
    }
    tip()
  }
  function markHint(id){if(hintId)tileEl(hintId)?.classList.remove('suggested');hintId=id;if(id)tileEl(id)?.classList.add('suggested')}
  function clearTrace(){
    if(!traceTimer)return;
    clearTimeout(traceTimer);traceTimer=0;$('#trail')?.replaceChildren();
    for(const el of all('.piece.jiggle,.piece.stuck,.piece.checking,.extra-cell.collision'))el.classList.remove('jiggle','stuck','checking','collision')
  }
  function trace(t,wrong=false){
    if(!t||!run||run.status!=='playing')return;
    clearTrace();
    const [dx,dy]=vec[t.dir],l=run.level, hits=E.blockers(run,t),sleep=t.wake-run.matches;
    const rays=E.rays(t),traceSvg=$('#trail');
    let nearest=null;
    traceSvg.innerHTML=rays.map((p,i)=>{
      const x=p.col+.5,y=p.row+.5;
      let len=dx>0?l.cols-x-.01:dx<0?x-.01:dy>0?l.rows-y-.01:y-.01,hit=null;
      for(const b of hits){
        E.cells(b).forEach((q,segment)=>{
          const sx=q.col-p.col,sy=q.row-p.row,a=sx*dx+sy*dy;
          if(sx*dy!==sy*dx||a<=0||a>len)return;
          hit={b,segment,i,dist:a};len=a;
        })
      }
      if(hit){
        if(!nearest||hit.dist<nearest.dist)nearest=hit;
        const el=tileEl(hit.b.id);
        if(hit.segment)el.querySelector('[data-segment="'+hit.segment+'"]')?.classList.add('collision');
        else el.classList.add('stuck');
        len-=.17
      }
      const color=hit?'#ff987a':sleep>0||E.isLocked(run,t)?'#e3c6ff':'#a3ffba';
      const path=`M${100*(x+.2*dx)} ${100*(y+.2*dy)} L${100*(x+len*dx)} ${100*(y+len*dy)}`;
      return `<g stroke-linecap="round"><path d="${path}" stroke="#102342" stroke-width="11"/><path d="${path}" stroke="${color}" stroke-width="6" stroke-dasharray="7 9"/><circle cx="${100*(x+len*dx)}" cy="${100*(y+len*dy)}" r="9" fill="${color}" stroke="#0d3054" stroke-width="3"/></g>`
    }).join('');
    tileEl(t.id)?.classList.add(wrong?'jiggle':'checking');
    if(E.isLocked(run,t)){
      tip(`先凑齐三只${colors[t.keyColor]}，就能解开铃铛。`,'warm');
      $('.tip')?.insertAdjacentHTML('afterbegin',cat(t.keyColor,'key-guide'))
    }
    else if(sleep>0)tip(`${colors[t.color]}还在睡，再消 ${sleep} 组就会醒。`,'warm');
    else if(nearest)tip(`${nearest.i?'尾巴这条路':dirs[t.dir]+'面'}被${colors[nearest.b.color]}${nearest.segment?'的身体':''}挡住了。`,'alert');
    else tip(rays.length===2?'两条路都通，点一下就能出巷。':`可以向${dirs[t.dir]}出巷，轻点让它出发。`,'warm');

    traceTimer=setTimeout(()=>{clearTrace();if(view==='play'&&run?.status==='playing')tip()},wrong?1320:1900)
  }
  function clearHold(){if(hold)clearTimeout(hold.timer);hold=null}
  screen.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.piece');if(!el||modal||loading||runtime.away||!e.isPrimary||e.button!==0)return;
    suppress=null;clearHold();const id=el.dataset.id;
    hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{if(!modal&&view==='play'){suppress=id;trace(findTile(id))}},310)}
  });
  screen.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>14)clearHold()});
  window.addEventListener('pointerup',clearHold);window.addEventListener('pointercancel',clearHold);
  function fly(t,geo,index,slot,matched){
    if(!geo||!slot)return;
    const {origin,stage:b,box}=geo,dest=geo.slots[index];
    const sx=origin.left+origin.width/2,sy=origin.top+origin.height/2;
    let ex=0,ey=0;
    if(t.dir==='N')ey=box.top-sy;if(t.dir==='S')ey=box.bottom-sy;if(t.dir==='W')ex=box.left-sx;if(t.dir==='E')ex=box.right-sx;
    const v=origin.width*(t.len>1?1:.75),copy=document.createElement('div');copy.className='fly';copy.style.cssText=`left:${sx-b.left-v/2}px;top:${sy-b.top-v/2}px;width:${v}px`;copy.innerHTML=t.len>1?P.figure(t,false)+cat(t.color,'land'):cat(t.color);fx.appendChild(copy);
    if(t.len>1){
      copy.dataset.dir=t.dir;
      copy.querySelector('.figure').animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:168,fill:'forwards'});
      copy.querySelector('.land').animate([{opacity:0},{opacity:0,offset:.58},{opacity:1}],{duration:165,fill:'both'})
    }
    const dx=dest.left+dest.width/2-sx,dy=dest.top+dest.height/2-sy;
    const anim=copy.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${ex}px,${ey}px) scale(.79)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${dest.width/v})`,opacity:matched?.32:.95}],{duration:310,easing:'cubic-bezier(.3,.06,.23,1)'});
    anim.onfinish=()=>copy.remove();
    if(!matched)slot.querySelector('.kitty')?.animate([{opacity:0},{opacity:0,offset:.79},{opacity:1}],{duration:330});
  }
  function move(id){
    if(!run||run.status!=='playing'||modal||view!=='play')return;
    if(suppress===id){suppress=null;return}
    const t=findTile(id);if(!t)return;
    const before=run.tray.findIndex(x=>x.color===t.color);
    const was=A.status(run,which(run.shop)),result=E.move(run,id);
    if(!result.ok){
      if(clock.miss()){trace(t,true);if(run.shop==='flower')drawOrder();persist()}
      return
    }
    // 本次落子不改变座位宽度。在任何 DOM 写入前一次性读取动画几何位置。
    const geo=d.motion?{origin:tileEl(id).getBoundingClientRect(),stage:game.getBoundingClientRect(),
      box:$('#board').getBoundingClientRect(),slots:Array.from($('.bench').children,el=>el.getBoundingClientRect())}:null;
    clearTrace();markHint('');
    if(result.won||result.lost){clock.stop();if(!trial)harbor.record(run)}
    const matched=result.matched.length>0,step=A.status(run,which(run.shop));
    if(run.level.number===1&&matched)d.tutorial=true;
    if(result.won){settled={reward:trial?null:S.settle(d,run,step,deliveryColor(run)),step,n:run.level.number,shop:run.shop};d.run=null;restoreMain()}
    else d.run=run;
    persist();refreshBoard();
    const index=matched?before+2:run.tray.findIndex(x=>x.id===id),dest=$('.bench').children[index];
    fly(t,geo,index,dest,matched);sound('pick',t.color);
    if(matched){
      gather(t,before,geo);
      const token=run;
      setTimeout(()=>{if(run!==token||view!=='play')return;sound('match',t.color);spark(dest,15)},d.motion?305:0);
      if(step==='done'&&was==='open'){deliveryToast()}
      else if(step==='miss'&&was==='open')tip('错过这单也能过关，或撤回再试。','alert');
      else tip('三只成团，座位腾出来啦！','warm')
    }else tutorial();
    if(result.won||result.lost){
      const token=run;
      transition=setTimeout(()=>{if(run!==token||view!=='play')return;result.won?win():fail()},d.motion?590:45);
    }
  }


  function use(id){
    if(!run||view!=='play'||run.status==='won'||run.timeLeftMs===0)return;
    if(id==='undo'&&!remainingUse(id)&&d.snacks.sweet&&!canSnack('sweet')){pantry();return}
    if(id==='undo'&&!remainingUse(id)&&d.shops.sweet&&!trial&&!run.snackUsed){toast('免费撤回已用完，去「茶点」看看回步团子吧。');return}
    if(!remainingUse(id)){toast(id==='rescue'?'座位已加满，本局最多六座。':'这局的次数已用完，重来可恢复。');return}
    if(id==='undo'&&!run.history.length){toast('还没有可以撤回的脚步。');return}
    clearTrace();markHint('');
    if(id==='hint'){
      const h=A.hint(run,which(run.shop));
      if(!h.id){
        const back=A.rewind(run);
        if(back&&run.uses.undo){rewindPanel(back);return}
        tip(h.limited?'暂时没算出路线，没有扣次数。':'这条路走不通了，试试加座或重来。','alert');return
      }
      run.toolsUsed++;run.uses.hint--;markHint(h.id);sound('hint');tip(h.order?'跟着提示圈走，能完成委托。':'试试圈里的小猫，后面还有路。','warm')
    }else if(id==='rescue'){
      offerSeat();return
    }else if(id==='undo'){goBack(1);return}
    refreshBoard();persist();
  }
  function goBack(k){
    if(run.timeLeftMs===0||!run.uses.undo||k<1||k>run.history.length)return;
    const copy={...run,uses:{...run.uses}},oldTools=run.toolsUsed;
    for(let i=0;i<k;i++){if(!E.undo(copy).ok){toast('这段进度暂时不能回退。');return}}
    copy.toolsUsed=oldTools+1;copy.uses.undo--;run=d.run=copy;
    close();sound('undo');clearTrace();markHint('');refreshBoard();persist();
    tip(k===1?'回到上一步，换条路试试。':`回到第 ${run.moves} 步，这次换只猫。`,'warm')
  }
  function slotLabel(){return ad.mode()==='preview'?'试玩加一座':'看视频加一座'}
  function offerSeat(){
    if(!run||run.status==='won'||run.timeLeftMs===0||run.capacity>=6)return;
    const preview=ad.mode()==='preview',none=ad.mode()==='unavailable';
    sheet('seat',overline(`本局已加 ${run.capacity-4} / 2 座`)+title(none?'视频暂不可用':`${run.capacity} 座变 ${run.capacity+1} 座`)+item('seat','solo')+
      note(none?'这盘可以用四座通关。试试撤回一步，或换个走法。':preview?'本地试玩不播放真实广告。点下方按钮模拟完整观看一次，加一个等候位。':'完整观看一次激励视频，加一个等候位。中途离开不加座。')+
      (none?'':btn(preview?'模拟看完，加一座':'观看视频，加一座','watch'))+
      btn(none?'返回':'暂不加座','seatback','',none?'cta':'under'),false)
  }
  function leaveSeat(msg=''){
    if(run.status==='lost')fail(true);else close();
    if(msg)toast(msg,2700)
  }
  async function watchSeat(){
    if(modal!=='seat'||!run||run.status==='won'||run.capacity>=6)return;
    const token=run,cap=run.capacity,test=ad.mode()==='preview';
    sheet('watching',overline(test?'本地试玩':'激励视频')+title(test?'正在模拟观看':'正在打开视频')+item('seat','solo')+
      note('完整观看后，座位会自动增加。')+btn('取消','stopad','','under'),false);
    const ticket=overlay.firstElementChild;
    M.set({music:false,sound:false});
    let receipt;
    try{
      receipt=test?await new Promise(resolve=>setTimeout(()=>resolve({ok:true}),800)):await ad.watch()
    }catch(_){receipt={ok:false}}
    if(modal!=='watching'||ticket!==overlay.firstElementChild)return;
    M.set(d);
    if(token!==run||cap!==run.capacity||run.status==='won'||view!=='play')return;
    if(!receipt?.ok||!E.rescue(run).ok){
      leaveSeat(receipt?.reason==='cancelled'?'未看完，座位保持不变。':'视频未完成，没有加座。');return
    }
    close();refreshBoard();persist();sound('order');spark($('.bench .hollow:last-child'),16);
    tip(`加座成功！本局已有 ${run.capacity} 个座位。`,'warm')
  }

  function confirmRestart(){
    const kind=variant(run);
    const body=kind==='daily'?'今天的棋盘不变，时间和免费次数重置。加过的座位会保留。':kind==='endless'?`已连过 ${d.streak} 站。重新出发将从第一站开始，最远纪录会保留。`:'时间、灵感和撤回补满。留在这一巷，已经加的座位会保留。';
    sheet('restart',title('重新出发？')+cat(1,'solo')+note(body)+retryButtons()+btn('继续当前局','close','','under'))
  }
  function pause(){
    const l=run.level,m=l.metrics;
    sheet('pause',overline(specialLabel(run)+' · '+l.name)+title('歇个脚吧')+guest(2,'solo')+clockSummary(run)+
      note(`${l.cols}×${l.rows} 格　·　${A.config(l.number).kinds} 种猫　·　${l.par} 只`)+
      `<small class="caption">决策压力 ${(which(run.shop)==='sweet'?m.alternatePressure:m.pressure).toFixed(1)}　·　最长遮挡链 ${m.depth} 只</small>`+
      btn('继续小巷','close')+btn(trial?'换一巷试试':'设置与玩法',trial?'trialmap':'settings','','alt-action')+
      btn(trial?'退出试关':'保存并回夜市','home','','under')+(variant(run)?btn('结束夜游','endask','','under compact-link'):''))
  }
  function rewindPanel(back){
    sheet('dead',title('换一条路试试')+cat(4,'solo')+note(`继续走会坐满。退回 ${back} 步就能换条路，只用 1 次撤回。`)+btn(`回到第 ${run.moves-back} 步`,'rewind',back)+btn('我再想想','close','','under'));
  }
  function fail(silent=false){
    const back=A.rewind(run),can=run.uses.undo>0,kind=variant(run);
    if(!silent)sound('lose');
    sheet('lost',overline(`${specialLabel(run)} · 已出发 ${run.moves} 只`)+title('座位挤满啦')+cat(4,'solo')+clockSummary(run)+
      note(back&&can?`第 ${run.moves-back} 步后还有路，回退 ${back} 步只用 1 次撤回。`:kind==='endless'?'可以先尝试解围。回到第一站会结束本次连胜。':can?'试试撤回一步，或者免费重开这一巷。':'换个顺序，小猫就能一起回家。')+
      (can?btn(back>1?`回到第 ${run.moves-back} 步`:'撤回一步','rewind',back||1):'')+
      (run.capacity<6?btn(slotLabel(),'rescue','',can?'alt-action':'cta'):'')+
      (kind==='endless'?btn('结束连胜，从头出发','firststation','','under'):btn('重试原局','retry','','under'))+
      `<div class="lost-menu">${kind?'':btn('换个布局','shuffle','','under compact-link')}${btn(trial?'换一巷':'回夜市',trial?'trialmap':'home','','under compact-link')}</div>`,false)
  }
  function win(){
    const {reward:r,step,n,shop:id}=settled;
    if(trial){
      sheet('win',overline('自由试关 · 不计入进度')+title(`第 ${n} 巷走通啦！`)+guest(0,'hero-cat')+clockSummary(run)+
        note(`接回 ${run.moves} 只小猫，共用 ${run.capacity} 座。`)+btn('换一巷试试','trialmap')+
        btn('再来一个布局','shuffle','','alt-action')+btn('退出试关','home','','under'),false);
      sound('win');spark($('.hero-cat'),28);return
    }
    if(variant(run)){extraWin(r);return}
    const first=n===1&&!ids.some(i=>d.shops[i]),last=n===MAX,chapterEnd=n%chapterSize===0&&r.first;
    const serviced=id&&d.shops[id]&&r.stamps>0;
    let message=r.orderNew?`${shops[id]}接单成功，内含 ${S.bonus(id)} 枚额外鱼币。`:step==='miss'?'这次没赶上委托，改天还可以再约。':first?'攒够开张的钱啦，给朋友留张桌吧。':last?'满城灯火，来留张合照吧。':r.rating===3?'没用小帮手，三颗星全拿到啦！':'少用小帮手，重玩能补星。';
    if(serviced)message=(r.orderNew?`${colors[d.visitors[id]]}来${shops[id]}啦！`:'')+[r.deliveryStamps?'带客首通 +1':'',r.orderStamps?'新委托 +2':''].filter(Boolean).join('，')+' 枚印章。';
    if(r.specialTip)message=message+' 另得 '+r.specialTip+' 枚挑战鱼币。';
    const visit=r.orderNew&&d.orders[id].length===1;
    const act=first?'choose':chapterEnd?'chapter':last?'photo':visit?'visit':'next';
    const label=first?'挑一家店开张':chapterEnd?r.guest!==null?'认识'+catNames[r.guest]:'查看本章故事':last?'去拍合照':visit?'看客人入座':'下一巷';
    sheet('win',overline(`第 ${n} 巷　·　${run.matches} 组成团`)+title(last?'一百八十巷全亮啦！':chapterEnd?'整章点亮了！':r.orderNew?'客人到齐啦！':'小猫都到家啦！')+
      stars(r.rating)+(serviced?serviceModel(id,d.visitors[id],true):guest(r.guest??(r.orderNew?storeGuest(id):0),'hero-cat'))+clockSummary(run)+
      `<div class="reward">${item('coin')}+${r.coins}${r.stars?item('star')+'+'+r.stars:''}${r.stamps?seal('+'+r.stamps):''}</div>`+note(message)+(serviced?stampTrack(which(id),r):'')+btn(label,act,chapterEnd?n/chapterSize-1:'')+
      (first||visit&&!last&&!chapterEnd?btn('先去下一巷','next','','under'):btn('回夜市','home','','under'))+
      (step==='miss'?btn('再试这单','retry','','under compact-link'):''),false);
    sound('win');spark(serviced?$('.service'):$('.hero-cat'),31);
    if(serviced)setTimeout(()=>{if(modal==='win'){sound('stamp');spark($('.reward .seal-value'),12)}},580)
  }
  function next(){
    if(!settled){start();return}
    const n=settled.n+1;if(n<=MAX)begin(n,true);else photo();
  }
  function reset(shuffle=false){
    if(!run)return;
    if(run.variant==='endless'){backToFirst();return}
    const again=run.status!=='won',n=run.level.number;
    const r=T.ready(E.createRun(shuffle&&run.variant!=='daily'?A.level(n):run.level));
    if(again)while(r.capacity<run.capacity)E.rescue(r);
    if(run.variant==='daily'){r.variant='daily';r.day=run.day}
    r.shop=run.shop;r.uses={hint:3,undo:3};d.run=r;persist();sound('restart');play(r)
  }
  function visit(){
    const id=settled.shop;d.lastCat=storeGuest(id);d.streetPage=shopPage(id);persist();
    home('',`${colors[d.visitors[id]]}坐好啦！印章已收好。`);
    peekClient(id);sound('order')
  }

  function dispatch(act,val){
    const n=Number(val);
    if(view==='play'&&!modal&&run.status!=='playing')return;
    if(!['undo','hint','rescue','build','collect','pet','retry','hang'].includes(act))sound('tap');

    if(act.startsWith('harbor-')){if(!trial&&!S.preview&&view==='home')harbor.dispatch(act,val);return}
    switch(act){
      case 'tourshop':if(S.tour)shop('star');return;
      case 'district':district(n);return;
      case 'explore':explore();return;
      case 'extra':extra(val);return;
      case 'firststation':backToFirst();return;
      case 'endask':exitSpecial();return;
      case 'leaveextra':leaveSpecial(val);return;
      case 'journal':journal(n);return;
      case 'claim':claim(val);return;
      case 'turnpage':map(n);return;
      case 'currentmap':map();return;
      case 'jumpmap':map(Math.floor((n-1)/10));return;
      case 'chapter':if(view==='play')home();chapterScene(n);return;
      case 'bellready':d.bellTaught=true;persist();close();return;
      case 'greet':if(d.guests.includes(n)){d.lastCat=n;persist();home('',catWords[n][0]);sound('meow',n%3)}return;
    }
    switch(act){
      case 'start':start();break;
      case 'reloadart':if(modal==='loaderror'&&run)play(run);break;
      case 'force':begin(n,true);break;
      case 'level':begin(n);break;
      case 'settings':openSettings();break;
      case 'toggle':d[val]=!d[val];configure();persist();$(`[data-val="${val}"]`,overlay)?.setAttribute('aria-checked',String(d[val]));if(val==='sound'&&d.sound)sound('coin');break;
      case 'pet':pet();break;
      case 'shop':shop(val);break;
      case 'choose':home();choose();break;
      case 'visit':visit();break;
      case 'collect':collect();break;
      case 'select':selectShop(val);break;
      case 'build':build(val);break;
      case 'snip':cutRibbon(val);break;
      case 'winbook':if(modal==='win'&&!trial){home();pantry()}break;
      case 'pantry':pantry(val);break;
      case 'asktrade':askTrade(val);break;
      case 'trade':trade(val);break;
      case 'eat':eat(val);break;
      case 'leavepreview':if(S.preview){location.hash='';setTimeout(()=>location.reload(),0)}break;
      case 'order':case 'homeorder':orderUI();break;
      case 'task':setTask(val);break;
      case 'pause':pause();break;
      case 'help':help();break;
      case 'cats':album(val!==''?n:actor);break;

      case 'map':if(view==='play')home();map();break;
      case 'photo':case 'viewphoto':if(view==='play')home();photo(val!==''?n:null);break;
      case 'hang':hang(n);break;
      case 'undo':case 'hint':case 'rescue':use(act);break;
      case 'rewind':goBack(n);break;
      case 'restart':confirmRestart();break;
      case 'retry':reset();break;
      case 'shuffle':reset(true);break;
      case 'trialmap':if(trial)map();break;
      case 'watch':watchSeat();break;
      case 'seatback':leaveSeat();break;
      case 'stopad':ad.cancel();M.set(d);leaveSeat('观看已取消，没有加座。');break;
      case 'next':next();break;
      case 'home':home();break;
      case 'close':close();break;
    }
  }
  game.addEventListener('click',event=>{
    if(runtime.away)return;
    const el=event.target.closest('button');
    if(loading&&el?.dataset.act!=='home')return;
    M.init();
    if(!el){if(event.target.matches('.shade[data-can-close="1"]'))close();return}
    if(el.disabled||modal&&!overlay.contains(el))return;
    if(view==='play'&&!modal&&(document.hidden||!clock.check()))return;
    if(el.dataset.id){move(el.dataset.id);return}
    if(el.dataset.act)dispatch(el.dataset.act,el.dataset.val||'')
  });
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||runtime.away)return;
    if(loading){home();return}
    if(modal){if($('.shade')?.dataset.canClose==='1')close()}
    else if(view==='play'&&run.status==='playing'&&clock.check())pause();
  });
  function syncIncome(){
    const active=view==='home'&&!modal&&!runtime.away;
    if(!active&&incomeTick){clearInterval(incomeTick);incomeTick=0}
    if(active&&!incomeTick){refreshIncome();incomeTick=setInterval(refreshIncome,10000)}
  }
  runtime.watch(hidden=>{
    game.classList.toggle('suspended',hidden);
    M.background(hidden);syncIncome();
    if(hidden){
      clearHold();clock.freeze();persist()
    }else resumeClock()
  },fit);
  if(trial){begin(trial,true);if(chooseTrial)map()}else {home();if(S.preview&&!S.tour)choose()}

})();
