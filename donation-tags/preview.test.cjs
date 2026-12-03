const assert=require('node:assert/strict');require('./core.js');require('./layout.js');
for(const [w,h] of [[1920,1080],[1080,1920],[1280,720],[1000,1000]]){const p=DonationLayout.previewFit(w,h,600,350);assert(Math.abs(p.width/p.height-w/h)<1e-9);assert(p.width<=600&&p.height<=350&&p.scale<=1);}
const live=new DonationTags.Board(),c=DonationTags.normalize({mode:'exact',exact:'777,1000',stackDirection:'split',featuredNames:'하루,별'});live.add({name:'실제',count:1000},c);const before=JSON.stringify([...live.groups]);const sample=DonationTags.previewBoard(c);assert.equal(JSON.stringify([...live.groups]),before);assert.equal(sample.groups.size,5);for(const items of sample.groups.values())for(const d of items){assert(d.sample&&d.localTest&&d.serial<0);}assert.equal(sample.pendingItems.length,0);assert.equal(sample.deleted.length,0);assert(!JSON.stringify(c).includes('배치 예시'));
console.log('PASS preview aspect ratios, isolated sample records and multiple-row layout examples');

require('./placement.js');
for(const mode of ['all','min','exact','both','either']){
 const config=DonationTags.normalize({mode,min:1000,exact:'777',stackDirection:'split'}),b=DonationTags.previewBoard(config);
 assert.equal(b.groups.size,5);assert.equal([...b.groups.values()].flat().length,15);
 for(const items of b.groups.values())assert.equal(DonationTags.repeatItems(items).length,3);
 const split=DonationPlacement.groups(b,'split',b.featuredNames);assert.equal(split.filter(g=>g[2].zone==='top').length,6);assert.equal(split.filter(g=>g[2].zone==='bottom').length,3);
 const right=DonationPlacement.groups(b,'right');assert.equal(right.length,5);assert(right.every(g=>DonationTags.repeatItems(g[1]).length===3));
}
console.log('PASS three adjacent signatures per donor, five groups, six featured cards and three lower lists even with one exact amount');
