const assert = require('node:assert/strict');
const DocEngine = require('../doc-engine.js');

assert.equal(typeof DocEngine.process, 'function');
assert.equal(typeof DocEngine.processSafely, 'function');
assert.equal(typeof DocEngine.validateResult, 'function');
assert.equal(typeof DocEngine.getDiagnostics, 'function');

const diagnostics = DocEngine.getDiagnostics();
assert.equal(diagnostics.available, true, diagnostics.missingMethods.join(', '));

assert.equal(DocEngine.escapeHTML('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
const empty = DocEngine.processSafely('   ');
assert.equal(empty.ok, false);

const embedding = DocEngine.generateDenseEmbedding('اختبار تنسيق المستندات');
assert.equal(Array.isArray(embedding), true);
assert.equal(embedding.length, 16);

const valid = DocEngine.processSafely('عنوان التقرير\n\nهذا نص تجريبي لاختبار محرك تنسيق المستندات.');
assert.equal(valid.ok, true, valid.error || JSON.stringify(valid.validation));
assert.equal(valid.validation.valid, true);
const hostile = {
  html: '<script>not trusted</script>',
  toc: [],
  ir: [
    { type: 'p', text: '<img src=x onerror=alert(1)>' },
    { type: 'table', rows: [['<svg onload=alert(1)>', 'عنوان'], ['قيمة', 'بيانات']] }
  ]
};
const safeMarkup = DocEngine.renderSafeHTML(hostile);
assert.equal(safeMarkup.includes('<script>'), false);
assert.equal(safeMarkup.includes('<img'), false);
assert.equal(safeMarkup.includes('<svg'), false);
assert.equal(safeMarkup.includes('&lt;img'), true);
assert.equal(safeMarkup.includes('&lt;svg'), true);
assert.throws(() => DocEngine.renderSafeHTML({ html: '', ir: null, toc: [] }), TypeError);

console.log('DocEngine smoke tests: PASS');
