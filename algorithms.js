// Algoritma graf: derajat, konektivitas, Floyd–Warshall, matching minimum, Hierholzer
const Algo = (() => {
  const names = Object.keys(CITIES);
  const idx = Object.fromEntries(names.map((n, i) => [n, i]));
  const edges = EDGES.map((e, i) => ({ id: i, a: idx[e[0]], b: idx[e[1]], w: e[3] }));

  function degrees() {
    const d = names.map(() => 0);
    edges.forEach(e => { d[e.a]++; d[e.b]++; });
    return d;
  }

  function connected() {
    const adj = names.map(() => []);
    edges.forEach(e => { adj[e.a].push(e.b); adj[e.b].push(e.a); });
    const seen = new Set([0]), q = [0];
    while (q.length) for (const v of adj[q.shift()]) if (!seen.has(v)) { seen.add(v); q.push(v); }
    return seen.size === names.length;
  }

  // Jarak terpendek semua pasangan + rekonstruksi jalur (daftar id ruas)
  function shortest() {
    const n = names.length, INF = 1e9;
    const dist = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
    const via = Array.from({ length: n }, () => Array(n).fill(null)); // ruas langsung
    edges.forEach(e => {
      if (e.w < dist[e.a][e.b]) { dist[e.a][e.b] = dist[e.b][e.a] = e.w; via[e.a][e.b] = via[e.b][e.a] = e.id; }
    });
    const next = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (via[i][j] !== null ? j : -1)));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      if (dist[i][k] + dist[k][j] < dist[i][j]) { dist[i][j] = dist[i][k] + dist[k][j]; next[i][j] = next[i][k]; }
    const path = (s, t) => {
      const out = []; let u = s;
      while (u !== t) { const v = next[u][t]; out.push(via[u][v]); u = v; }
      return out;
    };
    return { dist, path };
  }

  // Matching sempurna bobot minimum atas simpul ganjil (DP bitmask)
  function minMatching(odd, dist) {
    const m = odd.length, full = (1 << m) - 1, memo = new Map();
    const solve = mask => {
      if (mask === full) return [0, []];
      if (memo.has(mask)) return memo.get(mask);
      let i = 0; while (mask & (1 << i)) i++;
      let best = [Infinity, []];
      for (let j = i + 1; j < m; j++) if (!(mask & (1 << j))) {
        const [c, p] = solve(mask | (1 << i) | (1 << j));
        const t = c + dist[odd[i]][odd[j]];
        if (t < best[0]) best = [t, [[odd[i], odd[j]], ...p]];
      }
      memo.set(mask, best); return best;
    };
    return solve(0);
  }

  // Sirkuit Euler (Hierholzer) pada multigraf; edgeList = [{id,a,b,w,dup}]
  function hierholzer(edgeList, start) {
    const adj = names.map(() => []);
    edgeList.forEach((e, k) => { adj[e.a].push(k); adj[e.b].push(k); });
    const used = Array(edgeList.length).fill(false), stack = [[start, null]], out = [];
    while (stack.length) {
      const [v, viaK] = stack[stack.length - 1];
      while (adj[v].length && used[adj[v][adj[v].length - 1]]) adj[v].pop();
      if (adj[v].length) {
        const k = adj[v].pop(); used[k] = true;
        const e = edgeList[k]; stack.push([e.a === v ? e.b : e.a, k]);
      } else { stack.pop(); if (viaK !== null) out.push([v, viaK]); }
    }
    // out berisi (simpul tujuan, ruas) dari belakang; susun menjadi langkah
    out.reverse();
    let cur = start;
    return out.map(([to, k]) => { const s = { from: cur, to, e: edgeList[k] }; cur = to; return s; });
  }

  return { names, idx, edges, degrees, connected, shortest, minMatching, hierholzer };
})();
