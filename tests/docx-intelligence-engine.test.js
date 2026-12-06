const assert = require('node:assert/strict');
const Engine = require('../docx-intelligence-engine.js');

assert.equal(Engine.version, '1.0.0');
assert.deepEqual(
  Engine.entriesForPackage([
    'word/document.xml','word/header1.xml','word/footer2.xml',
    'word/styles.xml','word/media/image1.png','word/footnotes.xml',
    'word/endnotes.xml','word/comments.xml','custom/data.xml'
  ]),
  ['word/document.xml','word/header1.xml','word/footer2.xml',
   'word/footnotes.xml','word/endnotes.xml','word/comments.xml']
);
assert.equal(Engine.classifyParagraphStyle('Title', null), 'title');
assert.equal(Engine.classifyParagraphStyle('Heading2', null), 'heading');
assert.equal(Engine.classifyParagraphStyle('', '1'), 'heading');
assert.equal(Engine.classifyParagraphStyle('Normal', null), 'body');
assert.throws(() => Engine.inspectXml('<w:document/>', {}), /واجهات XML DOM/);
(async () => {
  await assert.rejects(Engine.formatArrayBuffer('bad', {}), /ArrayBuffer/);
  await assert.rejects(Engine.formatArrayBuffer(new ArrayBuffer(4), {}), /JSZip/);
  console.log('DOCX Intelligence Engine tests: PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
