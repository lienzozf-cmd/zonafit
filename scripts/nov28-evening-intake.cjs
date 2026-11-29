const fs = require('node:fs');
const assert = require('node:assert/strict');
const spec = require('./data/nov28-evening.json');
const key = v => `${v.product_id}:${v.color_name || ''}:${v.option_value}`;
const newIds = spec.newProducts.map(p => p.id);
const ids = [...new Set([...newIds, ...spec.additions.map(v => v.id), ...spec.priceUpdates.map(v => v.id)])];
const receiptPath = 'scratch/nov28-evening-receipt.json';
const increments = [...spec.additions.map(v => ({product_id:v.id,color_name:v.color,option_value:v.size,quantity:1})), ...spec.newProducts.flatMap(p => p.colors.length ? p.colors.flatMap(c => c.options.values.map(o => ({product_id:p.id,color_name:c.name,option_value:o.value,quantity:o.stock}))) : p.options.values.map(o => ({product_id:p.id,color_name:null,option_value:o.value,quantity:o.stock})))];
function buildTargets(products, variants) {
  const targets = products.filter(p => ids.includes(p.id)).map(p => structuredClone(p));
  for (const id of newIds) assert(!products.some(p => p.id === id), `Occupied ID ${id}`);
  for (const id of [9112,9113]) {
    const p = targets.find(p => p.id === id);assert(p);
    for (const c of p.colors) for (const o of c.options.values) o.stock = variants.find(v => key(v) === key({product_id:id,color_name:c.name,option_value:o.value}))?.stock || 0;
    for (const o of p.options?.values || []) o.stock = variants.find(v => key(v) === key({product_id:id,color_name:null,option_value:o.value}))?.stock || 0;
  }
  for (const a of spec.additions) {
    const p = targets.find(p => p.id === a.id);
    let c = p.colors.find(c => c.name === a.color);
    if (!c) {c = {name:a.color,hex:a.hex,imageSrc:a.images[0],options:{type:'Talla',values:[]}};p.colors.push(c);}
    c.price = a.price;
    const o = c.options.values.find(o => o.value === a.size);
    if (o) o.stock += 1;else c.options.values.push({value:a.size,stock:1});
    for (const src of a.images) if (!p.images.some(i => i.src === src)) p.images.push({src,alt:`${p.name} - ${a.color}`,color:a.color,dataAiHint:'men clothing'});
    p.availability = 'Disponible';
  }
  for (const a of spec.priceUpdates) {const p = targets.find(p => p.id === a.id);assert(p);assert(/batman/i.test(p.name));p.price = a.price;for(const c of p.colors || []) if(c.price) c.price=a.price;}
  targets.push(...structuredClone(spec.newProducts));
  assert.equal(targets.length,12);assert.equal(increments.reduce((s,v)=>s+v.quantity,0),9);
  for(const p of targets) for(const i of p.images) if(spec.newProducts.some(n=>n.id===p.id)||spec.additions.some(a=>a.images.includes(i.src))) assert(fs.existsSync('public'+i.src),i.src);
  return targets;
}
async function main() {
  if (!process.argv.includes('--apply')) {
    const s=JSON.parse(fs.readFileSync('scratch/nov28-evening-before.json'));
    const targets=buildTargets(s.products,s.variants);
    if(process.argv.includes('--prepare-local')) {
      const file='src/lib/products.json';const local=JSON.parse(fs.readFileSync(file));assert(!local.some(p=>newIds.includes(p.id)));
      const updated=local.map(p=>{const t=targets.find(t=>t.id===p.id);if(!t)return p;if(spec.priceUpdates.some(a=>a.id===p.id))return {...p,price:t.price,colors:t.colors};return {...p,colors:t.colors,images:t.images,availability:t.availability};});
      fs.writeFileSync(file,JSON.stringify([...targets.filter(p=>newIds.includes(p.id)),...updated],null,2)+'\n');
    }
    console.table(targets.map(p=>({id:p.id,name:p.name,price:p.price})));
    return;
  }
  if(fs.existsSync(receiptPath)){const r=JSON.parse(fs.readFileSync(receiptPath));if(r.status==='complete')return console.log('Already applied; no stock added twice.');throw Error('Prior attempt started: inspect receipt before resuming.');}
  require('dotenv').config({path:'.env.local',quiet:true});const {createClient}=require('@supabase/supabase-js');const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const check=r=>{if(r.error)throw r.error;return r.data;};
  const catalog=check(await db.from('products').select('id,name,brand'));
  for(const p of spec.newProducts)assert(!catalog.some(o=>o.id===p.id||(o.name.toLowerCase()===p.name.toLowerCase()&&o.brand===p.brand)),`Already exists: ${p.name}`);
  const before=check(await db.from('products').select('*').in('id',ids));
  const variants=check(await db.from('product_variants').select('*').in('product_id',ids));assert.equal(new Set(variants.map(key)).size,variants.length);
  const targets=buildTargets(before,variants);
  const receipt={status:'started',startedAt:new Date().toISOString(),before:{products:before,variants},steps:[]};
  fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2),{flag:'wx'});
  const step=s=>{receipt.steps.push(s);fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2));};
  check(await db.from('products').insert(spec.newProducts.map(({is_new,...p})=>({...p,visible:false}))));step('Created six hidden products');
  for(const v of increments){const old=variants.find(o=>key(o)===key(v));if(old){const actual=check(await db.from('product_variants').update({stock:old.stock+v.quantity}).eq('id',old.id).eq('stock',old.stock).select('*').single());assert.equal(actual.stock,old.stock+v.quantity);}else{const {quantity,...row}=v;check(await db.from('product_variants').insert({...row,stock:quantity}));}step(`Added ${v.quantity} to ${key(v)}`);}
  for(const p of targets.filter(p=>!newIds.includes(p.id))){const old=before.find(o=>o.id===p.id);const changes=spec.priceUpdates.some(a=>a.id===p.id)?{price:p.price,colors:p.colors}:{colors:p.colors,images:p.images,availability:p.availability};check(await db.from('products').update(changes).eq('id',p.id).eq('price',old.price).select('id').single());step(`Updated ${p.id}`);}
  check(await db.from('products').update({visible:true}).in('id',newIds));
  const after=check(await db.from('products').select('*').in('id',ids));const variantsAfter=check(await db.from('product_variants').select('*').in('product_id',ids));
  assert.equal(after.length,12);
  for(const old of variants){const actual=variantsAfter.find(v=>v.id===old.id);const inc=increments.find(v=>key(v)===key(old));assert.deepEqual(actual,{...old,stock:old.stock+(inc?.quantity||0)},key(old));}
  for(const v of increments){const actual=variantsAfter.filter(o=>key(o)===key(v));assert.equal(actual.length,1,key(v));assert.equal(actual[0].stock,(variants.find(o=>key(o)===key(v))?.stock||0)+v.quantity,key(v));}
  assert.equal(variantsAfter.reduce((s,v)=>s+v.stock,0)-variants.reduce((s,v)=>s+v.stock,0),9);
  for(const p of targets){const actual=after.find(o=>o.id===p.id);for(const f of ['name','brand','price','colors','images','options','category','subcategory','visible'])assert.deepEqual(actual[f],p[f],`${p.id}.${f}`);}
  for(const old of before){const actual=after.find(p=>p.id===old.id);const allowed=spec.priceUpdates.some(a=>a.id===old.id)?['price','colors','updated_at']:['colors','images','availability','updated_at'];for(const f of Object.keys(old))if(!allowed.includes(f))assert.deepEqual(actual[f],old[f],`${old.id}.${f}`);}
  receipt.status='complete';receipt.after={products:after,variants:variantsAfter};receipt.completedAt=new Date().toISOString();fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2));console.log(JSON.stringify({verified:true,newProducts:6,addedUnits:9,batmanPrices:4}));
}
module.exports={buildTargets,increments};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
