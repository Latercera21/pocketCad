// PocketCAD - módulo: state
// Generado a partir de la división del archivo monolítico original.

    const PX_PER_CM = 96 / 2.54;

    function cmToPx(str) {
        const v = parseFloat(String(str).trim().replace(',', '.'));
        return isNaN(v) ? NaN : v * PX_PER_CM;
    }

    function pxToCm(px) { return parseFloat((px / PX_PER_CM).toFixed(2)); }

    const canvas = document.getElementById('canvas');

    const ctx    = canvas.getContext('2d');

    let figures        = [];

    let figuresHistory = [];

    let mode           = 'none';

    let dragData       = null;

    let selectedVertex = null;

    let selectedEdge   = null;

    let resizeEdges    = [];
    let resizeChainMode = true;   // true: un toque mide el lado completo entre puntos duros; false: tramo por tramo

    let snapEnabled    = false;

    let snapEdgeEnabled = false;

    
    let grainDir       = 'horizontal';

    let lineStartPoint = null;
    let lineColor = null;            // color de las líneas nuevas (null = por defecto)
    let colorToolActive = false;     // 🎨 en Crear polígono: toca una figura para cambiarle el color
    let colorToolFig = -1;
    let lineAnchor = null;           // último punto tocado en Dibujar línea: origen de la línea por medida
    let lineLenVertical = true;      // dirección de la línea por medida (↕ vertical / ↔ horizontal)
    let lineStretchMode = false;     // 📏↔ Estirar dentro de Dibujar línea
    let lineStretchSel = null;       // {figureIndex, edgeIndex} de la línea elegida para estirar

    // --- Estado de "guía paralela" (subfunción temporal dentro de "Crear línea") ---
    let lineGuideActive = false;
    let lineGuideEdges = [];
    let lineGuideFlip = false;

    let offsetEdges = [];

    let selectedFigureForMeasure = null;

   
    let selectedEdgeMoveForMeasure = null;

 
    let rotateActiveFigure = null;

    let rotateStartAngle = 0;

    // --- Pivote de rotación (subfunción temporal dentro de "Rotar") ---
    // Permite rotar una figura alrededor de un vértice elegido (en vez del
    // centro), y "pegar" ese vértice al de otra figura antes de rotar —
    // primer paso hacia transformación de pinzas.
    let rotatePivotMode = false;
    let rotatePivot = null; // {figureIndex, vertexIndex}
    let rotateAlignMode = false, rotateAlignSrc = null; // 📐 Alinear: {fi, ei, pivot:{x,y}}
    let rotateBaseMode = false;  // elegir un lado como "base" para pararlo en X o en Y
    let rotateBaseEdge = null;   // {fi, ei}

    // --- Pinzas (dart): crear y transformar ---
    let dartBend = 0;             // flecha (px) de la línea de corte curvada al transformar pinza
    let dartHandle = null;        // {x,y} punto arrastrable de la línea de corte
    let dartLast = null;          // {apex,D} último cálculo (para el arrastre)
    let dartXformActive = true;  // subfunción temporal "Transformar pinza"
    let dartHover = null;         // {x,y} punto del contorno donde se previsualiza/crea la pinza
    let dartApexSel = null;       // {fi,vi} punta de la pinza elegida para transformar
    let dartDest = null;          // {x,y} destino (se proyecta al contorno)
    let dartFlip = false;         // qué lado del contorno se gira al transformar

    // --- Escalar por arrastre (subfunción temporal dentro de "Mover") ---
    let moveScaleActive = false;
    let moveScaleAuto = false;     // true si ⤡ Escalar se activó solo por el cuadro de arrastre (se apaga al tocar el vacío)
    let moveScaleSel = [];   // referencias a las figuras seleccionadas

    // --- Eje de simetría para tizada tubular (subfunción temporal dentro de "Unir / Crear figura") ---
    let closeAxisActive = false;
    let closeAxisPending = null;   // {fi, ei} lado recto elegido, a la espera de ✓

    // --- Autoguardado: IndexedDB (principal, sin límite de 5 MB, copias recientes) + localStorage (respaldo) ---
    // Formato del guardado: {version, savedAt, figures, grainDir}. Los guardados viejos (sin version) se aceptan.
    const AUTOSAVE_KEY = 'pocketcad_autosave';
    const AUTOSAVE_VERSION = 1;
    const AS_DB = 'pocketcad_autosave_db', AS_STORE = 'saves';
    const AS_HIST_EVERY = 5 * 60 * 1000;   // una copia de historial cada 5 min como máximo
    const AS_HIST_KEEP = 5;                // cuántas copias de historial se conservan
    let autoSaveTimer = null;
    let autoSaveDirty = false;             // el usuario ya cambió algo en esta sesión (saveState/deshacer/rehacer)
    let autoSaveReady = false;             // ya se revisó IndexedDB al abrir; antes no se guarda (evita pisar el guardado)
    let autoSaveLastHist = 0;

    function asOpen() {
        return new Promise((res, rej) => {
            if (typeof indexedDB === 'undefined') return rej(new Error('sin IndexedDB'));
            const r = indexedDB.open(AS_DB, 1);
            r.onupgradeneeded = () => r.result.createObjectStore(AS_STORE);
            r.onsuccess = () => res(r.result);
            r.onerror = () => rej(r.error);
        });
    }
    function asReq(store, mode, fn) {
        return asOpen().then(db => new Promise((res, rej) => {
            const tx = db.transaction(AS_STORE, mode);
            const out = fn(tx.objectStore(AS_STORE));
            tx.oncomplete = () => { db.close(); res(out && out.result); };
            tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
        }));
    }

    function autoSavePayload() {
        return {version: AUTOSAVE_VERSION, savedAt: Date.now(), figures, grainDir};
    }

    function autoSaveNow() {
        if (!autoSaveReady) { autoSaveTimer = setTimeout(autoSaveNow, 400); return; }
        const p = autoSavePayload();
        try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(p)); } catch(e) {}
        asOpen().then(db => {
            const tx = db.transaction(AS_STORE, 'readwrite');
            const st = tx.objectStore(AS_STORE);
            st.put(p, 'current');
            if (p.savedAt - autoSaveLastHist >= AS_HIST_EVERY) {
                autoSaveLastHist = p.savedAt;
                st.put(p, 'h' + p.savedAt);
                const kr = st.getAllKeys();
                kr.onsuccess = () => {
                    const hs = kr.result.filter(k => typeof k === 'string' && k[0] === 'h').sort();
                    hs.slice(0, Math.max(0, hs.length - AS_HIST_KEEP)).forEach(k => st.delete(k));
                };
            }
            tx.oncomplete = tx.onerror = tx.onabort = () => db.close();
        }).catch(() => {});
    }

    function autoSaveDebounced() {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = setTimeout(autoSaveNow, 800);
    }

    function applyAutoSave(data) {
        if (!data || !data.figures || !data.figures.length) return false;
        figures = data.figures;
        if (data.grainDir) { grainDir = data.grainDir; syncGrainDirBtn(); }
        centerViewOnFigures();
        return true;
    }

    function restoreAutoSave() {
        let localTime = 0;
        try {
            const raw = localStorage.getItem(AUTOSAVE_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                localTime = data.savedAt || 0;
                applyAutoSave(data);
            }
        } catch(e) {}
        // Luego se mira IndexedDB: si tiene algo más nuevo y el usuario aún no tocó nada, se usa eso.
        asReq(AS_STORE, 'readonly', st => st.get('current')).then(data => {
            if (!data || autoSaveDirty) return;
            if ((data.savedAt || 0) > localTime) {
                if (applyAutoSave(data)) { try { redrawAll(); } catch(e) {} }
            }
        }).catch(() => {}).then(() => { autoSaveReady = true; });
    }

    // Copias recientes de respaldo (consola: pcBackups() lista, pcRestoreBackup(clave) recupera).
    window.pcBackups = function () {
        return asReq(AS_STORE, 'readonly', st => st.getAllKeys()).then(ks => (ks || []).filter(k => k[0] === 'h').sort().reverse());
    };
    window.pcRestoreBackup = function (key) {
        return asReq(AS_STORE, 'readonly', st => st.get(key)).then(d => {
            if (!applyAutoSave(d)) return false;
            saveState(); redrawAll(); autoSaveDebounced(); return true;
        });
    };

    // --- Estado de corte ---
    let cutLineIndices = [];

 

    // --- Estado de cerrar figura ---
    let closeLineIndices = [];

 

    // --- Estado de curva original (arrastre de 1 punto, cuadrática) ---
    let curveActiveDrag = null;
    // --- Estado de curva multipunto (Catmull-Rom centrípeta) — subfunción temporal dentro de "curve" ---
    let curveMultiActive = false;
    let curveMultiDrag = null;
    let curveRemoveMode = false;
    // --- Estado de "dibujar seguido" (curva nueva a puntazos) — subfunción temporal dentro de "curve" ---
    let curveDrawActive = false;
    let curveDrawPoints = [];
    let curveDrawFigureIndex = null;

 

    let viewScale = 0.2, viewOffX = 0, viewOffY = 0;

    let isPanning = false, panStart = {x:0,y:0};

    let pinchStartDist = null, pinchStartScale = 1, pinchLastCx = null, pinchLastCy = null;

    let isTouchDevice = false, lastTouchTime = 0;

    const SNAP_THR_PX = 15;

    let vertexFijarActive = false;
    // Unir (pegar un punto sobre otro a mano): subfunción temporal de Editar vértice y de Curvas
    let joinActive = false, joinSrc = null, joinDst = null;   // joinSrc/joinDst = {fi,vi}
    let vertexAddActive = false;
    let moveDisabledByUser = false;   // el usuario apagó ✋ a propósito: no se reactiva solo
    let moveAssistOn = false;        // ✋ activo a la vez que Editar vértices / Coser / Eje / Compás
    let vertexDelActive = false;
    let vertexCurveActive = false;   // ⌒pt: convertir un vértice en punto de curva

    let resizeStretchMode = false;

    let offsetDirMode = false;

    let offsetArmedAxis = null;

    let offsetVertexAxis = {};
    // 📍 XY dentro de Tallas: key fi+'_'+vi -> {x,y} en px = cuánto se corre ESE vértice en cada talla (ΔX/ΔY en cm por talla).
    // Sirve para dar distinta medida a cada vértice de un mismo lado: entra en el cálculo de las tallas (vista previa y ✓).
    let offsetVertexDelta = {};

    let offsetDistMode = false;

    let offsetEdgeDist = {};

 // key: fi+'_'+edgeIndex -> número en px propio de ese segmento, o 'avg' (promedio con vecinos)
    let offsetDistAvgArmed = false;

    let offsetRefIndex = null;
    let tallasCoordActive = false;

    // Opcional: espaciar los puntos internos de cada cadena por interpolación
    // lineal entre sus dos extremos, en vez de dejarlos donde los deja el
    // offset/empalme normal de cada uno. Apagado por defecto.
    let offsetFitCubic = true;             // desfase real de curvas cúbicas (false = traslado simple de controles, método viejo)
    let interiorProportionalMode = true;   // proporcional por defecto (ya no hay botón)

    let figuresRedo = [];
    function saveState() {
        autoSaveDirty = true;
        figuresRedo = [];
        figuresHistory.push(JSON.parse(JSON.stringify(figures)));
        if (figuresHistory.length > 20) figuresHistory.shift();
    }

    function undoAction() {
        if (figuresHistory.length > 0) { autoSaveDirty = true; figuresRedo.push(JSON.parse(JSON.stringify(figures))); figures = figuresHistory.pop(); redrawAll(); }
        else showModal({ title:'Deshacer', body:'No hay acciones para deshacer.', buttons:[{label:'OK'}] });
    }
    function redoAction() {
        if (figuresRedo.length > 0) { autoSaveDirty = true; figuresHistory.push(JSON.parse(JSON.stringify(figures))); figures = figuresRedo.pop(); redrawAll(); }
    }

    function clearAll() {
        showModal({
            title: '¿Eliminar todo?',
            body: 'Se eliminarán todas las figuras.',
            buttons: [{label:'Eliminar todo',value:'yes'},{label:'Cancelar',value:'no'}]
        }).then(r => { if (r==='yes') { saveState(); figures=[]; redrawAll(); } });
    }

    let divideMidpoint = false;

    const ALL_MODES = ['create','line','move','vertex','curve','straighten',
        'delete','mirror','resize','edgeMove','rotate','duplicate','reflect',
        'grain','costura','tallas','cut','closeShape','lock','dart','bg'];

    const MODE_LABELS = {
        bg:'Fondo (imagen/PDF para calcar)',
        create:'Crear polígono', line:'Dibujar línea', curve:'Curvar', move:'Mover figura',
        vertex:'Editar vértice · mover, agregar, quitar',
        straighten:'Curva → Recta', delete:'Eliminar figura', mirror:'Desdoblar', resize:'Cambiar longitud',
        edgeMove:'Mover arista', rotate:'Rotar', duplicate:'Copiar', reflect:'Reflejar',
        grain:'Asignar hilo', costura:'Costura (margen)', tallas:'Tallas (gradación)', cut:'Cortar figura', closeShape:'Crear patrón · une líneas en una pieza',
        lock:'Bloquear/Desbloquear', dart:'Pinza (dart)'
    };

    // ===================== CREAR POLIGONO (rectángulo con medidas) =====================
    let pendingCreatePos = null;
