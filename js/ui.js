// PocketCAD - módulo: ui
// Generado a partir de la división del archivo monolítico original.

    function getToolbarHeight() {
        return document.querySelector('.toolbar').getBoundingClientRect().bottom;
    }

    function getSnapThreshold() { return SNAP_THR_PX / viewScale; }

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width  = window.innerWidth  * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width  = window.innerWidth  + 'px';
        canvas.style.height = window.innerHeight + 'px';
        positionTopBar();
        redrawAll();
    }

    function positionTopBar() {
        document.getElementById('topBar').style.top = (getToolbarHeight() + 4) + 'px';
    }

    function panelGap() { return window.innerWidth <= 700 ? 1 : 6; }   // en celular los paneles casi pegados a la barra
    function showPanel(id) {
        const el = document.getElementById(id);
        el.dataset.base = '1';
        el.style.display = 'flex';
        el.style.top  = (getToolbarHeight() + panelGap()) + 'px';
        el.style.left = 'var(--gut)';
    }

    function hidePanel(id) {
        document.getElementById(id).style.display = 'none';
        if (id === 'vertexInputs') {
            selectedVertex = null;
            vertexFijarActive = false;
            document.getElementById('vertexLockBtn').classList.remove('on');
            document.getElementById('vertexHardBtn').classList.remove('on');
            document.getElementById('vertexCoordInputs').style.display = 'none';
        }
        if (id === 'resizeInputs') {
            selectedEdge = null;
            resizeEdges = [];
            resizeStretchMode = false;
            document.getElementById('resizeValue').disabled = false;
            document.getElementById('resizeIndicator').textContent = '';
            document.getElementById('resizeStretchBtn').style.display = 'none';
            document.getElementById('resizeStretchBtn').classList.remove('on');
        }
        if (id === 'offsetInputs') { selectedEdge = null; }
        redrawAll();
    }

    function toggleLineGuide(){
        lineGuideActive = !lineGuideActive;
        lineGuideEdges = [];
        lineStartPoint = null; dragData = null;
        document.getElementById('lineGuideBtn').classList.toggle('on', lineGuideActive);
        document.getElementById('lineGuideButtons').style.display = lineGuideActive ? 'inline-flex' : 'none';
        showActiveLabel(lineStretchMode ? 'Estirar: toca una línea y arrastra un extremo' : lineGuideActive ? 'Línea paralela: toca lados, pon cm, ✓' : (MODE_LABELS[mode] || mode));
        redrawAll();
    }

    function toggleRotatePivotMode(){
        if (!rotatePivotMode && rotateBaseMode) toggleRotateBaseMode();
        if (!rotatePivotMode && rotateAlignMode) toggleRotateAlignMode();
        rotatePivotMode = !rotatePivotMode;
        if (!rotatePivotMode) rotatePivot = null;
        const _pb = document.getElementById('rotatePivotBtn'); if (_pb) _pb.classList.toggle('on', rotatePivotMode);
        redrawAll();
    }


    function toggleVertexFijar(){
        vertexFijarActive = !vertexFijarActive;
        document.getElementById('vertexLockBtn').classList.toggle('on', vertexFijarActive);
        document.getElementById('vertexCoordInputs').style.display = vertexFijarActive ? 'flex' : 'none';
    }

    // Agregar/Eliminar vértice: subfunciones temporales dentro de "Editar vértice",
    // mutuamente excluyentes entre sí (y con el arrastre normal de vértice).
    function toggleVertexAdd(){
        if (joinActive) joinReset();
        vertexAddActive = !vertexAddActive;
        if (vertexAddActive) { vertexDelActive=false; document.getElementById('vertexDelBtn').classList.remove('on'); if (typeof vertexCurveReset==='function') vertexCurveReset(); }
        document.getElementById('vertexAddBtn').classList.toggle('on', vertexAddActive);
        document.getElementById('vertexAddButtons').style.display = vertexAddActive ? 'inline-flex' : 'none';
        redrawAll();
    }

    function toggleVertexDel(){
        if (joinActive) joinReset();
        vertexDelActive = !vertexDelActive;
        if (vertexDelActive && typeof vertexCurveReset==='function') vertexCurveReset();
        if (vertexDelActive) { vertexAddActive=false; document.getElementById('vertexAddBtn').classList.remove('on'); document.getElementById('vertexAddButtons').style.display='none'; }
        document.getElementById('vertexDelBtn').classList.toggle('on', vertexDelActive);
        redrawAll();
    }

    function toggleResizeChainMode(){
        resizeChainMode = !resizeChainMode;
        document.getElementById('resizeChainBtn').classList.toggle('on', !resizeChainMode);   // encendido = tramos interiores
        resizeEdges = []; updateResizePanel(); redrawAll();
    }

    function toggleResizeStretchMode(){
        resizeStretchMode = !resizeStretchMode;
        document.getElementById('resizeStretchBtn').classList.toggle('on', resizeStretchMode);
    }

    // ===================== TEMA CLARO/OSCURO =====================
    function toggleTheme() {
        document.body.classList.toggle('dark');
        if (typeof syncThemeIcon==='function') syncThemeIcon();
        try { localStorage.setItem('pocketcad_theme', document.body.classList.contains('dark') ? 'dark' : 'light'); } catch(e) {}
        redrawAll();
    }

    function restoreTheme() {
        try { if (localStorage.getItem('pocketcad_theme') === 'dark') document.body.classList.add('dark'); } catch(e) {}
    }

    // ===================== MENU TRANSFORMAR (desdoblar/copiar/reflejar) =====================
    function toggleTransformGroup(e) {
        hideFileMenu();
        const menu = document.getElementById('transformMenu');
        if (menu.style.display === 'flex') { hideTransformMenu(); return; }
        if (mode==='mirror' || mode==='duplicate' || mode==='reflect') { setMode('none'); return; }
        if (mode!=='none') setMode('none');
        const btn = document.getElementById('transformToggleBtn');
        menu.style.top = (getToolbarHeight() + panelGap()) + 'px';
        menu.style.left = 'var(--gut)';
        menu.style.display = 'flex';
        btn.classList.add('on');
        showActiveLabel('Desdoblar / Copiar / Reflejar');
        if (e) e.stopPropagation();
        setTimeout(() => document.addEventListener('click', hideTransformMenuOutside), 0);
    }

    function hideTransformMenu() {
        document.getElementById('transformMenu').style.display = 'none';
        if (mode!=='mirror' && mode!=='duplicate' && mode!=='reflect') {
            hideActiveLabel();
            document.getElementById('transformToggleBtn').classList.remove('on');
        }
        document.removeEventListener('click', hideTransformMenuOutside);
    }

    function hideTransformMenuOutside(e) {
        const menu = document.getElementById('transformMenu');
        const btn = document.getElementById('transformToggleBtn');
        if (!menu.contains(e.target) && e.target !== btn) hideTransformMenu();
    }

    function toggleZoomButtons(e) {
        const menu = document.getElementById('zoomMenu');
        if (menu.style.display === 'flex') { hideZoomMenu(); return; }
        const btn = document.getElementById('zoomToggleBtn');
        const r = btn.getBoundingClientRect();
        menu.style.display = 'flex';
        menu.style.top = Math.max(4, r.top - menu.offsetHeight - 3) + 'px';      // abre hacia arriba (el botón está abajo)
        menu.style.left = Math.max(4, r.right - menu.offsetWidth) + 'px';
        document.getElementById('zoomToggleBtn').classList.add('on');
        if (e) e.stopPropagation();
        setTimeout(() => document.addEventListener('click', hideZoomMenuOutside), 0);
    }

    function hideZoomMenu() {
        document.getElementById('zoomMenu').style.display = 'none';
        document.getElementById('zoomToggleBtn').classList.remove('on');
        document.removeEventListener('click', hideZoomMenuOutside);
    }

    function hideZoomMenuOutside(e) {
        const menu = document.getElementById('zoomMenu');
        const btn = document.getElementById('zoomToggleBtn');
        if (!menu.contains(e.target) && e.target !== btn) hideZoomMenu();
    }

    // ===================== MENU DE ARCHIVO (exportar/importar) =====================
    function toggleFileMenu(e) {
        const menu = document.getElementById('fileMenu');
        if (menu.style.display === 'flex') { hideFileMenu(); return; }
        if (document.getElementById('transformMenu').style.display === 'flex') hideTransformMenu();
        if (mode !== 'none') setMode('none');
        menu.style.top = (getToolbarHeight() + panelGap()) + 'px';
        menu.style.left = 'var(--gut)';
        menu.style.display = 'flex';
        if (e) e.stopPropagation();
        setTimeout(() => document.addEventListener('click', hideFileMenuOutside), 0);
    }

    function hideFileMenu() {
        document.getElementById('fileMenu').style.display = 'none';
        document.removeEventListener('click', hideFileMenuOutside);
    }

    function hideFileMenuOutside(e) {
        const menu = document.getElementById('fileMenu');
        const btn = document.getElementById('fileBtn');
        if (!menu.contains(e.target) && e.target !== btn) hideFileMenu();
    }

    function showModal({ title, body, textarea, buttons, editable = false, nameInputDefault, nameLabel } = {}) {
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        const box = document.createElement('div');
        box.className = 'modal-box';
        const t = document.createElement('div');
        t.className = 'modal-title'; t.textContent = title; box.appendChild(t);
        if (body) { const p = document.createElement('div'); p.textContent = body; box.appendChild(p); }
        let nameEl = null;
        if (nameInputDefault !== undefined) {
            const nameRow = document.createElement('div');
            nameRow.style.display = 'flex'; nameRow.style.gap = '6px'; nameRow.style.alignItems = 'center';
            const lbl = document.createElement('span'); lbl.textContent = (nameLabel || 'Nombre') + ':'; lbl.style.fontSize = '13px';
            nameEl = document.createElement('input');
            nameEl.type = 'text'; nameEl.value = nameInputDefault;
            nameEl.style.flex = '1'; nameEl.style.fontSize = '13px'; nameEl.style.padding = '5px';
            nameEl.style.background = 'var(--input-bg)'; nameEl.style.border = '1px solid var(--input-border)';
            nameEl.style.color = 'var(--text)'; nameEl.style.borderRadius = '3px';
            nameRow.appendChild(lbl); nameRow.appendChild(nameEl);
            box.appendChild(nameRow);
        }
        let taEl = null;
        if (textarea !== undefined) {
            taEl = document.createElement('textarea');
            taEl.value = textarea; taEl.readOnly = !editable; box.appendChild(taEl);
        }
        const row = document.createElement('div'); row.className = 'modal-row';
        buttons.forEach(btn => {
            const b = document.createElement('button');
            b.textContent = btn.label;
            b.onclick = () => {
                document.body.removeChild(overlay);
                const val = btn.value ?? btn.label;
                resolve(nameEl ? {action: val, name: nameEl.value.trim()} : val);
            };
            row.appendChild(b);
        });
        box.appendChild(row); overlay.appendChild(box);
        overlay.addEventListener('click', e => { if(e.target===overlay){document.body.removeChild(overlay);resolve(null);} });
        document.body.appendChild(overlay);
        if (taEl) setTimeout(() => taEl.select(), 80);
    });
}

    function updateZoomIndicator() {
        if (typeof setBtnIcon==='function') setBtnIcon('zoomToggleBtn','zoom',Math.round(viewScale*100)+'%');
    }

    function resetView() {
        // encuadra todas las figuras dibujadas; si no hay ninguna, vista inicial
        const hasPts = figures.some(f => f.vertices && f.vertices.length);
        if (hasPts) {
            let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
            figures.forEach(f=>f.vertices.forEach(v=>{ minX=Math.min(minX,v.x); minY=Math.min(minY,v.y); maxX=Math.max(maxX,v.x); maxY=Math.max(maxY,v.y); }));
            const W=window.innerWidth, top=getToolbarHeight()+8, H=window.innerHeight-top-70;
            const fw=Math.max(maxX-minX,20), fh=Math.max(maxY-minY,20);
            viewScale=Math.min(25, Math.max(0.01, Math.min(W*0.9/fw, H/fh)));
            viewOffX=W/2-(minX+(maxX-minX)/2)*viewScale;
            viewOffY=top+H/2-(minY+(maxY-minY)/2)*viewScale;
        } else { viewScale=1; viewOffX=0; viewOffY=0; }
        updateZoomIndicator(); redrawAll();
    }

    function applyZoom(delta, cx, cy) {
        const factor = delta > 0 ? 0.9 : 1.1;
        const ns = Math.min(25, Math.max(0.01, viewScale * factor));
        viewOffX = cx - (cx - viewOffX) * (ns / viewScale);
        viewOffY = cy - (cy - viewOffY) * (ns / viewScale);
        viewScale = ns;
        updateZoomIndicator(); redrawAll();
    }

    function toggleGrainDir() {
        grainDir = grainDir==='horizontal' ? 'vertical' : 'horizontal';
        syncGrainDirBtn();
    }
    function syncGrainDirBtn(){ setBtnIcon('grainDirBtn', grainDir==='horizontal' ? 'arrowH' : 'arrowV', grainDir==='horizontal' ? 'Horiz' : 'Vert'); }

    function toggleGrainMode()  { setMode('grain'); }

    function toggleCreate()     {
        if (mode==='create') { setMode('create'); return; }
        setMode('create');
        showPanel('createInputs');
    }

    function toggleLine()       { setMode('line'); }

    // ===== Color (🎨): líneas nuevas y figuras cerradas =====
    function paintLineColorBtn() {
        const b = document.getElementById('lineColorBtn'); if (b) b.style.boxShadow = lineColor ? 'inset 0 -4px 0 ' + lineColor : '';
    }
    function toggleLineColor() {
        if (isColorPickerOpen()) { closeColorPicker(); document.getElementById('lineColorBtn').classList.remove('on'); return; }
        document.getElementById('lineColorBtn').classList.add('on');
        openColorPicker({initial: lineColor || (document.body.classList.contains('dark') ? '#b3dcff' : '#2c5f8a'), anchorId:'lineInputs',
            onApply: hex => { lineColor = hex; paintLineColorBtn(); closeColorPicker(); document.getElementById('lineColorBtn').classList.remove('on'); },
            onReset: () => { lineColor = null; paintLineColorBtn(); document.getElementById('lineColorBtn').classList.remove('on'); }});
    }
    function toggleFigColor() {
        colorToolActive = !colorToolActive; colorToolFig = -1; closeColorPicker();
        document.getElementById('createColorBtn').classList.toggle('on', colorToolActive);
        showActiveLabel(colorToolActive ? 'Color: toca una figura cerrada' : (MODE_LABELS[mode]||''));
        redrawAll();
    }
    function figColorTap(wx, wy) {
        const fi = findClickedFigure(wx, wy);
        if (fi < 0 || !figures[fi].closed) return;
        colorToolFig = fi;
        const f = figures[fi];
        const group = () => f.talla ? figures.filter(g => g.closed && g.talla && String(g.talla).trim().toUpperCase() === String(f.talla).trim().toUpperCase()) : [f];
        openColorPicker({initial: getFigureColor(f), anchorId:'createInputs',
            onApply: hex => { saveState(); group().forEach(g => g.userColor = hex); redrawAll(); },
            onReset: () => { saveState(); group().forEach(g => { delete g.userColor; }); redrawAll(); }});
        redrawAll();
    }

    // ===== Dibujar línea: línea por medida (input + ↕/↔ + ✓) y Estirar =====
    function toggleLineLenDir() {
        lineLenVertical = !lineLenVertical;
        document.getElementById('lineLenDirBtn').textContent = lineLenVertical ? '↕' : '↔';
        redrawAll();
    }
    function applyLineLength() {
        const v = parseFloat(String(document.getElementById('lineLenValue').value).replace(',','.'));
        if (isNaN(v) || v === 0) { showModal({title:'Valor inválido', body:'Ingresa la medida de la línea en cm.', buttons:[{label:'OK'}]}); return; }
        const r = canvas.getBoundingClientRect();
        const c = screenToWorld(r.width/2, r.height/2);
        const s = lineAnchor ? {x:lineAnchor.x, y:lineAnchor.y} : {x:c.x, y:c.y};
        const L = v*PX_PER_CM;
        const e = lineLenVertical ? {x:s.x, y:s.y - L} : {x:s.x + L, y:s.y};   // + = arriba / derecha
        saveState();
        { const nl = createLine(s, e); if (lineColor) nl.userColor = lineColor; figures.push(nl); }
        lineAnchor = {x:e.x, y:e.y};            // la siguiente línea sigue desde el final
        redrawAll();
    }
    function toggleLineStretch() {
        lineStretchMode = !lineStretchMode;
        lineStretchSel = null;
        if (lineStretchMode && lineGuideActive) toggleLineGuide();
        document.getElementById('lineStretchBtn').classList.toggle('on', lineStretchMode);
        redrawAll();
    }
    // Inicia el arrastre de estirado de la arista se (cerca de uno de sus extremos). Devuelve true si lo inició.
    function startStretchDrag(se, wx, wy) {
        const fig=figures[se.figureIndex];
        const edge=fig.edges[se.edgeIndex];
        const a=fig.vertices[edge.start], b=fig.vertices[edge.end];
        const dA=Math.hypot(wx-a.x,wy-a.y), dB=Math.hypot(wx-b.x,wy-b.y);
        const thr=20/viewScale;
        if(!(Math.min(dA,dB)<thr && !fig.locked)) return false;
        const moveVi = dA<dB ? edge.start : edge.end;
        const anchorVi = dA<dB ? edge.end : edge.start;
        const anchor = fig.vertices[anchorVi];
        const origV = fig.vertices[moveVi];
        const ddx=origV.x-anchor.x, ddy=origV.y-anchor.y;
        const len=Math.hypot(ddx,ddy)||1;
        const touching = [];
        fig.edges.forEach(e=>{
            if(e.start!==moveVi && e.end!==moveVi) return;
            const eAnchorVi = e.start===moveVi ? e.end : e.start;
            const eAnchor = fig.vertices[eAnchorVi];
            touching.push({ref:e, anchor:{x:eAnchor.x,y:eAnchor.y}, controlX:e.controlX, controlY:e.controlY, control2X:e.control2X, control2Y:e.control2Y});
        });
        saveState();
        dragData={type:'resizeStretch', figureIndex:se.figureIndex, vertexIndex:moveVi,
            origVertex:{x:origV.x,y:origV.y},
            stretchAnchor:{x:anchor.x,y:anchor.y}, stretchDir:{x:ddx/len,y:ddy/len},
            touching};
        redrawAll();
        return true;
    }

    // ✋ puede convivir con Editar vértices, Unir/Crear figura (Coser, Eje) y Rotar (Compás):
    // en esos modos solo enciende/apaga el arrastre de piezas, sin cambiar de modo.
    const MOVE_ASSIST_MODES = ['vertex', 'closeShape', 'rotate'];
    function toggleMove() {
        if (MOVE_ASSIST_MODES.includes(mode)) {
            moveAssistOn = !moveAssistOn;
            moveDisabledByUser = !moveAssistOn;
            document.getElementById('moveBtn').classList.toggle('on', moveAssistOn);
            showActiveLabel((MODE_LABELS[mode] || mode) + (moveAssistOn ? '  +  mover piezas' : ''));
            redrawAll();
            return;
        }
        setMode('move');
    }

    // Curva→Recta como temporal dentro de Curva
    let curveStraightenActive = false;
    function curveStraightenOff() {
        curveStraightenActive = false;
        const b = document.getElementById('curveStraightenBtn'); if (b) b.classList.remove('on');
    }
    function toggleCurveStraighten() {
        if (!curveStraightenActive) {
            if (joinActive) joinReset();
            if (curveMultiActive) toggleCurveMulti();
            if (curveDrawActive) endCurveDraw();
        }
        curveStraightenActive = !curveStraightenActive;
        document.getElementById('curveStraightenBtn').classList.toggle('on', curveStraightenActive);
        showActiveLabel(curveStraightenActive ? 'Curva → Recta: toca una curva' : (MODE_LABELS[mode] || mode));
        redrawAll();
    }
    function straightenTap(wx, wy) {
        const ne = findNearestEdge(wx, wy);
        if (ne) { const edge = figures[ne.figureIndex].edges[ne.edgeIndex];
            if (edge.curved && !figures[ne.figureIndex].locked) { saveState(); edge.curved=false; edge.cubic=false; edge.controlX=null; edge.controlY=null; edge.control2X=null; edge.control2Y=null; redrawAll(); } }
    }

    function toggleDelete()     { setMode('delete'); }

    function toggleLock()       { setMode('lock'); }

 
    function toggleMirror()     { setMode('mirror'); }

    function toggleDivideMid() {
        divideMidpoint = !divideMidpoint;
        document.getElementById('divideMidBtn').classList.toggle('on', divideMidpoint);
    }

    function toggleResize()     { setMode('resize'); }

    function toggleEdgeMove()   { setMode(mode==='edgeMove' ? 'move' : 'edgeMove'); }

    function toggleDart()       { setMode('dart'); }

    function toggleRotate()     {
        if (mode==='rotate') { setMode('rotate'); return; }
        setMode('rotate');
    }

    function toggleDuplicate()  { setMode('duplicate'); }

    function toggleReflect()    { setMode('reflect'); }

    function toggleVertex() {
        if (mode==='vertex') { setMode('vertex'); hidePanel('vertexInputs'); }
        else { setMode('vertex'); }
    }

function toggleSnap() {
    snapEnabled = !snapEnabled;
    document.getElementById('snapBtn').classList.toggle('on', snapEnabled);
    const edgeBtn = document.getElementById('snapEdgeBtn');
    if (snapEnabled) { const sp = document.getElementById('snapInputs'); sp.style.display='flex'; sp.style.top=(getToolbarHeight()+panelGap())+'px'; sp.style.left='var(--gut)'; sp.style.right='auto'; positionSnapPanel(); }
    else document.getElementById('snapInputs').style.display='none';
    if (!snapEnabled) { snapEdgeEnabled = false; edgeBtn.classList.remove('on'); }
    if (snapEnabled) { if (mode==='none') showActiveLabel('Snap'); else showActiveLabel(MODE_LABELS[mode] || mode); }
    else if (mode!=='none') showActiveLabel(MODE_LABELS[mode] || mode);
    else hideActiveLabel();
}

function toggleSnapEdge() {
    snapEdgeEnabled = !snapEdgeEnabled;
    document.getElementById('snapEdgeBtn').classList.toggle('on', snapEdgeEnabled);
    showActiveLabel(snapEdgeEnabled ? 'Snap a arista' : (mode==='none' ? 'Snap' : (MODE_LABELS[mode] || mode)));
}

    function toggleCut() {
        if (mode==='cut') {
            setMode('cut');
            document.getElementById('cutApplyBtn').style.display='none';
            cutLineIndices=[]; redrawAll();
        } else {
            setMode('cut');
            document.getElementById('cutApplyBtn').style.display='inline-flex';
            cutLineIndices=[];
        }
    }

    function toggleCloseShape() {
        if (mode==='closeShape') {
            setMode('closeShape');
            document.getElementById('closeApplyBtn').style.display='none';
            closeLineIndices=[]; redrawAll();
        } else {
            setMode('closeShape');
            document.getElementById('closeApplyBtn').style.display='inline-block';
            closeLineIndices=[];
        }
    }

    // Modo curva: por defecto es la curva original (arrastre de 1 punto, cuadrática).
    // Dentro del mismo modo, el panel flotante permite activar temporalmente la subfunción
    // multipunto (Catmull-Rom) con sus propios botones de agregar/quitar punto.
    function toggleCurve() {
        if (mode==='curve') { setMode('curve'); }
        else { setMode('curve'); }
    }

    function toggleCurveMulti() {
        curveStraightenOff();
        if (joinActive) joinReset();
        curveMultiActive = !curveMultiActive;
        curveActiveDrag = null; curveMultiDrag = null;
        document.getElementById('curveMultiBtn').classList.toggle('on', curveMultiActive);
        document.getElementById('curveMultiButtons').style.display = curveMultiActive ? 'flex' : 'none';
        if (curveMultiActive) {
            setCurveAddMode(); endCurveDraw();
            if (snapEnabled) { snapEnabled = false; document.getElementById('snapBtn').classList.remove('on'); }
        } else curveRemoveMode = false;
        redrawAll();
    }

    // Dibujar seguido (subfunción temporal dentro de "curve"): cada toque agrega un
    // punto nuevo a una curva que se va armando de cero (no modifica aristas
    // existentes, como sí hacen la curva original y la multipunto). Con snap, igual
    // que las rectas. Tocar el botón de nuevo cierra la curva actual; el próximo
    // toque en el lienzo empieza una curva nueva.
    function toggleCurveDraw() {
        curveStraightenOff();
        if (joinActive) joinReset();
        if (curveDrawActive) { endCurveDraw(); redrawAll(); return; }
        curveMultiActive = false; curveRemoveMode = false;
        document.getElementById('curveMultiBtn').classList.remove('on');
        document.getElementById('curveMultiButtons').style.display = 'none';
        curveDrawActive = true;
        document.getElementById('curveDrawBtn').classList.add('on');
        redrawAll();
    }

    function endCurveDraw() {
        curveDrawActive = false;
        curveDrawPoints = [];
        curveDrawFigureIndex = null;
        if (dragData && (dragData.type==='curveDraw' || dragData.type==='curveDrawMove')) dragData = null;
        document.getElementById('curveDrawBtn').classList.remove('on');
    }

    function setCurveAddMode() {
        curveRemoveMode = false;
        document.getElementById('curveAddBtn').classList.add('on');
        document.getElementById('curveDelBtn').classList.remove('on');
    }

    function setCurveRemoveMode() {
        curveRemoveMode = true;
        document.getElementById('curveDelBtn').classList.add('on');
        document.getElementById('curveAddBtn').classList.remove('on');
    }

    // Descripción corta del modo: arriba a la derecha; solo baja si un panel temporal (Vértices, Pinza…) la tapa
    const LABEL_PANELS = ['snapInputs','cutInputs','deleteInputs','moveInputs','vertexInputs','closeAxisInputs','resizeInputs','offsetInputs','rotatePanel','dartInputs','bgPanel','curveInputs','lineInputs','createInputs'];
    // Snap a arista: queda a la derecha de los demás botones temporales de la fila, un poco separado
    const SNAP_AVOID = LABEL_PANELS.concat(['fileMenu','transformMenu']);
    function positionSnapPanel(){
        const sp = document.getElementById('snapInputs');
        if (!sp || sp.style.display==='none') return;
        const top = getToolbarHeight() + panelGap();
        const gut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut')) || 4;
        let maxR = 0, maxB = 0;
        SNAP_AVOID.forEach(id=>{
            if (id==='snapInputs') return;
            const p = document.getElementById(id);
            if (!p || p.style.display==='none' || !p.getClientRects().length) return;
            p.querySelectorAll('button,input,.lbl').forEach(c=>{
                if (!c.getClientRects().length) return;
                const r = c.getBoundingClientRect();
                if (r.top < top + 30) maxR = Math.max(maxR, r.right);
                maxB = Math.max(maxB, r.bottom);
            });
        });
        sp.style.right = 'auto'; sp.style.top = top + 'px';
        const w = sp.getBoundingClientRect().width;
        if (maxR && maxR + 14 + w > window.innerWidth - 6) { sp.style.left = 'var(--gut)'; sp.style.top = (maxB + 3) + 'px'; }
        else sp.style.left = maxR ? (maxR + 14) + 'px' : 'var(--gut)';
    }
    function positionActiveLabel(){
        const el = document.getElementById('activeModeLabel');
        positionSnapPanel();
        if (!el || el.style.display==='none') return;
        el.style.bottom = 'auto';
        const top0 = getToolbarHeight() + 4;
        // elementos reales de los paneles (botones, campos, rótulos): el panel en sí es transparente
        const items = [];
        LABEL_PANELS.forEach(id=>{
            const p = document.getElementById(id);
            if (!p || p.style.display==='none' || !p.getClientRects().length) return;
            p.querySelectorAll('button,input,.lbl').forEach(c=>{ if (c.getClientRects().length) items.push(c.getBoundingClientRect()); });
        });
        // si Snap a arista está abierto (derecha), la descripción va a su izquierda, en la misma fila
        el.style.setProperty('right', 'calc(var(--gut) + 8px)', 'important');
        el.style.left = 'auto';
        // Se busca el primer hueco: junto a los botones (a su derecha) o debajo, sin pasar de 2–3 líneas
        el.style.left = 'auto'; el.style.maxWidth = 'none';
        const rightEdge = el.getBoundingClientRect().right, leftMin = 6;
        const cands = [top0];
        items.forEach(r => { cands.push(r.top, r.bottom + 3); });
        const tops = Array.from(new Set(cands.map(v => Math.round(v)))).filter(v => v >= top0 - 1).sort((a, b) => a - b);
        const lineH = 16;
        function fit(t) {
            let W = rightEdge - leftMin, h = 0;
            for (let k = 0; k < 5; k++) {
                el.style.top = t + 'px'; el.style.maxWidth = Math.max(60, W) + 'px';
                h = el.getBoundingClientRect().height;
                let maxR = -1;
                items.forEach(r => { if (r.bottom > t && r.top < t + h && r.right < rightEdge) maxR = Math.max(maxR, r.right); });
                const nW = maxR < 0 ? rightEdge - leftMin : rightEdge - maxR - 6;
                if (Math.abs(nW - W) < 1) { W = nW; break; }
                W = nW;
            }
            el.style.maxWidth = Math.max(60, W) + 'px';
            h = el.getBoundingClientRect().height;
            return {t, W, lines: Math.round((h - 4) / lineH)};
        }
        // se elige el hueco que deja la descripción más arriba y con menos líneas (aprovecha cualquier espacio libre)
        let best = null, bestScore = Infinity;
        for (const t of tops) {
            const f = fit(t);
            if (f.W < 60) continue;
            const score = (t + f.lines * lineH) + (f.lines > 2 ? 1000 : 0);
            if (score < bestScore - 0.5) { bestScore = score; best = f; }
        }
        if (!best || best.lines > 2) {
            // no cabe en 2 líneas junto a los botones: va abajo, encima del logo
            el.style.top = 'auto';
            el.style.setProperty('right', 'auto', 'important');
            el.style.left = 'calc(var(--gut) + 6px)';
            el.style.bottom = 'calc(max(6px, env(safe-area-inset-bottom)) + 52px)';
            el.style.maxWidth = 'calc(100vw - 2 * var(--gut) - 16px)';
            return;
        }
        fit(best.t);
    }
    function showActiveLabel(text){
        const el = document.getElementById('activeModeLabel');
        el.textContent = text;
        el.style.top = (getToolbarHeight() + 4) + 'px';
        el.style.display = 'block';
        positionActiveLabel();
    }
    (function(){
        let raf = 0;
        const again = () => { if (raf) return; raf = requestAnimationFrame(()=>{ raf = 0; positionSnapPanel(); const el=document.getElementById('activeModeLabel'); if (el && el.style.display!=='none') { positionActiveLabel(); } }); };
        window.addEventListener('load', () => {
            SNAP_AVOID.forEach(id=>{
                if (id==='snapInputs') return;
                const p = document.getElementById(id); if (p) new MutationObserver(again).observe(p, {subtree:true, attributes:true, attributeFilter:['style','class']});
            });
            window.addEventListener('resize', again);
        });
    })();

    // Si la barra cambia de alto después de abrir un panel (al cargar los íconos, rotar el celular…), los paneles
    // y la descripción se vuelven a acomodar para que queden en la primera fila, pegados a la barra.
    function relayoutPanels(){
        const top = getToolbarHeight() + panelGap();
        LABEL_PANELS.forEach(id=>{
            const p = document.getElementById(id);
            if (!p || id==='snapInputs' || p.style.display==='none' || p.dataset.base !== '1') return;
            p.style.top = top + 'px';
        });
        positionActiveLabel();
    }
    window.addEventListener('load', () => { [0, 150, 600].forEach(ms => setTimeout(relayoutPanels, ms)); });
    window.addEventListener('resize', () => setTimeout(relayoutPanels, 50));
    window.addEventListener('orientationchange', () => setTimeout(relayoutPanels, 200));

    function hideActiveLabel(){
        document.getElementById('activeModeLabel').style.display = 'none';
    }

    function setMode(newMode) {
        const prev = mode;
        hideFileMenu();
        ALL_MODES.forEach(m => {
            const btn = document.getElementById(m+'Btn');
            if (btn) btn.classList.remove('on');
        });
        document.getElementById('transformToggleBtn').classList.remove('on');
        if (prev==='move' && newMode!=='edgeMove')     { hidePanel('moveInputs'); moveScaleReset(); }
        if (prev==='move' && newMode==='edgeMove')     { moveScaleReset(); }
        if (prev==='edgeMove' && newMode!=='move')     { hidePanel('moveInputs'); }
        if (prev==='resize')     { hidePanel('resizeInputs'); resizeChainMode = true; document.getElementById('resizeChainBtn').classList.remove('on'); }
        if (prev==='vertex' || prev==='curve') joinReset();
        if (prev==='vertex') {
            hidePanel('vertexInputs');
            vertexAddActive=false; vertexDelActive=false; divideMidpoint=false; vertexCurveReset();
            document.getElementById('vertexAddBtn').classList.remove('on');
            document.getElementById('vertexAddButtons').style.display='none';
            document.getElementById('divideMidBtn').classList.remove('on');
            document.getElementById('vertexDelBtn').classList.remove('on');
        }
        if (prev==='costura' || prev==='tallas') {
            if (typeof stitchReset==='function') stitchReset();
            hidePanel('offsetInputs'); offsetEdges=[]; offsetVertexAxis={}; offsetVertexDelta={}; offsetEdgeDist={};
            if (typeof sizeReset==='function') sizeReset();
            offsetDirMode=false; offsetArmedAxis=null; offsetDistMode=false; offsetDistAvgArmed=false;
            tallasCoordActive=false; selectedVertex=null;
            discardOffsetRef();
            document.getElementById('offsetDirBtn').classList.remove('on');
            document.getElementById('offsetDistBtn').classList.remove('on');
            document.getElementById('offsetDistButtons').style.display='none';
            document.getElementById('offsetDistAvgBtn').classList.remove('on');
            document.getElementById('offsetAxisButtons').style.display='none';
            document.getElementById('offsetAxisXBtn').classList.remove('on');
            document.getElementById('offsetAxisYBtn').classList.remove('on');
            document.getElementById('offsetTiltValue').value='';
            document.getElementById('offsetTallaCounts').style.display='none';
            document.getElementById('tallasCoordBtn').classList.remove('on');
            document.getElementById('tallasCoordInputs').style.display='none';
        }
        if (prev==='cut')        { document.getElementById('cutApplyBtn').style.display='none'; hidePanel('cutInputs'); cutLineIndices=[]; }
        if (prev==='closeShape') { document.getElementById('closeApplyBtn').style.display='none'; closeLineIndices=[]; hidePanel('closeAxisInputs'); closeAxisReset(); seamResetUI(); }
        if (prev==='line')       {
            lineStartPoint = null; lineAnchor = null; lineStretchMode = false; lineStretchSel = null; closeColorPicker(); document.getElementById('lineColorBtn').classList.remove('on');
            document.getElementById('lineStretchBtn').classList.remove('on');
            hidePanel('lineInputs');
            lineGuideActive = false; lineGuideEdges = []; lineGuideFlip = false;
            document.getElementById('lineGuideBtn').classList.remove('on');
            document.getElementById('lineGuideFlipBtn').classList.remove('on');
            document.getElementById('lineGuideButtons').style.display = 'none';
        }
        if (prev==='curve')      { curveStraightenOff(); curveActiveDrag = null; curveMultiDrag = null; curveMultiActive = false; curveRemoveMode = false;
            hidePanel('curveInputs');
            document.getElementById('curveMultiBtn').classList.remove('on');
            document.getElementById('curveMultiButtons').style.display='none';
            document.getElementById('curveAddBtn').classList.remove('on');
            document.getElementById('curveDelBtn').classList.remove('on');
            endCurveDraw(); }
        if (prev==='create')     {
            hidePanel('createInputs');
            colorToolActive = false; colorToolFig = -1; closeColorPicker(); document.getElementById('createColorBtn').classList.remove('on');
            document.getElementById('createCircleButtons').style.display='none';
            document.getElementById('createSquareInputs').style.display='inline-flex';
            document.getElementById('createCircleBtn').classList.remove('on');
            document.getElementById('createRadio').value='';
            document.getElementById('createCircunferencia').value='';
        }
        if (prev==='rotate')     {
            rotateActiveFigure=null;
            hidePanel('rotatePanel');
            rotatePivotMode=false; rotatePivot=null;
            rotateBaseMode=false; rotateBaseEdge=null; if (typeof rotToolReset==='function') rotToolReset();
            rotateAlignMode=false; rotateAlignSrc=null;
        }
        if (prev==='bg')         { hidePanel('bgPanel'); bgResetUI(); }
        if (prev==='dart')       { hidePanel('dartInputs'); resetDartState(); }
        if (prev==='delete')     { document.getElementById('clearAllBtn').style.display='none'; hidePanel('deleteInputs'); }

        // ✋ Mover es el modo por defecto: al apagar cualquier otra función se vuelve a Mover (salvo que lo hayas apagado tú)
        if (newMode===prev && prev==='move') moveDisabledByUser = true;
        else if (newMode==='move') moveDisabledByUser = false;
        if (newMode===prev || newMode==='none') { moveAssistOn=false; mode='none'; document.getElementById('grainDirBtn').style.display='none'; hideActiveLabel(); redrawAll(); return; }

        if (prev==='move' && MOVE_ASSIST_MODES.includes(newMode)) moveAssistOn = true;   // ✋ ya estaba activo: sigue activo
        else if (!MOVE_ASSIST_MODES.includes(newMode)) moveAssistOn = false;
        mode = newMode;
        document.getElementById('grainDirBtn').style.display = newMode==='grain' ? 'inline-block' : 'none';
        const btn = document.getElementById(newMode+'Btn');
        if (btn) btn.classList.add('on');
        if (newMode==='mirror'||newMode==='duplicate'||newMode==='reflect') document.getElementById('transformToggleBtn').classList.add('on');
        showActiveLabel(MODE_LABELS[newMode] || newMode);

        selectedFigureForMeasure = null;
        selectedEdgeMoveForMeasure = null;

        if (newMode==='delete')   { showPanel('deleteInputs'); document.getElementById('clearAllBtn').style.display='inline-flex'; }
        if (newMode==='cut')        showPanel('cutInputs');
        if (newMode==='move' || newMode==='edgeMove') showPanel('moveInputs');
        if (newMode==='edgeMove' || moveAssistOn) document.getElementById('moveBtn').classList.add('on');
        if (newMode==='closeShape') showPanel('closeAxisInputs');
        if (newMode==='resize')     showPanel('resizeInputs');
        if (newMode==='vertex')     { showPanel('vertexInputs'); if (!snapEnabled) toggleSnap(); }   // Snap se enciende solo (se puede apagar a mano)
        if (newMode==='costura' || newMode==='tallas') {
            showPanel('offsetInputs');
            document.getElementById('offsetTallaCounts').style.display = (newMode==='tallas') ? 'inline-flex' : 'none';
            document.getElementById('sizeBtn').style.display = (newMode==='tallas') ? '' : 'none';
            document.getElementById('stitchBtn').style.display = (newMode==='costura') ? 'inline-block' : 'none';
            document.getElementById('offsetDistBtn').style.display = (newMode==='costura') ? 'none' : '';
            if (newMode==='costura') { offsetDistMode = false; document.getElementById('offsetDistButtons').style.display = 'none'; }
        }
        if (newMode==='rotate')   { showPanel('rotatePanel'); if (typeof rotEnter==='function') rotEnter(); }
        if (newMode==='dart')       { showPanel('dartInputs'); dartPanelSync(); }
        if (newMode==='bg')         { showPanel('bgPanel'); bgSyncUI(); }
        if (newMode==='curve')     showPanel('curveInputs');
        if (newMode==='line')      showPanel('lineInputs');
        redrawAll();
    }

function centerViewOnFigures(){
    if(figures.length===0) return;
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    figures.forEach(fig=>fig.vertices.forEach(v=>{
        minX=Math.min(minX,v.x);minY=Math.min(minY,v.y);
        maxX=Math.max(maxX,v.x);maxY=Math.max(maxY,v.y);
    }));
    const W=window.innerWidth, H=window.innerHeight-getToolbarHeight();
    const figW=maxX-minX, figH=maxY-minY;
    viewScale=Math.min(W/figW, H/figH)*0.85;
    viewOffX=W/2 - (minX+figW/2)*viewScale;
    viewOffY=getToolbarHeight() + H/2 - (minY+figH/2)*viewScale;
    updateZoomIndicator();
}
