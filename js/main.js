// PocketCAD - módulo: main
// Generado a partir de la división del archivo monolítico original.

    window.addEventListener('resize', resizeCanvas);

    resizeCanvas();

    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        applyZoom(e.deltaY, e.clientX, e.clientY);
    }, {passive:false});

    // ===================== EVENTOS =====================
    canvas.addEventListener('touchstart',e=>{isTouchDevice=true;handleTouchStart(e);},{passive:false});

    canvas.addEventListener('touchmove', handleTouchMove,{passive:false});

    canvas.addEventListener('touchend',  handleTouchEnd, {passive:true});

    canvas.addEventListener('mousedown', e=>{if(!isTouchDevice)handleMouseDown(e);});

    canvas.addEventListener('mousemove', e=>{if(!isTouchDevice)handleMouseMove(e);});

    canvas.addEventListener('mouseup',   e=>{if(!isTouchDevice)handleMouseUp(e);});

    canvas.addEventListener('mouseleave',e=>{if(!isTouchDevice)handleMouseLeave(e);});

    canvas.addEventListener('contextmenu',e=>e.preventDefault());

    document.addEventListener('keydown',e=>{
        if(e.ctrlKey&&e.key==='z'&&!e.shiftKey){e.preventDefault();undoAction();}
        if(e.key==='0'&&e.ctrlKey){e.preventDefault();resetView();}
        if(e.key==='Escape'){setMode('none');}
        // Zoom con + / - y desplazar con flechas (Shift = más rápido); no actúa al escribir en un campo
        const t=e.target, tag=t&&t.tagName;
        if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable)) return;
        if(e.ctrlKey||e.metaKey||e.altKey) return;
        if(document.querySelector('.modal-overlay')) return;
        // Atajos de teclado de las herramientas principales (mismo efecto que tocar el botón)
        const KEYMAP = {l:'lineBtn', v:'vertexBtn', c:'curveBtn', m:'moveBtn', p:'createBtn', r:'rotateBtn', s:'snapBtn', d:'dartBtn'};
        const kb = KEYMAP[(e.key||'').toLowerCase()];
        if (kb && !e.shiftKey) { const el=document.getElementById(kb); if (el) { e.preventDefault(); el.click(); return; } }
        const cx=window.innerWidth/2, cy=window.innerHeight/2;
        if(e.key==='+'||e.key==='='||e.key==='Add'){e.preventDefault();applyZoom(-1,cx,cy);}
        else if(e.key==='-'||e.key==='_'||e.key==='Subtract'){e.preventDefault();applyZoom(1,cx,cy);}
        else if(e.key.startsWith('Arrow')){
            e.preventDefault();
            const st=(e.shiftKey?150:50);
            if(e.key==='ArrowLeft')  viewOffX+=st;
            if(e.key==='ArrowRight') viewOffX-=st;
            if(e.key==='ArrowUp')    viewOffY+=st;
            if(e.key==='ArrowDown')  viewOffY-=st;
            redrawAll();
        }
    });

    restoreTheme();

    restoreAutoSave();

    if (typeof bgRestore==='function') bgRestore();

    updateZoomIndicator();
    setMode('move');          // ✋ Mover activo por defecto al iniciar
