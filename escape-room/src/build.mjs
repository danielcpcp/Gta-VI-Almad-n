import fs from 'fs'; import path from 'path'; import {build} from 'esbuild';
const A = 'assets/';
const b64 = f => fs.readFileSync(A + f).toString('base64');
const glb = {}; for (const f of fs.readdirSync(A)) if (f.endsWith('.glb')) glb[f.replace('.glb', '')] = b64(f);
const logo = 'data:image/png;base64,' + b64('logo-creara.png');
fs.writeFileSync('src/assets.js', 'export const GLB=' + JSON.stringify(glb) + ';\nexport const LOGO=' + JSON.stringify(logo) + ';\n');
const T = '/home/claude/jh/jh/engine/three-0.170.0/';
const r = await build({entryPoints: ['src/game.js'], bundle: true, minify: !process.env.DEV, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
  alias: {three: T + 'three.module.min.js'}, plugins: [{name:'addons',setup(b){b.onResolve({filter:/^three\/addons\//},a=>({path:T+'addons/'+a.path.split('/').pop()}))}}], loader: {'.js': 'js'}});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
let html = fs.readFileSync('template.html', 'utf8').replaceAll('__LOGO__', logo);
html = html.replace('__JS__', () => js);
fs.writeFileSync(process.argv[2] || 'out/escape_room_creara_3d.html', html);
console.log('OK', (html.length / 1e6).toFixed(2) + ' MB');
