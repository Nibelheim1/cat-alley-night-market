/* 每种姿态有独立插画。只为真实占格添加命中区，拐角空格仍然留给别的猫。 */
(function(root){
  const E=root.NightEngine;
  function shape(t){
    if(t.bend)return t.dir==='N'?'elbow':'drape';
    return t.len===2?(t.dir==='N'||t.dir==='S'?'stand':'lie'):'sit'
  }
  const labels={sit:'坐着',stand:'站立两格',lie:'横卧两格',elbow:'L 形三格',drape:'7 形三格'};
  function figure(t,hit=true){
    const pose=shape(t),cells=E.cells(t);
    const targets=hit?cells.slice(1).map((p,i)=>`<i class="extra-cell" data-segment="${i+1}" aria-hidden="true" style="left:${100*(p.col-t.col)}%;top:${100*(p.row-t.row)}%"></i>`).join(''):'';
    let u,v;
    if(t.bend){const k=[3,0,1,2][t.color];u=(k%2)*100;v=Math.floor(k/2)*100}
    else {u=t.color%3*50;v=Math.floor(t.color/3)*50}
    const x=Math.min(...cells.map(c=>c.col))-t.col,y=Math.min(...cells.map(c=>c.row))-t.row;
    const flip=t.dir==='E'||(pose==='elbow'&&t.bend===-1);
    return targets+`<i aria-hidden="true" class="body figure ${{stand:'upright',lie:'recline',elbow:'angle',drape:'angle'}[pose]} ${pose}" style="--x:${u}%;--y:${v}%;--left:${100*x}%;--top:${100*y}%;--flip:${flip?-1:1}"></i>`
  }
  function sleep(el,amount){
    let badge=el.querySelector('.nap');
    if(amount>0){
      if(!badge){badge=document.createElement('i');badge.className='nap';badge.setAttribute('aria-hidden','true');el.appendChild(badge)}
      if(badge.dataset.remaining!==String(amount)){badge.dataset.remaining=amount;badge.innerHTML=moon(amount)}
    }else if(badge){badge.remove()}
  }
  function moon(remaining){
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.6 2.4A10.1 10.1 0 1 0 22 17.6 9.5 9.5 0 0 1 15.6 2.4" fill="#fff187"/><path d="m19 2 1.2 3L23 6l-2.8 1.1L19 10l-1.1-2.9L15 6l2.9-1z" fill="#fff"/></svg><b>${remaining}</b>`
  }
  root.PetArt={figure,shape,labels,sleep};
})(window);
