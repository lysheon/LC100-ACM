import assert from 'node:assert/strict';

// 有意让错误行和正在编辑的行相隔几屏，等待真正的 Python 语法检查返回。
export async function checkEditorScroll(page) {
  await page.locator('.monaco-editor .view-lines .view-line').first().waitFor();
  for (const mode of ['core', 'acm']) {
    await page.click('[data-mode=' + mode + ']');
    await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.setValue('# start\nif :\n' + '# padding\n'.repeat(87) + '# end');
      editor.focus();
    });
    await page.keyboard.press('Control+End');
    await page.keyboard.press('Enter');
    await page.keyboard.type('# editing');
    await page.waitForFunction(() =>
      window.monaco.editor.getModelMarkers({ owner: 'judge' }).some(marker => marker.startLineNumber === 2),
    );
    const view = await page.evaluate(() => {
      const editor = window.monaco.editor.getEditors()[0];
      return {
        cursor: editor.getPosition().lineNumber,
        visible: editor.getVisibleRanges().some(range => range.containsPosition(editor.getPosition())),
        top: editor.getScrollTop(),
      };
    });
    assert.equal(view.cursor, 91);
    assert.ok(view.visible && view.top > 0, mode + ' 后台语法检查使编辑区离开光标行 ' + JSON.stringify(view));

    // 手动判题仍应把屏幕带到错误行。
    if (mode === 'core') {
      await page.keyboard.press('Control+Enter');
    } else {
      await page.click('#console-tab-input');
      await page.click('#custom-sample');
      await page.click('#custom-run');
    }
    await page.waitForFunction(() => window.monaco.editor.getEditors()[0].getScrollTop() === 0);
    await page.locator('#run-btn:enabled').waitFor();
  }
  console.log('Python 后台检查保留编辑位置，自测和提交仍定位错误行');
}
