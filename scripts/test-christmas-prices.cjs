const fs=require('fs'),vm=require('vm'),ts=require('typescript'),assert=require('assert/strict');
const source=ts.transpileModule(fs.readFileSync('src/lib/catalog-price.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const ctx={exports:{}};vm.runInNewContext(source,ctx);const p=ctx.exports;
const catalog=require('../src/lib/products.json');
const exclusive=[2523,2535,2536,2612,2655,2660,2667,2668,2672,2673,2695,2696,3047,5098,9001,9004,9145];
for(const id of exclusive){const product=catalog.find(x=>x.id===id);assert(product,`Missing ${id}`);assert.equal(p.getChristmasDiscount(product),15,`${id}`);}
for(const product of catalog){const rate=[2648,9109].includes(product.id)?0:product.brand?.toUpperCase()==='RGMNT'?5:product.id===9150?12:exclusive.includes(product.id)?15:10;assert.equal(p.getChristmasDiscount(product),rate,`${product.id}`);for(const color of [undefined,...(product.colors||[]).map(x=>x.name)])assert.equal(p.getCatalogSaleUnitPrice(product,color),Math.round(p.getCatalogUnitPrice(product,color)*(100-rate)/100));}
assert.equal(p.getChristmasDiscount(catalog.find(x=>x.id===2543)),10,'Black S Flex Shorts must not receive gray M exclusive');
assert.equal(p.getChristmasDiscount(catalog.find(x=>x.id===2523),'S'),10);
const item={productId:2612,price:1,quantity:2,option:'M'};const repriced=p.repriceCartItems([item],catalog);assert.equal(repriced[0].price,442);assert.deepEqual(p.repriceCartItems(repriced,catalog),repriced);assert.equal(p.getCartPriceSummary(repriced).discount,156);
assert.equal(p.formatQuetzales(531.25),'Q531');assert.equal(p.getCatalogSaleUnitPrice({id:2648,price:'Q37'}),37);assert.equal(p.getCatalogSaleUnitPrice({brand:'RGMNT',price:'Q100'}),95);
console.log('PASS Christmas: 17 products at 15%, Baggy Ass Jeans at 12%, 5/10/15% without stacking, beverage exceptions, size restrictions, per-color prices, whole quetzales, cart migration.');

assert.equal(p.formatQuetzales(640.8),'Q641');assert.equal(p.getCatalogSaleUnitPrice({price:'Q712'}),641);

assert.equal(p.getChristmasDiscount(catalog.find(x=>x.id===9150)),12);
assert.equal(p.getCatalogSaleUnitPrice(catalog.find(x=>x.id===9150)),704);
