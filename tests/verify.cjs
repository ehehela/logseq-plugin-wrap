const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { waitFor, withLogseq } = require('../../logseq-test-env/cdp.cjs');

const graph = 'WrapFixture';
const toolbarItems = '#kef-wrap-toolbar .kef-wrap-tb-item';
const plugin = `document.querySelector('#_sethyuan-logseq-wrap_iframe')?.contentWindow?.logseq`;
const bold = ['Bold', '粗体'];
const cloze = ['Cloze'];
const removeFormatting = ['Remove formatting', '去除格式化'];
const regex = 'DB regex smoke';
const customWrap = 'DB custom wrap smoke';
const plain = 'prefix sample suffix';
const original = 'prefix [:mark {:class "kef-wrap-text-blue"} "sample"] suffix';
const clozed = 'prefix  {{cloze sample}} suffix';

async function verify(debugLog) {
  assert.ok(debugLog, 'Usage: node tests/verify.cjs <session DebugLog>');

  await withLogseq(debugLog, async (evaluate, send) => {
    const activeGraph = `[...document.querySelectorAll('a.item strong')].some(x => x.textContent === ${JSON.stringify(graph)})`;
    const buttons = `[...document.querySelectorAll(${JSON.stringify(toolbarItems)})]`;
    const editorValue = "document.activeElement.tagName === 'TEXTAREA' && document.activeElement.value";

    function hasButton(labels) {
      return evaluate(`${buttons}.some(button => ${JSON.stringify(labels)}.includes(button.title))`);
    }

    async function editSample(expected) {
      // The fixture lives in an older journal that may be outside the journal feed.
      await evaluate(`${plugin}.App.pushState('page', { name: 'Dec 20th, 2026' })`);
      const point = await waitFor(() => evaluate(`(() => {
        const block = [...document.querySelectorAll('.block-content.inline')]
          .find(node => node.textContent.includes('prefix') && node.textContent.includes('suffix'));
        if (!block) return null;
        block.scrollIntoView({ block: 'center' });
        const rect = block.getBoundingClientRect();
        return { x: rect.left + Math.min(25, rect.width / 2), y: rect.top + rect.height / 2 };
      })()`), 'the fixture block');
      for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
      }
      const actual = await waitFor(() => evaluate(editorValue), 'the Logseq block editor');
      assert.equal(actual, expected);
    }

    async function apply(labels, selection, expected) {
      await waitFor(() => hasButton(labels), labels[0]);
      await evaluate(`(() => {
        const editor = document.activeElement;
        const selection = ${JSON.stringify(selection)};
        const start = editor.value.indexOf(selection);
        if (start < 0) throw new Error('Selection is missing from: ' + editor.value);
        editor.setSelectionRange(start, start + selection.length);
        document.dispatchEvent(new Event('selectionchange'));
        const button = ${buttons}.find(node => ${JSON.stringify(labels)}.includes(node.title));
        button.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
      })()`);
      await waitFor(async () => await evaluate(editorValue) === expected, `${labels[0]} to produce "${expected}"`);
      console.log(`Passed: ${labels[0]}`);
    }

    async function shortcut(key) {
      for (const type of ['keyDown', 'keyUp']) {
        await send('Input.dispatchKeyEvent', {
          type, key, code: 'Key' + key, windowsVirtualKeyCode: key.charCodeAt(0), modifiers: 10,
        });
      }
    }

    async function checkPalette(label) {
      await shortcut('P');
      await waitFor(() => evaluate("document.activeElement.tagName === 'INPUT'"), 'command palette');
      await send('Input.insertText', { text: label });
      await waitFor(() => evaluate(`document.activeElement.closest('[role=dialog]')?.innerText.split('\\n').includes(${JSON.stringify(label)})`), label + ' command');
      console.log('Passed: command palette ' + label);
    }

    async function iconStyle(labels) {
      return evaluate(`(() => {
        const button = ${buttons}.find(node => ${JSON.stringify(labels)}.includes(node.title));
        const icon = button.querySelector('.kef-wrap-tb-icon');
        const style = getComputedStyle(icon);
        return { color: style.backgroundColor, mask: style.maskImage !== 'none',
          outline: getComputedStyle(icon.parentElement).filter !== 'none' };
      })()`);
    }

    async function verifyToolbarTheme() {
      const toolbar = '#kef-wrap-toolbar';
      const readTheme = () => evaluate(`(() => {
        const root = document.documentElement;
        const bar = document.querySelector('${toolbar}');
        const style = getComputedStyle(bar);
        const menu = getComputedStyle(bar.querySelector('.kef-wrap-tb-itemlist'));
        const palette = getComputedStyle(root);
        return { dark: root.classList.contains('dark'), background: style.backgroundColor,
          menu: menu.backgroundColor, foreground: style.color,
          themeBackground: palette.getPropertyValue('--ls-secondary-background-color').trim(),
          themeForeground: palette.getPropertyValue('--ls-primary-text-color').trim() };
      })()`);
      const initial = await readTheme();
      for (const dark of [!initial.dark, initial.dark]) {
        await evaluate(`parent.logseq.api.set_theme_mode('${dark ? 'dark' : 'light'}')`);
        await waitFor(async () => (await readTheme()).dark === dark, 'theme switch');
        const theme = await readTheme();
        assert.equal(theme.dark, dark);
        console.log(`Toolbar theme: ${dark ? 'dark' : 'light'} ${theme.background} / ${theme.foreground}`);
        assert.equal(theme.background, theme.menu);
        assert.equal((await iconStyle(bold)).color, theme.foreground);
        assert.equal((await iconStyle(bold)).outline, false);
        assert.equal((await iconStyle(['Highlight', '高亮'])).outline, true);
        const colors = await evaluate(`(() => {
          const probe = document.createElement('span');
          document.body.append(probe);
          probe.style.backgroundColor = 'var(--ls-secondary-background-color)';
          probe.style.color = 'var(--ls-primary-text-color)';
          const style = getComputedStyle(probe);
          const result = [style.backgroundColor, style.color];
          probe.remove();
          return result;
        })()`);
        if (theme.themeBackground) assert.equal(theme.background, colors[0]);
        if (theme.themeForeground) assert.equal(theme.foreground, colors[1]);
      }
      const icons = await evaluate(`${buttons}.map(button => {
        const icon = button.querySelector('.kef-wrap-tb-icon');
        const style = getComputedStyle(icon);
        return style.maskImage !== 'none' && style.maskMode === 'alpha' &&
          icon.offsetWidth === 20 && icon.offsetHeight === 20;
      })`);
      assert.ok(icons.every(Boolean));
      await evaluate("document.documentElement.style.setProperty('--kef-wrap-tb-bg', '#123456')");
      const overridden = await readTheme();
      assert.equal(overridden.background, 'rgb(18, 52, 86)');
      assert.equal(overridden.menu, overridden.background);
      await evaluate("document.documentElement.style.removeProperty('--kef-wrap-tb-bg')");
      console.log('Passed: light and dark themes, icon masks and toolbar override');
    }

    await waitFor(() => evaluate(activeGraph), graph);
    await waitFor(() => hasButton(cloze), 'the default plugin toolbar');
    assert.equal(await evaluate('parent.logseq.api.check_current_is_db_graph()'), true);
    assert.equal(await hasButton(['Annotate', '标注']), false);
    assert.equal(await hasButton(['Migrate OG styles', '迁移 OG 样式']), true);
    assert.equal(await evaluate(buttons + '.length'), 22);
    await verifyToolbarTheme();
    await editSample(original);
    const point = await waitFor(() => evaluate(`(() => {
      const editor = document.activeElement;
      editor.setSelectionRange(7, 13);
      document.dispatchEvent(new Event('selectionchange'));
      const bar = document.querySelector('#kef-wrap-toolbar');
      if (getComputedStyle(bar).opacity !== '1') return null;
      const first = bar.querySelector('.kef-wrap-tb-item');
      const { x, y, width, height } = first.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })()`), 'visible toolbar');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await waitFor(() => evaluate(`(() => {
      const menu = document.querySelector('#kef-wrap-toolbar .kef-wrap-tb-itemlist');
      return menu.getBoundingClientRect().height > 0 && menu.querySelector('.kef-wrap-tb-icon').getBoundingClientRect().height > 0;
    })()`), 'visible submenu icons');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 });
    await apply(removeFormatting, '[:mark {:class "kef-wrap-text-blue"} "sample"]', plain);
    const nested = '**前[:mark {:class "kef-wrap-hl-red"} "中"]后**';
    await evaluate(`document.activeElement.setRangeText(${JSON.stringify(nested)}, 7, 13, 'end');
      document.activeElement.dispatchEvent(new Event('input', { bubbles: true }))`);
    await apply(removeFormatting, nested, 'prefix 前中后 suffix');
    await evaluate(`document.activeElement.setRangeText('sample', 7, 10, 'end');
      document.activeElement.dispatchEvent(new Event('input', { bubbles: true }))`);
    await apply(bold, 'sample', 'prefix **sample** suffix');
    await shortcut('X');
    await waitFor(async () => await evaluate(editorValue) === plain, 'mod+shift+x removes bold');
    console.log('Passed: mod+shift+x');
    const cases = [
      [['Link', '超链接'], '[sample]()'],
      [['Inline code', '行内代码'], '`sample`'],
      [['Italic', '斜体'], '*sample*'],
      [['Strike through', '划线'], '~~sample~~'],
      [['Math expression', '数学表达式'], '$sample$'],
      [['Highlight', '高亮'], '==sample=='],
      [['Caption', '说明'], '[:span {:class "kef-wrap-caption"} "sample"]'],
      [['Hidden text', '隐藏文字'], '[:span {:class "kef-wrap-cloze"} "sample"]'],
    ];
    for (const [color, zh] of [['Red', '红'], ['Green', '绿'], ['Blue', '蓝']]) {
      for (const [kind, label, translated, tag] of [
        ['hl', 'highlight', '高亮', 'mark'],
        ['text', 'text', '文字', 'mark'],
        ['underline', 'underline', '下划线', 'u'],
      ]) {
        const name = `kef-wrap-${kind}-${color.toLowerCase()}`;
        cases.push([[`${color} ${label}`, `${zh}色${translated}`], `[:${tag} {:class "${name}"} "sample"]`]);
      }
    }
    for (const [labels, markup] of cases) {
      await apply(labels, 'sample', `prefix ${markup} suffix`);
      const className = markup.match(/class "([^"]+)"/)?.[1];
      const yellow = markup === '==sample==';
      if (className || yellow) {
        await evaluate(`${plugin}.Editor.exitEditingMode()`);
        const style = await waitFor(() => evaluate(`(() => {
          const node = document.querySelector('${yellow ? '.block-content.inline mark' : '.' + className}');
          if (!node || node.textContent !== 'sample') return null;
          const { color, backgroundColor, textDecorationLine, textDecorationColor, fontStyle, textAlign } = getComputedStyle(node);
          const { x, y, width, height } = node.getBoundingClientRect();
          return { color, backgroundColor, textDecorationLine, textDecorationColor, fontStyle, textAlign, x: x + width / 2, y: y + height / 2 };
        })()`), className + ' rendering');
        if (yellow || /-(hl|text|underline)-/.test(className)) {
          const expected = yellow || className.includes('-hl-') ? style.backgroundColor :
            className.includes('-underline-') ? style.textDecorationColor : style.color;
          const icon = await iconStyle(labels);
          assert.equal(icon.color, expected, labels[0] + ' icon color');
          assert.ok(icon.outline, labels[0] + ' icon outline');
          if (className === 'kef-wrap-underline-green') {
            await evaluate("document.documentElement.style.setProperty('--kef-wrap-underline-green', '#123456')");
            assert.equal((await iconStyle(labels)).color, 'rgb(18, 52, 86)');
            assert.equal(await evaluate("getComputedStyle(document.querySelector('.kef-wrap-underline-green')).textDecorationColor"), 'rgb(18, 52, 86)');
            await evaluate("document.documentElement.style.removeProperty('--kef-wrap-underline-green')");
          }
        }
        if (className?.includes('-hl-')) assert.notEqual(style.backgroundColor, 'rgba(0, 0, 0, 0)');
        if (className?.includes('-underline-')) assert.equal(style.textDecorationLine, 'underline');
        if (className?.endsWith('-caption')) {
          assert.equal(style.textAlign, 'center');
          assert.equal(style.fontStyle, 'italic');
        }
        if (className?.endsWith('-cloze')) {
          assert.equal(style.color, 'rgba(0, 0, 0, 0)');
          await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: style.x, y: style.y });
          await waitFor(() => evaluate("getComputedStyle(document.querySelector('.kef-wrap-cloze')).color !== 'rgba(0, 0, 0, 0)'"), 'cloze hover');
        }
        await editSample(`prefix ${markup} suffix`);
      }
      await apply(removeFormatting, markup, plain);
    }
    const special = 'a"b\\c\nline';
    await evaluate(`document.activeElement.setRangeText(${JSON.stringify(special)}, 7, 13, 'end');
      document.activeElement.dispatchEvent(new Event('input', { bubbles: true }))`);
    const wrapped = `[:mark {:class "kef-wrap-hl-green"} ${JSON.stringify(special)}]`;
    await apply(['Green highlight', '绿色高亮'], special, `prefix ${wrapped} suffix`);
    await apply(removeFormatting, wrapped, `prefix ${special} suffix`);
    await evaluate(`document.activeElement.setRangeText('sample', 7, ${7 + special.length}, 'end');
      document.activeElement.dispatchEvent(new Event('input', { bubbles: true }))`);
    await apply(['Page ref', '页面引用'], 'sample', 'prefix [[sample]] suffix');
    await evaluate(`document.activeElement.setRangeText('sample', 7, 17, 'end');
      document.activeElement.dispatchEvent(new Event('input', { bubbles: true }))`);
    await apply(cloze, 'sample', clozed);
    const sampleId = await evaluate(`(async () => (await ${plugin}.Editor.getCurrentBlock()).uuid)()`);
    await evaluate(`${plugin}.Editor.exitEditingMode()`);
    const icon = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const imageId = await evaluate(`(async () => {
      const editor = ${plugin}.Editor;
      const image = await editor.insertBlock('${sampleId}', '[:img {:src "data:image/png;base64,${icon}" :alt "fixture"}]', { sibling: true, focus: false });
      await editor.insertBlock(image.uuid, '[:span {:class "kef-wrap-caption"} "fixture caption"]', { sibling: false, focus: false });
      return image.uuid;
    })()`);
    await waitFor(() => evaluate(`(() => {
      const title = document.querySelector('#ls-block-${imageId} .block-title-wrap');
      return title?.querySelector('img')?.naturalWidth > 0 && getComputedStyle(title).textAlign === 'center';
    })()`), 'parent image centered by its caption');
    console.log('Passed: parent image alignment');

    const customIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="red" stroke-width="2"/></svg>';
    const settings = {
      'repl-db-smoke': { label: regex, regex: 'sample', replacement: 'changed', icon: customIcon },
      'wrap-custom': { label: customWrap, template: '《$^》', icon: customIcon, iconColor: '#7040a0' },
      'group-colors': {
        'wrap-yellow': { label: 'Custom yellow', template: '==$^==', icon: customIcon, iconColor: 'var(--kef-wrap-hl-yellow)' },
        'wrap-underline': { label: 'Custom underline', template: '$^', icon: customIcon, iconColor: 'var(--kef-wrap-underline-green)' },
        'wrap-text': { label: 'Custom text', template: '$^', icon: customIcon, iconColor: 'var(--kef-wrap-text-blue)' },
      },
      'transform-custom': {
        label: 'Custom transform',
        icon: customIcon,
        rules: [{ regex: '《([^》]+)》', replacement: '<$1>' }, { regex: 'changed', replacement: 'done' }],
      },
    };
    await evaluate(`${plugin}.updateSettings(${JSON.stringify(settings)})`);
    const settingsFile = path.join(path.dirname(debugLog), 'home', '.logseq', 'settings',
      '_sethyuan-logseq-wrap.json');
    await waitFor(async () => {
      const content = await fs.readFile(settingsFile, 'utf8').catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return '';
      });
      return content.includes(regex) && content.includes(customWrap);
    }, 'the persisted custom settings');
    async function click(selector, description) {
      await waitFor(() => evaluate(`(() => {
        const node = ${selector};
        if (!node) return false;
        node.click();
        return true;
      })()`), description);
    }

    await click("document.querySelector('.toolbar-dots-btn')", 'the toolbar menu');
    await click(`[...document.querySelectorAll('[role="menuitem"]')].find(item =>
      ['插件', 'Plugins'].includes(item.textContent.trim()))`, 'the Plugins menu');
    await click(`[...document.querySelectorAll('button, a, [role="button"]')].find(button =>
      button.getClientRects().length && ['重载', 'Reload'].includes(button.textContent.trim()))`, 'reload plugin');
    await waitFor(() => hasButton([regex]), 'the reloaded toolbar with the custom rule');
    await waitFor(() => evaluate(activeGraph), graph);

    for (const type of ['keyDown', 'keyUp']) {
      await send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    }
    const customStyle = await iconStyle([customWrap]);
    assert.equal(customStyle.color, 'rgb(112, 64, 160)');
    assert.ok(customStyle.mask);
    assert.ok(customStyle.outline);
    assert.equal((await iconStyle([regex])).outline, false);
    assert.equal((await iconStyle([regex])).color, await evaluate("getComputedStyle(document.querySelector('#kef-wrap-toolbar')).color"));
    for (const [label, color] of [
      ['Custom yellow', 'rgb(254, 243, 172)'],
      ['Custom underline', 'rgb(26, 196, 7)'],
      ['Custom text', 'rgb(16, 77, 224)'],
    ]) {
      const icon = await iconStyle([label]);
      assert.equal(icon.color, color, label + ' default color');
      assert.ok(icon.mask && icon.outline);
    }
    await evaluate(`(() => {
      const style = document.createElement('style');
      style.id = 'wrap-test-user-css';
      style.textContent = ':root { --my-color: #123456; --kef-wrap-underline-green: var(--my-color); }';
      document.head.prepend(style);
      const sample = document.createElement('u');
      sample.id = 'wrap-test-user-sample';
      sample.className = 'kef-wrap-underline-green';
      sample.textContent = 'sample';
      document.body.append(sample);
    })()`);
    assert.equal((await iconStyle(['Custom underline'])).color, 'rgb(18, 52, 86)');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('#wrap-test-user-sample')).textDecorationColor"), 'rgb(18, 52, 86)');
    await evaluate(`document.querySelector('#wrap-test-user-css').textContent +=
      'html u.kef-wrap-underline-green { text-decoration-color: #654321 !important; }'`);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('#wrap-test-user-sample')).textDecorationColor"), 'rgb(101, 67, 33)');
    await evaluate("document.querySelector('#wrap-test-user-css').remove(); document.querySelector('#wrap-test-user-sample').remove()");
    console.log('Passed: default styles with custom commands and user CSS overrides');
    await editSample(clozed);
    await apply([regex], 'sample', 'prefix  {{cloze changed}} suffix');
    await apply([customWrap], 'changed', 'prefix  {{cloze 《changed》}} suffix');
    await apply(['Custom transform'], '《changed》', 'prefix  {{cloze <done>}} suffix');
    assert.equal(await hasButton(bold), false);
    assert.equal(await hasButton(['Migrate OG styles', '迁移 OG 样式']), false);
    await checkPalette(customWrap);
  });
}

verify(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
