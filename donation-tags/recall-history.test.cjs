const assert=require('node:assert/strict');require('./core.js');
const D=DonationTags,c=D.normalize({mode:'min',min:1000}),b=new D.Board();
for(const count of [666,777,888,1000])b.add({name:'하루',count,image:'https://example.com/'+count+'.gif'},c);
assert.deepEqual([...b.groups.values()].flat().map(d=>d.count),[1000]);
assert.deepEqual(b.pendingItems.map(d=>d.count),[666,777,888]);
for(const count of [888,777,666]){assert.equal(b.pending.count,count);assert.equal(b.recall(c),true);const item=b.groups.get('nick:하루').at(-1);assert.equal(item.count,count);assert.equal(item.image,'https://example.com/'+count+'.gif');if(count===888){assert.equal(b.remove(item.serial),true);assert.equal(b.remove(item.serial),false);}}
assert.equal(b.recall(c),false);assert.deepEqual(b.deleted.map(d=>d.count),[888]);
assert.deepEqual(b.groups.get('nick:하루').map(d=>d.count),[1000,777,666]);
b.clear();assert.deepEqual(b.deleted.map(d=>d.count),[888,1000,777,666]);assert.equal(b.recall(c),false);
// A new donation with the same amount remains a distinct event.
b.add({name:'하루',count:888},c);assert.equal(b.recall(c),true);assert.equal(b.groups.get('nick:하루').length,1);
b.prune({...c,seconds:1},Date.now()+2000);assert.equal(b.recall(c),false);
console.log('PASS 666/777/888/1000 latest-first recall, deletion exclusion, clear history, repeated donations and expiry');
