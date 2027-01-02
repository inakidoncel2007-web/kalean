/* Kalean · vigilante (solo en kalean.es).
   Desde el 2 ene 2027 kalean.es se sirve desde GitHub Pages (los bloqueos del fútbol no le afectan)
   y app.kalean.es es la copia de reserva en Cloudflare. Si kalean.es no responde en 10 s
   (p. ej. una caída de GitHub), se ofrece la copia de reserva. La página siempre se pide a la red.
   Lo pesado (motor 3D, planos, texturas, letras) se guarda en el móvil: se abre al momento con lo guardado
   y, por detrás, se comprueba si hay algo nuevo para la próxima vez (GitHub solo deja guardarlo 10 minutos). */
const RESERVA='https://app.kalean.es';
self.addEventListener('install',()=>self.skipWaiting());
const CAJA='kalean-1';
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CAJA&&k.startsWith('kalean-'))await caches.delete(k);await self.clients.claim()})()));
const PESADO=/^\/(vendor|tex|mapa|icons)\/|^\/(models|roofs)\.json$/;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.mode==='navigate'||r.headers.has('range'))return;
  const u=new URL(r.url);if(u.origin!==self.location.origin||!PESADO.test(u.pathname))return;
  e.respondWith((async()=>{
    let c=null,g=null;try{c=await caches.open(CAJA);g=await c.match(r.url)}catch(x){}
    const red=async()=>{const q=await fetch(r.url,{cache:g?'no-cache':'default',credentials:'same-origin'});
      if(q.ok&&q.status===200&&c){try{const k=q.clone();if(u.search)for(const v of await c.keys()){const w=new URL(v.url);if(w.pathname===u.pathname&&w.search!==u.search)await c.delete(v)}await c.put(r.url,k)}catch(x){}}
      return q};
    if(g){e.waitUntil(new Promise(f=>setTimeout(f,12000)).then(red).catch(()=>{}));return g}
    return red();
  })());
});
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

// la web avisa de lo que acaba de descargar y se guarda ya en la primera visita (sin volver a bajarlo)
self.addEventListener('message',e=>{const L=e.data&&e.data.guardar;if(!Array.isArray(L))return;
  e.waitUntil((async()=>{const c=await caches.open(CAJA);for(const x of L.slice(0,120)){try{const u=new URL(x);if(u.origin!==self.location.origin||!PESADO.test(u.pathname)||await c.match(x))continue;const q=await fetch(x,{credentials:'same-origin'});if(q.ok&&q.status===200)await c.put(x,q)}catch(err){}}})())});
