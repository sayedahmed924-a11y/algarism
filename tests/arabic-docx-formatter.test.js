const assert = require('node:assert/strict');
const Formatter = require('../arabic-docx-formatter.js');
const Analyzer = require('../arabic-document-analyzer.js');
const Layout = require('../arabic-layout-engine.js');

const source = [
  'كلية الهندسة – جامعة القاهرة',
  'السيد/ مدير إدارة شئون التعليم والطلاب',
  'تحية طيبة وبعد،،،',
  'الموضوع: طلب إفادة',
  'التاريخ: 06/12/2026',
  'يرجى التكرم بمراجعة البيانات وإصدار الإفادة المطلوبة وفق السجلات الرسمية.'
].join('\n');

class Paragraph { constructor(config) { this.config = config; } }
class TextRun { constructor(config) { this.config = config; } }
class Document { constructor(config) { this.config = config; } }
const docx = {
  Paragraph, TextRun, Document,
  AlignmentType: { RIGHT: 'right', JUSTIFIED: 'justified' },
  HeadingLevel: { HEADING_1: 'heading1' },
  Packer: { toBlob: async document => ({ mockDocument: document }) }
};
const built = Formatter.buildDocument(source, {}, { docx, analyzer: Analyzer, layout: Layout });
assert.equal(built.sourcePreserved, true);
assert.equal(built.sourceText, source);
assert.equal(built.lineCount, source.split('\n').length);
assert.equal(built.document.config.sections[0].children.length, built.lineCount);
assert.equal(built.document.config.sections[0].children[0].config.children[0].config.text, 'كلية الهندسة – جامعة القاهرة');
assert.equal(built.document.config.sections[0].children[1].config.children[0].config.text, 'السيد/ مدير إدارة شئون التعليم والطلاب');
assert.throws(() => Formatter.buildDocument(null, {}, { docx, analyzer: Analyzer, layout: Layout }), TypeError);
assert.throws(() => Formatter.buildDocument(source, {}, { docx }), /ArabicDocumentAnalyzer/);
(async () => {
 const output = await Formatter.toBlob(source, {}, { docx, analyzer: Analyzer, layout: Layout });
 assert.equal(output.sourcePreserved, true);
 assert.ok(output.blob.mockDocument);
 console.log('Arabic DOCX Formatter tests: PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
