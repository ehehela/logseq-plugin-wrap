// Run through record-migrate.ps1, which creates and cleans up the isolated session.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { PNG } = require('pngjs');
const { GIFEncoder, quantize, applyPalette } = require('gifenc');
const { waitFor, withLogseq } = require('../../../logseq-test-env/cdp.cjs');

async function main(debugLog, output) {
  assert.ok(debugLog && output, 'Usage: node scripts/record-migrate/record-migrate.cjs <session DebugLog> <output.gif>');
  const directory = path.resolve(path.dirname(debugLog), 'WrapOG');
  await withLogseq(debugLog, async (evaluate, send) => {
    const find = labels => `[...document.querySelectorAll('button,a,div,span')].find(n => n.offsetWidth && ${JSON.stringify(labels)}.includes(n.innerText.trim()))`;
    async function click(...labels) {
      await waitFor(() => evaluate(`(() => { const n = ${find(labels)}; if (!n) return false; n.click(); return true; })()`), labels[0]);
    }
    async function checkWorker() {
      const log = await fs.readFile(debugLog, 'utf8');
      if (log.includes('Worker exited before becoming ready')) {
        const error = new Error('Logseq DB worker failed to start');
        error.code = 'DB_STARTUP_FAILED';
        throw error;
      }
    }
    await waitFor(async () => {
      await checkWorker();
      return evaluate("document.body?.innerText.includes('Demo') && document.body.innerText.includes('Journal')");
    }, 'Demo');
    await evaluate('document.querySelector(".cp__graphs-selector a").click()');
    await click('导入已有笔记', 'Import existing notes');
    const input = await waitFor(async () => (await send('Runtime.evaluate', { expression: 'document.querySelector("#import-file-graph")' })).result.objectId, 'file graph input');
    await send('DOM.setFileInputFiles', { objectId: input, files: [directory] });
    await click('提交', 'Submit');
    await click('导入', 'Import');
    await waitFor(async () => {
      await checkWorker();
      return evaluate("document.body.innerText.includes('WrapOG') && document.body.innerText.includes('dfshh')");
    }, 'imported graph');
    const ids = await waitFor(() => evaluate(`(() => {
      const blocks = [...document.querySelectorAll('.block-content.inline')];
      const index = blocks.findIndex(n => n.querySelector('.page-ref') && n.querySelector('mark') && n.textContent.includes('dthfghgfhghdgfj'));
      if (index < 0 || blocks.length < index + 3) return null;
      blocks[index].scrollIntoView({block: 'center'});
      return blocks.slice(index, index + 3).map(n => n.closest('.ls-block').id.slice(9));
    })()`), 'three adjacent OG examples');
    const examples = [
      { id: ids[0], marker: 'HashTag-red', tag: 'mark', style: 'hl-red' },
      { id: ids[1], marker: '_red', tag: 'u', style: 'underline-red' },
      { id: ids[2], marker: '$red', tag: 'mark', style: 'text-red' },
    ];
    const button = `[...document.querySelectorAll('.kef-wrap-tb-item')].find(n => ['迁移 OG 样式','Migrate OG styles'].includes(n.title))`;
    await waitFor(() => evaluate(`Boolean(${button})`), 'migration button');
    await evaluate(`logseq.api.edit_block(${JSON.stringify(ids[0])})`);
    const original = await waitFor(() => evaluate("document.activeElement.tagName === 'TEXTAREA' && document.activeElement.value"), 'block editor');
    const mark = original.match(/\[\[HashTag-red\]\]==([^=]+)==/);
    assert.ok(mark, `Expected imported red marker: ${original}`);
    const start = original.indexOf(mark[0]);
    await evaluate(`document.activeElement.setSelectionRange(${start}, ${start + mark[0].length}); document.dispatchEvent(new Event('selectionchange'))`);
    await delay(800);
    const bounds = await waitFor(() => evaluate(`(() => {
      const bar = document.querySelector('#kef-wrap-toolbar'); const b = ${button}; const e = document.activeElement;
      if (!bar || !b || getComputedStyle(bar).opacity !== '1') return null;
      const r = bar.getBoundingClientRect(), t = e.getBoundingClientRect(), p = b.getBoundingClientRect();
      if (!r.width || !t.width || r.left < 0 || r.top < 0) return null;
      const width = Math.min(innerWidth, Math.ceil(Math.max(760, r.width + 48)));
      const x = Math.max(0, Math.min(innerWidth - width, Math.floor(Math.min(t.left, r.left) - 24)));
      const y = Math.max(0, Math.floor(Math.min(r.top, t.top) - 28));
      const last = document.querySelector('#ls-block-${ids[2]} .block-content.inline').getBoundingClientRect();
      const height = Math.min(innerHeight - y, Math.ceil(Math.max(r.bottom, t.bottom, last.bottom) - y + 6));
      return {x, y, width, height, viewportWidth: innerWidth, viewportHeight: innerHeight, bx: p.left + p.width / 2, by: p.top + p.height / 2, ex: t.left + 25, ey: t.top + t.height / 2};
    })()`), 'visible toolbar and editor');
    assert.ok(bounds.height > 0 && bounds.width > 0, 'Recording area is empty');
    // The cursor overlay is necessary because CDP screenshots omit the OS cursor.
    await evaluate(`(() => { const cursor = document.createElement('div'); cursor.id = 'wrap-record-cursor';
      cursor.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;left:0;top:0;width:18px;height:24px;filter:drop-shadow(0 1px 1px #555)';
      cursor.innerHTML = '<svg width="18" height="24" viewBox="0 0 18 24"><path d="M1 1v17l4-4 3 8 3-1-3-8h6z" fill="white" stroke="black" stroke-width="1.5"/></svg>';
      document.body.appendChild(cursor); })()`);
    const gif = GIFEncoder();
    async function frame(ms) {
      // Rectangles above use viewport coordinates. Crop a viewport screenshot in memory:
      // CDP's clip coordinates can otherwise shift with the page's scroll position.
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const viewport = PNG.sync.read(Buffer.from(shot.data, 'base64'));
      const sx = viewport.width / bounds.viewportWidth, sy = viewport.height / bounds.viewportHeight;
      const x = Math.round(bounds.x * sx), y = Math.round(bounds.y * sy);
      const width = Math.min(viewport.width - x, Math.round(bounds.width * sx));
      const height = Math.min(viewport.height - y, Math.round(bounds.height * sy));
      const png = new PNG({ width, height });
      PNG.bitblt(viewport, png, x, y, width, height, 0, 0);
      const palette = quantize(png.data, 256);
      gif.writeFrame(applyPalette(png.data, palette), png.width, png.height, { palette, delay: ms });
    }
    async function cursor(x, y) { await evaluate(`document.querySelector('#wrap-record-cursor').style.transform = 'translate(${Math.round(x)}px, ${Math.round(y)}px)'`); }
    for (const [index, example] of examples.entries()) {
      if (index) await evaluate(`logseq.api.edit_block(${JSON.stringify(example.id)})`);
      const value = await waitFor(() => evaluate(`document.activeElement.id === ${JSON.stringify('edit-block-' + example.id)} && document.activeElement.value`), 'block editor');
      const prefix = `[[${example.marker}]]==`;
      const selectionStart = value.indexOf(prefix);
      const selectionEnd = value.indexOf('==', selectionStart + prefix.length) + 2;
      assert.ok(selectionStart >= 0 && selectionEnd > selectionStart + prefix.length, `Expected ${example.marker} marker: ${value}`);
      const content = value.slice(selectionStart + prefix.length, selectionEnd - 2);
      const replacement = `[:${example.tag} {:class "kef-wrap-${example.style}"} ${JSON.stringify(content)}]`;
      const result = value.slice(0, selectionStart) + replacement + value.slice(selectionEnd);
      const editor = await evaluate(`(() => {
        const r = document.activeElement.getBoundingClientRect();
        return { x: r.left + 25, y: r.top + r.height / 2 };
      })()`);
      assert.ok(editor.y >= bounds.y && editor.y < bounds.y + bounds.height, 'Editor moved outside recording area');
      await cursor(editor.x, editor.y);
      await evaluate(`document.activeElement.setSelectionRange(${selectionStart}, ${selectionStart}); document.dispatchEvent(new Event('selectionchange'))`);
      await delay(800); await frame(700);
      await evaluate(`document.activeElement.setSelectionRange(${selectionStart}, ${selectionEnd}); document.dispatchEvent(new Event('selectionchange'))`);
      await delay(800);
      const target = await waitFor(() => evaluate(`(() => {
        const b = ${button}, r = b?.getBoundingClientRect();
        if (!r || r.left < 0 || getComputedStyle(document.querySelector('#kef-wrap-toolbar')).opacity !== '1') return null;
        return {x: r.left + r.width / 2, y: r.top + r.height / 2};
      })()`), 'visible migration button');
      assert.ok(target.x >= bounds.x && target.x < bounds.x + bounds.width && target.y >= bounds.y && target.y < bounds.y + bounds.height, 'Migration button moved outside recording area');
      await frame(1200);
      for (let i = 1; i <= 8; i++) {
        await cursor(editor.x + (target.x - editor.x) * i / 8, editor.y + (target.y - editor.y) * i / 8);
        await frame(80);
      }
      await frame(500);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...target, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...target, button: 'left', clickCount: 1 });
      await waitFor(() => evaluate(`document.activeElement.value === ${JSON.stringify(result)}`), `${example.marker} migration result`);
      await delay(350); await frame(1100);
      await evaluate('logseq.api.exit_editing_mode()');
      await waitFor(() => evaluate(`document.querySelector('#ls-block-${example.id} .kef-wrap-${example.style}')?.textContent === ${JSON.stringify(content)}`), `${example.marker} rendering`);
      if (index === examples.length - 1) await evaluate("document.querySelector('#wrap-record-cursor').remove()");
      await delay(300); await frame(index === examples.length - 1 ? 2200 : 800);
    }
    for (const example of examples) {
      assert.equal(await evaluate(`Boolean(document.querySelector('#ls-block-${example.id} .kef-wrap-${example.style}'))`), true, `${example.marker} remains rendered`);
    }
    gif.finish();
    await fs.mkdir(path.dirname(path.resolve(output)), { recursive: true });
    await fs.writeFile(output, gif.bytes());
    console.log(`Recorded ${output} (${bounds.width} × ${bounds.height})`);
  });
}

main(...process.argv.slice(2)).catch(error => {
  console.error(error);
  process.exitCode = error.code === 'DB_STARTUP_FAILED' ? 2 : 1;
});
