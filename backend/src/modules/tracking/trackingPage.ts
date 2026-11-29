export function renderTrackingPage(validToken: boolean): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Acompanhe sua entrega · Routes</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>
  :root { --asphalt:#24323B; --yellow:#F2B705; --bg:#EEF1F2; --surface:#fff; --muted:#5D6B74;
          --blue:#1F6FB2; --green:#2E7D4F; --red:#B3261E; --outline:#C9D2D7; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background:var(--bg); color:var(--asphalt); }
  header { background:var(--asphalt); color:#fff; padding:14px 16px; display:flex; align-items:center; gap:8px; font-weight:800; font-size:18px; }
  header span { color:var(--yellow); font-size:22px; }
  main { max-width:560px; margin:0 auto; padding:16px; display:grid; gap:12px; }
  .card { background:var(--surface); border-radius:14px; padding:16px; box-shadow:0 1px 3px rgba(0,0,0,.08); }
  h1 { font-size:20px; margin:0 0 4px; }
  p { margin:4px 0; line-height:1.4; }
  .muted { color:var(--muted); font-size:14px; }
  .pill { display:inline-block; padding:4px 10px; border-radius:999px; color:#fff; font-size:13px; font-weight:600; margin-top:8px; }
  #map { height:300px; border-radius:14px; overflow:hidden; }
  .map-note { font-size:13px; color:var(--muted); margin-top:8px; }
  button { font:inherit; border:0; border-radius:10px; padding:12px 14px; font-weight:600; cursor:pointer; width:100%; }
  button:disabled { opacity:.6; cursor:default; }
  .primary { background:var(--asphalt); color:#fff; }
  .outline { background:transparent; border:1.5px solid var(--outline); color:var(--asphalt); }
  .link { background:none; color:var(--blue); padding:8px 0 0; width:auto; }
  .stack { display:grid; gap:8px; margin-top:12px; }
  label { font-size:14px; font-weight:600; }
  input { font:inherit; width:100%; padding:12px; border:1.5px solid var(--outline); border-radius:10px; margin-top:4px; }
  .error { color:var(--red); font-size:14px; }
  .answer { border-left:4px solid var(--yellow); padding-left:12px; }
  [hidden] { display:none !important; }
</style>
</head>
<body>
<header><span>&#x25C9;</span> Routes</header>
<main>
  <section class="card" id="status-card">
    <h1 id="title">${validToken ? 'Carregando…' : 'Link inválido'}</h1>
    <p class="muted" id="subtitle">${validToken ? '' : 'Confira se o link foi copiado por completo.'}</p>
    <span class="pill" id="pill" hidden></span>
  </section>

  <section class="card" id="map-card" hidden>
    <div id="map" role="img" aria-label="Mapa com a posição do entregador e o endereço de entrega"></div>
    <p class="map-note" id="map-note"></p>
  </section>

  <section class="card" id="absent-card" hidden>
    <div id="answer" class="answer" hidden>
      <p><strong>Sua resposta</strong></p>
      <p id="answer-text"></p>
      <button class="link" id="change">Alterar resposta</button>
    </div>

    <div id="ask">
      <p><strong>Não vai estar em casa?</strong></p>
      <p class="muted">Avise o entregador antes que ele chegue.</p>
      <div class="stack"><button class="primary" id="absent">Não estarei em casa</button></div>
    </div>

    <div id="options" hidden>
      <p><strong>O que fazemos com a sua encomenda?</strong></p>
      <div class="stack">
        <button class="outline" id="opt-neighbor">Deixar com um vizinho</button>
        <button class="outline" id="opt-return">Voltar com o pacote</button>
        <button class="link" id="cancel">Cancelar</button>
      </div>
    </div>

    <form id="neighbor-form" hidden>
      <label for="neighbor">Com qual vizinho podemos deixar?</label>
      <input id="neighbor" maxlength="120" placeholder="Ex.: Maria, apto 102" autocomplete="off">
      <div class="stack">
        <button class="primary" type="submit">Confirmar</button>
        <button class="link" type="button" id="back">Voltar</button>
      </div>
    </form>
    <p class="error" id="error" hidden></p>
  </section>

</main>

${validToken ? `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function () {
  var base = location.pathname.replace(/\\/$/, '');
  var $ = function (id) { return document.getElementById(id); };
  var map, driverMarker, homeMarker, fitted = false, current = null;

  var STATUS = {
    pending:    { text: 'Aguardando saída', color: '#5D6B74' },
    on_the_way: { text: 'A caminho', color: '#1F6FB2' },
    delivered:  { text: 'Entregue', color: '#2E7D4F' },
    failed:     { text: 'Não entregue', color: '#B3261E' }
  };

  function show(id, visible) { $(id).hidden = !visible; }

  function icon(color, label) {
    return L.divIcon({
      className: '',
      html: '<div style="background:' + color + ';color:#fff;border:2px solid #fff;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 1px 4px rgba(0,0,0,.4)">' + label + '</div>',
      iconSize: [34, 34], iconAnchor: [17, 17]
    });
  }

  function renderMap(data) {
    var live = data.status === 'on_the_way' && data.routeActive;
    show('map-card', live);
    if (!live) return;
    if (!map) {
      map = L.map('map', { zoomControl: true, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; OpenStreetMap'
      }).addTo(map);
      homeMarker = L.marker([data.destination.lat, data.destination.lng], { icon: icon('#F2B705', '&#x2302;') })
        .addTo(map).bindTooltip('Seu endereço');
      map.setView([data.destination.lat, data.destination.lng], 15);
    }
    if (data.driver) {
      var pos = [data.driver.lat, data.driver.lng];
      if (!driverMarker) driverMarker = L.marker(pos, { icon: icon('#1F6FB2', '&#x1F69A;') }).addTo(map).bindTooltip('Entregador');
      else driverMarker.setLatLng(pos);
      if (!fitted) { map.fitBounds(L.latLngBounds([pos, homeMarker.getLatLng()]), { padding: [40, 40], maxZoom: 16 }); fitted = true; }
      var mins = Math.round((Date.now() - new Date(data.driver.updatedAt).getTime()) / 60000);
      $('map-note').textContent = 'Posição do entregador atualizada ' + (mins < 1 ? 'agora há pouco' : 'há ' + mins + ' min') + '.';
    } else {
      $('map-note').textContent = 'A posição do entregador aparece aqui assim que ele estiver em movimento.';
    }
    setTimeout(function () { map.invalidateSize(); }, 0);
  }

  function render(data) {
    current = data;
    var name = data.recipientFirstName ? data.recipientFirstName + ', ' : '';
    var titles = {
      pending: 'Sua entrega está programada',
      on_the_way: name + 'seu entregador está a caminho',
      delivered: 'Encomenda entregue',
      failed: 'Não foi possível entregar'
    };
    $('title').textContent = titles[data.status];
    var sub = data.address;
    if (data.status === 'on_the_way' && data.stopsBefore > 0) {
      sub += ' · ' + data.stopsBefore + (data.stopsBefore === 1 ? ' entrega antes da sua' : ' entregas antes da sua');
    }
    $('subtitle').textContent = sub;
    var st = STATUS[data.status];
    $('pill').textContent = st.text;
    $('pill').style.background = st.color;
    show('pill', true);

    renderMap(data);

    show('absent-card', data.canRespond || !!data.response);
    var r = data.response;
    if (!data.canRespond) { show('options', false); show('neighbor-form', false); }
    var editing = !$('options').hidden || !$('neighbor-form').hidden;
    if (r) {
      $('answer-text').textContent = r.type === 'leave_with_neighbor'
        ? 'Deixar com o vizinho: ' + r.neighbor
        : 'Não estarei em casa. O entregador volta com o pacote.';
    }
    show('answer', !!r && !editing);
    show('change', !!r && data.canRespond);
    show('ask', data.canRespond && !r && !editing);
  }

  function setError(message) { $('error').textContent = message || ''; show('error', !!message); }

  function load() {
    fetch(base + '/status', { cache: 'no-store' })
      .then(function (res) {
        if (res.status === 404) throw new Error('notfound');
        if (!res.ok) throw new Error('fail');
        return res.json();
      })
      .then(render)
      .catch(function (err) {
        if (err.message === 'notfound') {
          $('title').textContent = 'Entrega não encontrada';
          $('subtitle').textContent = 'Este link não é mais válido.';
          show('map-card', false); show('absent-card', false);
        }
      });
  }

  function respond(body) {
    setError('');
    var buttons = document.querySelectorAll('#absent-card button');
    buttons.forEach(function (b) { b.disabled = true; });
    fetch(base + '/response', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    })
      .then(function (res) { return res.json().then(function (json) { if (!res.ok) throw new Error(json.message || 'Erro ao enviar.'); return json; }); })
      .then(function (data) { show('options', false); show('neighbor-form', false); render(data); })
      .catch(function (err) { setError(err.message); })
      .finally(function () { buttons.forEach(function (b) { b.disabled = false; }); });
  }

  $('absent').onclick = function () { show('ask', false); show('options', true); };
  $('change').onclick = function () { show('answer', false); show('options', true); };
  $('cancel').onclick = function () { show('options', false); setError(''); render(current); };
  $('opt-return').onclick = function () { respond({ type: 'return_package' }); };
  $('opt-neighbor').onclick = function () {
    show('options', false); show('neighbor-form', true);
    var r = current && current.response;
    $('neighbor').value = r && r.neighbor ? r.neighbor : '';
    $('neighbor').focus();
  };
  $('back').onclick = function () { show('neighbor-form', false); show('options', true); setError(''); };
  $('neighbor-form').onsubmit = function (e) {
    e.preventDefault();
    var value = $('neighbor').value.trim();
    if (value.length < 2) { setError('Informe o nome e a casa/apto do vizinho.'); return; }
    respond({ type: 'leave_with_neighbor', neighbor: value });
  };

  load();
  setInterval(load, 10000);
})();
</script>` : ''}
</body>
</html>`;
}
