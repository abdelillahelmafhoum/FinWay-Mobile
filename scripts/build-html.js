// Copie la version web de FinWay (../web/index.html) dans l'application Expo Go.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', '..', 'web', 'index.html');
const out = path.join(__dirname, '..', 'finway-html.js');
if (!fs.existsSync(src)) { console.log('web/index.html introuvable : je garde la copie actuelle.'); process.exit(0); }
let html = fs.readFileSync(src, 'utf8');
// vue téléphone : l'application prend tout l'écran
html = html.replace('</head>', '<style>body{margin:0}.side{display:none!important}</style></head>');
fs.writeFileSync(out, 'export default ' + JSON.stringify(html) + ';\n');
console.log('Version web copiée dans l’app (' + Math.round(html.length / 1024) + ' Ko).');
