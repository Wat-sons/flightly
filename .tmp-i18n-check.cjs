const fs=require('fs'),path=require('path');
function walk(d){let r=[];for(const f of fs.readdirSync(d)){const p=path.join(d,f);const s=fs.statSync(p);if(s.isDirectory())r=r.concat(walk(p));else if(/\.(tsx|ts)$/.test(f)&&!p.endsWith('i18n.tsx'))r.push(p);}return r;}
const files=walk('src');const keys=new Set();
for(const f of files){const t=fs.readFileSync(f,'utf8');for(const m of t.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)){keys.add(m[1].replace(/\\"/g,'"'));}for(const m of t.matchAll(/\bplural\([^,]+,\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"/g)){keys.add(m[1]);keys.add(m[2]);}}
const i18n=fs.readFileSync('src/i18n.tsx','utf8');
// collect keyed strings in rezeZh & zh blocks by regex "key": "value",
const defined=new Set();for(const m of i18n.matchAll(/^\s*"((?:[^"\\]|\\.)*)":/gm)) defined.add(m[1].replace(/\\"/g,'"'));
const missing=[...keys].filter(k=>!defined.has(k)).sort();
console.log('total literal keys',keys.size,'missing',missing.length);
console.log(missing.join('\n'));
