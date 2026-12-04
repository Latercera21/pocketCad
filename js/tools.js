// ═══ Registro de herramientas ═══
// Cada modo declara aquí cómo entra (enter) y cómo limpia su estado al salir (exit).
// setMode() en ui.js solo llama a TOOLS[modo].exit(siguiente) / TOOLS[modo].enter(anterior).
// Para una herramienta nueva: agregar una entrada aquí, sin tocar setMode.
var TOOLS = {
    move: {
        enter: function () { showPanel('moveInputs'); },
        exit: function (next) { if (next !== 'edgeMove') hidePanel('moveInputs'); moveScaleReset(); }
    },
    edgeMove: {
        enter: function () { showPanel('moveInputs'); },
        exit: function (next) { if (next !== 'move') hidePanel('moveInputs'); }
    },
    resize: {
        enter: function () { showPanel('resizeInputs'); },
        exit: function () {
            hidePanel('resizeInputs'); resizeChainMode = true;
            document.getElementById('resizeChainBtn').classList.remove('on');
        }
    },
    vertex: {
        enter: function () { showPanel('vertexInputs'); if (!snapEnabled) toggleSnap(); },   // Snap se enciende solo (se puede apagar a mano)
        exit: function () {
            joinReset();
            hidePanel('vertexInputs');
            vertexAddActive = false; vertexDelActive = false; divideMidpoint = false; vertexCurveReset();
            document.getElementById('vertexAddBtn').classList.remove('on');
            document.getElementById('vertexAddButtons').style.display = 'none';
            document.getElementById('divideMidBtn').classList.remove('on');
            document.getElementById('vertexDelBtn').classList.remove('on');
        }
    },
    curve: {
        enter: function () { showPanel('curveInputs'); },
        exit: function () {
            joinReset();
            curveStraightenOff(); curveActiveDrag = null; curveMultiDrag = null; curveMultiActive = false; curveRemoveMode = false;
            hidePanel('curveInputs');
            document.getElementById('curveMultiBtn').classList.remove('on');
            document.getElementById('curveMultiButtons').style.display = 'none';
            document.getElementById('curveAddBtn').classList.remove('on');
            document.getElementById('curveDelBtn').classList.remove('on');
            endCurveDraw();
        }
    },
    costura: null, tallas: null,   // se completan abajo (comparten panel)
    cut: {
        enter: function () { showPanel('cutInputs'); },
        exit: function () { document.getElementById('cutApplyBtn').style.display = 'none'; hidePanel('cutInputs'); cutLineIndices = []; }
    },
    closeShape: {
        enter: function () { showPanel('closeAxisInputs'); },
        exit: function () {
            document.getElementById('closeApplyBtn').style.display = 'none'; closeLineIndices = [];
            hidePanel('closeAxisInputs'); closeAxisReset(); seamResetUI();
        }
    },
    line: {
        enter: function () { showPanel('lineInputs'); },
        exit: function () {
            lineStartPoint = null; lineAnchor = null; lineStretchMode = false; lineStretchSel = null; closeColorPicker();
            document.getElementById('lineColorBtn').classList.remove('on');
            document.getElementById('lineStretchBtn').classList.remove('on');
            hidePanel('lineInputs');
            lineGuideActive = false; lineGuideEdges = []; lineGuideFlip = false;
            document.getElementById('lineGuideBtn').classList.remove('on');
            document.getElementById('lineGuideFlipBtn').classList.remove('on');
            document.getElementById('lineGuideButtons').style.display = 'none';
        }
    },
    create: {
        exit: function () {
            hidePanel('createInputs');
            colorToolActive = false; colorToolFig = -1; closeColorPicker();
            document.getElementById('createColorBtn').classList.remove('on');
            document.getElementById('createCircleButtons').style.display = 'none';
            document.getElementById('createSquareInputs').style.display = 'inline-flex';
            document.getElementById('createCircleBtn').classList.remove('on');
            document.getElementById('createRadio').value = '';
            document.getElementById('createCircunferencia').value = '';
        }
    },
    rotate: {
        enter: function () { showPanel('rotatePanel'); if (typeof rotEnter === 'function') rotEnter(); },
        exit: function () {
            rotateActiveFigure = null;
            hidePanel('rotatePanel');
            rotatePivotMode = false; rotatePivot = null;
            rotateBaseMode = false; rotateBaseEdge = null; if (typeof rotToolReset === 'function') rotToolReset();
            rotateAlignMode = false; rotateAlignSrc = null;
        }
    },
    bg: {
        enter: function () { showPanel('bgPanel'); bgSyncUI(); },
        exit: function () { hidePanel('bgPanel'); bgResetUI(); }
    },
    dart: {
        enter: function () { showPanel('dartInputs'); dartPanelSync(); },
        exit: function () { hidePanel('dartInputs'); resetDartState(); }
    },
    delete: {
        enter: function () { showPanel('deleteInputs'); document.getElementById('clearAllBtn').style.display = 'inline-flex'; },
        exit: function () { document.getElementById('clearAllBtn').style.display = 'none'; hidePanel('deleteInputs'); }
    }
};

// Costura y Tallas comparten el panel de offset.
(function () {
    var tool = {
        enter: function (prev, mode) {
            showPanel('offsetInputs');
            document.getElementById('offsetTallaCounts').style.display = (mode === 'tallas') ? 'inline-flex' : 'none';
            document.getElementById('sizeBtn').style.display = (mode === 'tallas') ? '' : 'none';
            document.getElementById('stitchBtn').style.display = (mode === 'costura') ? 'inline-block' : 'none';
            document.getElementById('offsetDistBtn').style.display = (mode === 'costura') ? 'none' : '';
            if (mode === 'costura') { offsetDistMode = false; document.getElementById('offsetDistButtons').style.display = 'none'; }
        },
        exit: function () {
            if (typeof stitchReset === 'function') stitchReset();
            hidePanel('offsetInputs'); offsetEdges = []; offsetVertexAxis = {}; offsetVertexDelta = {}; offsetEdgeDist = {};
            if (typeof sizeReset === 'function') sizeReset();
            offsetDirMode = false; offsetArmedAxis = null; offsetDistMode = false; offsetDistAvgArmed = false;
            tallasCoordActive = false; selectedVertex = null;
            discardOffsetRef();
            ['offsetDirBtn', 'offsetDistBtn', 'offsetDistAvgBtn', 'offsetAxisXBtn', 'offsetAxisYBtn', 'tallasCoordBtn']
                .forEach(function (id) { document.getElementById(id).classList.remove('on'); });
            ['offsetDistButtons', 'offsetAxisButtons', 'offsetTallaCounts', 'tallasCoordInputs']
                .forEach(function (id) { document.getElementById(id).style.display = 'none'; });
            document.getElementById('offsetTiltValue').value = '';
        }
    };
    TOOLS.costura = { enter: function (p) { tool.enter(p, 'costura'); }, exit: tool.exit };
    TOOLS.tallas  = { enter: function (p) { tool.enter(p, 'tallas'); },  exit: tool.exit };
})();
