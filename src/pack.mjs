// Simplifies and compresses the hologram meshes for the web.
// Usage: node pack.mjs <assets folder> <out folder>
import fs from 'node:fs';
import zlib from 'node:zlib';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
const [, , A, OUT] = process.argv;
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

function simplify(idx, pos, target, err) {
  const [i] = MeshoptSimplifier.simplify(idx, pos, 3, target * 3, err);
  const [remap, n] = MeshoptEncoder.reorderMesh(i, true, true);
  return { i, remap, n };
}
// Neighbouring vertices sit next to each other after the reorder, so differences are small and gzip well.
function delta(src, comps, n) {
  const D = src.BYTES_PER_ELEMENT, out = Buffer.alloc(n * comps * D);
  for (let c = 0; c < comps; c++) { let p = 0; for (let v = 0; v < n; v++) {
    const x = src[v * comps + c]; let d = x - p; p = x;
    if (D === 2) { d = d << 16 >> 16; const z = (d << 1 ^ d >> 31) & 0xffff, o = c * n * 2 + v; out[o] = z & 255; out[o + n] = z >> 8; }
    else { d = d << 24 >> 24; out[c * n + v] = (d << 1 ^ d >> 31) & 255; }
  } }
  return out;
}
function indices(ix) {
  const n = ix.length, out = Buffer.alloc(n * 3); let p = 0;
  for (let k = 0; k < n; k++) { const d = ix[k] - p, z = (d << 1) ^ (d >> 31); p = ix[k]; out[k] = z & 255; out[k + n] = z >> 8 & 255; out[k + 2 * n] = z >> 16 & 255; }
  return out;
}
function pack(name, parts) {
  const all = parts.map(p => p.pos), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of all) for (let k = 0; k < p.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p[k]); hi[k % 3] = Math.max(hi[k % 3], p[k]); }
  const mid = lo.map((v, k) => (v + hi[k]) / 2), half = Math.max(...lo.map((v, k) => (hi[k] - v) / 2)), head = { mid, half, size: lo.map((v, k) => hi[k] - v), parts: [] }, bins = [];
  for (const p of parts) {
    const { i, remap, n } = simplify(p.idx, p.pos, p.tris, p.err), q = new Int16Array(n * 3), nr = new Int8Array(n * 3), ex = new Int16Array(n * 2);
    remap.forEach((to, from) => { if (to === 0xffffffff) return;
      for (let c = 0; c < 3; c++) { q[to * 3 + c] = Math.round((p.pos[from * 3 + c] - mid[c]) / half * 16000); nr[to * 3 + c] = Math.round(p.nrm[from * 3 + c] * 127); }
      for (let c = 0; c < 2; c++) ex[to * 2 + c] = Math.round(Math.max(-3.9, Math.min(3.9, p.ext[from * 2 + c])) * 8000);
    });
    head.parts.push({ v: n, i: i.length, map: p.map }); bins.push(delta(q, 3, n), delta(nr, 3, n), delta(ex, 2, n), indices(i));
    console.log(name, p.map || '', p.idx.length / 3, '->', i.length / 3, 'tris', n, 'verts');
  }
  const h = Buffer.from(JSON.stringify(head)), l = Buffer.alloc(4); l.writeUInt32LE(h.length);
  const z = zlib.gzipSync(Buffer.concat([l, h, ...bins]), { level: 9 }); fs.writeFileSync(`${OUT}/${name}.bin`, z); console.log(name, z.length);
}
const f32 = b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));

{ // brain: interleaved position, normal, (sulcal depth, is-cerebellum)
  const v = f32(fs.readFileSync(`${A}/brain.v`)), b = fs.readFileSync(`${A}/brain.i`), idx = new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = v.length / 8;
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), ext = new Float32Array(n * 2);
  for (let k = 0; k < n; k++) { pos.set(v.subarray(k * 8, k * 8 + 3), k * 3); nrm.set(v.subarray(k * 8 + 3, k * 8 + 6), k * 3); ext.set(v.subarray(k * 8 + 6, k * 8 + 8), k * 2); }
  pack('brain', [{ pos, nrm, ext, idx, tris: 62000, err: .02 }]);
}
for (const [name, id, tris] of [['apple', 'food_apple_01', 2600], ['duck', 'rubber_duck_toy', 2600], ['camera', 'Camera_01', 6500]]) {
  const dir = `${A}/obj/${id}`, g = JSON.parse(fs.readFileSync(`${dir}/m.gltf`)), bin = fs.readFileSync(`${dir}/${g.buffers[0].uri}`), parts = [];
  const acc = k => { const a = g.accessors[k], w = g.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType], N = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], o = bin.byteOffset + (w.byteOffset || 0) + (a.byteOffset || 0); if (w.byteStride) throw Error('stride'); return new T(bin.buffer.slice(o, o + a.count * N * T.BYTES_PER_ELEMENT)); };
  let total = 0; const raw = [];
  for (const nd of g.nodes) { if (nd.mesh === undefined) continue; if (nd.rotation || nd.scale) console.log('note: transform', nd.name);
    for (const pr of g.meshes[nd.mesh].primitives) { const m = g.materials[pr.material], t = m.pbrMetallicRoughness?.baseColorTexture; if (/strap/.test(m.name) || !t) continue;
      const pos = acc(pr.attributes.POSITION), tr = nd.translation || [0, 0, 0]; for (let k = 0; k < pos.length; k++) pos[k] += tr[k % 3];
      const idx = Uint32Array.from(acc(pr.indices)); total += idx.length / 3; raw.push({ pos, nrm: acc(pr.attributes.NORMAL), ext: acc(pr.attributes.TEXCOORD_0), idx, err: .02, map: g.images[g.textures[t.index].source].uri.split('/').pop().replace('_1k.jpg', '') }); } }
  for (const r of raw) r.tris = Math.round(tris * r.idx.length / 3 / total);
  pack(name, raw);
}
