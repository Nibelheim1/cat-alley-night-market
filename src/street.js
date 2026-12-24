/* 小猫出巷 · 夜市成长与本地存档。营业、手帐和特别模式均不产出额外印章。 */
(function (root) {
  'use strict';
  const KEY = 'kitten-alley:festival:180-v1';
  const LEGACY = 'kitten-alley:ten-lanes:two-shops-v1';
  const FORMAT = 'kitten-alley:festival';
  const local = root.location?.protocol === 'file:';
  const tour = local && root.location.hash === '#tour';
  const preview = tour || (local && root.location.hash === '#market');
  const HOUR = 3600000, LEVELS = 180;
  const shops = {
    tea:    { cost: [150,190,290,480,760],   stars: [1,3,6,10,14],  hourly: 60, tip: 20, guest: 2, visitor: 2, unlock:   1, line: 'tea',   price: 12 },
    sweet:  { cost: [180,220,310,510,790],   stars: [1,3,6,10,14],  hourly: 45, tip: 30, guest: 1, visitor: 0, unlock:   1, line: 'sweet', price: 10 },
    fish:   { cost: [310,430,590,810,1050],  stars: [3,5,8,10,15],  hourly: 65, tip: 35, guest: 3, visitor: 5, unlock:  30, line: 'tea' },
    flower: { cost: [350,480,650,880,1110],  stars: [4,6,9,12,16],  hourly: 70, tip: 40, guest: 4, visitor: 3, unlock:  60, line: 'sweet' },
    bakery: { cost: [410,530,730,960,1200],  stars: [5,7,10,14,17], hourly: 75, tip: 45, guest: 5, visitor: 1, unlock:  90, line: 'tea' },
    star:   { cost: [460,600,800,1060,1380], stars: [6,8,11,16,18], hourly: 80, tip: 50, guest: 6, visitor: 6, unlock: 120, line: 'sweet' }
  };
  const ids = Object.keys(shops), snacks = ['tea','sweet'];
  const milestones = { 7: 30, 8: 60, 9: 90, 10: 120, 11: 180 };
  const gifts = [30,40,50,60,80,100,150];
  const inShop = id => ids.includes(id);
  const line = id => inShop(id) ? shops[id].line : null;
  const lane = n => Number.isInteger(n) && n >= 1 && n <= LEVELS;
  const integer = n => Number.isSafeInteger(n) && n >= 0;
  const nat = (n, fallback = 0) => integer(n) ? n : fallback;
  const isVisitor = v => integer(v) && v <= 8;
  const dictionary = obj => obj && typeof obj === 'object' && !Array.isArray(obj);
  const unique = (list, filter) => Array.isArray(list) ? [...new Set(list.filter(filter))] : [];
  const shopsOf = fn => Object.fromEntries(ids.map(id => [id, fn(id)]));
  const cleared = d => Object.keys(d.levels).length;
  let pending = null;

  function today() {
    const date = new Date();
    const pad = n => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function dateKey(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const date = new Date(s + 'T00:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === s;
  }
  const blankStats = () => ({ wins: 0, groups: 0, clean: 0 });
  const blankDay = date => ({ date, ...blankStats(), claimed: [] });
  function fresh() {
    return {
      coins: 180, stars: 0, levels: {}, shops: shopsOf(() => 0), active: null,
      guests: [0], lastCat: 0, orders: shopsOf(() => []), photo: null, streetPage: 0,
      stamps: 0, snacks: { tea: 0, sweet: 0 }, visitors: shopsOf(() => null),
      music: true, sound: true, motion: true, tutorial: false, bellTaught: false,
      run: null, parked: null, dailyWin: '', dailyWins: [], streak: 0, bestStreak: 0,
      stats: blankStats(), activity: blankDay(today()), badges: [],
      attendance: { count: 0, last: '' }, till: { at: Date.now(), units: 0 }
    };
  }
  function next(d) {
    for (let n = 1; n <= LEVELS; n++) if (!d.levels[n]) return n;
    return 0;
  }
  function cost(d, id) {
    if (!inShop(id)) return null;
    const shop = shops[id], lv = nat(d.shops[id]);
    if (lv >= shop.cost.length) return null;
    return {
      coins: shop.cost[lv], stars: shop.stars[lv], unlock: shop.unlock,
      locked: !lv && cleared(d) < shop.unlock
    };
  }
  function rate(d) {
    return ids.reduce((sum, id) => sum + nat(d.shops[id]) * shops[id].hourly, 0);
  }
  function bonus(id) { return inShop(id) ? shops[id].tip : 0; }
  function price(id) { return snacks.includes(id) ? shops[id].price : 0; }

  // 额外鱼币只在首次送达该路线时结算。店铺附加目标不影响盖章、星级和过关。
  const conditions = {fish:'前 7 步凑两组',flower:'全程零点错',bakery:'全程不撤回',star:'全程不用灵感'};
  function offer(id, r) {
    const max = bonus(id), extra = conditions[id] ? max - bonus(line(id)) : 0;
    let met = null;
    if (r && extra) {
      if (id === 'fish') {
        const atSeven = r.history?.[7] || r;
        met = atSeven.matches >= 2 ? true : r.moves >= 7 ? false : null;
      } else {
        const intact = id === 'flower' ? !r.mistakes : id === 'bakery' ? r.uses?.undo === 3 : r.uses?.hint === 3;
        met = intact ? r.status === 'won' ? true : null : false;
      }
    }
    return { rule:conditions[id] || '', base:max-extra, extra, met, coins:met===false?max-extra:max };
  }
  function delivered(d, id, n) {
    const route = line(id);
    return !!route && ids.some(k => line(k) === route && d.orders[k]?.includes(n));
  }
  function exchange(d, id) {
    if (!snacks.includes(id) || !d.shops[id]) return { ok: false, reason: 'closed' };
    if (d.snacks[id]) return { ok: false, reason: 'stock' };
    const amount = price(id);
    if (d.stamps < amount) return { ok: false, reason: 'funds' };
    d.stamps -= amount;
    d.snacks[id] = 1;
    save(d);
    return { ok: true, reason: null };
  }

  // 鱼币按毫秒积算。升级前先结清原费率，下次收取保留不足一枚的部分。
  function balance(d, now) {
    const hourly = rate(d);
    const elapsed = Math.max(0, Math.min(HOUR, now - d.till.at));
    return Math.min(HOUR * hourly, d.till.units + elapsed * hourly);
  }
  function income(d) { return Math.floor(balance(d, Date.now()) / HOUR); }
  function collect(d) {
    const at = Math.max(Date.now(), d.till.at);
    const value = balance(d, at), coins = Math.floor(value / HOUR);
    if (!coins) return 0;
    d.till = { at, units: value % HOUR };
    d.coins += coins;
    save(d);
    return coins;
  }
  function build(d, id) {
    const bill = cost(d, id);
    if (!bill || bill.locked || d.coins < bill.coins || d.stars < bill.stars) {
      return { ok: false, guest: null, stamps: 0 };
    }
    const at = Math.max(Date.now(), d.till.at);
    d.till = { at, units: balance(d, at) };
    d.coins -= bill.coins;
    d.stars -= bill.stars;
    const stamps = d.shops[id] ? 0 : 4;
    if (stamps) {
      d.visitors[id] = shops[id].visitor;
      d.stamps += stamps;
    }
    d.shops[id] = nat(d.shops[id]) + 1;
    d.active = id;
    d.streetPage = Math.floor(ids.indexOf(id) / 2);
    const guest = d.guests.includes(shops[id].guest) ? null : shops[id].guest;
    if (guest !== null) d.guests.push(guest);
    save(d);
    return { ok: true, guest, stamps };
  }

  function currentDay(d) {
    const date = today();
    if (d.activity.date !== date) d.activity = blankDay(date);
    return d.activity;
  }
  function journal(d) {
    const a = currentDay(d), days = d.attendance;
    const checked = days.last === a.date && days.count > 0;
    const day = (days.count - Number(checked)) % 7 + 1;
    const row = claimed => ([id, title, now, goal, coins]) => ({
      id, title, now: Math.min(now, goal), goal, coins, claimed: claimed.includes(id)
    });
    const tasks = [
      ['play','通关 2 局',a.wins,2,60],
      ['trios','接回 12 组小猫',a.groups,12,45],
      ['careful','零误触通关 1 局',a.clean,1,35]
    ].map(row(a.claimed));
    const levels = Object.values(d.levels), stores = Object.values(d.shops);
    const opened = stores.filter(Boolean).length;
    const orders = ids.reduce((n, id) => n + d.orders[id].length, 0);
    const achievements = [
      ['lamp','点亮第一盏灯',levels.length,1,40],
      ['open','开张第一家店',opened,1,50],
      ['orders','送达 10 份新委托',orders,10,100],
      ['chapter','点亮 30 条小巷',levels.length,30,120],
      ['full','把一家店升到 5 级',Math.max(...stores),5,150],
      ['stars','三星通过 30 关',levels.filter(n => n === 3).length,30,180],
      ['calendar','累计通过 7 次每日谜题',d.dailyWins.length,7,200],
      ['streak','无尽夜游连过 5 关',d.bestStreak,5,180],
      ['half','点亮 90 条小巷',levels.length,90,200],
      ['six','开齐 6 家小店',opened,6,240],
      ['finale','点亮 180 条小巷',levels.length,180,300],
      ['friends','认识 12 位常客',d.guests.length,12,300]
    ].map(row(d.badges));
    return { day, checked, gifts: gifts.slice(), tasks, achievements };
  }
  function claim(d, id) {
    const book = journal(d);
    let coins;
    if (id === 'checkin') {
      if (book.checked) return 0;
      d.attendance.count++;
      d.attendance.last = d.activity.date;
      coins = gifts[book.day - 1];
    } else {
      const task = book.tasks.find(t => t.id === id);
      const reward = task || book.achievements.find(t => t.id === id);
      if (!reward || reward.claimed || reward.now < reward.goal) return 0;
      (task ? d.activity.claimed : d.badges).push(id);
      coins = reward.coins;
    }
    d.coins += coins;
    save(d);
    return coins;
  }

  function settle(d, run, orderDone, visitor) {
    if (!run || run.status !== 'won' || !run.level || !lane(run.level.number)) return null;
    if (run.streetReceipt) return run.streetReceipt;
    const n = run.level.number, used = nat(run.toolsUsed);
    const receipt = {
      variant: run.variant || 'campaign', rating: used === 0 ? 3 : used <= 2 ? 2 : 1,
      coins: 0, stars: 0, first: false, guest: null, orderNew: false,
      stamps: 0, deliveryStamps: 0, orderStamps: 0
    };
    if (receipt.variant === 'daily') {
      // 以开局日期为准，跨午夜完成旧题也不会占用新一天的奖励。
      receipt.day = dateKey(run.day) ? run.day : today();
      receipt.first = !d.dailyWins.includes(receipt.day);
      if (receipt.first) {
        d.dailyWins.push(receipt.day);
        receipt.coins = 120;
      }
      d.dailyWin = d.dailyWins.includes(today()) ? today() : receipt.day;
    } else if (receipt.variant === 'endless') {
      receipt.streak = ++d.streak;
      receipt.record = d.streak > d.bestStreak;
      d.bestStreak = receipt.bestStreak = Math.max(d.bestStreak, d.streak);
      receipt.coins = Math.min(60, 30 + 5 * (d.streak - 1));
    } else {
      const id = run.shop, serving = inShop(id) && d.shops[id] > 0;
      const best = d.levels[n] || 0;
      receipt.first = !best;
      receipt.stars = Math.max(0, receipt.rating - best);
      // 每条线路每关只记一次。更换到同线路的小店不重复计单或加奖。
      receipt.orderNew = !!(serving && (orderDone === true || orderDone === 'done') &&
        !delivered(d, id, n) && (root.Alleys ? root.Alleys.order(n, line(id)) : n !== 1 && n !== 9));
      const tip = offer(id,run);
      receipt.orderCoins = receipt.orderNew ? tip.coins : 0;
      receipt.specialTip = receipt.orderNew && tip.met === true ? tip.extra : 0;
      receipt.coins = (receipt.first ? 90 + receipt.rating * 10 : 20) + receipt.orderCoins;
      receipt.deliveryStamps = serving && receipt.first ? 1 : 0;
      receipt.orderStamps = receipt.orderNew ? 2 : 0;
      receipt.stamps = receipt.deliveryStamps + receipt.orderStamps;
      if (receipt.orderNew) d.orders[id].push(n);
      if (serving && isVisitor(visitor)) d.visitors[id] = visitor;
      d.stamps += receipt.stamps;
      d.stars += receipt.stars;
      d.levels[n] = Math.max(best, receipt.rating);
      const count = cleared(d);
      for (const key of Object.keys(milestones)) {
        const guest = Number(key);
        if (count >= milestones[guest] && !d.guests.includes(guest)) {
          d.guests.push(guest);
          receipt.guest = guest;
        }
      }
    }
    for (const totals of [d.stats, currentDay(d)]) {
      totals.wins++;
      totals.groups += nat(run.matches);
      if (!run.mistakes) totals.clean++;
    }
    d.coins += receipt.coins;
    d.run = null;
    run.streetReceipt = receipt;
    save(d);
    return receipt;
  }
  function endTrip(d) {
    d.streak = 0;
    d.run = null;
    save(d);
  }

  function validRun(r, parked = false) {
    if (!dictionary(r) || !lane(r.level?.number) || r.status === 'won' || r.streetReceipt ||
        (root.NightEngine && !root.NightEngine.validateState(r))) return false;
    if (r.shop != null && !inShop(r.shop)) return false;
    if (r.snackUsed != null && !snacks.includes(r.snackUsed)) return false;
    if (r.variant != null && !['campaign','daily','endless'].includes(r.variant)) return false;
    if (parked && r.variant && r.variant !== 'campaign') return false;
    if (r.variant === 'daily' && !dateKey(r.day)) return false;
    if (r.distance != null && (!integer(r.distance) || r.distance < 1)) return false;
    if (r.uses && !['undo','hint'].every(key => integer(r.uses[key]) && r.uses[key] <= 3)) return false;
    const l = r.level;
    if (/[<>&]/.test(l.name) || !l.metrics ||
        !['pressure','alternatePressure','depth'].every(k => Number.isFinite(l.metrics[k]))) return false;
    if (!Array.isArray(l.alternate) || l.alternate.length !== l.tiles.length) return false;
    return Array.isArray(r.history) && r.history.every((s, i) =>
      s && s.moves === i && Array.isArray(s.tray) && Array.isArray(s.tiles) && s.tiles.length === l.tiles.length - i);
  }
  function restore(obj, imported = false) {
    if (!dictionary(obj) || !dictionary(obj.levels) || !dictionary(obj.shops) || !dictionary(obj.orders)) return null;
    const d = fresh();
    if (imported) {
      if (!['coins','stars','stamps','streak','bestStreak'].every(k => integer(obj[k])) ||
          !Object.entries(obj.levels).every(([n, v]) => lane(+n) && String(+n) === n && [1,2,3].includes(v)) ||
          !ids.every(id => integer(obj.shops[id]) && obj.shops[id] <= 5 &&
            Array.isArray(obj.orders[id]) && obj.orders[id].every(lane)) ||
          !snacks.every(id => [0,1].includes(obj.snacks?.[id])) ||
          !Array.isArray(obj.guests) || !Array.isArray(obj.badges) || !Array.isArray(obj.dailyWins) ||
          !dictionary(obj.attendance) || !dictionary(obj.activity) || !dictionary(obj.till) ||
          ![obj.attendance.count, obj.till.at, obj.till.units].every(integer)) return null;
    }
    d.coins = nat(obj.coins, 180);
    for (const key of ['stars','stamps','streak','bestStreak']) d[key] = nat(obj[key]);
    d.bestStreak = Math.max(d.streak, d.bestStreak);
    for (let n = 1; n <= LEVELS; n++) {
      const best = nat(obj.levels[n]);
      if (best) d.levels[n] = Math.min(3, best);
    }
    const allowed = new Set([0]), count = cleared(d);
    for (const id of ids) {
      d.shops[id] = Math.min(5, nat(obj.shops[id]));
      if (!d.shops[id]) continue;
      allowed.add(shops[id].guest);
      const visitor = obj.visitors?.[id];
      d.visitors[id] = isVisitor(visitor) ? visitor : shops[id].visitor;
      d.orders[id] = unique(obj.orders[id], n => lane(n) && !delivered(d, id, n));
    }
    for (const id of snacks) d.snacks[id] = obj.snacks?.[id] === 1 ? 1 : 0;
    for (const key of Object.keys(milestones)) if (count >= milestones[key]) allowed.add(+key);
    d.guests = [...new Set([...unique(obj.guests, id => allowed.has(id)), ...allowed])];
    if (allowed.has(obj.photo)) d.photo = obj.photo;
    if (allowed.has(obj.lastCat)) d.lastCat = obj.lastCat;
    if (inShop(obj.active) && d.shops[obj.active]) d.active = obj.active;
    d.streetPage = Math.min(2, nat(obj.streetPage));
    for (const key of ['music', 'sound', 'motion', 'tutorial', 'bellTaught']) {
      if (typeof obj[key] === 'boolean') d[key] = obj[key];
    }
    d.till = { at: nat(obj.till?.at, Date.now()), units: nat(obj.till?.units) };
    d.dailyWins = unique(obj.dailyWins, dateKey);
    if (dateKey(obj.dailyWin) && !d.dailyWins.includes(obj.dailyWin)) d.dailyWins.push(obj.dailyWin);
    d.dailyWin = d.dailyWins.includes(today()) ? today() : (d.dailyWins[d.dailyWins.length - 1] || '');
    d.attendance.count = nat(obj.attendance?.count);
    if (dateKey(obj.attendance?.last)) d.attendance.last = obj.attendance.last;
    const sameDay = obj.activity?.date === d.activity.date;
    for (const key of Object.keys(d.stats)) {
      d.stats[key] = nat(obj.stats?.[key], key === 'wins' ? count : 0);
      if (sameDay) d.activity[key] = nat(obj.activity[key]);
    }
    const book = journal(d);
    d.badges = unique(obj.badges, id => book.achievements.some(row => row.id === id));
    if (sameDay) d.activity.claimed = unique(obj.activity.claimed, id => book.tasks.some(row => row.id === id));
    // 特别模式可挂起一盘主线。恢复时绝不能用已结束的特别局覆盖它。
    for (const k of ['run','parked']) {
      if (obj[k] == null) continue;
      if (validRun(obj[k], k === 'parked')) d[k] = obj[k];
      else if (imported) return null;
    }
    return d;
  }

  // 仅本地 #tour。与 #market 一样使用内存进度，正式游戏和上传站点不会获得体验资源。
  function tourSave(){
    const d=fresh();
    d.levels=Object.fromEntries(Array.from({length:179},(_,i)=>[i+1,i%4===2?2:3]));
    d.coins=4680;d.stars=146;d.stamps=24;d.tutorial=true;
    for(const [i,id] of ids.entries()){
      if(id==='star')continue;
      d.shops[id]=[5,4,3,2,3][i];d.guests.push(shops[id].guest);
      d.visitors[id]=shops[id].visitor;
    }
    d.orders.tea=[2,5,11,16,22,29];d.orders.sweet=[3,6,14,20,28];
    d.orders.fish=[31,42,59];d.orders.flower=[62,71,79];d.orders.bakery=[94,110,116,121,147];
    d.guests.push(7,8,9,10);d.lastCat=10;
    d.active='bakery';d.streetPage=2;
    return d
  }
  // 仅压缩本机主副档。手动导出和云存档保留 3.0 的完整快照，旧客户端仍可导入。
  // 一次移动只从 tiles 移除一项，其余顺序不变。历史快照在引擎中只读，撤回会
  // 丢弃对应快照，因此只需为每个新快照记录一次移除位置及消除后的等候位顺序。
  const packedMoves = new WeakMap();
  function localRun(run) {
    if (!run) return null;
    const {tiles, tray, history, ...meta} = run;
    const steps = new Array(history.length);
    for (let i = 0; i < history.length; i++) {
      const before = history[i];
      let step = packedMoves.get(before);
      if (!step) {
        const after = history[i+1] || run;
        let cut = 0;
        while (cut < after.tiles.length && before.tiles[cut].id === after.tiles[cut].id) cut++;
        step = [cut];
        for (const t of after.tray) step.push(t.id);
        packedMoves.set(before, step);
      }
      steps[i] = step;
    }
    return {...meta, movesV1:steps};
  }
  function expandLocalRun(raw) {
    const {movesV1:steps, ...run} = raw;
    const initial = run.level?.tiles;
    if (!Array.isArray(initial) || initial.length > 90 || !Array.isArray(steps) ||
        steps.length > initial.length || steps.length !== run.moves) return null;
    const byId = new Map(initial.map(t => [t.id,t]));
    run.tiles = initial.slice();
    run.tray = [];
    run.history = [];
    for (const step of steps) {
      if (!Array.isArray(step) || !integer(step[0]) || step[0] >= run.tiles.length ||
          step.length > 7) return null;
      const moves = run.history.length, matches = (moves - run.tray.length) / 3;
      if (!integer(matches)) return null;
      const before = {tiles:run.tiles.slice(), tray:run.tray, moves, matches, status:'playing'};
      run.history.push(before);
      run.tiles.splice(step[0], 1);
      run.tray = [];
      for (let j = 1; j < step.length; j++) {
        const tile = byId.get(step[j]);
        if (!tile) return null;
        run.tray.push(tile);
      }
      packedMoves.set(before, step);
    }
    return run;
  }
  function readLocal(text) {
    const obj = JSON.parse(text);
    if (!obj) return null;
    const packed = [];
    for (const key of ['run','parked']) {
      if (obj[key]?.movesV1 === undefined) continue;
      packed.push(key);
      obj[key] = expandLocalRun(obj[key]);
      if (!obj[key]) return null;
    }
    const d = restore(obj);
    // 压缩快照不完整时让 load 尝试副档，旧版未压缩存档仍按原逻辑恢复。
    return d && packed.every(key => d[key]) ? d : null;
  }
  function load() {
    if(tour)return tourSave();
    if (preview) {
      return Object.assign(fresh(), {
        levels: { 1: 3 }, coins: 300, stars: 3, tutorial: true, stamps: 8
      });
    }
    if (pending) {
      const d = readLocal(pending);
      if (d) return d;
    }
    for (const key of [KEY, KEY + ':backup', LEGACY, LEGACY + ':backup']) {
      try {
        const d = readLocal(root.localStorage.getItem(key));
        if (!d) continue;
        if (key.startsWith(LEGACY)) save(d);
        return d;
      } catch (_) { /* 无法读取时改用下一份快照。旧存档始终只读。 */ }
    }
    return fresh();
  }
  function save(d) {
    if (preview) return true;
    let text;
    try {
      text = JSON.stringify({...d, run:localRun(d.run), parked:localRun(d.parked)});
      root.localStorage.setItem(KEY, text);
      pending = null;
    } catch (_) {
      if (text) pending = text;
      return false;
    }
    try { root.localStorage.setItem(KEY + ':backup', text); } catch (_) {}
    return true;
  }
  function exportSave(d) {
    return JSON.stringify({ format: FORMAT, version: 1, exportedAt: new Date().toISOString(), data: d });
  }
  function parseSave(text) {
    try {
      if (typeof text !== 'string' || text.length > 2 * 1024 * 1024) return null;
      const file = JSON.parse(text.replace(/^\uFEFF/, ''));
      if (file.format !== FORMAT || file.version !== 1) return null;
      return restore(file.data, true);
    } catch (_) { return null; }
  }

  root.Street = {
    fresh, load, save, exportSave, parseSave, next, cost, build, settle, income, collect, rate, bonus,
    offer, price, exchange, preview, tour, ids, shops, milestones, line, delivered, today, endTrip, journal, claim
  };
})(typeof window === 'undefined' ? globalThis : window);
