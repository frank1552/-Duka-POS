// Regenerates the precache list in public/sw.js from the files in public/. Run before each release.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'public');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(root).map(f => '/' + path.relative(root, f).split(path.sep).join('/')).filter(f => !['/sw.js', '/package.json'].includes(f));
const file = path.join(root, 'sw.js'), src = fs.readFileSync(file, 'utf8');
const version = 'duka-' + Date.now().toString(36);
fs.writeFileSync(file, src.replace(/const V = '.*?';/, `const V = '${version}';`).replace(/const SHELL = \[.*?\];/s, `const SHELL = ${JSON.stringify(['/', ...files])};`));
console.log(`sw.js updated: ${files.length + 1} files cached as ${version}`);
