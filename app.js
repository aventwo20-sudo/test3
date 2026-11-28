// Tampilan: peta, tabel, dan pemutar rute
(() => {
  const { names, idx, edges } = Algo;
  const $ = id => document.getElementById(id);
  const fmt = n => n.toLocaleString("id-ID");

  // ---------- Analisis ----------
  const deg = Algo.degrees();
  const odd = deg.map((d, i) => (d % 2 ? i : -1)).filter(i => i >= 0);
  const base = edges.reduce((s, e) => s + e.w, 0);
  const { dist, path } = Algo.shortest();
  const [extra, pairs] = Algo.minMatching(odd, dist);
  const isConn = Algo.connected();
  const eulerKind = !isConn ? "tidak terhubung" : odd.length === 0 ? "sirkuit Euler" : odd.length === 2 ? "jalur Euler" : "bukan Euler";

  // Ruas yang diulang (jalur terpendek tiap pasangan)
  const dupEdges = [];
  pairs.forEach(([a, b]) => path(a, b).forEach(id => dupEdges.push({ ...edges[id], dup: true })));
  const allEdges = [...edges.map(e => ({ ...e, dup: false })), ...dupEdges];

  // ---------- Ringkasan ----------
  const stats = [
    [names.length, "kota"], [edges.length, "ruas jalan"], [odd.length, "kota derajat ganjil"],
    [fmt(base) + " km", "total semua ruas"], [fmt(base + extra) + " km", "rute CPP optimal"]
  ];
  $("stats").innerHTML = stats.map(s => `<div class="stat"><b>${s[0]}</b>${s[1]}</div>`).join("");

  // ---------- Tabel ----------
  $("verdict").textContent = !isConn ? "Graf tidak terhubung." :
    odd.length === 0 ? "Semua derajat genap: sirkuit Euler ada." :
    `Ada ${odd.length} kota berderajat ganjil, jadi sirkuit Euler tidak ada. Perlu mengulang ruas (CPP).`;
  $("deg").innerHTML = `<tr><th>Kota</th><th class="num">Derajat</th><th>Paritas</th></tr>` +
    names.map((n, i) => `<tr><td>${n}</td><td class="num">${deg[i]}</td><td>${deg[i] % 2 ? "ganjil" : "genap"}</td></tr>`).join("");
  $("pairs").innerHTML = `<tr><th>Pasangan</th><th>Lewat</th><th class="num">km</th></tr>` +
    pairs.map(([a, b]) => `<tr><td>${names[a]} – ${names[b]}</td><td>${path(a, b).map(id => names[edges[id].a] + "–" + names[edges[id].b]).join(", ")}</td><td class="num">${dist[a][b]}</td></tr>`).join("");
  $("total").textContent = `${fmt(base)} km + ${fmt(extra)} km pengulangan = ${fmt(base + extra)} km`;
  $("edges").innerHTML = `<tr><th>Kota asal</th><th>Kota tujuan</th><th class="num">CSV (km)</th><th class="num">Dipakai (km)</th><th>Catatan</th></tr>` +
    EDGES.map(e => `<tr class="${e[2] !== e[3] ? "adj" : ""}"><td>${e[0]}</td><td>${e[1]}</td><td class="num">${e[2]}</td><td class="num">${e[3]}</td><td>${e[4] || ""}</td></tr>`).join("");

  // ---------- Peta ----------
  const map = L.map("map", { scrollWheelZoom: false }).setView([-7.45, 109.9], 7);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 12, attribution: "© OpenStreetMap" }).addTo(map);
  const ll = i => CITIES[names[i]];
  const lines = edges.map(e => {
    const l = L.polyline([ll(e.a), ll(e.b)], { color: "#0b6b3a", weight: 3, opacity: .7 }).addTo(map);
    l.bindTooltip(`${names[e.a]} – ${names[e.b]}: ${e.w} km`, { sticky: true });
    return l;
  });
  const dupIds = new Set(dupEdges.map(e => e.id));
  dupIds.forEach(id => lines[id].setStyle({ color: "#c8321e", dashArray: "6 6", weight: 4 }));
  names.forEach((n, i) => {
    L.circleMarker(ll(i), { radius: 8, color: "#fff", weight: 2, fillOpacity: 1, fillColor: deg[i] % 2 ? "#f2b705" : "#0b6b3a" })
      .addTo(map).bindTooltip(`${n} (derajat ${deg[i]})`, { permanent: true, direction: "right", className: "lbl" });
  });
  const walker = L.circleMarker(ll(0), { radius: 11, color: "#10222f", weight: 3, fillOpacity: 0 }).addTo(map);
  let focus = null;

  // ---------- Pemutar rute ----------
  let steps = [], pos = -1, timer = null;
  $("start").innerHTML = names.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  $("start").value = idx.Jakarta;

  function build() {
    stop(); pos = -1;
    steps = Algo.hierholzer(allEdges, +$("start").value);
    $("route").innerHTML = steps.map((s, k) =>
      `<li data-k="${k}" class="${s.e.dup ? "dup" : ""}">${names[s.from]} → ${names[s.to]} · ${s.e.w} km${s.e.dup ? " (ulang)" : ""}</li>`).join("");
    show(-1);
  }
  function show(k) {
    pos = Math.max(-1, Math.min(steps.length - 1, k));
    document.querySelectorAll("#route li").forEach((li, i) => li.classList.toggle("cur", i === pos));
    if (focus !== null) lines[focus].setStyle({ weight: dupIds.has(focus) ? 4 : 3, color: dupIds.has(focus) ? "#c8321e" : "#0b6b3a", opacity: .7 });
    if (pos < 0) { walker.setLatLng(ll(+$("start").value)); focus = null; $("now").textContent = `Mulai dari ${names[+$("start").value]}`; return; }
    const s = steps[pos];
    focus = s.e.id; lines[focus].setStyle({ color: "#f2b705", weight: 7, opacity: 1 }).bringToFront();
    walker.setLatLng(ll(s.to));
    const km = steps.slice(0, pos + 1).reduce((t, x) => t + x.e.w, 0);
    $("now").textContent = `Langkah ${pos + 1}/${steps.length} · ${names[s.to]} · ${fmt(km)} km`;
    const li = document.querySelector("#route li.cur"); if (li) li.scrollIntoView({ block: "nearest" });
  }
  function stop() { clearInterval(timer); timer = null; $("play").textContent = "Putar"; }
  function play() {
    if (timer) return stop();
    if (pos >= steps.length - 1) show(-1);
    $("play").textContent = "Jeda";
    timer = setInterval(() => { if (pos >= steps.length - 1) stop(); else show(pos + 1); }, 650);
  }
  $("start").onchange = build;
  $("play").onclick = play;
  $("prev").onclick = () => { stop(); show(pos - 1); };
  $("next").onclick = () => { stop(); show(pos + 1); };
  $("route").onclick = e => { const li = e.target.closest("li"); if (li) { stop(); show(+li.dataset.k); } };
  build();
})();
