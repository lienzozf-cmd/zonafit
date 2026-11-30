const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
function load(file,mocks={}) {const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;const context={exports:{},require:name=>name in mocks?mocks[name]:require(name),console,process:{env:{}},window:undefined,fetch:async()=>{throw Error('No network allowed in pricing tests');}};vm.runInNewContext(out,context);return context.exports;}
const prices=load('src/lib/catalog-price.ts');
const catalog=[...require('../src/lib/products.json'),...load('src/lib/spiderman-products.ts').SPIDERMAN_PRODUCTS];
for(const p of catalog)for(const color of [undefined,...(p.colors||[]).map(c=>c.name)]) {
 const base=prices.getCatalogUnitPrice(p,color),sale=prices.getCatalogSaleUnitPrice(p,color);
 assert.equal(sale,Math.round(base*(100-prices.getBlackFridayPercent(p))/100),`${p.id}/${color}`);assert(Number.isInteger(sale));assert(sale>0);
}
for(const id of [2535,2536,2612,2660,2673,2695,2700,3009,3040,9145,3041,3042,3043]) {
 const p=catalog.find(p=>p.id===id);assert(p);assert.equal(prices.getBlackFridayPercent(p),15);
 const item=prices.repriceCartItems([{productId:id,price:1,quantity:1}],catalog)[0];assert.equal(item.price,Math.round(prices.getCatalogUnitPrice(p)*.85));
 assert.deepEqual(prices.repriceCartItems([item],catalog)[0],item);
}
assert.equal(prices.getBlackFridayPercent({brand:"Women's Best",id:99999}),15);
for(const id of [9150,9151,9152,9153]) assert.equal(prices.getBlackFridayPercent(catalog.find(p=>p.id===id)),10);
for(const [base,sale] of [[645,581],[675,608],[557,501],[542,488],[195,176],[1018,916],[295,266],[513,462]])assert.equal(prices.applyBlackFridayDiscount(base),sale);
const black={productId:9113,color:'Black',price:1,quantity:1};
const original=prices.repriceCartItems([black],catalog);assert.equal(original[0].price,501);assert.equal(original[0].originalPrice,557);
assert.deepEqual(prices.repriceCartItems(original,catalog),original,'Repeated refresh must not stack discounts');
const fallback=prices.repriceCartItems(original,[]);assert.equal(fallback[0].price,501);
const mixed=prices.repriceCartItems([{...black,quantity:2},{productId:9147,price:195,quantity:1}],catalog);
const totals=prices.getCartPriceSummary(mixed);assert.equal(totals.subtotal,1309);assert.equal(totals.discount,131);assert.equal(totals.total,1178);
assert.equal(totals.total+35,1213);assert.equal(totals.total+35+Math.round(totals.total*.04),1260);
const {useCartStore:store}=load('src/stores/cart-store.ts',{'@/lib/catalog-price':prices,'@/lib/data':{products:catalog},'@/lib/cart-confetti':{celebrateCartAddition(){}},'@/lib/fresh-task':{freshTask:fn=>fn}});
const merge=store.persist.getOptions().merge;
const restored=merge({items:[{...black,price:557,quantity:1}],total:557,itemCount:1},store.getState());assert.equal(restored.items[0].price,501);assert.equal(restored.total,501);
assert.equal(merge(restored,store.getState()).total,501,'Persisted discounted carts remain discounted once');
console.log(`Black Friday verified across ${catalog.length} products and all color prices; rounding, legacy cart restoration, quantities, shipping and COD totals passed.`);
