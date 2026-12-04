// PocketCAD - contador de visitas (opcional, apagado por defecto).
// No envía nada hasta que se complete UNA de estas dos opciones (cuenta gratuita, sin cookies, sin datos personales):
//   • GoatCounter:  goatcounter: 'micodigo'   (crea el sitio en goatcounter.com → micodigo.goatcounter.com)
//   • Cloudflare Web Analytics: cloudflareToken: 'TOKEN'  (el token que da el panel de Cloudflare)
// Solo cuenta visitas en el sitio publicado (no en file://, localhost ni 127.0.0.1).
var PC_ANALYTICS = {
    goatcounter: 'rayotempera',
    cloudflareToken: ''
};

(function () {
    var h = location.hostname;
    if (location.protocol === 'file:' || !h || h === 'localhost' || h === '127.0.0.1') return;
    function add(src, attrs) {
        var s = document.createElement('script'); s.async = true; s.src = src;
        for (var k in attrs) s.setAttribute(k, attrs[k]);
        document.head.appendChild(s);
    }
    if (PC_ANALYTICS.goatcounter) {
        add('https://gc.zgo.at/count.js', { 'data-goatcounter': 'https://' + PC_ANALYTICS.goatcounter + '.goatcounter.com/count' });
    } else if (PC_ANALYTICS.cloudflareToken) {
        add('https://static.cloudflareinsights.com/beacon.min.js', { 'data-cf-beacon': JSON.stringify({ token: PC_ANALYTICS.cloudflareToken }) });
    }
})();
