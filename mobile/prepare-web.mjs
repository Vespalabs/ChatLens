import { mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const output = path.join(here, 'www');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const assets = ['register.html','auth.js','gst-billing.js','founder-daily.js','manifest.webmanifest','chatlens-icon-192.png','chatlens-icon-512.png','chatlens-icon.svg','chatlens-logo-round.png','chatlens-logo-backup-outline.png','chatlens-logo-backup-spark.png'];
for (const asset of assets) await copyFile(path.join(root, asset), path.join(output, asset));
// Bundle the Android snapshot without any hosted checkout links.
let html = await readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script>if\("serviceWorker" in navigator && location.protocol === "https:"\) navigator\.serviceWorker\.register\("\.\/sw\.js"\)\.catch\(console\.warn\);<\/script>/, '');
if (!/<head[\s>]/i.test(html)) html = html.replace(/(<html[^>]*>)/i, '$1<head>').replace(/<body\b/i, '</head><body');
if (!html.includes('Payments temporarily unavailable') || /href=["']https:\/\/(?:rzp\.io|rzp\.in|[^/"']*razorpay\.com)\//i.test(html)) {
  throw new Error('Android checkout must stay paused.');
}
const auth = await readFile(path.join(output, 'auth.js'), 'utf8');
if (!auth.includes('buyPack.disabled=true;') || !auth.includes('buyPack.onclick=null;')) {
  throw new Error('Android payment lock missing.');
}
await writeFile(path.join(output, 'index.html'), html);
console.log('Prepared local ChatLens web assets.');
