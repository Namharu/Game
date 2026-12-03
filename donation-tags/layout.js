(() => {
 'use strict';
 // Place whole nickname groups; fill down first, then available space to the right.
 function pack(sizes,width,height,scale,gap=12){const placed=[];let x=0,y=0,columnWidth=0;for(const size of sizes){const w=size.width*scale,h=size.height*scale;if(y>0&&y+h>height+.01){x+=columnWidth+gap;y=0;columnWidth=0;}if(x+w>width+.01||y+h>height+.01)return null;placed.push({x,y,width:w,height:h});columnWidth=Math.max(columnWidth,w);y+=h+gap;}return placed;}
 function layout(sizes,width,height,minScale=.6,direction="down"){if(direction==="right"){const result=layout(sizes.map(s=>({width:s.height,height:s.width})),height,width,minScale,"down");return {...result,positions:result.positions.map(p=>({x:p.y,y:p.x,width:p.height,height:p.width}))};}width=Math.max(1,width);height=Math.max(1,height);if(!sizes.length)return {scale:1,positions:[],extraShrink:false};const gap=12;const full=pack(sizes,width,height,1,gap);if(full)return {scale:1,positions:full,extraShrink:false};let low=0,high=1,best=[];for(let i=0;i<32;i++){const scale=(low+high)/2,p=pack(sizes,width,height,scale,gap*scale);if(p){low=scale;best=p;}else high=scale;}return {scale:low,positions:best,extraShrink:low<minScale};}

 function columns(sizes,height,gap=4){let x=0,y=0,columnWidth=0,bottom=0;const positions=[];for(const size of sizes){if(y>0&&y+size.height>height){x+=columnWidth+gap;y=0;columnWidth=0;}positions.push({x,y,width:size.width,height:size.height});columnWidth=Math.max(columnWidth,size.width);bottom=Math.max(bottom,y+size.height);y+=size.height+gap;}return {positions,width:x+columnWidth,height:bottom};}
 // Featured cards share one horizontal row. Its measured height pushes the normal list down.
 function split(sizes,zones,width,height){
  const top=sizes.map((s,i)=>({...s,index:i})).filter(s=>zones[s.index]==='top');
  const bottom=sizes.map((s,i)=>({...s,index:i})).filter(s=>zones[s.index]!=='top');
  const positions=Array(sizes.length);width=Math.max(1,width);height=Math.max(1,height);
  const topWidth=top.reduce((n,s)=>n+s.width,0),topMax=Math.max(0,...top.map(s=>s.height));
  const gap=top.length&&bottom.length?12:0;
  // Reserve room for both kinds when either contains an oversized card.
  const bottomMax=Math.max(0,...bottom.map(s=>s.height));
  const scale=top.length?Math.min(1,width/Math.max(1,topWidth),(height-gap)/Math.max(1,topMax+(bottom.length?Math.min(bottomMax,height/2):0))):1;
  const topHeight=topMax*scale;let x=0;
  for(const s of top){positions[s.index]={x,y:0,width:s.width*scale,height:s.height*scale,scale,zoneY:0,zoneHeight:topHeight};x+=s.width*scale;}
  const lowerY=topHeight+gap,lowerHeight=Math.max(1,height-lowerY),lower=layout(bottom,width,lowerHeight);
  bottom.forEach((s,i)=>{positions[s.index]={...lower.positions[i],y:lower.positions[i].y+lowerY,scale:lower.scale,zoneY:lowerY,zoneHeight:lowerHeight};});
  return {positions,topHeight,scale:1};
 }
 function previewFit(width,height,availableWidth,availableHeight){const scale=Math.min(1,Math.max(1,availableWidth)/width,Math.max(1,availableHeight)/height);return {scale,width:width*scale,height:height*scale};}
 globalThis.DonationLayout={layout,pack,columns,split,previewFit};
})();
