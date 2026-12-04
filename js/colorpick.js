// PocketCAD - selector de color compacto (rueda de tono/saturación + brillo + ✓ aplicar + ↺ restablecer)
// Uso: openColorPicker({initial:'#rrggbb', anchorId:'lineInputs', onApply:hex=>{}, onReset:()=>{}})
(function(){
    let box = null, cv = null, sl = null, sw = null, H = 0, S = 1, V = 1, cb = null, dragging = false;
    const R = 52;
    function hsv2hex(h, s, v){
        const f = n => { const k = (n + h/60) % 6; return v - v*s*Math.max(0, Math.min(k, 4-k, 1)); };
        const x = n => Math.round(f(n)*255).toString(16).padStart(2,'0');
        return '#' + x(5) + x(3) + x(1);
    }
    function hex2hsv(hex){
        const m = /^#?([0-9a-f]{6})$/i.exec(hex||''); if (!m) return [0,0,1];
        const n = parseInt(m[1],16), r=(n>>16&255)/255, g=(n>>8&255)/255, b=(n&255)/255;
        const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; let h=0;
        if (d) { if (mx===r) h=((g-b)/d)%6; else if (mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h*=60; if (h<0) h+=360; }
        return [h, mx? d/mx : 0, mx];
    }
    function drawWheel(){
        const c = cv.getContext('2d'), img = c.createImageData(R*2, R*2), d = img.data;
        for (let y=0; y<R*2; y++) for (let x=0; x<R*2; x++) {
            const dx=x-R+.5, dy=y-R+.5, r=Math.hypot(dx,dy), i=(y*R*2+x)*4;
            if (r > R) { d[i+3]=0; continue; }
            let h = Math.atan2(dy,dx)*180/Math.PI; if (h<0) h+=360;
            const hex = hsv2hex(h, Math.min(1, r/(R-1)), V);
            d[i]=parseInt(hex.substr(1,2),16); d[i+1]=parseInt(hex.substr(3,2),16); d[i+2]=parseInt(hex.substr(5,2),16); d[i+3]=255;
        }
        c.putImageData(img,0,0);
        const a = H*Math.PI/180, px = R + Math.cos(a)*S*(R-1), py = R + Math.sin(a)*S*(R-1);
        c.beginPath(); c.arc(px,py,6,0,Math.PI*2); c.lineWidth=2; c.strokeStyle='#fff'; c.stroke();
        c.beginPath(); c.arc(px,py,7.5,0,Math.PI*2); c.lineWidth=1; c.strokeStyle='#000'; c.stroke();
        sw.style.background = hsv2hex(H,S,V);
    }
    function pick(e){
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)*(R*2/r.width) - R, y = (e.clientY - r.top)*(R*2/r.height) - R;
        let h = Math.atan2(y,x)*180/Math.PI; if (h<0) h+=360;
        H = h; S = Math.min(1, Math.hypot(x,y)/(R-1)); drawWheel();
    }
    function build(){
        box = document.createElement('div');
        box.id = 'colorPicker';
        box.style.cssText = 'display:none;position:fixed;z-index:260;flex-direction:column;align-items:flex-start;gap:3px;padding:5px;border-radius:8px;background:var(--panel-bg);border:1px solid var(--btn-border);box-shadow:0 2px 10px rgba(0,0,0,.25);';
        box.innerHTML = '<canvas id="cpWheel" width="'+R*2+'" height="'+R*2+'" style="width:'+R*2+'px;height:'+R*2+'px;touch-action:none;border-radius:50%;cursor:crosshair"></canvas>' +
            '<input id="cpBright" type="range" min="5" max="100" value="100" style="width:'+R*2+'px;margin:0" title="Brillo">' +
            '<div style="display:flex;align-items:center;gap:3px;"><span id="cpSwatch" style="width:26px;height:22px;border-radius:4px;border:1px solid var(--btn-border);display:inline-block"></span>' +
            '<button id="cpApply" title="Aplicar color">✓</button><button id="cpReset" title="Restablecer el color por defecto">↺</button><button id="cpClose" title="Cerrar">✕</button></div>';
        document.body.appendChild(box);
        if (typeof T === 'function') box.querySelectorAll('[title]').forEach(e => { e.title = T(e.title); });
        cv = box.querySelector('#cpWheel'); sl = box.querySelector('#cpBright'); sw = box.querySelector('#cpSwatch');
        cv.addEventListener('pointerdown', e=>{ dragging=true; cv.setPointerCapture(e.pointerId); pick(e); e.stopPropagation(); });
        cv.addEventListener('pointermove', e=>{ if (dragging) pick(e); });
        cv.addEventListener('pointerup', ()=>{ dragging=false; });
        sl.addEventListener('input', ()=>{ V = sl.value/100; drawWheel(); });
        box.querySelector('#cpApply').onclick = ()=>{ if (cb && cb.onApply) cb.onApply(hsv2hex(H,S,V)); };
        box.querySelector('#cpReset').onclick = ()=>{ if (cb && cb.onReset) cb.onReset(); closeColorPicker(); };
        box.querySelector('#cpClose').onclick = ()=>closeColorPicker();
    }
    window.openColorPicker = function(opt){
        if (!box) build();
        cb = opt;
        const hsv = hex2hsv(opt.initial); H = hsv[0]; S = hsv[1]; V = Math.max(.05, hsv[2]); sl.value = Math.round(V*100);
        box.style.display = 'flex';
        const a = document.getElementById(opt.anchorId), ar = a ? a.getBoundingClientRect() : {left:6, bottom:70};
        box.style.left = Math.max(4, Math.min(window.innerWidth - (R*2+14), ar.left)) + 'px';
        box.style.top = (ar.bottom + 6) + 'px';
        drawWheel();
    };
    window.closeColorPicker = function(){ if (box) box.style.display = 'none'; cb = null; };
    window.isColorPickerOpen = function(){ return !!box && box.style.display !== 'none'; };
})();
