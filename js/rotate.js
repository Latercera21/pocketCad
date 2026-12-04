// PocketCAD - módulo: Rotar (temporales ↕ / ↔ / Giro / Giro por grados)
//  ↕ , ↔ : toca cualquier parte de una pieza (abierta o cerrada) y gira para quedar vertical / horizontal
//  Giro   : toca un VÉRTICE (centro de giro); luego arrastra otro vértice hacia donde quieras girar. Vista previa en vivo, se aplica al soltar.
//           Con Snap el vértice arrastrado se alinea (X / Y) con los vértices de otras piezas, como en Editar vértices
//  Grados : toca un vértice (centro) y luego un vértice de la pieza; ✓ gira esos grados (campo ° del panel)
let rotTool = null;        // null | 'h' | 'v' | 'free' | 'deg'
let rotPivot = null;       // {x,y}
let rotDegFi = -1, rotDegVi = -1;
let rotFreeCur = null;     // {x,y,deg} vértice arrastrado durante el giro (para la guía)

function rotLabel() {
    const m = {
        v: 'Vertical: toca una pieza',
        h: 'Horizontal: toca una pieza',
        free: !rotPivot ? 'Giro: toca el centro' : 'Giro: arrastra otro vértice',
        deg: !rotPivot ? 'Grados: toca el centro' : (rotDegFi < 0 ? 'Grados: toca un vértice' : 'Grados: ✓ aplicar')
    };
    showActiveLabel(rotTool ? m[rotTool] : (MODE_LABELS.rotate || 'Rotar'));
}
function rotSyncUI() {
    [['h','rotHBtn'],['v','rotVBtn'],['free','rotFreeBtn'],['deg','rotDegBtn']].forEach(([t,id]) => {
        const b = document.getElementById(id); if (b) b.classList.toggle('on', rotTool === t);
    });
    const ok = document.getElementById('rotDegOkBtn'); if (ok) ok.style.display = (rotTool === 'deg') ? 'inline-flex' : 'none';
    const inp = document.getElementById('rotateInput');
    if (inp) inp.style.display = rotTool === 'deg' ? '' : 'none';
}
function rotToolReset() {
    rotTool = null; rotPivot = null; rotDegFi = -1; rotDegVi = -1; rotFreeCur = null;
    rotSyncUI();
}
function setRotTool(t) {
    rotTool = (rotTool === t) ? null : t;
    rotPivot = null; rotDegFi = -1; rotDegVi = -1; rotFreeCur = null; dragData = null;
    rotSyncUI(); rotLabel(); redrawAll();
}
function rotEnter() { rotTool = null; setRotTool('free'); }     // al entrar en Rotar, Giro queda activo
function rotNormDeg(d) { return ((d + 180) % 360 + 360) % 360 - 180; }

// pieza tocada: cerrada (dentro) o abierta (cerca de una línea)
function rotFigureAt(wx, wy) {
    let fi = findClickedFigure(wx, wy);
    if (fi < 0) { const ne = findNearestEdge(wx, wy); if (ne) fi = ne.figureIndex; }
    return fi;
}
// deja la pieza vertical (más alta que ancha) u horizontal; si ya lo está, la da vuelta 180°
function rotOrient(fi, axis) {
    const f = figures[fi]; if (!f) return;
    if (f.locked) { showActiveLabel('Pieza bloqueada'); return; }
    const pts = sampleFigureEdges(f, 12).concat(f.vertices);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(q => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
    const w = x1 - x0, h = y1 - y0, eps = 1e-6;
    const wrong = axis === 'v' ? (w > h + eps) : (h > w + eps);
    saveState();
    rotateFigure(fi, wrong ? 90 : 180, {x: (x0 + x1) / 2, y: (y0 + y1) / 2});
    redrawAll();
}

function rotSnapshot(fi) {
    const f = figures[fi];
    return [f, ...stitchKids(f)].map(g => ({g, v: JSON.parse(JSON.stringify(g.vertices)), e: JSON.parse(JSON.stringify(g.edges))}));
}
function rotRestore(snap) {
    snap.forEach(s => { s.g.vertices = JSON.parse(JSON.stringify(s.v)); s.g.edges = JSON.parse(JSON.stringify(s.e)); });
}
// Snap estilo Editar vértices: el vértice (a distancia r del centro) se alinea en X o Y con vértices de otras piezas
// y con los ejes que pasan por el centro de giro (horizontal / vertical). Devuelve el ángulo y la guía a dibujar.
function rotSnapAngle(ang, r, fi) {
    const res = {ang, guide: null};
    if (!snapEnabled || r < 1e-6) return res;
    const thr = getSnapThreshold(); let bd = thr;
    const pts = [{x: rotPivot.x, y: rotPivot.y}];
    figures.forEach((f, i) => { if (i === fi) return; f.vertices.forEach((v, vi) => { if (snapVertexAllowed(f, vi)) pts.push(v); }); });
    pts.forEach(v => {
        [[(v.x - rotPivot.x) / r, 'x'], [(v.y - rotPivot.y) / r, 'y']].forEach(([c, ax]) => {
            if (Math.abs(c) > 1) return;
            const base = ax === 'x' ? Math.acos(c) : Math.asin(c);
            const cands = ax === 'x' ? [base, -base] : [base, Math.PI - base];
            cands.forEach(t => { const d = rotNormDeg((t - ang) * 180 / Math.PI) * Math.PI / 180;
                if (Math.abs(d) * r < bd) { bd = Math.abs(d) * r; res.ang = ang + d; res.guide = {ax, val: ax === 'x' ? v.x : v.y}; } });
        });
    });
    return res;
}

function rotateDown(wx, wy) {
    const t = rotTool;
    if (t === 'h' || t === 'v') {
        const fi = rotFigureAt(wx, wy);
        if (fi >= 0) { rotOrient(fi, t); return; }
        tryMoveFigureDrag(wx, wy);
        return;
    }
    if (t === 'free' || t === 'deg') {
        const nv = findNearestVertex(wx, wy, !rotPivot);
        if (!nv) { rotLabel(); return; }
        const v = figures[nv.figureIndex].vertices[nv.vertexIndex];
        if (!rotPivot) { rotPivot = {x: v.x, y: v.y}; rotDegFi = -1; rotDegVi = -1; rotLabel(); redrawAll(); return; }
        const dist = Math.hypot(v.x - rotPivot.x, v.y - rotPivot.y);
        if (dist < 1e-6) { rotPivot = null; rotDegFi = -1; rotDegVi = -1; rotLabel(); redrawAll(); return; }   // tocar el centro otra vez lo quita
        const fi = nv.figureIndex;
        if (t === 'deg') { rotDegFi = fi; rotDegVi = nv.vertexIndex; rotLabel(); redrawAll(); return; }
        dragData = {type: 'rotFree', fi, vi: nv.vertexIndex, a0: Math.atan2(v.y - rotPivot.y, v.x - rotPivot.x), r: dist, snap: rotSnapshot(fi), moved: false};
        return;
    }
    tryMoveFigureDrag(wx, wy);
}
function rotFreeMove(wx, wy) {
    const d = dragData; if (!d || d.type !== 'rotFree' || !rotPivot) return;
    if (!d.moved && Math.hypot(wx - d.snap[0].v[d.vi].x, wy - d.snap[0].v[d.vi].y) < 4 / viewScale) return;
    let ang = Math.atan2(wy - rotPivot.y, wx - rotPivot.x);
    const sn = rotSnapAngle(ang, d.r, d.fi); ang = sn.ang;
    const deg = rotNormDeg((ang - d.a0) * 180 / Math.PI);
    if (!d.moved) { saveState(); d.moved = true; }
    rotRestore(d.snap);
    rotateFigure(d.fi, deg, {x: rotPivot.x, y: rotPivot.y});
    const v = figures[d.fi].vertices[d.vi];
    rotFreeCur = {x: v.x, y: v.y, deg, guide: sn.guide};
    redrawAll();
}
function rotFreeEnd() {
    const d = dragData; dragData = null;
    if (d && d.moved && rotFreeCur) showActiveLabel('Giró ' + rotFreeCur.deg.toFixed(1) + '°');
    rotFreeCur = null; redrawAll();
}
function rotDegApply() {
    if (rotTool !== 'deg' || !rotPivot || rotDegFi < 0 || !figures[rotDegFi]) { rotLabel(); return; }
    const deg = parseFloat(document.getElementById('rotateInput').value);
    if (!isFinite(deg) || deg === 0) { showActiveLabel('Escribe los grados (≠ 0)'); return; }
    saveState();
    rotateFigure(rotDegFi, deg, {x: rotPivot.x, y: rotPivot.y});
    showActiveLabel('Giró ' + deg + '°');
    redrawAll();
}

function drawRotateTools() {
    if (!rotPivot || (rotTool !== 'free' && rotTool !== 'deg')) return;
    const col = getResizeHighlightColor(), k = 1 / viewScale;
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2 * k;
    if (rotTool === 'deg' && rotDegFi >= 0 && figures[rotDegFi]) {
        const f = figures[rotDegFi], pts = sampleFigureEdges(f, 12);
        ctx.globalAlpha = .8; ctx.lineWidth = 4 * k; ctx.beginPath();
        pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); if (f.closed) ctx.closePath(); ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineWidth = 2 * k;
        const v = f.vertices[rotDegVi]; if (v) { ctx.beginPath(); ctx.arc(v.x, v.y, 7 * k, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (rotFreeCur && rotFreeCur.guide) {        // guía de Snap (igual que en Editar vértices)
        ctx.save(); ctx.strokeStyle = document.body.classList.contains('dark') ? '#79d6cc' : '#00796b'; ctx.lineWidth = k;
        ctx.setLineDash([2 * k, 2 * k]); ctx.beginPath();
        if (rotFreeCur.guide.ax === 'x') { ctx.moveTo(rotFreeCur.guide.val, -1e6); ctx.lineTo(rotFreeCur.guide.val, 1e6); }
        else { ctx.moveTo(-1e6, rotFreeCur.guide.val); ctx.lineTo(1e6, rotFreeCur.guide.val); }
        ctx.stroke(); ctx.restore();
    }
    if (rotFreeCur && dragData && dragData.type === 'rotFree') {
        const a0 = dragData.a0, r = dragData.r;
        ctx.setLineDash([6 * k, 4 * k]);
        ctx.beginPath(); ctx.moveTo(rotPivot.x, rotPivot.y); ctx.lineTo(rotPivot.x + r * Math.cos(a0), rotPivot.y + r * Math.sin(a0)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(rotPivot.x, rotPivot.y); ctx.lineTo(rotFreeCur.x, rotFreeCur.y); ctx.stroke();
        const a1 = a0 + rotFreeCur.deg * Math.PI / 180, ra = Math.min(r * .5, 40 * k);
        ctx.beginPath(); ctx.arc(rotPivot.x, rotPivot.y, ra, a0, a1, rotFreeCur.deg < 0); ctx.stroke();
        ctx.font = (13 * k) + 'px sans-serif';
        ctx.fillText(rotFreeCur.deg.toFixed(1) + '°', rotFreeCur.x + 10 * k, rotFreeCur.y - 10 * k);
        ctx.beginPath(); ctx.arc(rotFreeCur.x, rotFreeCur.y, 7 * k, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.lineWidth = 3 * k;
    ctx.beginPath(); ctx.arc(rotPivot.x, rotPivot.y, 8 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rotPivot.x - 13 * k, rotPivot.y); ctx.lineTo(rotPivot.x + 13 * k, rotPivot.y);
    ctx.moveTo(rotPivot.x, rotPivot.y - 13 * k); ctx.lineTo(rotPivot.x, rotPivot.y + 13 * k); ctx.stroke();
    ctx.restore();
}
