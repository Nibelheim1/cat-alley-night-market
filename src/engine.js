/* 小猫出巷 · 完整版。移动、撤回与求解共用同一条出巷射线和三消结算规则。 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NightEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = '2.0.0';
  const DIRS = ['N', 'E', 'S', 'W'];
  const STEPS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  const CHAPTERS = ['纸灯小巷', '薄荷河畔', '橘子码头', '星光市集', '浮云庭院', '月亮夜港'];
  const CHAPTER_SIZE = 30, COUNT = CHAPTERS.length * CHAPTER_SIZE;
  const BASE = 4, MAX = 6, COLORS = 9;
  const clone = value => JSON.parse(JSON.stringify(value));
  const between = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const lengthOf = t => t.len === undefined ? 1 : t.len;
  const bendOf = t => t.bend === undefined ? 0 : t.bend;
  const wakeAt = t => t.wake === undefined ? 0 : t.wake;

  function createRun(level) {
    return {
      version: VERSION, level: clone(level), tiles: clone(level.tiles), tray: [],
      capacity: BASE, moves: 0, matches: 0, status: 'playing', history: [], toolsUsed: 0, rescueUsed: false
    };
  }
  function cellAt(t, i) {
    const [dy, dx] = STEPS[t.dir];
    // 第三格从第二格向旁边折，正向是屏幕上的右侧或下方。
    if (i === 2 && bendOf(t)) return {
      row: t.row - dy + (dx ? t.bend : 0),
      col: t.col - dx + (dy ? t.bend : 0)
    };
    return {row:t.row - i * dy, col:t.col - i * dx};
  }
  function cells(t) {
    const result = [];
    for (let i = 0; i < lengthOf(t); i++) result.push(cellAt(t, i));
    return result;
  }
  function rays(t) {
    const result = [cellAt(t, 0)];
    if (lengthOf(t) === 3 && bendOf(t)) result.push(cellAt(t, 2));
    return result;
  }
  // 刚体平移时，每一条占用的行或列都要净空。两条射线遇到同一只猫只记一次。
  function distance(dir, fronts, body) {
    let best = Infinity;
    for (const a of fronts) for (const b of body) {
      const y = b.row - a.row, x = b.col - a.col;
      if (y * dir[1] !== x * dir[0]) continue;
      const d = y * dir[0] + x * dir[1];
      if (d > 0 && d < best) best = d;
    }
    return best;
  }
  function blockers(state, t) {
    const hits = [], fronts = rays(t);
    for (const other of state.tiles) {
      if (other.id === t.id) continue;
      const d = distance(STEPS[t.dir], fronts, cells(other));
      if (d !== Infinity) hits.push({other, d});
    }
    return hits.sort((a, b) => a.d - b.d).map(hit => hit.other);
  }
  // 清掉过任意一组同色猫，就解开对应铃铛。取初始数量减去棋盘和等候区，
  // 不单独保存锁的状态，撤销、重试和读档都能从同一盘面准确还原。
  function opened(state) {
    if (!state.matches || !state.level) return 0;
    const cleared = new Int16Array(COLORS);
    for (const t of state.level.tiles) ++cleared[t.color];
    for (const t of state.tiles) --cleared[t.color];
    for (const t of state.tray) --cleared[t.color];
    let keys = 0;
    for (let c = 0; c < COLORS; ++c) if (cleared[c] >= 3) keys |= 1 << c;
    return keys;
  }
  const locked = (t, keys) => t.keyColor !== undefined && !(keys & (1 << t.keyColor));
  // 同一盘面只展开一次占格。用行、列位集检查整条出口，尺寸上限 10×12。
  // 每次落子、恢复和撤回均会替换 tiles。按运行对象弱引用，只保留最新一帧的索引。
  const views = new WeakMap();
  function inspect(state) {
    let view = views.get(state);
    if (view && view.tiles === state.tiles && view.tray === state.tray &&
        view.level === state.level && view.matches === state.matches &&
        view.length === state.tiles.length && view.wait === state.tray?.length) return view;
    if (!view) {
      view = {rows:new Uint16Array(12), cols:new Uint16Array(10)};
      views.set(state, view);
    }
    const {rows, cols} = view;
    rows.fill(0); cols.fill(0);
    for (const t of state.tiles) {
      rows[t.row] |= 1 << t.col;
      cols[t.col] |= 1 << t.row;
      if (t.len > 1) {
        const [dy, dx] = STEPS[t.dir];
        const row = t.row - dy, col = t.col - dx;
        rows[row] |= 1 << col;
        cols[col] |= 1 << row;
        if (t.len === 3) {
          const k = cellAt(t, 2);
          rows[k.row] |= 1 << k.col;
          cols[k.col] |= 1 << k.row;
        }
      }
    }
    view.tiles = state.tiles; view.tray = state.tray; view.level = state.level;
    view.matches = state.matches; view.length = state.tiles.length; view.wait = state.tray?.length;
    view.keys = opened(state);
    return view;
  }
  function isLocked(state, t) {
    return !!t && t.keyColor !== undefined && locked(t, inspect(state).keys);
  }
  function clearRay(view, dir, p) {
    switch (dir) {
      case 'N': return !(view.cols[p.col] & ((1 << p.row) - 1));
      case 'S': return !(view.cols[p.col] >>> (p.row + 1));
      case 'W': return !(view.rows[p.row] & ((1 << p.col) - 1));
      case 'E': return !(view.rows[p.row] >>> (p.col + 1));
    }
    return false;
  }
  function pathFree(view, t) {
    return clearRay(view, t.dir, t) && (!bendOf(t) || lengthOf(t) !== 3 ||
      clearRay(view, t.dir, cellAt(t, 2)));
  }
  function free(state, t, view) {
    return wakeAt(t) <= state.matches && !locked(t, view.keys) && pathFree(view, t);
  }
  function canMove(state, id) {
    if (!state || state.status !== 'playing' || !Array.isArray(state.tiles)) return false;
    const t = state.tiles.find(x => x.id === id);
    return !!t && free(state, t, inspect(state));
  }
  function legalMoves(state) {
    if (!state || state.status !== 'playing' || !Array.isArray(state.tiles)) return [];
    const view = inspect(state);
    return state.tiles.filter(t => free(state, t, view));
  }
  function snapshot(state) {
    // 棋子本身在整局不变。快照只复制排列，不包含扩容和道具消耗。
    return {tiles:state.tiles.slice(), tray:state.tray.slice(), moves:state.moves, matches:state.matches, status:state.status};
  }
  function statusFor(state) {
    if (state.timeLeftMs === 0) return 'lost';
    if (!state.tiles.length && !state.tray.length) return 'won';
    return state.tray.length >= state.capacity ? 'lost' : 'playing';
  }
  function advance(state, id, checking) {
    if (!state || state.status !== 'playing') return {ok:false, reason:'not_playing'};
    const tile = state.tiles.find(t => t.id === id);
    if (!tile) return {ok:false, reason:'missing_tile'};
    if (wakeAt(tile) > state.matches) return {ok:false, reason:'asleep', tile:clone(tile)};
    const view = inspect(state);
    if (locked(tile, view.keys)) return {ok:false, reason:'locked', tile:clone(tile)};
    if (!pathFree(view, tile)) return {ok:false, reason:'blocked', tile:clone(tile)};
    if (!checking) state.history.push(snapshot(state));
    state.tiles = state.tiles.filter(t => t.id !== id);
    let at = -1;
    state.tray.forEach((t, i) => { if (t.color === tile.color) at = i; });
    state.tray.splice(at < 0 ? state.tray.length : at + 1, 0, tile);
    // 先三消后判满。最后一席刚好凑出一组时，游戏继续。
    const same = state.tray.filter(t => t.color === tile.color);
    const matched = same.length === 3 ? same : [];
    if (matched.length) {
      state.tray = state.tray.filter(t => t.color !== tile.color);
      state.matches++;
    }
    state.moves++;
    state.status = statusFor(state);
    if (checking) return state.status !== 'lost';
    return {ok:true, tile:clone(tile), matched:clone(matched), won:state.status === 'won', lost:state.status === 'lost'};
  }
  function move(state, id) { return advance(state, id, false); }
  // 生成器逐步执行同一套移动规则，只省略无人读取的撤回副本和动画数据。
  function certify(level, route) {
    const state = {level, tiles:level.tiles, tray:[], moves:0, matches:0, capacity:BASE, status:'playing'};
    for (const id of route) if (advance(state, id, true) !== true) return false;
    return state.status === 'won' && !state.tray.length;
  }
  function undo(state) {
    if (state?.timeLeftMs === 0) return {ok:false, reason:'timeout'};
    if (!state || !state.history || !state.history.length) return {ok:false, reason:'empty_history'};
    const before = state.history[state.history.length - 1];
    const candidate = {...state, tiles:before.tiles, tray:before.tray, moves:before.moves, matches:before.matches,
      history:state.history.slice(0, -1), toolsUsed:state.toolsUsed + 1};
    candidate.status = statusFor(candidate);
    if (!validateState(candidate)) return {ok:false, reason:'invalid_history'};
    Object.assign(state, candidate);
    return {ok:true};
  }
  function rescue(state) {
    if (state?.timeLeftMs === 0) return {ok:false, reason:'timeout'};
    if (!state || state.status === 'won') return {ok:false, reason:'finished'};
    if (!between(state.capacity, BASE, MAX - 1)) return {ok:false, reason:'already_used'};
    ++state.capacity;
    state.rescueUsed = true;
    state.toolsUsed++;
    state.status = statusFor(state);
    return {ok:true, capacity:state.capacity};
  }

  function validTile(t, rows, cols) {
    return !!t && typeof t.id === 'string' && /^[A-Za-z0-9:_-]{1,40}$/.test(t.id) &&
      between(t.row, 0, rows - 1) && between(t.col, 0, cols - 1) && DIRS.includes(t.dir) &&
      between(t.color, 0, COLORS - 1) && between(lengthOf(t), 1, 3) && between(wakeAt(t), 0, 3) &&
       (t.keyColor === undefined || (!wakeAt(t) && between(t.keyColor, 0, COLORS - 1) && t.keyColor !== t.color)) &&
      between(bendOf(t), -1, 1) && (!bendOf(t) || lengthOf(t) === 3);
  }
  function validateState(state) {
    try {
      if (!state || !state.level || !Array.isArray(state.tiles) || !Array.isArray(state.tray) ||
          !Array.isArray(state.history) || state.version !== VERSION) return false;
      if (state.timeLeftMs !== undefined && (!Number.isFinite(state.timeLeftMs) || state.timeLeftMs < 0)) return false;
      if (state.mistakes !== undefined && (!Number.isInteger(state.mistakes) || state.mistakes < 0)) return false;
      const l = state.level, rows = l.rows, cols = l.cols;
      if (l.mode !== 'campaign' || !between(l.number, 1, COUNT) || l.chapter !== Math.floor((l.number - 1) / CHAPTER_SIZE) ||
          typeof l.name !== 'string' || !l.name.length || l.name.length > 120 || !between(l.seed, 0, 0xffffffff)) return false;
      if (l.chapterName !== undefined && (typeof l.chapterName !== 'string' || l.chapterName.length > 80)) return false;
      if (!between(rows, 1, 12) || !between(cols, 1, 10) || !Array.isArray(l.tiles) ||
          !between(l.tiles.length, 3, 90) || l.tiles.length % 3 !== 0 || l.par !== l.tiles.length) return false;
      if (!Array.isArray(l.solution) || l.solution.length !== l.tiles.length ||
          new Set(l.solution).size !== l.tiles.length) return false;
      if (!between(state.capacity, BASE, MAX) || (state.capacity > BASE) !== !!state.rescueUsed ||
          state.tray.length > state.capacity || state.status !== statusFor(state)) return false;
      if (!between(state.moves, 0, l.tiles.length) || !between(state.matches, 0, l.tiles.length / 3) ||
          !between(state.toolsUsed, 0, 100000) || state.history.length !== state.moves ||
          state.moves !== l.tiles.length - state.tiles.length || state.moves !== state.tray.length + state.matches * 3) return false;
      const original = new Map(), occupied = new Set(), ids = new Set();
      const totals = new Uint8Array(COLORS), remaining = new Uint8Array(COLORS), tray = new Uint8Array(COLORS);
      for (const t of l.tiles) {
        if (!validTile(t, rows, cols) || original.has(t.id)) return false;
        for (const p of cells(t)) {
          const key = p.row * cols + p.col;
          if (!between(p.row, 0, rows - 1) || !between(p.col, 0, cols - 1) || occupied.has(key)) return false;
          occupied.add(key);
        }
        original.set(t.id, t);
        ++totals[t.color];
      }
      if (l.solution.some(id => !original.has(id))) return false;
      for (const t of state.tiles.concat(state.tray)) {
        const src = original.get(t.id);
        if (!src || !validTile(t, rows, cols) || ids.has(t.id) || src.row !== t.row || src.col !== t.col ||
            src.dir !== t.dir || src.color !== t.color || lengthOf(src) !== lengthOf(t) ||
            bendOf(src) !== bendOf(t) || wakeAt(src) !== wakeAt(t) || src.keyColor !== t.keyColor) return false;
        ids.add(t.id);
        ++remaining[t.color];
      }
      for (const t of l.tiles) if (t.keyColor !== undefined && totals[t.keyColor] < 3) return false;
      const keys = opened(state);
      for (const t of state.tray) if (++tray[t.color] > 2 || wakeAt(t) > state.matches || locked(t, keys)) return false;
      for (let c = 0; c < COLORS; ++c) if (totals[c] % 3 || remaining[c] % 3) return false;
      return true;
    } catch (_) { return false; }
  }

  function solve(state, options = {}) {
    let nodes = 0, limited = false;
    const fail = reason => ({solved:false, path:[], nodes, limited, reason});
    if (!state || !Array.isArray(state.tiles) || !Array.isArray(state.tray)) return fail('invalid_state');
    if (state.status === 'won') return {solved:true, path:[], nodes, limited};
    if (state.tray.length >= state.capacity) return fail('tray_full');
    const tiles = state.tiles, n = tiles.length, counts = new Uint8Array(COLORS);
    for (const t of state.tray) if (++counts[t.color] > 2) return fail('invalid_tray');

    // 出巷时只会移走障碍。预先建立依赖图，每移一只只更新被它挡住的猫。
    const deps = new Uint8Array(n), opens = Array.from({length:n}, () => []);
    const fronts = tiles.map(rays), bodies = tiles.map(cells);
    const indices = new Map(tiles.map((t, i) => [t.id, i]));
    for (let i = 0; i < n; ++i) {
      for (let j = 0; j < n; ++j) {
        if (i === j || distance(STEPS[tiles[i].dir], fronts[i], bodies[j]) === Infinity) continue;
        ++deps[i];
        opens[j].push(i);
      }
    }
    const order = state.level && Array.isArray(state.level.solution) ? state.level.solution : [];
    const proof = order.filter(id => indices.has(id));
    const rank = new Uint8Array(n);
    proof.forEach((id, i) => { rank[indices.get(id)] = i; });
    const known = opened(state);
    if (proof.length === n) {
      // 偏离开局解后，剩下的相对顺序仍需重新核对唤醒条件与当前等候位。
      const waiting = counts.slice(), required = deps.slice();
      let occupancy = state.tray.length, groups = state.matches, keys = known, ok = true;
      for (const id of proof) {
        const i = indices.get(id), t = tiles[i];
        if (required[i] || wakeAt(t) > groups || locked(t, keys)) { ok = false; break; }
        if (++waiting[t.color] === 3) { waiting[t.color] = 0; keys |= 1 << t.color; ++groups; occupancy -= 2; }
        else if (++occupancy >= state.capacity) { ok = false; break; }
        for (const j of opens[i]) --required[j];
      }
      if (ok && occupancy === 0) return {solved:true, path:proof, nodes:n, limited:false, source:'construction'};
    }
    const maxNodes = Math.min(2000000, Math.max(1, Math.floor(Number(options.maxNodes) || 20000)));
    const deadline = Date.now() + Math.max(1, Number(options.maxMs) || 150);
    const bits = tiles.map((_, i) => 1n << BigInt(i));
    const used = new Uint8Array(n), path = [], failed = new Set();

    // 同一组已出巷的猫，余数与成团数都唯一，故仅用已出巷集合做记忆化即可。
    function dfs(mask, occupancy, groups, keys) {
      if (path.length === n) return occupancy === 0;
      if (nodes >= maxNodes || ((nodes & 31) === 0 && Date.now() >= deadline)) { limited = true; return false; }
      if (failed.has(mask)) return false;
      ++nodes;
      const moves = [];
      for (let i = 0; i < n; ++i) {
        const t = tiles[i];
        if (used[i] || deps[i] || wakeAt(t) > groups || locked(t, keys)) continue;
        const have = counts[t.color], next = occupancy + (have === 2 ? -2 : 1);
        if (next >= state.capacity) continue;
        const after = have === 2 ? keys | (1 << t.color) : keys;
        let unlock = 0;
        for (const j of opens[i]) if (deps[j] === 1 && !locked(tiles[j], after) && wakeAt(tiles[j]) <= groups + (have === 2 ? 1 : 0)) {
          unlock += counts[tiles[j].color] === 2 ? 3 : 1;
        }
        const score = (have === 2 ? 100 : have === 1 ? 20 : 0) + 3 * unlock - rank[i] / 100;
        moves.push({i, next, score, after});
      }
      moves.sort((a, b) => b.score - a.score);
      for (const move of moves) {
        const i = move.i, t = tiles[i], c = t.color, before = counts[c];
        counts[c] = (before + 1) % 3;
        used[i] = 1;
        for (const j of opens[i]) --deps[j];
        path.push(t.id);
        if (dfs(mask | bits[i], move.next, groups + (before === 2 ? 1 : 0), move.after)) return true;
        path.pop();
        for (const j of opens[i]) ++deps[j];
        used[i] = 0;
        counts[c] = before;
        if (limited) return false;
      }
      failed.add(mask);
      return false;
    }
    const solved = dfs(0n, state.tray.length, state.matches, known);
    return {solved, path:solved ? path.slice() : [], nodes, limited,
      reason:solved ? undefined : (limited ? 'budget' : 'no_solution'), source:'search'};
  }
  function hint(state) {
    if (!state || state.status !== 'playing') return {id:null, proven:false, reason:'not_playing'};
    const result = solve(state, {maxNodes:9000, maxMs:70});
    return {id:result.solved ? result.path[0] || null : null, proven:result.solved, reason:result.reason, limited:result.limited};
  }
  return {VERSION, CHAPTER_SIZE, COUNT, isLocked, CHAPTERS:CHAPTERS.slice(), DIRS:DIRS.slice(), cells, rays, blockers,
    createRun, canMove, legalMoves, move, certify, undo, hint, rescue, clone, validateState, solve};
});

