const open = new Promise((ok, fail) => {
  const r = indexedDB.open('duka', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('ops', { keyPath: 'id' }); r.result.createObjectStore('meta'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => fail(r.error);
});
const tx = async (store, mode, fn) => {
  const db = await open;
  return new Promise((ok, fail) => {
    const t = db.transaction(store, mode), q = fn(t.objectStore(store));
    t.oncomplete = () => ok(q && q.result);
    t.onerror = () => fail(t.error);
  });
};
export const getAllOps = () => tx('ops', 'readonly', s => s.getAll());
export const putOp = o => tx('ops', 'readwrite', s => s.put(o));
export const getMeta = k => tx('meta', 'readonly', s => s.get(k));
export const setMeta = (k, v) => tx('meta', 'readwrite', s => s.put(v, k));
