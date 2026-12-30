const fs = require('node:fs/promises');

async function close(debugLog) {
  const log = await fs.readFile(debugLog, 'utf8');
  const endpoint = log.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/[^\s]+)/)?.[1];
  if (!endpoint) throw new Error(`No CDP endpoint in ${debugLog}`);
  const socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timed out connecting to Logseq')), 5000);
    socket.addEventListener('open', () => { clearTimeout(timeout); resolve(); }, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
  await new Promise(resolve => {
    const timeout = setTimeout(resolve, 5000);
    socket.addEventListener('close', () => { clearTimeout(timeout); resolve(); }, { once: true });
  });
  socket.close();
}
close(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
