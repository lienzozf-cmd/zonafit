const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.argv[2]||process.cwd();const ts=require('typescript');
const json=JSON.parse(fs.readFileSync(path.join(root,'src/lib/products.json')));
function load(catalog){const cache=new Map();function evaluate(file){if(file.endsWith('products.json'))return catalog;file=file.endsWith('.ts')?file:file+'.ts';if(cache.has(file))return cache.get(file).exports;const module={exports:{}};cache.set(file,module);const output=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;vm.runInNewContext(output,{module,exports:module.exports,require:name=>evaluate(path.resolve(path.dirname(file),name))},{filename:file});return module.exports;}return evaluate(path.join(root,'src/lib/data.ts')).products;}
const actual=load(json);const counts=new Map();for(const p of actual)counts.set(p.id,(counts.get(p.id)||0)+1);
if(process.argv.includes('--diagnose')){console.log('IDs duplicados:',[...counts].filter(([id,n])=>n>1));process.exit(0);}
assert.equal(new Set(actual.map(p=>p.id)).size,actual.length,'Every displayed product must have a unique ID');
for(const id of [9001,9002,9003,9004]){const p=actual.filter(p=>p.id===id);assert.equal(p.length,1);assert.deepEqual(JSON.parse(JSON.stringify(p[0])),json.find(p=>p.id===id),'Canonical catalog fields must win');}
const missing=load(json.filter(p=>p.id!==9001));assert.equal(missing.filter(p=>p.id===9001).length,1,'Missing product must remain available from fallback');
const updated=structuredClone(json);const beast=updated.find(p=>p.id===9001);beast.price='Q.777.00';beast.options.values[0].stock=0;beast.visible=false;
const checked=load(updated).filter(p=>p.id===9001);assert.equal(checked.length,1);assert.equal(checked[0].price,'Q.777.00');assert.equal(checked[0].options.values[0].stock,0);assert.equal(checked[0].visible,false);
console.log('PASS: catálogo único, cuatro Spider-Man sin duplicados, stock/precio/visibilidad conservados y respaldo solo para faltantes');
