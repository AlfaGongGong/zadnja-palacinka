const fs = require('fs'), path = require('path');
const korijen = path.join(__dirname, '..');
const trazeni = ['README.md', 'docs/PLAN.md', 'web/index.html', 'web/css/stil.css'];
const fali = trazeni.filter(f => !fs.existsSync(path.join(korijen, f)));
if (fali.length) { console.error('FALI: ' + fali.join(', ')); process.exit(1); }
console.log('TEST OK');
