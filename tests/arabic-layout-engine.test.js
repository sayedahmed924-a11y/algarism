const assert = require('node:assert/strict');
const Analyzer = require('../arabic-document-analyzer.js');
const Layout = require('../arabic-layout-engine.js');

const source = [
  'كلية الهندسة – جامعة القاهرة',
  'السيد/ مدير إدارة شئون التعليم والطلاب',
  'تحية طيبة وبعد،،،',
  'الموضوع: بيان أكاديمي',
  'التاريخ: 06/12/2026',
  'أولاً: البيانات الدراسية',
  'هذا نص طويل نسبياً لاختبار تحليل الفقرات العربية والتأكد من أن المحلل يقرأ المحتوى دون تغيير ترتيب الأسطر أو تعديل أي معلومة واردة فيه.'
].join('\n');

const result = Analyzer.analyze(source);
assert.equal(result.sourcePreserved, true);
assert.equal(result.sourceLength, source.length);
assert.equal(result.classification.type, 'official_letter');
assert.equal(result.headingCount >= 2, true);
assert.equal(result.dates[0].value, '06/12/2026');
assert.equal(result.paragraphCount, 1);
assert.equal(Analyzer.classify('محضر اجتماع وجدول الأعمال والحاضرون').type, 'meeting_minutes');
assert.equal(Analyzer.classify('قرار إداري بناءً على اللائحة').type, 'administrative_decision');
assert.equal(Analyzer.classify('المعدل التراكمي والمقررات والحالة الدراسية').type, 'academic_statement');
assert.equal(Analyzer.classify('إجمالي المبلغ والمصروفات والمدفوع والمتبقي').type, 'financial_statement');
assert.throws(() => Analyzer.analyze(null), TypeError);

const layout = Layout.suggestLayout(result);
assert.equal(layout.direction, 'rtl');
assert.equal(layout.preserveSource, true);
assert.equal(layout.source.sourcePreserved, true);
assert.equal(layout.source.selectedType, 'official_letter');
assert.equal(layout.signature.enabled, true);
assert.equal(Layout.listTemplates().length, 7);
assert.equal(Layout.suggestLayout({ classification: { type: 'report' }, headingCount: 0, dates: [], tableLikeLines: [] }).source.selectedType, 'report');
assert.equal(Layout.suggestLayout({ classification: { type: 'report' }, headingCount: 0, dates: [], tableLikeLines: [] }, { type: 'financial_statement' }).source.selectedType, 'financial_statement');
assert.throws(() => Layout.suggestLayout(null), TypeError);
console.log('Arabic Analyzer + Layout Engine tests: PASS');
