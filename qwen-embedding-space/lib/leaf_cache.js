import { ParseError } from "./engine.js";

// Precomputed vectors (data/leaf_cache.json, made by tools/export_leaf_cache.html) for the
// words in the examples and the layer word list. The 46 MB model is downloaded only when a
// word outside that list is used; loadModel() returns a promise of a LeafEmbeddings.
export class CachedLeaf {
  static async load(url, loadModel) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    const { dim, words, f32 } = await res.json();
    const bin = atob(f32);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const all = new Float32Array(bytes.buffer);
    const cache = new Map(words.map((w, i) => [w, all.subarray(i * dim, (i + 1) * dim)]));
    return new CachedLeaf(cache, loadModel);
  }

  constructor(cache, loadModel) {
    this.cache = cache;
    this.loadModel = loadModel;
    this.model = null;
  }

  async prepare(words) {
    const missing = [...new Set(words)].filter((w) => w.trim() && !this.cache.has(w));
    if (!missing.length) return;
    this.model ??= this.loadModel().catch((err) => {
      this.model = null; // allow a retry
      throw err;
    });
    const model = await this.model;
    await model.prepare(missing);
    for (const w of missing) this.cache.set(w, model.cache.get(w));
  }

  word(word) {
    const vec = this.cache.get(word);
    if (!vec) throw new ParseError(`"${word}" has not been embedded yet`);
    return { vec, pieces: [word] };
  }
}
