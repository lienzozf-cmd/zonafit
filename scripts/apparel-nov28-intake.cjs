const fs = require('node:fs');
const assert = require('node:assert/strict');
const spec = require('./data/apparel-nov28.json');
const key = v => `${v.product_id}:${v.color_name || ''}:${v.option_value}`;
const ids = spec.definitions.map(d => d.id);
const newIds = spec.definitions.filter(d => !d.existing).map(d => d.id);
const receiptPath = 'scratch/apparel-nov28-receipt.json';
assert.equal(spec.increments.length, 43);
assert.equal(spec.increments.reduce((s, v) => s + v.quantity, 0), 67);
assert.equal(new Set(spec.increments.map(key)).size, 43);
for (const d of spec.definitions) for (const c of d.entries || []) for (const src of c.images) assert(fs.existsSync('public' + src), src);

function buildTargets(products, variants) {
  const stocks = new Map(variants.map(v => [key(v), v.stock]));
  return spec.definitions.map(d => {
    let p;
    if (d.existing) {
      const old = products.find(p => p.id === d.id);
      assert(old, `Missing product ${d.id}`);
      assert.equal(old.name, d.name);
      p = structuredClone(old);
      for (const c of p.colors || []) for (const o of c.options.values) o.stock = stocks.get(key({product_id:p.id,color_name:c.name,option_value:o.value})) ?? 0;
      for (const o of p.options?.values || []) o.stock = stocks.get(key({product_id:p.id,color_name:null,option_value:o.value})) ?? 0;
    } else {
      assert(!products.some(p => p.id === d.id), `Occupied new ID ${d.id}`);
      p = {id:d.id,name:d.name,brand:d.brand,gender:'hombre',category:'ropa',subcategory:d.subcategory,description:d.description,is_compression:d.is_compression || false,is_new:true,visible:true,options:{type:'Talla',values:[]},colors:[],images:[]};
      for (const field of ['feature1','feature2','fabric_type']) if (d[field]) p[field] = d[field];
    }
    p.price = `Q.${d.price}.00`;
    for (const replace of d.replaceImages || []) {
      for (const image of p.images) if (image.src === replace.from) { image.src = replace.to; image.color = 'Black Wash'; }
      for (const c of p.colors) if (c.imageSrc === replace.from) c.imageSrc = replace.to;
    }
    if (d.plain) {
      const option = p.options.values.find(o => o.value === d.option);
      assert(option, `Missing existing accessory option ${d.id}`);
      option.stock += d.quantity;
    } else {
      for (const entry of d.entries) {
        let color = p.colors.find(c => c.name === entry.color);
        if (!color) {
          color = {name:entry.color,hex:entry.hex,imageSrc:entry.images[0],options:{type:'Talla',values:[]}};
          p.colors.push(color);
        }
        for (const [size, quantity] of Object.entries(entry.quantities)) {
          const option = color.options.values.find(o => o.value === size);
          if (option) option.stock += quantity;
          else color.options.values.push({value:size,stock:quantity});
        }
        for (const [index, src] of entry.images.entries()) if (!p.images.some(i => i.src === src)) p.images.push({src,alt:`${p.name} - ${entry.color}${index?' - Vista adicional':''}`,color:entry.color,dataAiHint:`${p.brand} ${p.subcategory} ${entry.color}`});
      }
    }
    const stock = (p.colors || []).flatMap(c => c.options.values).reduce((s,o)=>s+o.stock,0) + (p.options?.values || []).reduce((s,o)=>s+o.stock,0);
    p.availability = stock > 0 ? 'Disponible' : 'Agotado';
    return p;
  });
}
function validateTargets(targets) {
  assert.equal(targets.length,19);
  for (const v of spec.increments) {
    const p = targets.find(p=>p.id===v.product_id);
    const opts = v.color_name ? p.colors.find(c=>c.name===v.color_name)?.options.values : p.options.values;
    assert(opts?.some(o=>o.value===v.option_value && o.stock>=v.quantity), key(v));
  }
  const shadow=targets.find(p=>p.id===9136); assert.equal(shadow.is_compression,false);assert.equal(shadow.subcategory,'camiseta');
  const batman=targets.find(p=>p.id===3052);assert(batman.colors.some(c=>c.name==='Black'));assert(batman.colors.some(c=>c.name==='All Black'));
}
async function main() {
  if (!process.argv.includes('--apply')) {
    const snapshot = JSON.parse(fs.readFileSync('scratch/apparel-nov28-before.json'));
    const targets = buildTargets(snapshot.products,snapshot.variants);
    validateTargets(targets);
    if (process.argv.includes('--prepare-local')) {
      const file='src/lib/products.json';let local=JSON.parse(fs.readFileSync(file));
      assert(!local.some(p=>newIds.includes(p.id)), 'Already prepared');
      local=local.map(p=>targets.find(t=>t.id===p.id) ? (()=>{const t=targets.find(t=>t.id===p.id);return {...p,price:t.price,colors:t.colors,images:t.images,options:t.options,availability:t.availability};})() : p);
      local=[...targets.filter(p=>newIds.includes(p.id)),...local];
      fs.writeFileSync(file,JSON.stringify(local,null,2)+'\n');
    }
    console.table(targets.map(p=>({id:p.id,name:p.name,price:p.price,added:spec.increments.filter(v=>v.product_id===p.id).reduce((s,v)=>s+v.quantity,0)})));
    return;
  }
  if (fs.existsSync(receiptPath)) {
    const receipt=JSON.parse(fs.readFileSync(receiptPath));
    if(receipt.status==='complete') return console.log('Already applied. No stock added again.');
    throw Error('An earlier attempt started. Audit receipt before resuming to avoid duplicate stock.');
  }
  require('dotenv').config({path:'.env.local',quiet:true});
  const {createClient}=require('@supabase/supabase-js');
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const {data:catalog,error:ce}=await db.from('products').select('id,name,brand');if(ce)throw ce;
  for(const d of spec.definitions.filter(d=>!d.existing)){
    assert(!catalog.some(p=>p.id===d.id),`Occupied ID ${d.id}`);
    assert(!catalog.some(p=>p.name.toLowerCase()===d.name.toLowerCase()&&p.brand.toLowerCase()===d.brand.toLowerCase()),`Existing model ${d.name}`);
  }
  const {data:before,error:be}=await db.from('products').select('*').in('id',ids);if(be)throw be;
  const {data:variantsBefore,error:ve}=await db.from('product_variants').select('*').in('product_id',ids);if(ve)throw ve;
  assert.equal(new Set(variantsBefore.map(key)).size,variantsBefore.length,'Duplicate variant keys require review');
  const targets=buildTargets(before,variantsBefore);validateTargets(targets);
  const receipt={status:'started',startedAt:new Date().toISOString(),before:{products:before,variants:variantsBefore},steps:[]};
  fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2),{flag:'wx'});
  function step(s){receipt.steps.push(s);fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2));}
  const newRows=targets.filter(p=>newIds.includes(p.id)).map(({is_new,...p})=>({...p,visible:false}));
  const {error:ne}=await db.from('products').insert(newRows);if(ne)throw ne;step('Created 10 hidden products');
  for(const v of spec.increments){
    const old=variantsBefore.find(o=>key(o)===key(v));
    if(old){const {data,error}=await db.from('product_variants').update({stock:old.stock+v.quantity}).eq('id',old.id).eq('stock',old.stock).select('*').single();if(error)throw error;assert.equal(data.stock,old.stock+v.quantity);}
    else {const {quantity,...variant}=v;const {error}=await db.from('product_variants').insert({...variant,stock:quantity});if(error)throw error;}
    step(`Added ${v.quantity} to ${key(v)}`);
  }
  const fields=['price','options','colors','images','availability'];
  for(const p of targets.filter(p=>!newIds.includes(p.id))){
    const old=before.find(o=>o.id===p.id);const changes=Object.fromEntries(fields.map(f=>[f,p[f]]));
    const {data,error}=await db.from('products').update(changes).eq('id',p.id).eq('price',old.price).select('id').single();if(error)throw error;assert.equal(data.id,p.id);
  }
  step('Updated existing prices and color/size metadata');
  const {error:showError}=await db.from('products').update({visible:true}).in('id',newIds);if(showError)throw showError;
  const {data:after,error:ae}=await db.from('products').select('*').in('id',ids);if(ae)throw ae;
  const {data:variantsAfter,error:ave}=await db.from('product_variants').select('*').in('product_id',ids);if(ave)throw ave;
  assert.equal(after.length,19);
  for(const old of variantsBefore){const actual=variantsAfter.find(v=>v.id===old.id);const inc=spec.increments.find(v=>key(v)===key(old));assert.deepEqual(actual,{...old,stock:old.stock+(inc?.quantity||0)},key(old));}
  for(const v of spec.increments){const actual=variantsAfter.filter(o=>key(o)===key(v));assert.equal(actual.length,1,key(v));const initial=variantsBefore.find(o=>key(o)===key(v))?.stock||0;assert.equal(actual[0].stock,initial+v.quantity,key(v));}
  assert.equal(variantsAfter.reduce((s,v)=>s+v.stock,0)-variantsBefore.reduce((s,v)=>s+v.stock,0),67);
  for(const p of targets){const actual=after.find(o=>o.id===p.id);for(const f of [...fields,'name','brand','category','subcategory','visible'])assert.deepEqual(actual[f],p[f],`${p.id}.${f}`);}
  for(const old of before){const actual=after.find(p=>p.id===old.id);for(const f of Object.keys(old))if(!fields.includes(f)&&f!=='updated_at')assert.deepEqual(actual[f],old[f],`${old.id}.${f}`);}
  receipt.status='complete';receipt.after={products:after,variants:variantsAfter};receipt.completedAt=new Date().toISOString();fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2));
  console.log(JSON.stringify({verified:true,newModels:10,existingModels:9,addedUnits:67,variantRows:43}));
}
module.exports={buildTargets,validateTargets};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
