export async function pushPull({ shop, since, ops }) {
  const res = await fetch('/api/sync', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shop, since, ops: ops.map(({ synced, ...o }) => o) })
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'sync rejected');
  return res.json();
}
export async function postJSON(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'Request failed');
  return j;
}
