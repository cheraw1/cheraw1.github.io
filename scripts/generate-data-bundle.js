/*
 * 将 static/data/*.json 打包成可在 file:// 环境加载的 JavaScript 数据快照。
 * 修改任意 JSON 后执行：node scripts/generate-data-bundle.js
 */
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const dataDir = path.join(projectRoot, 'static', 'data');
const outputFile = path.join(projectRoot, 'static', 'js', 'data-bundle.js');
const data = {};

for (const file of fs.readdirSync(dataDir).filter((name) => name.endsWith('.json')).sort()) {
  const key = path.basename(file, '.json');
  data[key] = JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
}

const output = [
  '/* Auto-generated from static/data. Run node scripts/generate-data-bundle.js after updating JSON. */',
  'window.__YT_STATIC_DATA__ = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';',
  ''
].join('\n');

fs.writeFileSync(outputFile, output, 'utf8');
console.log('Generated ' + path.relative(projectRoot, outputFile) + ' with ' + Object.keys(data).length + ' datasets.');
