const assert=require('node:assert/strict');require('./core.js');require('./placement.js');require('./layout.js');
const D=DonationTags,P=DonationPlacement,L=DonationLayout,c=D.normalize({mode:'all',stackDirection:'split',featuredNames:'특별A, 특별B'}),b=new D.Board();
for(const [name,count] of [['일반',100],['특별A',777],['일반',200],['특별B',888],['특별A',777]])b.add({name,count},c);
const groups=P.groups(b,c.stackDirection,c.featuredNames);assert.equal(groups.length,4);assert.deepEqual(groups.slice(0,3).map(g=>g[1][0].serial),[2,4,5]);assert(groups.slice(0,3).every(g=>g[2].zone==='top'&&g[1].length===1));assert.equal(groups[3][2].direction,'largest');assert.equal(groups[3][1].length,2);assert.equal(c.stackDirection,'split');
const normal=[{width:180,height:300},{width:180,height:240}];
const before=L.split(normal,['bottom','bottom'],1000,800);assert.equal(before.topHeight,0);assert.equal(before.positions[0].y,0);
const after=L.split([{width:180,height:214},...normal],['top','bottom','bottom'],1000,800);assert.equal(after.topHeight,214);assert.equal(after.positions[1].y,226);
const several=L.split([{width:180,height:214},{width:240,height:280},...normal],['top','top','bottom','bottom'],1000,800);assert.equal(several.positions[1].x,several.positions[0].width);assert.equal(several.positions[1].y,0);assert.equal(several.positions[2].y,292);
assert.equal(L.split(normal,['bottom','bottom'],1000,800).positions[0].y,0);
for(const n of [0,1,5,40]){const sizes=[...Array.from({length:n},()=>({width:300,height:350})),...normal],zones=[...Array(n).fill('top'),'bottom','bottom'],r=L.split(sizes,zones,640,480);assert.equal(r.positions.length,sizes.length);for(const p of r.positions){assert(p.x>=0&&p.y>=0&&p.x+p.width<=640+.02&&p.y+p.height<=480+.02);}r.positions.slice(0,n).forEach((p,i)=>{assert.equal(p.y,0);if(i)assert(Math.abs(p.x-r.positions[i-1].x-r.positions[i-1].width)<.001);});}
// Manual placement and the existing grouped layout stay available.
assert.equal(P.groups(b,'manual').length,5);assert.equal(P.groups(b,'largest').length,3);
console.log('PASS exact nickname routing, repeated featured cards, dynamic header height, lower reflow, single-row fitting and legacy modes');
