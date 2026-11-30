const fs=require('node:fs'),assert=require('node:assert/strict');
const folder='/assets/images/marcas/youngla/hombre/';
const specs=[
 [9150,'6013 - Baggy Ass Jeans',800,'pantalon',[['Blue Wash','M','6013  Baggy Ass Jeans blue wash.jpg','#557b9b'],['Black Wash','M','6013 - Baggy Ass Jeans black wash.webp','#292929']]],
 [9151,'4126 - Dressy Sweater Tees',545,'playera',[['Black','L','4126  Dressy Sweater Tees black.webp','#171717']]],
 [9152,'5073 - Naruto Peek Through Hoodies',745,'sudadera',[['Sasuke','M','5073 Naruto Peek Through Hoodies sasuke.webp','#242424']]],
 [9153,'2012 - Naruto Artwork Sweats',740,'pantalon',[['Sasuke','M','2012  Naruto Artwork Sweats sasuke.webp','#242424']]]
];
const newProducts=specs.map(([id,name,price,subcategory,variants])=>({id,name,price:`Q.${price}.00`,brand:'YoungLA',gender:'hombre',category:'ropa',subcategory,description:`${name}.`,availability:'Disponible',visible:true,is_compression:false,images:variants.map(([color,,file])=>({src:folder+file,alt:`${name} - ${color}`,color,dataAiHint:'men clothing'})),options:{type:'Talla',values:[]},colors:variants.map(([name,size,file,hex])=>({name,hex,imageSrc:folder+file,options:{type:'Talla',values:[{value:size,stock:1}]}}))}));
for(const p of newProducts)for(const image of p.images)assert(fs.existsSync('public'+image.src),image.src);
function local(){const file='src/lib/products.json',catalog=JSON.parse(fs.readFileSync(file));assert(!catalog.some(p=>newProducts.some(n=>n.id===p.id)));const batman=catalog.find(p=>p.id===9101);batman.colors.find(c=>c.name==='Black Wash').options.values.find(o=>o.value==='L').stock=1;fs.writeFileSync(file,JSON.stringify([...newProducts,...catalog],null,2)+'\n');}
async function apply(){
 const receiptPath='scratch/nov29-receipt.json';assert(!fs.existsSync(receiptPath),'Receipt exists: inspect before rerunning');
 require('dotenv').config({path:'.env.local',quiet:true});const db=require('@supabase/supabase-js').createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
 const check=r=>{if(r.error)throw r.error;return r.data;};const ids=newProducts.map(p=>p.id);
 const occupied=check(await db.from('products').select('id,name'));assert(!occupied.some(p=>ids.includes(p.id)||newProducts.some(n=>n.name===p.name)));
 const before=check(await db.from('product_variants').select('*').eq('product_id',9101));const old=before.find(v=>v.color_name==='Black Wash'&&v.option_value==='L');assert(old);
 const receipt={status:'started',before,steps:[]};const save=step=>{if(step)receipt.steps.push(step);fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2));};save();
 check(await db.from('products').insert(newProducts.map(p=>({...p,visible:false}))));save('Created four hidden products');
 const rows=newProducts.flatMap(p=>p.colors.flatMap(c=>c.options.values.map(o=>({product_id:p.id,color_name:c.name,option_value:o.value,stock:o.stock}))));
 check(await db.from('product_variants').insert(rows));save('Inserted five units');
 check(await db.from('product_variants').update({stock:1}).eq('id',old.id).eq('stock',old.stock).select('id').single());save('Set Batman Black Wash L to one');
 const batman=check(await db.from('products').select('colors').eq('id',9101).single());const colors=structuredClone(batman.colors);colors.find(c=>c.name==='Black Wash').options.values.find(o=>o.value==='L').stock=1;
 check(await db.from('products').update({colors,availability:'Disponible'}).eq('id',9101));
 check(await db.from('products').update({visible:true}).in('id',ids));
 const after=check(await db.from('products').select('*').in('id',ids));for(const p of newProducts){const a=after.find(a=>a.id===p.id);for(const field of Object.keys(p))assert.deepEqual(a[field],p[field],`${p.id}.${field}`);}
 const variants=check(await db.from('product_variants').select('*').in('product_id',[...ids,9101]));for(const row of rows){const matches=variants.filter(v=>v.product_id===row.product_id&&v.color_name===row.color_name&&v.option_value===row.option_value);assert.equal(matches.length,1);assert.equal(matches[0].stock,1);}
 for(const v of before)assert.deepEqual(variants.find(a=>a.id===v.id),{...v,stock:v.id===old.id?1:v.stock});
 receipt.status='complete';receipt.after={products:after,variants};save();console.log('Verified: four products, five new units, Batman Black Wash L stock = 1.');
}
module.exports={newProducts};if(require.main===module)(process.argv.includes('--apply')?apply():Promise.resolve().then(local)).catch(e=>{console.error(e);process.exitCode=1});
