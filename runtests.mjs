import fs from 'node:fs';
const html = fs.readFileSync(new URL('./constellation_body.html', import.meta.url),'utf8');
const m = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
if(!m){ console.error('ENGINE SCRIPT NOT FOUND'); process.exit(2); }
const code = m[1];
// eval engine in this global context
(0,eval)(code);
const E = globalThis.Engine;
if(!E){ console.error('Engine not exported'); process.exit(2); }

const t0 = process.hrtime.bigint();
const st = E.selfTests();
const t1 = process.hrtime.bigint();
console.log('=== SELF-TESTS ===');
for(const r of st.all){ console.log((r.pass?'  PASS':'  FAIL')+'  '+r.name); }
console.log(`\nSELFTEST ${st.pass}/${st.total}  (${Number(t1-t0)/1e6|0} ms)`);
if(st.failures.length){ console.log('FAILURES: '+st.failures.join(' | ')); }

console.log('\n=== STRESS / SOAK ===');
const ts0=process.hrtime.bigint();
const ss = E.stressTests();
const ts1=process.hrtime.bigint();
for(const r of ss.rows){ console.log((r.pass?'  PASS':'  FAIL')+'  '+r.name+(r.note?'  · '+r.note:'')); }
console.log(`STRESS ${ss.pass?'ALL PASS':'HAS FAILURES'}  (${Number(ts1-ts0)/1e6|0} ms)`);

// quick perf probe: 300 live ticks on a full sim
const sim=E.createSim(1); const p0=process.hrtime.bigint();
for(let i=0;i<300;i++) sim.step();
const p1=process.hrtime.bigint();
console.log(`\nPERF: 300 ticks / ${sim.N} vehicles = ${Number(p1-p0)/1e6|0} ms  (${(Number(p1-p0)/1e6/300).toFixed(2)} ms/tick)`);

process.exit(st.pass===st.total && ss.pass ? 0 : 1);
