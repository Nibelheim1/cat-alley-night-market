
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {performance}=require('node:perf_hooks');
const E=require('../src/engine.js');
const B=require('../src/levels.js');
let count=0, moves=0, routes=0, undoChecks=0;
const start=performance.now();
for(let n=1;n<=E.COUNT;n++){
  const seed=(0x4a97123+n*991)>>>0;
  const level=B.generate(n,seed);
  const twin=B.generate(n,seed);
  assert.deepEqual(twin,level, 'seed reproducibility '+n);
  for(const route of [level.solution,level.alternate]){
    assert.ok(E.certify(level,route),'certified route '+n);
    const state=E.createRun(level);
    assert.ok(E.validateState(state),'valid opening '+n);
    for(const id of route){
      assert.ok(E.legalMoves(state).some(t=>t.id===id),'legal '+n);
      const result=E.move(state,id);
      assert.ok(result.ok,'move '+n);
      moves++;
    }
    assert.equal(state.status,'won','finish '+n);
    assert.equal(state.tray.length,0,'empty tray '+n);
    routes++;
  }
  const state=E.createRun(level);
  const initial=JSON.stringify({tiles:state.tiles,tray:state.tray,moves:state.moves,matches:state.matches});
  assert.ok(E.move(state,level.solution[0]).ok);
  assert.ok(E.undo(state).ok);
  assert.equal(JSON.stringify({tiles:state.tiles,tray:state.tray,moves:state.moves,matches:state.matches}),initial);
  undoChecks++; count++;
}
console.log(JSON.stringify({levels:count,routes,moves,undoChecks,elapsedMs:Math.round(performance.now()-start)},null,2));

