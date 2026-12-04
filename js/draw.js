// PocketCAD - módulo: draw
// Generado a partir de la división del archivo monolítico original.

    // Paleta de líneas: cada pieza cerrada toma un tono propio (estable, no cambia al mover/reordenar) con un relleno
    // muy tenue; las líneas abiertas tienen su propio tono. El grosor no cambia.
    const FIG_COLORS_LIGHT = ['#14564f', '#173f73', '#1c6633', '#8a1f3c', '#0a566e', '#4a2f27', '#2b3a42', '#575713'];
    const FIG_COLORS_DARK  = ['#b8fff4', '#ffd9a0', '#cfe8ff', '#ffd0da', '#d9ffd0', '#fff7bf', '#e0d4ff', '#ffe0f7'];
    // Tallas: cada talla distinta recibe un color al azar (el mismo para todas las piezas de esa talla)
    const tallaColorIdx = {};
    const TALLA_SEQ = ['4XS','3XS','XXS','XS','S','M','L','XL','XXL','3XL','4XL','5XL'];
    function tallaAt(base, delta) {      // talla "delta" pasos más grande (+) o más chica (−) que la base
        const i = TALLA_SEQ.indexOf(String(base).toUpperCase());
        if (i < 0) return base + (delta > 0 ? '+' : '') + delta;
        return TALLA_SEQ[Math.max(0, Math.min(TALLA_SEQ.length - 1, i + delta))];
    }
    let figColorCounter = 0;
    function getFigureColor(fig) {
        const dark = document.body.classList.contains('dark');
        if (fig.userColor) return fig.userColor;                            // color elegido por el usuario (🎨)
        if (!fig.closed) return dark ? '#b3dcff' : '#2c5f8a';             // líneas abiertas
        if (fig.talla) {
            const t = String(fig.talla).trim().toUpperCase(), pal = dark ? FIG_COLORS_DARK : FIG_COLORS_LIGHT;
            if (tallaColorIdx[t] === undefined) {
                const used = new Set(Object.values(tallaColorIdx));
                const free = pal.map((_, i) => i).filter(i => !used.has(i));
                const pool = free.length ? free : pal.map((_, i) => i);
                tallaColorIdx[t] = pool[Math.floor(Math.random() * pool.length)];
            }
            return pal[tallaColorIdx[t]];
        }
        if (fig.ci === undefined) fig.ci = figColorCounter++;
        const pal = dark ? FIG_COLORS_DARK : FIG_COLORS_LIGHT;
        return pal[fig.ci % pal.length];
    }

    function _dk(l, d) { return document.body.classList.contains('dark') ? d : l; }
    function getStrokeColor() {
        return document.body.classList.contains('dark') ? '#9ed8ff' : '#3f7fa6';      // línea que se está dibujando
    }

    function getMeasureTextColor() {
        return document.body.classList.contains('dark') ? '#e8e8e8' : '#444';
    }

    function getLockedColor() {
        return document.body.classList.contains('dark') ? '#ffb3ad' : '#9a1c14';
    }

    function getResizeHighlightColor() {
        return document.body.classList.contains('dark') ? '#ffd08a' : '#c2185b';
    }

    function getCloseShapeColor() {
        return document.body.classList.contains('dark') ? '#fff3a8' : '#ff6d00';   // naranja vivo: no se confunde con las líneas oscuras
    }

    function drawSnapGuides(x, y, exFi, exVi) {
        ctx.save();
        ctx.strokeStyle= document.body.classList.contains('dark') ? '#79d6cc' : '#00796b';
        ctx.lineWidth=1/viewScale;
        ctx.setLineDash([2/viewScale,2/viewScale]);
        for (let fi=0; fi<figures.length; fi++)
            for (let vi=0; vi<figures[fi].vertices.length; vi++) {
                if (fi===exFi && vi===exVi) continue;
                if (!snapVertexAllowed(figures[fi], vi)) continue;
                const v=figures[fi].vertices[vi];
                if (Math.abs(y-v.y)<getSnapThreshold()) { ctx.beginPath();ctx.moveTo(-1e6,v.y);ctx.lineTo(1e6,v.y);ctx.stroke(); }
                if (Math.abs(x-v.x)<getSnapThreshold()) { ctx.beginPath();ctx.moveTo(v.x,-1e6);ctx.lineTo(v.x,1e6);ctx.stroke(); }
            }
        ctx.restore();
    }

    // Tamaño base de la fuente de medidas: un poco más grande solo en celular (touch),
    function getMeasureFontSize() {
        return (isTouchDevice ? 12 : 10.5) / viewScale;
    }

    // Etiqueta fina de medida (cm) junto a una arista, sea recta o curva, abierta o cerrada.
    function drawEdgeLengthLabel(fig, edge) {
        if (!fig || !edge) return;
        const { mx, my, nx, ny } = edgeMidAndNormal(fig, edge);
        const off = 13 / viewScale;
        const lx = mx + nx * off, ly = my + ny * off;
        const lenCm = pxToCm(edgeLength(fig, edge));
        const text = lenCm.toFixed(1) + ' cm';
        ctx.save();
        ctx.font = getMeasureFontSize() + 'px sans-serif';
        ctx.fillStyle = getMeasureTextColor();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.9;
        ctx.fillText(text, lx, ly);
        ctx.restore();
    }

    // Etiqueta de medida (cm) para un segmento genérico definido por dos puntos sueltos
    // (usada mientras se dibuja una línea nueva, antes de que exista una figura/arista real).
    function drawLengthLabelForPoints(p0, p1) {
        if (!p0 || !p1) return;
        const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
        const dx = p1.x - p0.x, dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const off = 13 / viewScale;
        const lx = mx + nx * off, ly = my + ny * off;
        const lenCm = pxToCm(len);
        const text = lenCm.toFixed(1) + ' cm';
        ctx.save();
        ctx.font = getMeasureFontSize() + 'px sans-serif';
        ctx.fillStyle = getMeasureTextColor();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.9;
        ctx.fillText(text, lx, ly);
        ctx.restore();
    }

    // Etiqueta de medida (cm) para una CADENA completa (uno o varios lados entre
    // puntos duros, getCurveChain): suma el largo de todos sus tramos y la dibuja
    // una sola vez, apoyada en el tramo del medio de la cadena. Así, al seleccionar
    // una figura cerrada, se ve una medida por lado real en vez de una por cada
    // punto de curva interior.
    function drawChainLengthLabel(fig, chainEdgeIdxs) {
        if (!fig || !chainEdgeIdxs || !chainEdgeIdxs.length) return;
        let totalPx = 0;
        chainEdgeIdxs.forEach(ei => { totalPx += edgeLength(fig, fig.edges[ei]); });
        const midEdge = fig.edges[chainEdgeIdxs[Math.floor((chainEdgeIdxs.length-1)/2)]];
        const { mx, my, nx, ny } = edgeMidAndNormal(fig, midEdge);
        const off = 13 / viewScale;
        const lx = mx + nx*off, ly = my + ny*off;
        const text = pxToCm(totalPx).toFixed(1) + ' cm';
        ctx.save();
        ctx.font = getMeasureFontSize() + 'px sans-serif';
        ctx.fillStyle = getMeasureTextColor();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.9;
        ctx.fillText(text, lx, ly);
        ctx.restore();
    }

    // ---- Cadenas para ETIQUETAS de medida ----
    // Igual que getCurveChain (entre puntos duros), pero además une los tramos que siguen casi
    // en la misma dirección aunque haya un punto duro en medio. Un DXF importado trae miles de
    // puntos duros: sin esto salía una medida por cada tramito. Solo afecta a lo que se ve;
    // la selección de lados no cambia.
    function buildEdgeLinks(fig) {
        const byStart = new Map(), byEnd = new Map();
        fig.edges.forEach((e,i) => {
            if (!byStart.has(e.start)) byStart.set(e.start, i);
            if (!byEnd.has(e.end)) byEnd.set(e.end, i);
        });
        const succ = [], pred = [];
        fig.edges.forEach((e,i) => {
            const s = byStart.get(e.end); succ[i] = (s !== undefined && s !== i) ? s : -1;
            const p = byEnd.get(e.start); pred[i] = (p !== undefined && p !== i) ? p : -1;
        });
        return {succ, pred};
    }

    function labelEdgeDir(fig, e, atEnd) {
        const a = fig.vertices[e.start], b = fig.vertices[e.end];
        let p, q;
        if (atEnd) {
            q = b;
            p = (e.cubic && e.control2X != null) ? {x:e.control2X, y:e.control2Y}
              : (e.curved && e.controlX != null) ? {x:e.controlX, y:e.controlY} : a;
        } else {
            p = a;
            q = (e.curved && e.controlX != null) ? {x:e.controlX, y:e.controlY} : b;
        }
        let dx = q.x-p.x, dy = q.y-p.y, L = Math.hypot(dx, dy);
        if (L < 1e-9) { dx = b.x-a.x; dy = b.y-a.y; L = Math.hypot(dx, dy) || 1; }
        return {x:dx/L, y:dy/L};
    }

    function labelTurnDeg(fig, ePrev, eNext) {
        const t1 = labelEdgeDir(fig, ePrev, true), t2 = labelEdgeDir(fig, eNext, false);
        const c = Math.max(-1, Math.min(1, t1.x*t2.x + t1.y*t2.y));
        return Math.acos(c) * 180/Math.PI;
    }

    function getLabelChain(fig, ei, links, visited) {
        links = links || buildEdgeLinks(fig);
        const {succ, pred} = links, E = fig.edges, n = E.length;
        const hard = vi => !!fig.vertices[vi].hardCorner;
        const STEP = 25, TOTAL = 110;
        const inChain = new Set([ei]);
        let s = ei, t = ei, total = 0, guard = 0;
        while (guard++ < n) {
            const p = pred[s];
            if (p < 0 || inChain.has(p) || (visited && visited.has(p))) break;
            let ok = false;
            if (!hard(E[s].start) && E[p].cubic) ok = true;
            else { const tr = labelTurnDeg(fig, E[p], E[s]); if (tr < STEP && total + tr <= TOTAL) { ok = true; total += tr; } }
            if (!ok) break;
            s = p; inChain.add(p);
        }
        guard = 0;
        while (guard++ < n) {
            const q = succ[t];
            if (q < 0 || inChain.has(q) || (visited && visited.has(q))) break;
            let ok = false;
            if (!hard(E[t].end) && E[q].cubic) ok = true;
            else { const tr = labelTurnDeg(fig, E[t], E[q]); if (tr < STEP && total + tr <= TOTAL) { ok = true; total += tr; } }
            if (!ok) break;
            t = q; inChain.add(q);
        }
        const chain = []; let i = s; guard = 0;
        while (guard++ <= n) { chain.push(i); if (i === t) break; i = succ[i]; if (i < 0) break; }
        return chain;
    }

    // Recorre todos los lados de una figura y dibuja una etiqueta por lado.
    function drawFigureChainLabels(fig) {
        if (!fig) return;
        const visited = new Set(), links = buildEdgeLinks(fig);
        fig.edges.forEach((e,ei) => {
            if (visited.has(ei)) return;
            const chain = getLabelChain(fig, ei, links, visited);
            chain.forEach(ci => visited.add(ci));
            drawChainLengthLabel(fig, chain);
        });
    }

    // Puntos (vértices visuales) del inicio y del extremo actual mientras se dibuja una línea nueva.
    function drawLineDrawingVertices() {
        const r = 2 / viewScale;
        function dot(p) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI*2);
            ctx.fillStyle = _dk('#0005a1','#9db4ff');
            ctx.fill();
            ctx.strokeStyle = _dk('#0005a1','#9db4ff');
            ctx.lineWidth = 2/viewScale;
            ctx.stroke();
        }
        if (lineStartPoint) dot(lineStartPoint);
        else if (lineAnchor && mode==='line') dot(lineAnchor);
        if (dragData && dragData.type==='line' && dragData.currentPoint) dot(dragData.currentPoint);
    }

    // ===================== DIBUJO =====================
    // Cuadrícula del lienzo (1 cm fina, 10 cm marcada): solo CSS en el canvas (cero dibujo en JS, liviana en celular).
    // Sigue el zoom y el desplazamiento; las líneas finas se ocultan cuando quedarían muy juntas.
    let _gridKey = '';
    function updateCanvasGrid(){
        const s = viewScale * PX_PER_CM;
        const dark = document.body.classList.contains('dark');
        const key = s.toFixed(3)+'|'+Math.round(viewOffX*10)+'|'+Math.round(viewOffY*10)+'|'+dark;
        if (key === _gridKey) return;
        _gridKey = key;
        const rgb = dark ? '255,255,255' : '62,39,35';
        const img = [], size = [];
        if (s*10 >= 8) { const a = dark ? .10 : .13; img.push(`linear-gradient(rgba(${rgb},${a}) 1px,transparent 1px)`, `linear-gradient(90deg,rgba(${rgb},${a}) 1px,transparent 1px)`); size.push(`${s*10}px ${s*10}px`, `${s*10}px ${s*10}px`); }
        if (s >= 7)    { const a = dark ? .05 : .06; img.push(`linear-gradient(rgba(${rgb},${a}) 1px,transparent 1px)`, `linear-gradient(90deg,rgba(${rgb},${a}) 1px,transparent 1px)`); size.push(`${s}px ${s}px`, `${s}px ${s}px`); }
        const st = canvas.style;
        st.backgroundImage = img.join(',');
        st.backgroundSize = size.join(',');
        st.backgroundPosition = `${viewOffX}px ${viewOffY}px`;
    }

    function redrawAll(){
        updateCanvasGrid();
        if(typeof dragData!=='undefined' && dragData && dragData._stitchSync){ const fn=dragData._stitchSync; dragData._stitchSync=null; fn(); }
        { const _mb=document.getElementById('moveBtn'); if(_mb && mode!=='move' && mode!=='edgeMove') _mb.classList.toggle('on', !!moveAssistOn && MOVE_ASSIST_MODES.includes(mode)); }
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.setTransform(dpr*viewScale,0,0,dpr*viewScale,dpr*viewOffX,dpr*viewOffY);
        if (typeof drawBackground==='function') drawBackground();
        figures.forEach((fig,fi)=>{
            drawFigure(fig,fi);
            if(fig.grain && fig.closed) drawGrainArrow(fig);
        });
        drawSymmetryAxes();
        if (typeof drawSeams==='function') drawSeams();
        if (typeof drawBgCalib==='function') drawBgCalib();
        if(mode==='move' && moveScaleActive) drawMoveScale();
        drawAutoBox();
        if(mode==='resize'&&selectedEdge) drawResizeIndicator();
        if(mode==='vertex') drawAllVertices();
        if(mode==='curve' && curveMultiActive) drawCurveMultiPoints();
        if(mode==='curve' && curveDrawActive) drawCurveDrawPoints();

        // Resaltar líneas de corte seleccionadas
        if(mode==='cut') {
            cutLineIndices.forEach(li => {
                const line = figures[li];
                if (line) {
                    ctx.save();
                    ctx.strokeStyle = _dk('#8e0000','#ffb3ad'); 
                    ctx.lineWidth = 2/viewScale;
                    ctx.setLineDash([2/viewScale, 2/viewScale]);
                    line.edges.forEach(e => {
                        const a = line.vertices[e.start], b = line.vertices[e.end];
                        ctx.beginPath(); ctx.moveTo(a.x,a.y);
                        if(e.cubic&&e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                        else if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                        else ctx.lineTo(b.x,b.y);
                        ctx.stroke();
                    });
                    ctx.restore();
                }
            });
        }
        // Resaltar lineas para cerrar figura
        if(mode==='closeShape') {
            closeLineIndices.forEach(li => {
                const line = figures[li];
                if (line) {
                    ctx.save();
                    ctx.strokeStyle = getCloseShapeColor(); ctx.lineWidth = 2.6/viewScale;
                    ctx.setLineDash([2/viewScale, 2/viewScale]);
                    line.edges.forEach(e => {
                        const a = line.vertices[e.start], b = line.vertices[e.end];
                        ctx.beginPath(); ctx.moveTo(a.x,a.y);
                        if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                        else ctx.lineTo(b.x,b.y);
                        ctx.stroke();
                    });
                    ctx.restore();
                }
            });
        }
        if(mode==='costura' || mode==='tallas') {
            offsetEdges.forEach(oe => {
                const fig=figures[oe.figureIndex];
                if(!fig) return;
                const e=fig.edges[oe.edgeIndex];
                const a=fig.vertices[e.start], b=fig.vertices[e.end];
                ctx.save();
                ctx.strokeStyle=_dk('#00701a','#b6f2c4'); ctx.lineWidth=2/viewScale;
                ctx.setLineDash([2/viewScale,2/viewScale]);
                ctx.beginPath(); ctx.moveTo(a.x,a.y);
                if(e.cubic&&e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                else if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                else ctx.lineTo(b.x,b.y);
                ctx.stroke();
                ctx.restore();
            });
            Object.keys(offsetVertexAxis).forEach(key=>{
                const [ofi,ovi]=key.split('_').map(Number);
                const v=figures[ofi]&&figures[ofi].vertices[ovi];
                const raw=offsetVertexAxis[key];
                const ov = (raw && typeof raw==='object') ? raw.axis : raw;
                if(!v) return;
                const color = ov==='x' ? _dk('#b35400','#ffd08a') : _dk('#0f4f94','#a6d4ff');
                const fs = 14/viewScale;
                const ly = v.y-13/viewScale;
                ctx.save();
                ctx.fillStyle = color; ctx.globalAlpha = 0.22;
                ctx.beginPath(); ctx.arc(v.x, ly, fs*0.62, 0, Math.PI*2); ctx.fill();
                ctx.globalAlpha = 1;
                ctx.fillStyle = color;
                ctx.font = 'bold ' + fs + 'px sans-serif';
                ctx.textAlign='center'; ctx.textBaseline='middle';
                ctx.fillText((ov==='x'?'Y':'X'), v.x, ly); // las letras de los botones X/Y están intercambiadas a pedido
                ctx.restore();
            });
            Object.keys(offsetVertexDelta).forEach(key=>{
                const [ofi,ovi]=key.split('_').map(Number);
                const v=figures[ofi]&&figures[ofi].vertices[ovi];
                if(!v) return;
                const d=offsetVertexDelta[key];
                const fs=12/viewScale;
                ctx.save();
                ctx.fillStyle=_dk('#a01f14','#ffb3ad'); ctx.font='bold '+fs+'px sans-serif';
                ctx.textAlign='center'; ctx.textBaseline='bottom';
                ctx.fillText('Δ '+(d.x==null?'·':(d.x/PX_PER_CM).toFixed(2))+', '+(d.y==null?'·':(d.y/PX_PER_CM).toFixed(2)), v.x, v.y-9/viewScale);
                ctx.beginPath(); ctx.arc(v.x, v.y, 6/viewScale, 0, Math.PI*2);
                ctx.lineWidth=2/viewScale; ctx.strokeStyle=_dk('#a01f14','#ffb3ad'); ctx.stroke();
                ctx.restore();
            });
            Object.keys(offsetEdgeDist).forEach(key=>{
                const [ofi,oei]=key.split('_').map(Number);
                const ofig=figures[ofi];
                const e=ofig&&ofig.edges[oei];
                if(!e) return;
                const {mx,my}=edgeMidAndNormal(ofig, e);
                ctx.save();
                ctx.fillStyle = '#8e44ad';
                ctx.font = 'bold ' + (13/viewScale) + 'px sans-serif';
                ctx.textAlign='center'; ctx.textBaseline='middle';
                const label = offsetEdgeDist[key]==='avg' ? '≈' : (pxToCm(offsetEdgeDist[key]).toFixed(1)+'cm');
                ctx.fillText(label, mx, my);
                ctx.restore();
            });
        }
        if (mode==='costura' && typeof drawStitchSel==='function') drawStitchSel();
        // Resaltar aristas seleccionadas en modo cambiar longitud (multi-selección)
        if(mode==='resize') {
            resizeEdges.forEach(re => {
                const fig=figures[re.figureIndex];
                if(!fig) return;
                const e=fig.edges[re.edgeIndex];
                const a=fig.vertices[e.start], b=fig.vertices[e.end];
                ctx.save();
                ctx.strokeStyle= getResizeHighlightColor(); 
                ctx.lineWidth=2/viewScale;             
                ctx.beginPath(); 
                ctx.moveTo(a.x,a.y);
                if(e.cubic&&e.control2X!=null) 
                ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                else if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                else ctx.lineTo(b.x,b.y);
                ctx.stroke();
                ctx.restore();
            });
        }

        // Compás (Rotar): centro, punto que gira y línea entre ambos
        if (mode==='rotate' && rotateAlignMode && rotateAlignSrc && figures[rotateAlignSrc.fi]) {
            const sf = figures[rotateAlignSrc.fi], P = sf.vertices[rotateAlignSrc.piv], Q = rotateAlignSrc.arm != null ? sf.vertices[rotateAlignSrc.arm] : null;
            if (P) {
                ctx.save();
                ctx.strokeStyle = getResizeHighlightColor(); ctx.lineWidth = 2/viewScale;
                if (Q) { ctx.setLineDash([6/viewScale, 4/viewScale]); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(Q.x, Q.y); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(Q.x, Q.y, 7/viewScale, 0, Math.PI*2); ctx.stroke(); }
                ctx.lineWidth = 3/viewScale;
                ctx.beginPath(); ctx.arc(P.x, P.y, 8/viewScale, 0, Math.PI*2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(P.x-12/viewScale, P.y); ctx.lineTo(P.x+12/viewScale, P.y); ctx.moveTo(P.x, P.y-12/viewScale); ctx.lineTo(P.x, P.y+12/viewScale); ctx.stroke();
                ctx.restore();
            }
        }

        // Resaltar el vértice pivote elegido en Rotar
        if (mode==='rotate' && rotatePivotMode && rotatePivot && figures[rotatePivot.figureIndex]) {
            const pv = figures[rotatePivot.figureIndex].vertices[rotatePivot.vertexIndex];
            if (pv) {
                ctx.save();
                ctx.strokeStyle = _dk('#bf360c','#ffc4a6');
                ctx.lineWidth = 2/viewScale;
                ctx.beginPath();
                ctx.arc(pv.x, pv.y, 6/viewScale, 0, Math.PI*2);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(pv.x-9/viewScale, pv.y); ctx.lineTo(pv.x+9/viewScale, pv.y);
                ctx.moveTo(pv.x, pv.y-9/viewScale); ctx.lineTo(pv.x, pv.y+9/viewScale);
                ctx.stroke();
                ctx.restore();
            }
        }

        // Resaltar lados seleccionados para la guía paralela (dentro de Crear línea)
        if(mode==='line' && lineGuideActive) {
            lineGuideEdges.forEach(re => {
                const fig=figures[re.figureIndex];
                if(!fig) return;
                const e=fig.edges[re.edgeIndex];
                const a=fig.vertices[e.start], b=fig.vertices[e.end];
                ctx.save();
                ctx.strokeStyle= getResizeHighlightColor();
                ctx.lineWidth=2/viewScale;
                ctx.beginPath();
                ctx.moveTo(a.x,a.y);
                if(e.cubic&&e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                else if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                else ctx.lineTo(b.x,b.y);
                ctx.stroke();
                ctx.restore();
            });
            drawLineGuidePreview();
        }

        // ===== Medidas finas de arista(s) tocada(s) / afectada(s) =====
        // 1) Modo vértice: medir solo las aristas que llegan al vértice activo (seleccionado o en arrastre)
        if (mode==='vertex') {
            const activeVert = (dragData && dragData.type==='vertex')
                ? {figureIndex: dragData.figureIndex, vertexIndex: dragData.vertexIndex}
                : selectedVertex;
            if (activeVert && figures[activeVert.figureIndex]) {
                const vfig = figures[activeVert.figureIndex];
                vfig.edges.forEach(e => {
                    if (e.start===activeVert.vertexIndex || e.end===activeVert.vertexIndex) {
                        drawEdgeLengthLabel(vfig, e);
                    }
                });
            }
        }

        // 2) Modo resize: las aristas seleccionadas (una o varias) + suma total si hay más de una
        if (mode==='resize' && resizeEdges.length>0) {
            let totalPx = 0, groups = 0;
            const seen = new Set();
            resizeEdges.forEach(re => {
                const rfig = figures[re.figureIndex];
                if (!rfig) return;
                const edge = rfig.edges[re.edgeIndex];
                totalPx += edgeLength(rfig, edge);
                if (!resizeChainMode) { drawEdgeLengthLabel(rfig, edge); groups++; return; }
                const key = re.figureIndex + ':' + re.edgeIndex;
                if (seen.has(key)) return;
                const ch = getHardChain(rfig, re.edgeIndex).filter(ei => resizeEdges.some(o => o.figureIndex === re.figureIndex && o.edgeIndex === ei));
                ch.forEach(ei => seen.add(re.figureIndex + ':' + ei));
                if (ch.length === 1) drawEdgeLengthLabel(rfig, rfig.edges[ch[0]]); else drawChainLengthLabel(rfig, ch);
                groups++;
            });
            if (groups > 1) drawResizeSumLabel(totalPx);
        }
        // 2b) Dibujar línea + Estirar: la línea elegida y su medida
        if (mode==='line' && lineStretchMode && lineStretchSel && figures[lineStretchSel.figureIndex]) {
            const sf = figures[lineStretchSel.figureIndex], se = sf.edges[lineStretchSel.edgeIndex];
            if (se) {
                const a = sf.vertices[se.start], b = sf.vertices[se.end];
                ctx.save(); ctx.strokeStyle = getResizeHighlightColor(); ctx.lineWidth = 2/viewScale;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
                drawEdgeLengthLabel(sf, se);
            }
        }
        // 3) Modo curva original: la arista que se está curvando
        if (mode==='curve' && curveActiveDrag && figures[curveActiveDrag.figureIndex]) {
            drawEdgeLengthLabel(figures[curveActiveDrag.figureIndex], figures[curveActiveDrag.figureIndex].edges[curveActiveDrag.edgeIndex]);
        }
        // 3b) Modo curva multipunto (subfunción temporal): los tramos de la cadena que se está editando
        if (mode==='curve' && curveMultiDrag && figures[curveMultiDrag.figureIndex]) {
            const cfig = figures[curveMultiDrag.figureIndex];
            (curveMultiDrag.chain || []).forEach(ei => drawEdgeLengthLabel(cfig, cfig.edges[ei]));
        }
        // 4) Modo costura/tallas: una medida por CADENA seleccionada (no por cada
        // segmento interior) + previsualización punteada del resultado
        if (mode==='costura' || mode==='tallas') {
            const byFig = {};
            offsetEdges.forEach(oe => { (byFig[oe.figureIndex]=byFig[oe.figureIndex]||new Set()).add(oe.edgeIndex); });
            Object.keys(byFig).forEach(fiStr => {
                const ofig = figures[parseInt(fiStr)];
                if (!ofig) return;
                const sel = byFig[fiStr], visited = new Set(), links = buildEdgeLinks(ofig);
                sel.forEach(ei => {
                    if (visited.has(ei)) return;
                    const chain = getLabelChain(ofig, ei, links, visited).filter(ci => sel.has(ci));
                    chain.forEach(ci => visited.add(ci));
                    drawChainLengthLabel(ofig, chain);
                });
            });
            drawTallasPreview();
        }
        // 4b) Modo tallas con edición por coordenadas: se ven todos los vértices (incluidas
        // las tallas ya generadas y bloqueadas) para poder tocarlos y corregirlos
        if (mode==='tallas' && tallasCoordActive) drawAllVertices(true);
        // 4c) Modo pinza: previsualización de crear / transformar
        if (mode==='dart') drawDartPreview();
        if (joinActive && (mode==='vertex' || mode==='curve')) drawJoinPreview();
        if (mode==='rotate') drawRotateTools();
        // 5) Modo cortar: las líneas de corte seleccionadas (todas sus aristas)
        if (mode==='cut') {
            cutLineIndices.forEach(li => {
                const lfig = figures[li];
                if (lfig) drawFigureChainLabels(lfig);
            });
        }
        // 6) Modo cerrar figura: las líneas seleccionadas
        if (mode==='closeShape') {
            closeLineIndices.forEach(li => {
                const lfig = figures[li];
                if (lfig) drawFigureChainLabels(lfig);
            });
        }
        // 7) Modo línea: puntos de inicio/actual + medida mientras se arrastra para crear una línea nueva
        if (mode==='line' && lineStartPoint) {
            drawLineDrawingVertices();
            if (dragData && dragData.type==='line' && dragData.currentPoint) {
                drawLengthLabelForPoints(lineStartPoint, dragData.currentPoint);
            }
        }

        // 9) Modo mover arista: medida de la arista seleccionada o en arrastre
        if (mode==='edgeMove') {
            const target = (dragData && dragData.type==='edgeMove')
                ? dragData
                : selectedEdgeMoveForMeasure;
            if (target && figures[target.figureIndex]) {
                const efig = figures[target.figureIndex];
                drawEdgeLengthLabel(efig, efig.edges[target.edgeIndex]);
            }
        }

        // 10) Modo mover figura: una medida por LADO (cadena entre puntos duros),
        // no por cada segmento interior
        if (mode==='move' && selectedFigureForMeasure !== null && figures[selectedFigureForMeasure]) {
            drawFigureChainLabels(figures[selectedFigureForMeasure]);
        }
        autoSaveDebounced();
    }

    function drawFigure(figure,fi){
        ctx.save();
        // Todas las figuras (abiertas o cerradas) con el mismo estilo negro
        const _col = figure.locked ? getLockedColor() : (figure.stitch ? (document.body.classList.contains('dark') ? '#ffc9b3' : '#6a4a28') : getFigureColor(figure));
        ctx.strokeStyle = _col;
        ctx.lineWidth = figure.stitch ? 1.6/viewScale : 2/viewScale;
        ctx.setLineDash(figure.stitch ? [4/viewScale, 3/viewScale] : []);   // línea de costura: punteada

        figure.edges.forEach((e,ei)=>{
            const a=figure.vertices[e.start],b=figure.vertices[e.end];
            ctx.beginPath();ctx.moveTo(a.x,a.y);
            if(e.cubic&&e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
            else if(e.curved&&e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
            else ctx.lineTo(b.x,b.y);
            ctx.stroke();
        });
        ctx.restore();
    }

    function drawGrainArrow(figure){
        const c=getCentroid(figure),grain=figure.grain;if(!grain)return;
        const len=28/viewScale,hs=7/viewScale;
        ctx.save();
        ctx.globalAlpha = (mode==='closeShape' && grainToolActive) ? 1 : 0.35;   // tenue salvo con 🧵 Hilo activo
        ctx.strokeStyle=_dk('#1565c0','#7fb8ff');
        ctx.fillStyle=_dk('#1565c0','#7fb8ff');
        ctx.lineWidth=2/viewScale;
        const dx=grain==='horizontal'?1:0,dy=grain==='horizontal'?0:1;
        const x1=c.x-dx*len,y1=c.y-dy*len,x2=c.x+dx*len,y2=c.y+dy*len;
        ctx.beginPath();
        ctx.moveTo(x1,y1);
        ctx.lineTo(x2,y2);
        ctx.stroke();
        function head(tx,ty,dirX,dirY){const px=-dirY,py=dirX;
        ctx.beginPath();
        ctx.moveTo(tx,ty);
        ctx.lineTo(tx-dirX*hs+px*hs*0.45,ty-dirY*hs+py*hs*0.45);
        ctx.lineTo(tx-dirX*hs-px*hs*0.45,ty-dirY*hs-py*hs*0.45);
        ctx.closePath();
        ctx.fill();}
        head(x2,y2, dx, dy);head(x1,y1,-dx,-dy);
        ctx.restore();
    }

    function drawLineGuidePreview(){
        if (!lineGuideEdges.length) return;
        const distCm = parseFloat(String(document.getElementById('lineGuideValue').value).replace(',','.'));
        if (isNaN(distCm) || distCm===0) return;
        const distPx = distCm * PX_PER_CM * (lineGuideFlip ? -1 : 1);
        const byFig = {};
        lineGuideEdges.forEach(re => { (byFig[re.figureIndex]=byFig[re.figureIndex]||[]).push(re.edgeIndex); });
        ctx.save();
        ctx.setLineDash([6/viewScale, 4/viewScale]);
        ctx.lineWidth = 1.5/viewScale;
        ctx.strokeStyle = _dk('#00838f','#5fd0dc');
        Object.keys(byFig).forEach(fiStr=>{
            const fig = figures[parseInt(fiStr)];
            if (!fig) return;
            buildEdgeChains(fig, byFig[fiStr]).forEach(chain=>{
                const guide = computeParallelChain(fig, chain, distPx);
                ctx.beginPath();
                guide.edges.forEach(e=>{
                    const a=guide.vertices[e.start], b=guide.vertices[e.end];
                    ctx.moveTo(a.x,a.y);
                    if (e.cubic && e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                    else if (e.curved && e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                    else ctx.lineTo(b.x,b.y);
                });
                ctx.stroke();
            });
        });
        ctx.setLineDash([]);
        ctx.restore();
    }

    function drawTallasPreview(){
        const results = computeTallasPreview();
        if (!results || !results.length) return;
        ctx.save();
        ctx.setLineDash([6/viewScale, 4/viewScale]);
        ctx.lineWidth = 1.5/viewScale;
        ctx.strokeStyle = mode==='tallas' ? _dk('#a85a00','#ffd08a') : _dk('#00838f','#5fd0dc');
        results.forEach(fig=>{
            ctx.beginPath();
            fig.edges.forEach(e=>{
                const a=fig.vertices[e.start], b=fig.vertices[e.end];
                ctx.moveTo(a.x,a.y);
                if (e.cubic && e.control2X!=null) ctx.bezierCurveTo(e.controlX,e.controlY,e.control2X,e.control2Y,b.x,b.y);
                else if (e.curved && e.controlX!=null) ctx.quadraticCurveTo(e.controlX,e.controlY,b.x,b.y);
                else ctx.lineTo(b.x,b.y);
            });
            ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.restore();
    }

    function drawAllVertices(skipLocked){
        const r=2.2/viewScale;
        const dark = document.body.classList.contains('dark');
        const normalColor = dark ? '#ffd08a' : '#00574d';
        const selColor = dark ? '#b6f2c4' : '#a0124a';
        figures.forEach((fig,fi)=>{
            if (skipLocked && fig.locked) return;
            if (mode==='tallas' && tallasCoordActive && !fig.closed) return;
            fig.vertices.forEach((v,vi)=>{
            if ((mode==='vertex' || (mode==='tallas' && tallasCoordActive)) && isCurveInteriorVertex(fig, vi)) return;   // esos se editan con Curvas
            if (mode==='tallas' && tallasCoordActive && offsetEdges.length>0 && !offsetEdges.some(o=>o.figureIndex===fi && (fig.edges[o.edgeIndex].start===vi || fig.edges[o.edgeIndex].end===vi))) return;
            const isSel = selectedVertex && selectedVertex.figureIndex===fi && selectedVertex.vertexIndex===vi;
            if (isSel) return; // se pinta aparte, con anillo, encima de todo lo demás
            ctx.beginPath();
            ctx.arc(v.x,v.y,r,0,Math.PI*2);
            ctx.fillStyle = normalColor;
            ctx.fill();
            ctx.strokeStyle = normalColor;
            ctx.lineWidth=2/viewScale;
            ctx.stroke();
        });});
        // El punto seleccionado se pinta al final, mismo tamaño que el resto, pero con
        // un anillo alrededor para que se note cuál está tocado sin agrandarlo.
        if (selectedVertex && figures[selectedVertex.figureIndex]) {
            const v = figures[selectedVertex.figureIndex].vertices[selectedVertex.vertexIndex];
            if (v) {
                ctx.beginPath();
                ctx.arc(v.x,v.y,r,0,Math.PI*2);
                ctx.fillStyle = selColor;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(v.x,v.y,r*1.5,0,Math.PI*2);
                ctx.lineWidth=1.6/viewScale;
                ctx.strokeStyle = selColor;
                ctx.stroke();
            }
        }
    }

    // Puntos de control de la curva multipunto (subfunción temporal dentro de "Curvar arista"):
    // se ven todos los puntos que forman parte de alguna cadena cúbica, para poder tocarlos
    // (arrastrar) o quitarlos. En modo "quitar punto" se pintan en rojo como aviso.
    function drawCurveMultiPoints(){
        const r=3.5/viewScale;
        const color = curveRemoveMode ? _dk('#b71c1c','#ffb3ad') : (document.body.classList.contains('dark') ? '#b6f2c4' : '#17702f');
        figures.forEach(fig=>{
            const shown=new Set();
            fig.edges.forEach(e=>{
                if(!e.cubic) return;
                [e.start,e.end].forEach(vi=>{
                    if(shown.has(vi)) return;
                    shown.add(vi);
                    const v=fig.vertices[vi];
                    ctx.beginPath();
                    ctx.arc(v.x,v.y,r,0,Math.PI*2);
                    ctx.fillStyle=color;
                    ctx.fill();
                    ctx.strokeStyle='#fff';
                    ctx.lineWidth=1/viewScale;
                    ctx.stroke();
                });
            });
        });
    }

    // Puntos ya puestos de la curva "seguido" que se está armando de cero (mismo
    // estilo que los de la multipunto). El punto que se está por soltar (si hay
    // arrastre en curso) se marca aparte, más chico, para diferenciarlo. También se
    // muestran los vértices del resto de la figura (chiquitos) para poder apuntar y
    // enganchar el snap, que si no quedaban invisibles y el punto caía descolocado.
    function drawCurveDrawPoints(){
        const r=3.5/viewScale;
        const color = document.body.classList.contains('dark') ? '#b6f2c4' : '#17702f';
        const otherR=2/viewScale;
        const otherColor = document.body.classList.contains('dark') ? '#ffd08a' : '#173f73';
        figures.forEach((fig,fi)=>{
            if (fi===curveDrawFigureIndex) return;
            fig.vertices.forEach(v=>{
                ctx.beginPath();
                ctx.arc(v.x,v.y,otherR,0,Math.PI*2);
                ctx.fillStyle=otherColor;
                ctx.fill();
            });
        });
        curveDrawPoints.forEach((p,i)=>{
            if(dragData && dragData.type==='curveDrawMove' && dragData.index===i) return;
            ctx.beginPath();
            ctx.arc(p.x,p.y,r,0,Math.PI*2);
            ctx.fillStyle=color;
            ctx.fill();
            ctx.strokeStyle='#fff';
            ctx.lineWidth=1/viewScale;
            ctx.stroke();
        });
        if(dragData && (dragData.type==='curveDraw' || dragData.type==='curveDrawMove')){
            ctx.beginPath();
            ctx.arc(dragData.currentPoint.x,dragData.currentPoint.y,r*1.15,0,Math.PI*2);
            ctx.fillStyle=color;
            ctx.globalAlpha=0.6;
            ctx.fill();
            ctx.globalAlpha=1;
            ctx.strokeStyle='#fff';
            ctx.lineWidth=1/viewScale;
            ctx.stroke();
        }
    }

    function drawResizeIndicator(){
        if(!selectedEdge)return;
        const fig=figures[selectedEdge.figureIndex],edge=fig.edges[selectedEdge.edgeIndex];
        const a=fig.vertices[edge.start],b=fig.vertices[edge.end],r=2.5/viewScale;
        const moveB=Math.hypot(selectedEdge.clickX-b.x,selectedEdge.clickY-b.y)<Math.hypot(selectedEdge.clickX-a.x,selectedEdge.clickY-a.y);
        const mv=moveB?b:a,fx=moveB?a:b;
        ctx.beginPath();
        ctx.arc(fx.x,fx.y,r,0,Math.PI*2);
        ctx.fillStyle=_dk('#17702f','#b6f2c4');
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mv.x,mv.y,r,0,Math.PI*2);
        ctx.fillStyle=_dk('#b71c1c','#ffb3ad');
        ctx.fill();
        document.getElementById('resizeIndicator').textContent='';
    }

    // Etiqueta de la suma total de las aristas seleccionadas en modo cambiar longitud (multi-selección)
    function drawResizeSumLabel(totalPx){
        let sx=0, sy=0, n=0;
        resizeEdges.forEach(re=>{
            const fig=figures[re.figureIndex];
            if(!fig) return;
            const edge=fig.edges[re.edgeIndex];
            const {mx,my}=edgeMidAndNormal(fig, edge);
            sx+=mx; sy+=my; n++;
        });
        if(n===0) return;
        const cx=sx/n, cy=sy/n;
        const text='Total: '+pxToCm(totalPx).toFixed(1)+' cm';
        ctx.save();
        ctx.font=getMeasureFontSize()+'px sans-serif';
        ctx.fillStyle=getMeasureTextColor();
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.globalAlpha=0.9;
        ctx.fillText(text, cx, cy - 18/viewScale);
        ctx.restore();
    }
