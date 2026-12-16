// Append-only operation log per shop, persisted to a JSON file.
// To use a real database, implement the same three methods (hasShop, sync) and pass it to createApp.
const fs = require('fs');
const path = require('path');

class FileStore {
  constructor(file) {
    this.file = file; this.db = {}; this.ids = {};
    try { this.db = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* first run */ }
    for (const shop in this.db) this.ids[shop] = new Set(this.db[shop].map(o => o.id));
  }
  hasShop(shop) { return Object.prototype.hasOwnProperty.call(this.db, shop); }
  sync(shop, ops = [], since = 0) {
    const log = (this.db[shop] ??= []);
    const ids = (this.ids[shop] ??= new Set());
    let dirty = false;
    for (const o of ops) {
      if (!o || !o.id || !o.kind || ids.has(o.id)) continue;
      ids.add(o.id);
      log.push({ id: o.id, kind: o.kind, data: o.data, ts: o.ts, seq: log.length + 1 });
      dirty = true;
    }
    if (dirty) { fs.mkdirSync(path.dirname(this.file), { recursive: true }); fs.writeFileSync(this.file, JSON.stringify(this.db)); }
    return { seq: log.length, ops: log.filter(o => o.seq > since) };
  }
}
module.exports = { FileStore };
