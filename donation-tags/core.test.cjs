const assert=require('node:assert/strict');require('./core.js');const D=DonationTags;
const testConfig=D.normalize({testName:'후원 테스트',testCount:282,mode:'all'});const testsBoard=new D.Board();testsBoard.add({name:'후원 테스트',count:100,test:false},testConfig);testsBoard.add(D.localTest(testConfig),testConfig);testsBoard.add({name:'도우미 테스트',count:704,test:true},testConfig);D.clearTests(testsBoard);assert.equal(testsBoard.groups.size,2);assert.deepEqual([...testsBoard.groups.values()].flat().map(d=>d.count),[100,704]);assert.equal(D.localTest(testConfig).count,282);assert.equal(D.normalize().testCount,100);
const p={data:{type:'SponCoin',message:JSON.stringify({id:'u1',nick:'하루',coin:100,heart:{image:'https://example.com/sig.png'}})}};const d=D.donation(p);assert.equal(d.count,100);assert.equal(d.image,'https://example.com/sig.png');
assert.equal(D.donation({data:{type:'helper',message:{name:'HelperAddSpon',message:{nick:'하루',coin:282,id:'u1'}}}}).test,true);
for(const coin of [-1,0,1.5,'oops',Infinity])assert.equal(D.donation({data:{type:'SponCoin',message:{nick:'하루',coin}}}),null);
assert.equal(D.donation({data:{type:'chatter',message:'hello'}}),null);assert.equal(D.donation({data:{type:'SponCoin',message:'{'}}),null);
for(const [mode,expected] of [['all',true],['min',false],['exact',true],['both',false],['either',true]])assert.equal(D.accepts(d,D.normalize({mode,min:200,exact:'100,282'})),expected);
assert.equal(D.signature(100,{oneBj:{100:{image:'https://example.com/custom.png'}},default:{image:'https://example.com/default.png'}}),'https://example.com/custom.png');assert.equal(D.url('javascript:alert(1)'),'');
const c=D.normalize({mode:'all',max:2,seconds:10});const b=new D.Board();b.add(d,c,1000);b.add({...d,count:282},c,2000);assert.equal(b.groups.size,1);assert.deepEqual([...b.groups.values()][0].map(x=>x.count),[100,282]);b.add({...d,count:704},c,3000);assert.deepEqual([...b.groups.values()][0].map(x=>x.count),[100,282,704]);b.prune(c,12500);assert.equal([...b.groups.values()][0].length,1);b.prune(c,14000);assert.equal(b.groups.size,0);console.log('PASS donation parsing, helper tests, filters, image priority, grouping, caps and expiry');

{const c=DonationTags.normalize({mode:'all',seconds:10,repeatFont:'batang',repeatColor:'#abcdef'}),b=new DonationTags.Board();b.add({name:'A',count:100},c,0);b.add({name:'A',count:100},c,5000);b.add({name:'A',count:1000},c,5000);b.add({name:'B',count:100},c,5000);const merged=DonationTags.repeatItems([...b.groups.values()].flat());assert.equal(merged.length,3);assert.equal(merged[0].repeats,2);assert.equal(b.groups.get('nick:A').length,3);b.prune(c,11000);assert.equal(DonationTags.repeatItems(b.groups.get('nick:A'))[0].repeats,1);assert.equal(c.repeatColor,'#abcdef');assert.equal(c.repeatFont,'batang');assert.equal(DonationTags.normalize({repeatColor:'invalid',repeatFont:'unknown'}).repeatFont,'system');console.log('PASS repeat grouping preserves individual records and expiration, validates appearance');}

assert.equal(DonationTags.normalize({repeatSize:150}).repeatSize,150);assert.equal(DonationTags.normalize({repeatSize:999}).repeatSize,250);

{
 const c=D.normalize({mode:'min',min:100}),b=new D.Board();
 assert.equal(b.recall(c),false);
 assert.equal(b.add({name:'미부착',count:10,image:'https://example.com/10.gif'},c),false);
 b.add({name:'최근 미부착',count:50},c);
 b.add({name:'정상',count:100},c);
 b.add({name:'로컬테스트',count:1,localTest:true},c);
 assert.equal(b.pending.name,'최근 미부착');
 assert.equal(b.recall(c,5000),true);
 assert.equal(b.groups.get('nick:최근 미부착')[0].at,5000);
 assert.equal(b.recall(c),true);
 assert.equal(b.groups.get('nick:미부착')[0].image,'https://example.com/10.gif');
 assert.equal(b.recall(c),false);
 assert.equal(b.groups.get('nick:최근 미부착').length,1);
 for(const [mode,expected] of [['min',[100,101]],['exact',[10,50,77]],['either',[10,50,77,100,101]]]){
  assert.deepEqual([1,10,50,77,99,100,101].filter(count=>D.accepts({count},D.normalize({mode,min:100,exact:'10,50,77'}))),expected);
 }
 console.log('PASS latest rejected recall, no duplicates, local test isolation and filter union');
}
