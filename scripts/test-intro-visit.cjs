const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/lib/intro-visit.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
function store(initial={}){const m=new Map(Object.entries(initial));return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};}
function page(localStorage,sessionStorage){const c={exports:{},window:{localStorage,sessionStorage}};vm.runInNewContext(code,c);return c.exports.claimIntroVisit;}
const local=store(),session=store();
assert.equal(page(local,session)(),true,'First homepage visit shows intro');
assert.equal(page(local,session)(),false,'Immediate refresh skips intro, including before animation finishes');
assert.equal(page(local,store())(),false,'New browser session skips intro');
const migrated=store();assert.equal(page(migrated,store({zonafit_intro_seen:'true'}))(),false);
assert.equal(page(migrated,store())(),false,'Old session marker migrates permanently');
assert.equal(page(store({introShown:'true'}),store())(),false,'Legacy permanent marker is retained');
const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
const claim=page(blocked,blocked);assert.equal(claim(),true);assert.equal(claim(),false);
const ssr={exports:{}};vm.runInNewContext(code,ssr);assert.equal(ssr.exports.claimIntroVisit(),false);
console.log('Intro checks passed: first visit, refresh during animation, later session, legacy migration, blocked storage, server rendering.');
