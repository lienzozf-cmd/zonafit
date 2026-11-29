const assert = require('node:assert/strict');
const fs = require('node:fs');
const { buildTargets, increments } = require('./nov28-evening-intake.cjs');
const local = JSON.parse(fs.readFileSync('src/lib/products.json'));
const products = local.filter(p=>[9112,9113,2720,3029,3033,3052].includes(p.id));
for(const p of products.filter(p=>[9112,9113].includes(p.id))) {
  p.colors = p.colors.filter(c=>!(p.id===9112&&c.name==='Green')&&!(p.id===9113&&c.name==='Black'));
  for(const c of p.colors) if(p.id===9113&&c.name==='Amethyst') c.options.values=c.options.values.filter(o=>o.value!=='M');
}
const variants=products.flatMap(p=>(p.colors||[]).flatMap(c=>c.options.values.map(o=>({product_id:p.id,color_name:c.name,option_value:o.value,stock:o.stock}))));
const snapshot = {products,variants};
const targets = buildTargets(snapshot.products,snapshot.variants);
assert.equal(targets.length,12);assert.equal(increments.length,9);
const short = targets.find(p=>p.id===9112), long = targets.find(p=>p.id===9113);
assert.deepEqual(short.colors.find(c=>c.name==='Green').options.values,[{value:'S',stock:1}]);
assert.deepEqual(long.colors.find(c=>c.name==='Black').options.values,[{value:'M',stock:1}]);
assert.equal(long.colors.find(c=>c.name==='Black').price,'Q.557.00');
assert.equal(long.colors.find(c=>c.name==='Amethyst').price,'Q.542.00');
assert.equal(long.colors.find(c=>c.name==='Amethyst').options.values.find(o=>o.value==='S').stock,snapshot.variants.find(v=>v.product_id===9113&&v.color_name==='Amethyst'&&v.option_value==='S').stock);
assert.equal(long.colors.find(c=>c.name==='Amethyst').options.values.find(o=>o.value==='M').stock,1);
for(const p of snapshot.products.filter(p=>/batman/i.test(p.name)&&!targets.some(t=>t.id===p.id)))assert(!increments.some(v=>v.product_id===p.id));
assert.equal(targets.find(p=>p.id===2720).price,'Q.675.00');
for(const id of [3029,3033,3052])assert.equal(targets.find(p=>p.id===id).price,'Q.645.00');
const reduced=structuredClone(snapshot);reduced.variants.find(v=>v.product_id===9113&&v.color_name==='Amethyst'&&v.option_value==='S').stock=0;
assert.equal(buildTargets(reduced.products,reduced.variants).find(p=>p.id===9113).colors.find(c=>c.name==='Amethyst').options.values.find(o=>o.value==='S').stock,0,'Actual stock must override stale metadata');
for(const id of [9147,9148])assert.equal(targets.find(p=>p.id===id).subcategory,'alimento');
console.log('Nine units, six new models, existing sizes preserved, and Batman-only price changes verified.');
