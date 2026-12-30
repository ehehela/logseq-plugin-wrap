const assert = require('node:assert/strict');
const path = require('node:path');
const { waitFor, withLogseq } = require('../../logseq-test-env/cdp.cjs');

// Extract WrapOG.zip into a directory named WrapOG inside a fresh test session.
async function verify(debugLog) {
  assert.ok(debugLog, 'Usage: node tests/verify-og.cjs <session DebugLog>');
  const directory = path.resolve(path.dirname(debugLog), 'WrapOG');
  await withLogseq(debugLog, async (evaluate, send) => {
    const findButton = (labels) => `[...document.querySelectorAll("button,a,div,span")]
        .find(node => node.offsetWidth && ${JSON.stringify(labels)}.includes(node.innerText.trim()))`;
    async function click(...labels) {
      await waitFor(() => evaluate(`(() => {
        const node = ${findButton(labels)};
        if (!node) return false;
        node.click();
        return true;
      })()`), labels[0]);
    }
    await waitFor(async () => {
      const page = await evaluate('document.body?.innerText ?? ""');
      if (/创建图谱失败|Failed to create graph/.test(page)) throw new Error('Demo startup failed: ' + debugLog);
      return page.includes('Demo') && page.includes('Journal');
    }, 'Demo');
    await evaluate('document.querySelector(".cp__graphs-selector a").click()');
    await click('导入已有笔记', 'Import existing notes');
    const input = await waitFor(async () => {
      const { result } = await send('Runtime.evaluate', { expression: 'document.querySelector("#import-file-graph")' });
      return result.objectId;
    }, 'file graph input');
    await send('DOM.setFileInputFiles', { objectId: input, files: [directory] });
    await click('提交', 'Submit');
    await click('导入', 'Import');
    await waitFor(async () => {
      const page = await evaluate('document.body.innerText');
      if (/Worker exited|导入失败|Import failed/.test(page)) throw new Error(page.slice(-200));
      return page.includes('WrapOG') && page.includes('dfshh');
    }, 'imported journal');
    const button = `[...document.querySelectorAll(".kef-wrap-tb-item")]
      .find(node => ["迁移 OG 样式", "Migrate OG styles"].includes(node.title))`;
    await waitFor(() => evaluate(`Boolean(${button})`), 'migration button');
    const ids = await evaluate(`[...document.querySelectorAll(".block-content.inline")]
      .filter(node => node.querySelector(".page-ref") && node.querySelector("mark"))
      .map(node => node.closest(".ls-block").id.slice(9))`);
    assert.equal(ids.length, 8);
    let images = 0;
    for (const id of ids) {
      await evaluate(`logseq.api.edit_block("${id}")`);
      const value = await waitFor(() => evaluate(`document.activeElement.tagName === "TEXTAREA" &&
        document.activeElement.value.includes("==") && document.activeElement.value`), 'imported editable text');
      const mark = value.match(/\[\[(HashTag-(?:red|green|caption|cloze)|[_$]red)\]\]==([^=]+)==/);
      assert.ok(mark, value);
      const [, name, content] = mark;
      const style = name.replace('HashTag-', '');
      const classes = {
        red: 'hl-red', green: 'hl-green', caption: 'caption', cloze: 'cloze',
        _red: 'underline-red', $red: 'text-red',
      };
      const tag = style === '_red' ? 'u' : ['caption', 'cloze'].includes(style) ? 'span' : 'mark';
      const replacement = `[:${tag} {:class "kef-wrap-${classes[style]}"} ${JSON.stringify(content)}]`;
      const expected = value.replace(mark[0], replacement);
      if (content.startsWith('[[')) {
        assert.match(content, /^\[\[[0-9a-f-]{36}\]\]$/);
        images++;
      }
      const migrate = () => evaluate(`${button}.dispatchEvent(new MouseEvent("mousedown",
        { bubbles: true, cancelable: true, button: 0 }))`);
      await evaluate(`document.activeElement.select()`);
      await migrate();
      await waitFor(() => evaluate(`document.activeElement.value === ${JSON.stringify(expected)} &&
        document.activeElement.selectionStart === 0 &&
        document.activeElement.selectionEnd === document.activeElement.value.length`), name + ' migration');
      await migrate();
      assert.equal(await evaluate('document.activeElement.value'), expected);
      await evaluate('logseq.api.exit_editing_mode()');
      await waitFor(() => evaluate(`document.querySelector("#ls-block-${id} .kef-wrap-${classes[style]}")
        ?.textContent === ${JSON.stringify(content)}`), name + ' rendering');
    }
    assert.equal(images, 1);
    console.log('Passed: WrapOG import, 8 markers, image reference and repeated clicks');
  });
}

verify(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
