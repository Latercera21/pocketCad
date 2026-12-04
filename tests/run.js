// PocketCAD - pruebas de humo/regresión. Uso:  node tests/run.js
// Requiere Playwright (npm i playwright) y un Chrome/Chromium: CHROME_PATH=/ruta/al/chrome (por defecto /usr/bin/google-chrome)
const fs = require('fs'), path = require('path'), cp = require('child_process');
let chromium; try { chromium = require('playwright').chromium; } catch (e) { try { chromium = require('/opt/npm-tools/node_modules/playwright').chromium; } catch (e2) { console.error('Falta playwright: npm i playwright'); process.exit(2); } }
const ROOT = path.resolve(__dirname, '..'), URL = 'file://' + path.join(ROOT, 'pocketcad.html');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
let pass = 0, fail = 0; const failed = [];
function ok(name, cond, extra) { if (cond) pass++; else { fail++; failed.push(name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); } }

(async () => {
  // 1) sintaxis de todos los módulos
  fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).forEach(f => {
    const r = cp.spawnSync('node', ['--check', path.join(ROOT, 'js', f)]); ok('sintaxis ' + f, r.status === 0, String(r.stderr).slice(0, 200));
  });
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  async function open(w, h, lang) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
    if (lang) await p.addInitScript(l => localStorage.setItem('pcLang', l), lang);
    await p.goto(URL); await p.waitForTimeout(600); return p;
  }

  // 2) inglés: sin textos en español en la interfaz
  {
    const p = await open(900, 800, 'en');
    const left = await p.evaluate(() => {
      const out = new Set(), sp = /[áéíóúñ¿¡]|\b(toca|pon|crea|elige|para|una|los|las|del|con|sin|que|lado|figura|pieza|punto|vértice|curva|línea|hilo|talla|medida|nombre|quitar|agregar|mover|girar|borde|cerrar|aplicar|activa)\b/i;
      document.querySelectorAll('[title],[placeholder]').forEach(e => ['title', 'placeholder'].forEach(a => { const v = e.getAttribute(a); if (v && sp.test(v)) out.add(v); }));
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) { const t = n.nodeValue.trim(); if (t && sp.test(t) && !n.parentElement.closest('script,style')) out.add(t); }
      return [...out];
    });
    ok('inglés sin español en la interfaz', left.length === 0, left.slice(0, 8));
    const T = await p.evaluate(() => [T('Editar vértice · mover, agregar, quitar  +  mover piezas'), T('La talla +2 quedó demasiado deformada (varias puntas cruzándose a la vez) y no se pudo generar. Se guardaron las tallas anteriores válidas en esta dirección.')]);
    ok('T() sufijo mover piezas', /move pieces$/.test(T[0]), T[0]); ok('T() frase de talla deformada', /^Size \+2 became too distorted/.test(T[1]), T[1]);
    ok('sin errores JS (en)', p.errors.length === 0, p.errors); await p.close();
  }

  // 3) comportamiento (español, celular y PC)
  for (const [w, h] of [[390, 800], [1200, 800]]) {
    const p = await open(w, h);
    const hit = async (ids) => { await p.reload(); await p.waitForTimeout(400);
      for (const id of ids) { await p.evaluate(id => { const e = id[0] === '#' ? document.querySelector(id) : document.getElementById(id); if (e) e.click(); }, id); await p.waitForTimeout(200); }
      return p.evaluate(() => { const b = document.getElementById('snapEdgeBtn'), r = b.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && (el === b || b.contains(el)); }); };
    const scen = { 'vertex(snap auto)': ['vertexBtn'], 'archivo+snap': ['snapBtn', 'fileBtn'], 'transformar+snap': ['snapBtn', 'transformToggleBtn'], 'línea+paralela': ['lineBtn', 'snapBtn', 'lineGuideBtn'], 'pinza crear': ['dartBtn', 'snapBtn', 'dartCreateBtn'], 'tallas': ['tallasBtn', 'snapBtn'] };
    for (const k in scen) ok(`Snap a arista clicable (${w}px) ${k}`, await hit(scen[k]));
    ok('sin errores JS ' + w, p.errors.length === 0, p.errors); await p.close();
  }
  {
    const p = await open(1000, 800);
    const r = await p.evaluate(() => {
      const o = {}, key = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      o.inicio = mode;
      document.getElementById('vertexBtn').click(); o.vSnap = snapEnabled; document.getElementById('vertexBtn').click(); o.trasApagar = mode;
      key('l'); o.l = mode; key('c'); o.c = mode; key('m'); o.m = mode; key('v'); o.v = mode; key('l');
      document.getElementById('lineLenValue').value = '10'; applyLineLength(); const f = figures[figures.length - 1];
      o.lineaV = [Math.round(f.vertices[1].x - f.vertices[0].x), Math.round(f.vertices[1].y - f.vertices[0].y), Math.round(PX_PER_CM * 10)];
      toggleLineLenDir(); document.getElementById('lineLenValue').value = '5'; applyLineLength(); const g = figures[figures.length - 1];
      o.lineaH = [Math.round(g.vertices[1].y - g.vertices[0].y), Math.round(g.vertices[0].x - f.vertices[1].x)];
      lineColor = '#112233'; document.getElementById('lineLenValue').value = '3'; applyLineLength(); o.color = figures[figures.length - 1].userColor; lineColor = null;
      return o;
    });
    ok('Mover es el modo inicial', r.inicio === 'move', r.inicio); ok('Vértices enciende Snap', r.vSnap === true); ok('apagar Vértices no vuelve a Mover', r.trasApagar === 'none', r.trasApagar);
    ok('atajos L/C/M/V', r.l === 'line' && r.c === 'curve' && r.m === 'move' && r.v === 'vertex', r);
    ok('línea por medida vertical', r.lineaV[0] === 0 && r.lineaV[1] === -r.lineaV[2], r.lineaV); ok('línea por medida horizontal encadenada', r.lineaH[0] === 0 && r.lineaH[1] === 0, r.lineaH); ok('color de línea nueva', r.color === '#112233', r.color);
    // pinza
    const d = await p.evaluate(() => {
      figures.length = 0; const f = createRectangle(0, 0, 40 * PX_PER_CM, 30 * PX_PER_CM); figures.push(f);
      const e0 = f.edges[0], a = f.vertices[e0.start], bb = f.vertices[e0.end];
      f.vertices.push({ x: (a.x + bb.x) / 2 + 37, y: (a.y + bb.y) / 2, hardCorner: true }); const ni = f.vertices.length - 1, old = e0.end; e0.end = ni; f.edges.splice(1, 0, Object.assign({}, e0, { start: ni, end: old }));
      const v = f.vertices[ni]; snapEnabled = true; setMode('dart'); toggleDartCreate();
      document.getElementById('dartWidth').value = '3'; document.getElementById('dartDepth').value = '10';
      dartHandleDown(v.x + 4 / viewScale, v.y + 3 / viewScale); dragData = null;
      const o = { snapX: dartHover.x === v.x && dartHover.y === v.y }; const cm = q => (q.x - v.x) / PX_PER_CM, area = r => Math.abs(dartCycleArea(r.cyc)) / (PX_PER_CM ** 2);
      dartAddWidth = false; const r0 = computeDartCreate(dartHover.x, dartHover.y); o.areaNormal = area(r0);
      dartAddWidth = true; const r1 = computeDartCreate(dartHover.x, dartHover.y); o.areaSumar = area(r1); o.A = cm(r1.A); o.B = cm(r1.B); o.apex = cm(r1.apex); return o;
    });
    ok('pinza: snap al vértice', d.snapX); ok('pinza normal quita cuña', Math.abs(d.areaNormal - 1185) < 0.5, d.areaNormal);
    ok('pinza Sumar: +75 cm²', Math.abs(d.areaSumar - 1275) < 0.5, d.areaSumar); ok('pinza Sumar: mitad y mitad', Math.abs(d.A + 1.5) < 0.01 && Math.abs(d.B - 1.5) < 0.01 && Math.abs(d.apex) < 0.01, d);
    ok('sin errores JS (funciones)', p.errors.length === 0, p.errors); await p.close();
  }
  {
    // autoguardado: IndexedDB con version, recuperación sin localStorage, migración de formato viejo
    const p = await open(1200, 800, 'es');
    await p.evaluate(() => { figures.length = 0; figures.push(createRectangle(0, 0, 20 * PX_PER_CM, 10 * PX_PER_CM)); autoSaveDebounced(); });
    await p.waitForTimeout(1500);
    const s = await p.evaluate(async () => ({ ls: JSON.parse(localStorage.getItem(AUTOSAVE_KEY)), hist: await pcBackups() }));
    ok('autoguardado: version en localStorage', s.ls.version === 1 && !!s.ls.savedAt, s.ls && s.ls.version);
    ok('autoguardado: copia de historial en IndexedDB', s.hist.length >= 1, s.hist);
    await p.evaluate(() => localStorage.removeItem(AUTOSAVE_KEY)); await p.reload(); await p.waitForTimeout(1200);
    ok('autoguardado: restaura desde IndexedDB sin localStorage', await p.evaluate(() => figures.length === 1));
    await p.evaluate(() => { const f = createRectangle(0, 0, 50, 50); localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ figures: [f, f], grainDir: 'v' })); indexedDB.deleteDatabase(AS_DB); });
    await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(1200);
    ok('autoguardado: acepta formato viejo (sin version)', await p.evaluate(() => figures.length === 2));
    ok('sin errores JS (autoguardado)', p.errors.length === 0, p.errors); await p.close();
  }
  await browser.close();
  console.log(`\n${pass} correctas, ${fail} fallidas`); failed.forEach(f => console.log('  ✗ ' + f)); process.exit(fail ? 1 : 0);
})();
