/* 小猫出巷 · 按难度带生成。每个种子可复现，校验和实际点击共用引擎。 */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.LaneBuilder = factory(root.NightEngine);
})(typeof globalThis!=='undefined'?globalThis:this, function(E){
  'use strict';
  // 列、行、猫数、种类、两格、三格、睡猫数、最高苏醒组数、穿插率、委托前两色。
  const configs=[
    [5,5,15,4,2,0,0,0,.12,0,1],
    [5,6,21,5,3,0,0,0,.22,2,0],
    [6,6,24,5,4,1,0,0,.32,1,2],
    [6,7,27,6,4,1,2,1,.42,2,3],
    [6,8,33,6,5,2,3,2,.49,3,1],
    [7,8,36,7,6,2,4,2,.58,1,2],
    [7,9,42,7,6,3,5,2,.65,0,4],
    [8,9,48,8,7,4,6,3,.73,2,4],
    [8,10,54,8,8,5,7,3,.80,5,6],
    [9,11,63,9,10,6,9,3,.88,3,2]
  ].map(([cols,rows,size,kinds,doubles,triples,sleep,wakeMax,mix,a,b],i)=>({number:i+1,cols,rows,size,kinds,doubles,triples,sleep,wakeMax,mix,a,b}));
  const names=[
    '晚风来信','伸个懒腰','转角捉迷藏','午睡的水蓝','花影叠叠','月牙醒醒','紫藤小径','金铃穿桥','河风捉影','桥头开席',
    '巷口纸伞','梨花敲门','栗子香气','风吹窗纸','叮当门环','糯米小团','戏台锣鼓','灯下猜谜','胡同转角','糖人吹月',
    '爪印邮局','琉璃弹珠','藤萝垂窗','追风的纸鹤','两串流苏','瓦上小憩','遇见萤火','旧铺新灯','长街赴约','万家灯明',
    '铃铛响了','绿水弯弯','芦苇哨声','河湾小渡','石阶倒影','薄荷冰露','三叶风车','蒲草迷藏','柳梢秋千','荷叶小伞',
    '竹篮漂流','鲤鱼吐泡','青石板路','野莓汽水','小船悠悠','波光碎银','绣球花岸','浣衣人家','船夫的信','河心茶席',
    '叶笛晚歌','渔网晒月','追逐蜻蜓','草尖露珠','青苔桥墩','水车又转','沿岸的风','柳帘之后','轻舟回首','绿意满船',
    '橘香靠岸','木箱叠叠','海盐糖果','鸥鸟问路','帆布口袋','琥珀汽灯','风向标','贝壳零钱','捡到瓶信','柑橘成山',
    '拴船木桩','栈桥脚步','甲板午餐','白帆远行','老船长','海风杂货','桶里的鱼','橘皮小灯','锚边等候','潮声来了',
    '浮标摇摆','沙堡国王','螺号回音','日落装船','跳上跳下','暖橙果酱','拾光小贩','灯塔转身','吹响汽笛','满载归来',
    '追星小队','夜市开锣','流星棉糖','星形饼干','旋转木马','高高气球','玻璃星瓶','影子剧场','转角乐队','跳跳小摊',
    '望远镜','星河摊车','烟火纸筒','缎带飞舞','夜风许愿','头顶北斗','灯影魔术','布偶换装','沙漏小屋','秘密星图',
    '七彩弹珠','彗星尾巴','捞起银河','星光花束','舞台中央','口袋星尘','霓虹招牌','星星归位','满街喝彩','天幕烟花',
    '云朵敲门','藤椅摇摇','庭前海棠','飞檐风铃','丝绸软垫','晴天娃娃','紫阳花径','石子小路','窗沿打盹','白云落地',
    '长廊转弯','空中茶桌','棉被山丘','鹿角花架','扑向彩蝶','蔷薇拱门','踩过云梯','雨后水洼','墙头小客','泡泡漫天',
    '铃兰幽径','找回毛线','画里藏猫','云影溜走','半空花园','满园芬芳','软软落脚','钟楼晚风','庭中月色','云端舞会',
    '新月入港','蓝鲸邮差','夜航船票','贝壳耳语','咸风吹灯','月牙挂帆','迷雾航线','夜色鱼群','长桥相逢','浪花信笺',
    '灯塔守望','船尾追光','深蓝绒毯','月下礁石','夜潮拍岸','海面琴键','银色波纹','弦月小艇','远处笛声','港湾集会',
    '邮船到站','猫爪航图','穿过云海','风帆再起','最后一班','归途晚餐','码头拥抱','满港流灯','大家都到啦','月圆出巷'
  ];
  const prop=n=>configs[Math.max(0,Math.min(E.COUNT-1,(n|0)-1))];
  const title=n=>names[prop(n).number-1];
  // 过桥后依次来到河畔、码头、市集、庭院和夜港。每章有自己的留白形状，
  // 同章也会换棋盘长宽比。加深难度只按后文实测的压力区间判定，不把关号当难度。
  const stages=[
    // 截止关、列、行、猫、双格、转角、睡猫、色铃、穿插率
    [ 20, 9,11,63,10,6, 9,0,.83],
    [ 30,10,10,63,11,6, 9,0,.86],
    [ 40, 9,12,66,10,6, 8,2,.86],
    [ 50,10,11,66,11,6, 8,3,.89],
    [ 60, 9,12,66,12,6, 8,4,.93],
    [ 70,10,11,69,12,6, 8,4,.90],
    [ 80, 9,12,69,12,7, 8,5,.94],
    [ 90,10,11,72,12,7, 8,5,.96],
    [100,10,12,72,12,7, 8,6,.95],
    [110,10,11,75,12,7, 9,6,.97],
    [120,10,12,75,13,7, 9,7,.97],
    [130,10,12,78,12,7, 9,7,.98],
    [140,10,12,78,13,7,10,7,.99],
    [150,10,12,81,12,8,10,8,.99],
    [160,10,12,81,13,8,10,8,.99],
    [170,10,12,84,13,8,10,9,1.0],
    [180,10,12,84,14,8,10,9,1.0]
  ];
  for(const p of configs)Object.assign(p,{chapter:0,bells:0,repeat:p.number===7});
  for(let n=configs.length+1;n<=E.COUNT;n++){
    const [,cols,rows,size,doubles,triples,sleep,bells,mix]=stages.find(x=>n<=x[0]);
    const chapter=Math.floor((n-1)/E.CHAPTER_SIZE);
    const a=(n*5+chapter+Math.floor(n/9))%9,b=(a+1+(n*3+chapter)%8)%9;
    configs.push({number:n,chapter,cols,rows,size,kinds:9,doubles,triples,sleep,bells,wakeMax:3,
      mix,a,b,repeat:n%10===6})
  }

  const range=n=>{const a=new Array(n);for(let i=0;i<n;i++)a[i]=i;return a};
  const seedNow=()=>globalThis.crypto?.getRandomValues?globalThis.crypto.getRandomValues(new Uint32Array(1))[0]:(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
  function random(seed){
    return ()=>{seed=(seed+0x6d2b79f5)>>>0;let t=Math.imul(seed^seed>>>15,seed|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  }
  function mix(a,rnd){
    for(let i=a.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  // 前六只可按两种顺序成团，覆盖两条委托路线。连消委托另保留第三组的交换位置。
  function coloring(rule,rnd){
    const {number:n,size,kinds,a,b}=rule;
    const sequence=n===1?[a,a,a,b,b,b]:rule.repeat?[a,a,a,b,b,b,a,a,a]:[a,b,a,a,b,b];
    const allocation=range(kinds).map(c=>sequence.filter(v=>v===c).length/3), bag=[];
    while(sequence.length+3*bag.length<size){
      const low=Math.min(...allocation);
      const c=mix(range(kinds).filter(c=>allocation[c]===low),rnd)[0];
      ++allocation[c];bag.push(c);
    }
    mix(bag,rnd);
    for(let i=1;i<bag.length;i++)if(bag[i-1]===bag[i]){
      const j=bag.findIndex((c,k)=>k>i&&c!==bag[i]);
      if(j>=0)[bag[i],bag[j]]=[bag[j],bag[i]]
    }
    // 最多留一只下组的猫。当前组的末只在第 3 或 4 座入座并立即消除。
    let carry=0;
    for(let i=0;i<bag.length;i++){
      const c=bag[i], d=bag[i+1], block=Array(3-carry).fill(c);
      carry=Number(d!==undefined&&d!==c&&(n===1?i===0:rnd()<rule.mix));
      if(carry)block.splice(Math.floor(rnd()*block.length),0,d);
      sequence.push(...block)
    }
    return sequence
  }
  // 每行/列从两端向内，取第一个未分配的格子做头，尾巴占其后连续的格子。
  // 路上只能有更早安排出巷的猫，几何依赖天然无环。
  function gapCells(p,gaps,rnd) {
    const {cols:w,rows:h,chapter}=p;
    const all=mix(range(w*h),rnd),count=Math.floor(gaps*.74),shape=[];
    if(chapter){
      const add=(x,y)=>{if(x>=0&&x<w&&y>=0&&y<h)shape.push(y*w+x)};
      const cx=(w>>1)-(rnd()<.5?1:0),cy=(h>>1)-(rnd()<.5?1:0);
      const side=rnd()<.5, phase=rnd()*5;
      if(chapter===1){ // 河的两岸以短桥相连
        for(let y=0;y<h;y++)if(y%4!==2)add(cx+Math.round(Math.sin(y*.65+phase)),y)
      }else if(chapter===2){ // 栈桥间空出两道船位
        for(let t=0;t<4;t++)for(const x of [2,w-3])add(x,side?h-t-1:t)
      }else if(chapter===3){ // 灯塔沿十字街心散开
        add(cx,cy);
        for(let t=1;t<=2;t++)for(const d of [-t,t]){add(cx+d,cy);add(cx,cy+d)}
      }else if(chapter===4){ // 庭院四隅对称收边
        for(let t=0;t<2;t++)for(const x of [0,w-1])for(const y of [0,h-1])add(x,y+(y?-t:t))
      }else { // 弯月形港湾
        for(const offset of [0,-1,1,-2,2,-3,3]){
          const x=Math.floor((offset*offset+1)/3);add(side?w-1-x:x,cy+offset)
        }
      }
    }
    return [...new Set([...shape,...all])].slice(0,count)
  }

  // 走廊顺序与种子绑定。相同尺寸共享只读的格子索引，不复用任何一局的摆放结果。
  const streets=new Map();
  function corridors(cols,rows){
    const key=cols*16+rows;
    if(streets.has(key))return streets.get(key);
    const lines=[];
    for(let x=0;x<cols;x++){
      const a=range(rows).map(y=>y*cols+x);
      lines.push({v:a,d:0},{v:a.slice().reverse(),d:2})
    }
    for(let y=0;y<rows;y++){
      const a=range(cols).map(x=>y*cols+x);
      lines.push({v:a,d:3},{v:a.slice().reverse(),d:1})
    }
    streets.set(key,lines);
    return lines
  }

  function layout(p,rnd,colors){
    const {number:n,rows,cols,size,doubles,triples}=p, total=rows*cols;
    const grid=new Int16Array(total).fill(-1), tiles=[], directions=[0,0,0,0];
    const gaps=total-size-doubles-2*triples;
    for(const id of gapCells(p,gaps,rnd))grid[id]=-2;
    const lines=corridors(cols,rows).map(({v,d})=>({v,d,j:0,links:0,w:0}));
    const hits=[], flats=[], bends=[];
    const preferredRoots=n<=10?5+(n>>1):10+Math.floor((n-10)/14);
    let roots=0, straight=0, turns=0, vertical=0, elbows=0;
    const curved=[0,0,0,0];
    for(let i=0;i<size;i++){
      const color=colors[i],pref=roots<preferredRoots?1.8:.18;
      hits.length=flats.length=bends.length=0;
      const forbidden=z=>p.repeat?i>=6&&i<9&&z>=3&&z<6:i>=4&&i<6&&z>=2&&z<4;
      const longOK=straight<doubles;
      const turnOK=turns<triples&&color<=3&&curved[color]<Math.ceil(triples/2)&&i>0;
      for(const line of lines){
        const {v,d}=line;
        // 委托的交叉依赖只出现在前九只。之后已填满的前缀不会变，再向内移动游标即可。
        let j=i<9?0:line.j, links=i<9?0:line.links, invalid=false;
        while(j<v.length&&grid[v[j]]!==-1){
          const z=grid[v[j++]];
          if(z<0)continue;
          ++links;
          if(forbidden(z))invalid=true;
        }
        line.j=j;line.links=links;
        if(invalid||j>=v.length)continue;
        let w=(links?1.7+Math.min(links,3)*.15:pref)/(1+directions[d]*.26);
        if(!directions[d])w*=2.4;
        if(i<2&&!links)w*=2;
        line.w=w;hits.push(line);
        if(j+1>=v.length||grid[v[j+1]]!==-1)continue;
        if(longOK)flats.push(line);
        // 橘、薄荷竖坐甩尾，白、桃粉横卧垂尾。拐弯的第二条轨道也必须已经清空。
        const upright=color===1||color===2;
        if(!turnOK||(upright?d!==0:d!==1&&d!==3))continue;
        for(const bend of (upright?[1,-1]:[1])){
          const delta=upright?bend:cols,anchor=v[j+1],third=anchor+delta;
          if(third<0||third>=total||grid[third]!==-1||
            (upright&&Math.floor(third/cols)!==Math.floor(anchor/cols)))continue;
          let extra=0,ready=true;
          for(let k=0;k<=j;k++){
            const z=grid[v[k]+delta];
            if(z===-1||forbidden(z)){ready=false;break}
            if(z>=0)extra++
          }
          if(ready)bends.push({v,d,j,links:links+extra,third,bend,w:w*(extra?1.5:1)})
        }
      }
      if(!hits.length)return null;
      const stretch=longOK&&flats.length&&rnd()<(doubles-straight)/Math.max(1,Math.floor(size*.65)-i);
      let list=bends.length?bends:stretch?flats:hits;
      // 首只二格猫之后优先选互补姿态，避免同关只出现横卧或只出现站姿。
      if(list===flats&&straight+1===doubles&&(!vertical||vertical===straight)){
        const diff=flats.filter(o=>vertical?o.d%2:!(o.d%2));if(diff.length)list=diff
      }
      const len=list===bends?3:list===hits?1:2;
      let pick=rnd()*list.reduce((s,x)=>s+x.w,0);
      const {v,d,j,links,third,bend}=list.find(x=>(pick-=x.w)<=0)||list[list.length-1],pos=v[j];
      if(!links)roots++;
      ++directions[d];
      grid[v[j]]=i;
      if(len>1)grid[v[j+1]]=i;
      if(len===2){straight++;if(d%2===0)vertical++}
      if(len===3){grid[third]=i;turns++;curved[color]++;if(d===0)elbows++}
      const t={id:'t'+i,row:Math.floor(pos/cols),col:pos%cols,dir:E.DIRS[d],color,len,wake:0};
      if(bend)t.bend=bend;
      tiles.push(t)
    }
    if(directions.includes(0)||turns!==triples||straight!==doubles)return null;
    if(doubles>=2&&(!vertical||vertical===straight))return null;
    if(triples>=2&&(!elbows||elbows===turns))return null;
    if(triples>=4&&curved.filter(Boolean).length<3)return null;
    return tiles
  }
  function graph(tiles){
    // 只按格子走两条出巷线，避免反复展开每一对猫的身体。正式放行前还会用
    // 运行时独立的碰撞代码照两条解各走一遍，不能只相信这里的依赖图。
    const occ=new Int16Array(120).fill(-1);
    for(let i=0;i<tiles.length;i++){
      for(const cell of E.cells(tiles[i]))occ[cell.row*10+cell.col]=i
    }
    return tiles.map((t,i)=>{
      const step=t.dir==='N'?-10:t.dir==='S'?10:t.dir==='E'?1:-1;
      const deps=[];
      for(const p of E.rays(t)){
        const start=p.row*10+p.col;
        for(let k=start+step;k>=0&&k<occ.length;k+=step){
          if(Math.abs(step)===1&&Math.floor(k/10)!==p.row)break;
          const j=occ[k];
          if(j>=0&&j!==i&&!deps.includes(j))deps.push(j)
        }
      }
      return deps
    })
  }

  // 两条委托路线仅交换开头两组，随后已开的铃色相同。只选已经集齐、
  // 在此猫几何通路打开时还没集齐的颜色，让每枚铃铛都能真实挡住一次出巷。
  function addBells(tiles,deps,p,rnd){
    if(!p.bells)return true;
    const colors=new Uint8Array(p.kinds),first=new Map(),choices=[];
    const begin=p.repeat?9:6;
    for(let i=0;i<tiles.length;i++){
      const {color}=tiles[i],last=Math.max(-1,...deps[i]);
      if(i>=begin){
        const keys=[...first].filter(([c,k])=>c!==color&&k>last).map(x=>x[0]);
        if(keys.length)choices.push({i,keys,free:last===-1})
      }
      if(++colors[color]===3)first.set(color,i)
    }
    if(choices.length<p.bells)return false;
    mix(choices,rnd);
    const open=choices.findIndex(c=>c.free);
    if(open>=0)[choices[0],choices[open]]=[choices[open],choices[0]];
    const used=new Set();
    for(let k=0;k<p.bells;k++){
      const {i,keys}=choices[k];
      const key=mix(keys,rnd).find(c=>!used.has(c))??keys[0];
      tiles[i].keyColor=key;used.add(key)
    }
    return true
  }

  function addSleep(tiles,deps,p,rnd){
    if(!p.sleep)return;
    const begin=p.repeat?9:6;
    const choices=mix(range(tiles.length).slice(begin).filter(x=>tiles[x].keyColor===undefined),rnd);
    // 优先选尚未被完全埋住、能影响路线的睡猫。
    const early=choices.filter(x=>deps[x].every(z=>z<3));
    const selected=[...new Set([...early.slice(0,Math.ceil(p.sleep/2)),...choices])].slice(0,p.sleep);
    selected.forEach((x,k)=>{
      const max=Math.min(x>=12?3:2,p.wakeMax);
      tiles[x].wake=k%max+1
    });
    const last=selected.find(x=>x>=12);
    if(last!==undefined)tiles[last].wake=p.wakeMax;
  }
  // 每个已占 2/3 座的决策点，精确枚举可走项 L 和能在满座前完成下一组三消的首步 S。
  // 占 2 座只需看两步，占 3 座看一步。只测局部风险，不假定随机玩家的通关率。
  function measure(tiles,deps=graph(tiles)){
    const n=tiles.length,depth=new Array(n).fill(0),held=new Uint8Array(9);
    // 路线按编号出巷。最后两只挡路猫的序号，足以精确判定当前、再移走一只后的通路。
    const last=new Int16Array(n).fill(-1),second=new Int16Array(n).fill(-1);
    for(let i=0;i<n;i++)for(const x of deps[i]){
      if(x>last[i]){second[i]=last[i];last[i]=x}
      else if(x>second[i])second[i]=x
    }
    let occupancy=0,matches=0,pressure=0,critical=0,traps=0,slots=0,edges=0,tailBlocks=0,roots=0,keys=0;
    const locked=t=>t.keyColor!==undefined&&!(keys&(1<<t.keyColor));
    for(let i=0;i<n;i++){
      const t=tiles[i],d=deps[i];
      if(t.wake>matches||locked(t)||last[i]>=i)return null;
      depth[i]=1;edges+=d.length;
      const vertical=t.dir==='N'||t.dir==='S',side=t.bend?E.rays(t)[1]:null;
      for(const z of d){
        const b=tiles[z];
        depth[i]=Math.max(depth[i],depth[z]+1);
        if(vertical?t.col!==b.col&&side?.col!==b.col:t.row!==b.row&&side?.row!==b.row)++tailBlocks
      }
      if(!d.length&&!t.wake&&t.keyColor===undefined)roots++;
      if(occupancy>=2){
        let legal=0,safe=0;
        for(let j=i;j<n;j++){
          const a=tiles[j];
          if(a.wake>matches||locked(a)||last[j]>=i)continue;
          ++legal;
          if(held[a.color]===2){++safe;continue}
          if(occupancy===3)continue;
          // 首步未消，苏醒阈值不变，但拿走 j 可能让紧随其后的同色猫获得出口。
          for(let k=i;k<n;k++){
            if(k===j)continue;
            const b=tiles[k];
            if(held[b.color]+Number(b.color===a.color)!==2||b.wake>matches||locked(b))continue;
            if(last[k]<i||(last[k]===j&&second[k]<i)){++safe;break}
          }
        }
        if(!safe)return null;
        if(safe<legal)critical++;
        traps+=legal-safe;pressure+=Math.log2(legal/safe)
      }
      slots=Math.max(slots,occupancy+1);
      if(++held[t.color]===3){held[t.color]=0;keys|=1<<t.color;matches++;occupancy-=2}
      else if(++occupancy>=4)return null;
    }
    if(occupancy||matches*3!==n)return null;
    return {pressure:+pressure.toFixed(3),critical,traps,slots,edges,depth:Math.max(...depth),roots,tailBlocks}
  }
  function candidate(p,rnd){
    const colors=coloring(p,rnd),tiles=layout(p,rnd,colors);
    if(!tiles)return null;
    const deps=graph(tiles);
    if(!addBells(tiles,deps,p,rnd))return null;
    addSleep(tiles,deps,p,rnd);
    const metrics=measure(tiles,deps);
    if(!metrics)return null;
    return {tiles,metrics};
  }
  function routes(p,tiles){
    const base=tiles.map(t=>t.id),alt=base.slice();
    if(p.repeat)alt.splice(3,6,...base.slice(6,9),...base.slice(3,6));
    else if(p.number!==1)alt.splice(2,4,...base.slice(4,6),...base.slice(2,4));
    else {
      // 首关没有委托，挑一对可独立出巷的同色猫，给出两条确实不同的入门走法。
      const j=[1,4].find(i=>!E.blockers({tiles},tiles[i]).includes(tiles[i-1]));
      if(j===undefined)return null;
      [alt[j-1],alt[j]]=[alt[j],alt[j-1]]
    }
    return {base,alt}
  }
  // 两条委托线路的压力都必须落入本关的同一半开区间。保留前九关的教学带，
  // 第十关收窄至 [50,55)。第十一关起每关提高 0.25 比特，直至 [97.25,97.5)。
  const bands=[0,3,6,9,13,18,23,29,38,50,...range(E.COUNT-9).map(i=>55+i/4)];
  function accept(p,m){
    const i=p.number-1;
    const minDepth=i<10?[3,3,4,4,5,5,6,6,7,7][i]:7+Math.floor((i-10)/65);
    const minTail=i<10?[0,1,1,2,3,4,5,6,8,10][i]:10+Math.floor((i-10)/28);
    return m.pressure>=bands[i]&&m.pressure<bands[i+1]&&m.depth>=minDepth&&
      m.roots>=3&&m.tailBlocks>=minTail&&m.slots===4&&m.critical>=Math.min(i+1,10+Math.floor(i/11))
  }
  function finish(p,tiles,seed,rnd,metrics){
    const route=routes(p,tiles);if(!route)return null;
    const {base,alt}=route;
    const byId=new Map(tiles.map(t=>[t.id,t]));
    const other=measure(alt.map(id=>byId.get(id)));
    if(!other||!accept(p,other))return null;
    const level={mode:'campaign',number:p.number,name:title(p.number),chapter:p.chapter,chapterName:E.CHAPTERS[p.chapter],
      par:p.size,seed:seed>>>0,rows:p.rows,cols:p.cols,tiles:mix(tiles.slice(),rnd),solution:base,alternate:alt,
      metrics:{...metrics,alternatePressure:other.pressure}};
    return E.certify(level,base)&&E.certify(level,alt)?level:null
  }
  function roll(p,seed){
    const rng=random(seed>>>0),pair=candidate(p,rng);
    if(!pair||!accept(p,pair.metrics))return null;
    return finish(p,pair.tiles,seed,rng,pair.metrics)
  }
  // 每关预先筛好的独立几何种子。高难度区间很窄，不在手机主线程上无限拒绝采样。
  const reserve=[
    [110001,110002,110005,110007,110010,110012],
    [210003,210004,210007,210009,210012,210014],
    [310001,310005,310007,310009,310014,310016],
    [410002,410005,410007,410008,410021,410023],
    [510002,510006,510014,510015,510019,510029],
    [610002,610006,610011,610019,610028,610032],
    [710003,710021,710030,710033,710035,710054],
    [810004,810005,810008,810014,810015,810018],
    [910002,910008,910009,910020,910021,910022],
    [1010001,1010005,1010007,1010009,1010015,1010022],
    [1110117,1111236,1111394,1112085,1112647,1112898],
    [1210077,1211794,1212249,1212251,1213224,1213743],
    [1310563,1310631,1310748,1310888,1311035,1311290],
    [1411541,1411558,1411773,1411816,1412274,1412823],
    [1510829,1510961,1511469,1512962,1513072,1513388],
    [1610291,1610300,1610434,1610496,1610608,1610646],
    [1710903,1711289,1712207,1712386,1712551,1712888],
    [1810081,1810685,1811170,1811914,1811979,1812938],
    [1910522,1910577,1910910,1911320,1912111,1912127],
    [2010546,2011102,2011596,2012440,2012521,2012601],
    [2110038,2110432,2110998,2111009,2111202,2111841],
    [2210178,2210814,2210866,2212021,2212024,2212881],
    [2310256,2311248,2311898,2312371,2312457,2312507],
    [2410231,2410796,2411435,2411542,2411868,2411965],
    [2510706,2510799,2511497,2511801,2512020,2512388],
    [2610189,2610404,2611305,2611323,2611379,2611719],
    [2710231,2711029,2711052,2711095,2711271,2711361],
    [2810486,2810601,2810673,2811186,2811373,2812031],
    [2910066,2910251,2910464,2910619,2910882,2911862],
    [3010382,3010781,3010959,3011578,3011625,3011892],
    [3110498,3110600,3110601,3110974,3112912,3112976],
    [3211815,3211831,3212989,3214431,3214442,3214452],
    [3310470,3310797,3310971,3311489,3311789,3311804],
    [3410152,3410304,3410350,3410369,3410651,3410662],
    [3510275,3510422,3510648,3510833,3511397,3511441],
    [3610162,3610289,3610734,3610779,3610897,3611228],
    [3710468,3710798,3710946,3711023,3711493,3711686],
    [3810259,3810387,3810670,3810774,3811201,3811376],
    [3910119,3910316,3910459,3911027,3911375,3911477],
    [4010198,4010879,4011246,4011367,4011789,4011964],
    [4110271,4111562,4111631,4111727,4111766,4112356],
    [4210163,4211373,4211872,4213153,4214882,4215423],
    [4310502,4310601,4311216,4311316,4311379,4311430],
    [4410220,4410341,4410419,4410733,4410796,4410813],
    [4510468,4511030,4511445,4511830,4511869,4512351],
    [4610105,4610276,4610484,4610657,4610869,4611223],
    [4711351,4711694,4711988,4713057,4713215,4713634],
    [4810328,4810997,4811007,4811508,4811553,4811660],
    [4910627,4911536,4912639,4913625,4914035,4914049],
    [5010033,5011327,5012195,5012707,5012763,5012868],
    [5110212,5110552,5111093,5111256,5111459,5111548],
    [5210546,5210828,5210951,5211383,5211654,5212030],
    [5310053,5310182,5310820,5310846,5311070,5311629],
    [5410087,5410142,5410157,5410372,5410468,5410516],
    [5510053,5510476,5510531,5510722,5510801,5510826],
    [5610867,5611206,5611250,5611704,5612086,5612187],
    [5710307,5710407,5710902,5711022,5711228,5711276],
    [5810047,5810096,5810157,5810320,5810340,5810524],
    [5910123,5910686,5910773,5911326,5911884,5912211],
    [6010031,6010052,6010469,6011111,6011776,6011968],
    [6110141,6110170,6110233,6110384,6110480,6110767],
    [6210022,6210352,6210604,6210857,6211223,6211728],
    [6310249,6310614,6310926,6311659,6311817,6311827],
    [6410693,6411771,6411802,6411834,6412011,6412189],
    [6510580,6510611,6511738,6512735,6512998,6513157],
    [6610294,6610566,6611185,6611320,6611334,6611364],
    [6710003,6710030,6710086,6710504,6710509,6710924],
    [6810145,6810197,6810270,6810857,6811237,6811323],
    [6910105,6910164,6910715,6910751,6910778,6911021],
    [7010140,7010161,7010385,7010755,7011195,7011280],
    [7110872,7110915,7111187,7111377,7112183,7112204],
    [7210755,7211330,7212106,7212607,7212945,7213237],
    [7310101,7310524,7310554,7310712,7310720,7310793],
    [7410024,7410101,7410131,7410460,7410756,7410839],
    [7510275,7510290,7510460,7511049,7511055,7511254],
    [7610236,7610323,7610379,7610517,7610708,7611064],
    [7710260,7710511,7710926,7711200,7711474,7711601],
    [7810311,7810635,7810755,7810868,7811330,7811354],
    [7910175,7910220,7910385,7910470,7910772,7911386],
    [8010046,8010475,8010489,8010998,8012157,8012641],
    [8110183,8110894,8111985,8113247,8113542,8114069],
    [8210722,8211013,8213121,8213718,8214062,8215354],
    [8310328,8310493,8311494,8312449,8312601,8313034],
    [8410232,8410347,8410685,8411219,8411376,8412103],
    [8510662,8511430,8511655,8511675,8511927,8513304],
    [8610037,8610077,8610102,8610431,8610523,8610633],
    [8710563,8711737,8712813,8713237,8713310,8713763],
    [8810909,8811128,8812056,8812764,8812807,8813507],
    [8910056,8910307,8910389,8910450,8910607,8910806],
    [9010109,9010504,9010616,9010906,9011543,9011717],
    [9110120,9110673,9111336,9111741,9112892,9114580],
    [9210481,9211968,9212142,9212565,9212872,9213131],
    [9310425,9311928,9312209,9312597,9312629,9312747],
    [9410371,9410458,9411144,9411572,9411710,9413446],
    [9510457,9510528,9511322,9511456,9513985,9514719],
    [9610224,9610248,9610603,9610606,9610866,9611018],
    [9710077,9710095,9710416,9710471,9710947,9711280],
    [9811349,9811742,9813202,9813214,9813826,9814158],
    [9910693,9910994,9911056,9911865,9913027,9913094],
    [10010434,10010743,10011021,10011071,10011812,10011869],
    [10110772,10111315,10112027,10112229,10112328,10114373],
    [10210128,10210164,10211053,10211120,10211524,10211719],
    [10310079,10310301,10310667,10310781,10311101,10311951],
    [10410951,10411338,10411391,10411674,10412031,10412357],
    [10510015,10512387,10512800,10513348,10514339,10515021],
    [10610254,10610392,10610855,10610918,10610968,10610969],
    [10710286,10710363,10710443,10710922,10711091,10711151],
    [10810182,10810453,10810653,10810929,10811960,10812779],
    [10910024,10910102,10910702,10910779,10914023,10914737],
    [11012157,11012862,11013969,11014209,11014318,11014320],
    [11110090,11110190,11110316,11110818,11111312,11111331],
    [11210548,11210996,11211113,11211236,11211648,11211958],
    [11310379,11310621,11311430,11311472,11312122,11312215],
    [11410312,11410713,11411667,11411705,11412588,11412928],
    [11510054,11510152,11510533,11510560,11510836,11511216],
    [11610504,11610787,11611785,11612972,11613329,11613632],
    [11710300,11710582,11710884,11711392,11711746,11711792],
    [11810362,11810558,11812229,11812378,11812473,11812528],
    [11910081,11910179,11911930,11912201,11913092,11913132],
    [12010502,12010852,12010959,12012583,12013258,12013688],
    [12110776,12110920,12111058,12111302,12111515,12111559],
    [12210312,12210894,12211379,12212297,12212306,12214380],
    [12310137,12310155,12310630,12310780,12310855,12311188],
    [12410494,12410496,12410855,12411300,12411458,12412425],
    [12511025,12511480,12512487,12512811,12514045,12516369],
    [12610117,12610335,12610563,12610611,12610856,12611550],
    [12710152,12710203,12710501,12711248,12711329,12712130],
    [12810641,12810827,12810970,12811176,12811350,12811545],
    [12910437,12910721,12911412,12911891,12912133,12912266],
    [13010113,13011242,13011470,13012236,13012313,13012363],
    [13110009,13110804,13111035,13111082,13111105,13111138],
    [13210138,13210277,13212553,13212797,13213284,13213610],
    [13310978,13310991,13310997,13311043,13311733,13311915],
    [13410215,13410420,13410852,13411843,13412060,13412141],
    [13511619,13511706,13511897,13512234,13512441,13512463],
    [13610007,13610653,13610757,13611062,13611230,13611325],
    [13710420,13710825,13711710,13711757,13711889,13712106],
    [13810297,13810805,13811419,13811513,13812432,13812496],
    [13910067,13910378,13910482,13911047,13911062,13911198],
    [14010350,14011597,14012191,14012293,14013069,14013120],
    [14110575,14111703,14112683,14113294,14113770,14114350],
    [14210552,14210597,14211265,14211986,14212069,14212116],
    [14311710,14315913,14316222,14316661,14317691,14317854],
    [14410804,14410905,14411110,14411815,14412174,14414847],
    [14510115,14510183,14510737,14511079,14511094,14511132],
    [14610215,14610483,14610842,14610959,14611213,14611311],
    [14710125,14710621,14710804,14711007,14712110,14713296],
    [14810580,14811612,14811973,14812529,14812840,14813062],
    [14910526,14910636,14911235,14911880,14911950,14912651],
    [15011137,15012135,15013191,15013283,15014575,15015202],
    [15110117,15110746,15111661,15112660,15112735,15113375],
    [15210740,15211140,15211505,15211507,15212203,15213196],
    [15310557,15310589,15310875,15310911,15311897,15312881],
    [15410057,15410796,15410901,15411410,15411608,15411622],
    [15511139,15512350,15512623,15512707,15512903,15513497],
    [15610942,15611461,15611526,15611937,15612079,15612780],
    [15710150,15710464,15711463,15711647,15713268,15713600],
    [15811064,15811126,15812300,15812398,15812658,15812975],
    [15910624,15910743,15911136,15911636,15911962,15912247],
    [16010021,16010249,16010257,16010276,16010328,16010653],
    [16110680,16111344,16111651,16111934,16112165,16112350],
    [16210287,16210372,16210672,16211574,16212433,16213306],
    [16310310,16310418,16310431,16311180,16311315,16312578],
    [16410055,16410522,16412768,16412977,16413680,16414013],
    [16510333,16510362,16510997,16511852,16512837,16512865],
    [16610286,16610296,16610313,16610401,16610469,16610513],
    [16710898,16711304,16711337,16711411,16711974,16712797],
    [16810197,16810681,16811403,16812232,16812253,16812913],
    [16911393,16912917,16912969,16914721,16915104,16915423],
    [17010214,17011100,17011285,17011500,17011540,17011754],
    [17110295,17110479,17110551,17110768,17111900,17112369],
    [17210022,17210525,17210624,17210645,17211538,17211878],
    [17310014,17310232,17310426,17311433,17311471,17311517],
    [17411774,17411936,17412537,17413785,17413948,17414306],
    [17510371,17510679,17511120,17511555,17511673,17512196],
    [17610117,17610190,17610233,17610244,17610536,17610666],
    [17710686,17710859,17711315,17711792,17712614,17713189],
    [17810035,17810313,17810439,17811079,17811390,17812117],
    [17910316,17910550,17910891,17910915,17911376,17913348],
    [18010936,18011442,18012940,18013738,18013836,18014773]
  ]
;
  function remap(p,known,seed,rnd){
    const byId=new Map(known.tiles.map(t=>[t.id,t]));
    const flipX=rnd()<.5;
    const palette=range(p.kinds);
    // 拐角猫的立姿、卧姿有不同插画。只互换图集覆盖的同姿花色，不改委托目标。
    for(const group of [[0,3],[1,2],[4,5,6,7,8]]){
      const labels=group.filter(c=>c<p.kinds&&c!==p.a&&c!==p.b),others=mix(labels.slice(),rnd);
      labels.forEach((c,i)=>{palette[c]=others[i]})
    }
    const changed=known.solution.map(id=>{
      const t={...byId.get(id)};
      if(flipX){t.col=p.cols-1-t.col;t.dir=({W:'E',E:'W'})[t.dir]||t.dir}
      if(flipX&&t.bend&&t.dir==='N')t.bend=-t.bend;
      t.color=palette[t.color];
      if(t.keyColor!==undefined)t.keyColor=palette[t.keyColor];
      return t
    });
    // 外沿猫若有两条完全无阻挡的出口，可任选其一，保持依赖图与两条通关解不变。
    const deps=graph(changed),dirCount=Object.fromEntries(E.DIRS.map(d=>[d,0]));
    for(const t of changed)dirCount[t.dir]++;
    changed.forEach((t,i)=>{
      if(t.len!==1||deps[i].length||dirCount[t.dir]<2)return;
      const exits=[];
      if(!t.row)exits.push('N');
      if(!t.col)exits.push('W');
      if(t.row===p.rows-1)exits.push('S');
      if(t.col===p.cols-1)exits.push('E');
      if(exits.length&&rnd()<.5){dirCount[t.dir]--;t.dir=exits[Math.floor(rnd()*exits.length)];dirCount[t.dir]++}
    });
    const metrics=measure(changed,deps);
    return metrics&&accept(p,metrics)&&finish(p,changed,seed,rnd,metrics)
  }
  function generate(n,seed=seedNow()){
    seed=seed>>>0;
    const p=prop(n),rnd=random(seed^0xad17864b);
    for(let attempt=0;attempt<(p.number<10?16:6);attempt++){
      const built=roll(p,attempt===0?seed:Math.floor(rnd()*4294967296));
      if(built){built.seed=seed;return built}
    }
    const pool=reserve[p.number-1],index=Math.floor(rnd()*pool.length);
    for(let i=0;i<pool.length;i++){
      const known=roll(p,pool[(index+i)%pool.length]);
      if(!known)continue;
      const result=remap(p,known,seed,rnd);
      if(result)return result;
      known.seed=seed;return known
    }
    throw new Error('本巷的保底棋盘没有通过复核')
  }
  return {bands,prop,title,generate,measure,accept};
});
