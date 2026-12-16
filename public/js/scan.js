// Camera barcode scanning via the BarcodeDetector API (Chrome on Android). Falls back to typing.
// USB and Bluetooth scanners work without this: they "type" the code into the search box and press Enter.
export async function scanOnce() {
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return prompt('Type the barcode') || null;
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  const box = document.createElement('div');
  box.className = 'scanner';
  box.innerHTML = '<video playsinline muted></video><button class="go">Cancel</button>';
  document.body.append(box);
  const v = box.querySelector('video'); v.srcObject = stream; await v.play();
  const det = new BarcodeDetector();
  return new Promise(done => {
    const stop = code => { clearInterval(timer); stream.getTracks().forEach(t => t.stop()); box.remove(); done(code); };
    box.querySelector('button').onclick = () => stop(null);
    const timer = setInterval(async () => { try { const r = await det.detect(v); if (r[0]) stop(r[0].rawValue); } catch { /* keep trying */ } }, 300);
  });
}
