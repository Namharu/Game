(() => {
 'use strict';
 const clamp=(n,max)=>Math.max(0,Math.min(Math.max(0,max),n));
 function snap(rect,area,others=[],enabled=true){
  let x=clamp(rect.x,area.width-rect.width),y=clamp(rect.y,area.height-rect.height);const guides=[];
  if(enabled){for(const axis of ['x','y']){const dim=axis==='x'?'width':'height',length=rect[dim],limit=area[dim];let pos=axis==='x'?x:y;
   const targets=[0,limit/2,limit];for(const r of others)targets.push(r[axis],r[axis]+r[dim]/2,r[axis]+r[dim]);
   let best=null;for(const edge of [0,length/2,length])for(const target of targets){const value=target-edge,delta=Math.abs(value-pos);if(value>=0&&value<=limit-length&&delta<=8&&(!best||delta<best.delta))best={value,delta,target};}
   // Touch neighbouring edges without a gap.
   for(const r of others)for(const value of [r[axis]+r[dim],r[axis]-length]){const delta=Math.abs(value-pos);if(value>=0&&value<=limit-length&&delta<=8&&(!best||delta<best.delta))best={value,delta,target:value};}
   if(best){pos=best.value;guides.push({axis,at:best.target});}else{const grid=Math.round(pos/10)*10;if(Math.abs(grid-pos)<=3)pos=clamp(grid,limit-length);}
   if(axis==='x')x=pos;else y=pos;
  }}return {x,y,guides};
 }
 function groups(board,mode,featuredNames=''){
 if(mode==='split'){
  const names=new Set(featuredNames.split(/[,\n]+/).map(n=>n.trim()).filter(Boolean));
  const upper=[...board.groups.values()].flat().filter(d=>names.has(d.name)).sort((a,b)=>a.serial-b.serial).map(d=>['m:top:'+d.serial,[d],{direction:'manual',zone:'top'}]);
  const lower=[...board.groups].filter(([,items])=>!names.has(items[0]?.name)).map(([key,items])=>['g:bottom:'+key,DonationTags.repeatItems(items),{direction:'largest',zone:'bottom'}]);
  return [...upper,...lower];
 }
return mode==='manual'?[...board.groups.values()].flat().sort((a,b)=>a.serial-b.serial).map(d=>['m:'+d.serial,[d]]):[...board.groups].map(([key,items])=>['g:'+key,items]);}
 class Controller{
  constructor(root,{commit,changed}){this.root=root;this.commit=commit;this.changed=changed;this.selected=null;this.dragging=false;
   root.addEventListener('pointerdown',e=>{if(root.closest('.preview')?.dataset.draft==='true')return;const el=e.target.closest('.group');if(!el||e.button!==0||e.target.closest('button,input,select'))return;e.preventDefault();this.select(el);const r=this.rect(el);const resize=r.right-e.clientX<=16&&r.bottom-e.clientY<=16;if(root.dataset.split==='true'&&!resize)return;this.dragging=true;this.drag={el,key:el.dataset.placeKey,id:e.pointerId,x:e.clientX,y:e.clientY,startX:parseFloat(el.style.left)||0,startY:parseFloat(el.style.top)||0,width:r.width,height:r.height,resize:r.right-e.clientX<=16&&r.bottom-e.clientY<=16,scale:Number(el.dataset.userScale)||1,transform:el.style.transform};root.setPointerCapture(e.pointerId);});
   root.addEventListener('pointermove',e=>{if(!this.drag||e.pointerId!==this.drag.id)return;const d=this.drag;if(d.resize){const ratio=Math.max((d.width+(e.clientX-d.x)/this.viewScale())/d.width,(d.height+(e.clientY-d.y)/this.viewScale())/d.height);this.resize(d.el,d.scale*ratio,false);return;}this.move(d.el,{x:d.startX+(e.clientX-d.x)/this.viewScale(),y:d.startY+(e.clientY-d.y)/this.viewScale(),width:d.width,height:d.height},!e.altKey);});
   const end=e=>{if(!this.drag||e.pointerId!==this.drag.id)return;const d=this.drag;this.drag=null;this.dragging=false;if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);this.clearGuides();if(e.type==='pointercancel'){d.el.style.left=d.startX+'px';d.el.style.top=d.startY+'px';d.el.dataset.userScale=d.scale;d.el.style.transform=d.transform;this.changed();}else this.store(d.el);};root.addEventListener('pointerup',end);root.addEventListener('pointercancel',end);
   root.addEventListener('keydown',e=>{if(root.closest('.preview')?.dataset.draft==='true')return;if(root.dataset.split==='true'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||e.target.closest('input,textarea,select,button'))return;const el=e.target.closest('.group');if(!el)return;e.preventDefault();const step=e.shiftKey?10:1,r=this.rect(el);this.move(el,{x:parseFloat(el.style.left)+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),y:parseFloat(el.style.top)+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0),width:r.width,height:r.height},false);this.store(el);});
   root.addEventListener('wheel',e=>{if(root.closest('.preview')?.dataset.draft==='true')return;const el=e.target.closest('.group');if(!el||!e.altKey)return;e.preventDefault();this.select(el);this.resize(el,(Number(el.dataset.userScale)||1)+(e.deltaY<0?.05:-.05));},{passive:false});
   root.addEventListener('keydown',e=>{if(root.closest('.preview')?.dataset.draft==='true')return;if(!['+','=','-','_'].includes(e.key)||e.target.closest('input,textarea,select,button'))return;const el=e.target.closest('.group');if(!el)return;e.preventDefault();this.resize(el,(Number(el.dataset.userScale)||1)+(['-','_'].includes(e.key)?-.05:.05));});
   root.addEventListener('pointermove',e=>{if(this.drag)return;const el=e.target.closest('.group');if(!el)return;const r=this.rect(el);el.style.cursor=r.right-e.clientX<=16&&r.bottom-e.clientY<=16?'nwse-resize':root.dataset.split==='true'?'pointer':'grab';});
   root.addEventListener('dragstart',e=>e.preventDefault());
  }
  viewScale(){return Number(this.root.dataset.viewScale)||1;}
  rect(el){const r=el.getBoundingClientRect(),scale=this.viewScale();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width/scale,height:r.height/scale};}
  select(el){this.selected=el.dataset.placeKey;this.restore();el.focus({preventScroll:true});}
  restore(){for(const el of this.root.querySelectorAll('.group'))el.classList.toggle('placement-selected',el.dataset.placeKey===this.selected);}
  clearGuides(){for(const el of this.root.querySelectorAll('.snap-guide'))el.remove();}
  move(el,rect,enabled){const zoneY=Number(el.dataset.zoneY)||0,zoneHeight=Number(el.dataset.zoneHeight)||this.root.clientHeight;const area={width:this.root.clientWidth,height:zoneHeight},base=this.root.getBoundingClientRect();const others=[...this.root.querySelectorAll('.group')].filter(g=>g!==el&&g.dataset.zone===el.dataset.zone).map(g=>{const r=g.getBoundingClientRect();return {x:(r.left-base.left)/this.viewScale(),y:(r.top-base.top)/this.viewScale()-zoneY,width:r.width/this.viewScale(),height:r.height/this.viewScale()};});const p=snap({...rect,y:rect.y-zoneY},area,others,enabled&&this.root.dataset.snapMode!=='free');el.style.left=p.x+'px';el.style.top=(p.y+zoneY)+'px';this.clearGuides();for(const guide of p.guides){const line=document.createElement('i');line.className='snap-guide '+guide.axis;line.style[guide.axis==='x'?'left':'top']=(guide.at+(guide.axis==='y'?zoneY:0))+'px';this.root.append(line);}}
  resize(el,value,save=true){const old=Number(el.dataset.userScale)||1,base=Number(el.style.transform.match(/scale\(([^)]+)\)/)?.[1])||1;const scale=Math.min(3,Math.max(.2,value));el.dataset.userScale=scale;el.style.transform='scale('+(base*scale/old)+')';const r=this.rect(el);this.move(el,{x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0,width:r.width,height:r.height},false);if(save)this.store(el);}
  store(el){const r=this.rect(el),x=parseFloat(el.style.left)||0,y=parseFloat(el.style.top)||0;this.commit(el.dataset.placeKey,{x:x/Math.max(1,this.root.clientWidth-r.width),y:(y-(Number(el.dataset.zoneY)||0))/Math.max(1,(Number(el.dataset.zoneHeight)||this.root.clientHeight)-r.height),scale:Number(el.dataset.userScale)||1});}
 }
 globalThis.DonationPlacement={snap,groups,Controller};
})();
