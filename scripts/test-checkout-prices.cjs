// Runs the checkout handler with all database writes, stock, and notifications mocked.
const fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),assert=require('node:assert/strict');
const compile=file=>ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const pricing={exports:{}};vm.runInNewContext(compile('src/lib/catalog-price.ts'),pricing);
const catalog=require('../src/lib/products.json');let captured;
const db={from(table){return {select(){return this;},in(){return this;},eq(){return this;},then(resolve){return Promise.resolve({data:table==='products'?catalog:[{product_id:2673,option_value:'M',color_name:'',stock:10},{product_id:9113,option_value:'M',color_name:'Black',stock:10},{product_id:9147,option_value:'Dulce de leche',color_name:null,stock:10}]}).then(resolve);}};}};
class RequestError extends Error {}
const mocks={
 'next/server':{NextResponse:{json:(data,options)=>({data,status:options.status})}},
 '@/lib/catalog-price':pricing.exports,'@/lib/data':{products:catalog},
 '@/lib/supabase':{supabaseServer:db},'@/lib/supabase-server':{supabaseServer:db},
 '@/lib/inventory-manager':{getNextOrderId:async()=> 'TEST-ONLY',updateStock:async()=>{}},
 '@/lib/orders-db':{saveOrder:async data=>{captured=data;},commitOrder:async data=>{captured=data;}},
 '@/lib/rate-limit':{getClientIp:async()=> 'test-only',rateLimit:()=>({success:true})},
 '@/lib/request-security':{RequestError,readBoundedJson:async req=>req.json()},
};
const context={exports:{},require:name=>name in mocks?mocks[name]:require(name),process:{env:{}},console:{log(){},warn(){},error(...args){console.error(...args)}},fetch:async()=>{throw Error('Network forbidden');}};
vm.runInNewContext(compile(process.argv[2]||'src/app/api/send-email/route.tsx'),context);
(async()=>{for(const method of ['deposit','cod']) {
 captured=undefined;
 const response=await context.exports.POST({headers:{get:()=>null},json:async()=>({shippingInfo:{firstName:'Test',lastName:'Only',email:'test@example.invalid',phone:'12345678',address:'Test only address',department:'Guatemala',municipality:'Guatemala',paymentMethod:method},orderItems:[{productId:9113,name:'Devant',color:'Black',option:'M',quantity:2,price:1},{productId:9147,name:'Syrup',option:'Dulce de leche',quantity:1,price:1},{productId:2673,name:'Conditioning Club',option:'M',quantity:1,price:1}],orderTotal:1})});
 assert.equal(response.status,200);assert(captured);
 assert.equal(captured.orderItems[0].price,501.3);assert.equal(captured.orderItems[1].price,175.5);
 assert.equal(captured.orderItems[2].price,370.6);
 assert.equal(captured.orderSubtotal,1745);assert.equal(captured.orderDiscount,196.3);
 assert.equal(captured.orderCommission,method==='cod'?62:0);
 assert.equal(captured.orderTotal,method==='cod'?1645.7:1583.7);
 assert.equal(response.data.total,captured.orderTotal);
 }console.log('Checkout server independently verified Christmas discounts without stacking, per-color pricing, deposit/COD, and ignored forged client prices. No real orders or notifications.');
})().catch(e=>{console.error(e);process.exitCode=1});
