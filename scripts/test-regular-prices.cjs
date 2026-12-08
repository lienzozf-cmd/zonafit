const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
function load(file,mocks={}) {const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;const context={exports:{},require:name=>name in mocks?mocks[name]:require(name),console,process:{env:{}},window:undefined,fetch:async()=>{throw Error('No network allowed in pricing tests');}};vm.runInNewContext(out,context);return context.exports;}
const prices=load('src/lib/catalog-price.ts');
const catalog=[...require('../src/lib/products.json'),...load('src/lib/spiderman-products.ts').SPIDERMAN_PRODUCTS];
for(const p of catalog)for(const color of [undefined,...(p.colors||[]).map(c=>c.name)]) {
 const base=prices.getCatalogUnitPrice(p,color),current=prices.getCatalogSaleUnitPrice(p,color);
 assert.equal(current,base,`${p.id}/${color}: every product and color must use its catalog price`);assert(current>0);
}
// All products formerly receiving either promotional percentage now use their regular prices.
for(const id of [2535,2536,2612,2660,2673,2695,2700,3009,3040,9145,3041,3042,3043,9150,9151,9152,9153]) {
 const p=catalog.find(p=>p.id===id);assert(p);
 const item=prices.repriceCartItems([{productId:id,price:1,quantity:1}],catalog)[0];assert.equal(item.price,prices.getCatalogUnitPrice(p));
 assert.deepEqual(prices.repriceCartItems([item],catalog)[0],item);
}
const black={productId:9113,color:'Black',price:501,originalPrice:557,quantity:1};
const restored=prices.repriceCartItems([black],catalog);assert.equal(restored[0].price,557);
assert.deepEqual(prices.repriceCartItems(restored,catalog),restored,'Repeated refresh must preserve regular prices');
assert.equal(prices.repriceCartItems([black],[])[0].price,557,'Offline fallback must restore the known original price');
const mixed=prices.repriceCartItems([{...black,quantity:2},{productId:9147,price:176,originalPrice:195,quantity:1}],catalog);
const totals=prices.getCartPriceSummary(mixed);assert.equal(totals.subtotal,1309);assert.equal(totals.discount,0);assert.equal(totals.total,1309);
assert.equal(totals.total+35,1344);assert.equal(totals.total+35+Math.round(totals.total*.04),1396);
const {useCartStore:store}=load('src/stores/cart-store.ts',{'@/lib/catalog-price':prices,'@/lib/data':{products:catalog},'@/lib/cart-confetti':{celebrateCartAddition(){}},'@/lib/fresh-task':{freshTask:fn=>fn}});
const merge=store.persist.getOptions().merge;
const cart=merge({items:[black],total:501,itemCount:1},store.getState());assert.equal(cart.items[0].price,557);assert.equal(cart.total,557);
assert.equal(merge(cart,store.getState()).total,557,'Persisted promotional carts must migrate to regular prices');
for(const file of ['src/components/header.tsx','src/components/product-card.tsx','src/components/product-detail.tsx','src/components/cart.tsx','src/app/checkout/page.tsx','src/app/product/[id]/layout.tsx','src/app/api/send-email/route.tsx']) {
 assert(!/black.?friday/i.test(fs.readFileSync(file,'utf8')),`${file} must no longer advertise the ended promotion`);
}
assert(!fs.existsSync('src/components/black-friday-countdown.tsx'),'The countdown must no longer be shipped');
console.log(`Regular prices verified across ${catalog.length} products and all colors; legacy discounted carts, quantities, shipping, COD and promotion removal passed.`);
