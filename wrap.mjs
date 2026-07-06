import fs from 'node:fs';
const dir = new URL('./', import.meta.url);
const body = fs.readFileSync(new URL('./constellation_body.html', import.meta.url),'utf8');
const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Colossus·Orbital — Reliability Digital Twin</title>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{height:100%}</style>
</head>
<body>
${body}
</body>
</html>
`;
// Build outputs — portable: creates preview/ if missing, and skips the
// machine-specific deliverable path when unavailable (e.g. in a cloned repo).
fs.mkdirSync(new URL('./preview/', dir), {recursive:true});
fs.writeFileSync(new URL('./preview/index.html', dir), doc);
try{ fs.writeFileSync('/Users/apple/SpaceX DCO/constellation-reliability-sim.html', doc); }catch(e){ /* not on original machine — skip */ }
fs.writeFileSync(new URL('./colossus_orbital_twin.html', dir),
  '<title>Colossus·Orbital — Reliability Twin</title>\n'+body);
console.log('wrote preview/index.html, project deliverable, artifact body ('+doc.length+' bytes)');
console.log('Include COMMANDS.md in your GitHub repo for control reference');
