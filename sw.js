/* Kalean · vigilante (solo en kalean.es).
   Desde el 2 ene 2027 kalean.es se sirve desde GitHub Pages (los bloqueos del fútbol no le afectan)
   y app.kalean.es es la copia de reserva en Cloudflare. Si kalean.es no responde en 10 s
   (p. ej. una caída de GitHub), se ofrece la copia de reserva. No guarda nada en caché. */
const RESERVA='https://app.kalean.es';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const pagina=(offline)=>`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kalean</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1124;color:#fff;font:16px/1.45 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
b{font-size:28px;letter-spacing:.2em;display:block;margin-bottom:12px}p{max-width:340px;margin:0 auto 18px;color:#c9d4ea}a{display:inline-block;padding:12px 18px;border-radius:12px;background:#5fe3ff;color:#04121a;font-weight:700;text-decoration:none}</style>
<div><b>KALEAN</b>${offline?'<p>Parece que no tienes conexión a internet. Revísala y vuelve a intentarlo.</p><a href="javascript:location.reload()">Reintentar</a>'
:'<p>Kalean está tardando en cargar. Te llevamos a nuestra dirección de reserva…</p><a id="go" href="'+RESERVA+'">Abrir app.kalean.es</a><script>var q=location.search?location.search+"&r=reserva":"?r=reserva";var u="'+RESERVA+'"+location.pathname+q+location.hash;document.getElementById("go").href=u;setTimeout(function(){location.replace(u)},1200)<\/script>'}</div></html>`;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.mode!=='navigate')return;
  e.respondWith((async()=>{
    try{
      const t=new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),10000));
      return await Promise.race([fetch(r),t]);
    }catch(err){
      return new Response(pagina(self.navigator&&self.navigator.onLine===false),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
    }
  })());
});
