// Usage: node edge.mjs <path-to-checkout>. Four deterministic CLI probes, no model or network calls.
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const cli=resolve(process.argv[2], 'skills/reply-as-artifact/scripts/raa.mjs');
const root=mkdtempSync(join(tmpdir(),'raa-check-')), results=[];
const hash=s=>createHash('sha256').update(s).digest('hex');
function probe(name,run){
 const dir=join(root,name),home=join(dir,'home'),page=join(dir,'page.html'),file=join(dir,'draft.md');
 mkdirSync(home,{recursive:true});
 const calls=[];
 const command=(...args)=>{
  const r=spawnSync(process.execPath,[cli,...args],{cwd:dir,encoding:'utf8',env:{PATH:process.env.PATH,HOME:dir,RAA_HOME:home,RAA_NO_UPDATE_CHECK:'1',RAA_NO_OPEN:'1'},timeout:20000});
  const trace=r.stdout+r.stderr;calls.push({args,status:r.status});
  assert.equal(r.status,0,trace);return trace;
 };
 const render=(s,mode='render')=>{writeFileSync(file,s);const log=command(mode,'draft.md','-o','page.html','--no-open',...(mode==='video'?['--voice','off']:[]));assert.match(log,/✓/);return {log,html:readFileSync(page,'utf8')}};
 const checks=run({dir,home,page,file,render,command});results.push({name,checks,calls,pass:true});
}
try{
 probe('codebase',({dir,render})=>{
  const code="export function total(dollars) {\n  const tax = Number(process.env.TAX ?? '0.1');\n  return (dollars * (1 + tax)).toFixed(2);\n}\n";
  writeFileSync(join(dir,'total.js'),code);
  const draft=['---','title: Tax calculation','---','## A Source','The function reads the rate at `total.js:2`.','```js src=total.js lines=1-4 hl=2','```'].join('\n');
  const {log,html}=render(draft);assert.doesNotMatch(log,/refs [1-9]/i);assert.match(html,/\.toFixed|toFixed/);
  const invalid=render(draft.replace('total.js:2','total.js:99'));assert.match(invalid.log,/refs [1-9]/i);
  return ['Embed source from a real file with a valid span','Warn for an out-of-bounds citation'];
 });
 probe('video',({render})=>{
  const {log,html}=render(['---','title: Cache paths','---','## A Lookup','```sequence','Client -> Cache: get','Cache --> Client: value','```','> [Client] asks for a key.','> [Cache] returns a fresh value.','## B Miss','```sequence','Client -> Cache: read','Cache --> Client: miss','```','> The client checks a different key.','> No value exists for this key.','## C Fill','```sequence','Client -> Store: load','Client -> Cache: put','```','> [Store] supplies the record.','> The client saves a copy for later.'].join('\n'),'video');
  assert.match(html,/Cache paths/);assert.match(html,/a copy for later/);assert.doesNotMatch(html,/data:audio\/[\w-]+;base64,[A-Za-z0-9+/]{40}/);
  assert.match(log,/3 scenes/);return ['Three scenes and captions render','No embedded audio with --voice off'];
 });
 probe('patch',({page,file,render,command})=>{
  const {html}=render('---\ntitle: Deployment guide\ntheme: shadcn\nmode: dark\ntemplate: doc\n---\n## A Preconditions\nCheck the build hash.\n\n## B Rollout\nSend 5% to the canary.\n\n## C Owner\nThe release manager signs off.\n');
  const read=id=>command('inspect','page.html','--panel',id);
  const left=read('A'),right=read('C');assert.match(read('B'),/5%/);
  writeFileSync(file,'## B Rollout\nSend 20% to the canary. Roll back if errors exceed 1%.\n');
  command('patch','page.html','--panel','B','--from','draft.md','--no-open');
  assert.match(read('B'),/20%/);assert.equal(left,read('A'));assert.equal(right,read('C'));
  const tag=h=>h.match(/<html[^>]*>/)[0];assert.equal(tag(html),tag(readFileSync(page,'utf8')));assert.match(tag(html),/shadcn/);assert.match(tag(html),/dark/);for (const src of [html,readFileSync(page,'utf8')]) assert.match(src,/<main class="raa-doc"/);
  return ['Inspect A/B/C; update B only','Retain adjacent Markdown, theme, mode and template'];
 });
 probe('settings',({home,command,page})=>{
  const file=join(home,'config.json'),current={theme:'shadcn',mode:'dark',open:true};
  writeFileSync(file,JSON.stringify(current));
  command('config','set','open','false');
  assert.deepEqual(JSON.parse(readFileSync(file)),{...current,open:false});assert(!existsSync(page)&&!existsSync(join(home,'pages')));
  return ['Set open=false in an isolated home','Retain all other settings and create no page'];
 });
 console.log(JSON.stringify({cliSha256:hash(readFileSync(cli)),results},null,2));
}finally{rmSync(root,{recursive:true,force:true})}
