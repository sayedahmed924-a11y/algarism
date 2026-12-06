const assert = require('node:assert/strict');
const Analyzer = require('../arabic-document-analyzer.js');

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
assert.equal(Analyzer.classify('محضر اجتماع وجدول الأعمال والحاضرون').type, 'meeting_minutes');\nassert.equal(Analyzer.classify('قرار إداري بناءً على اللائحة').type, 'administrative_decision');\nassert.equal(Analyzer.classify('المعدل التراكمي والمقررات والحالة الدراسية').type, 'academic_statement');
assert.throws(() => Analyzer.analyze(null), TypeError);
console.log('Arabic Document Analyzer tests: PASS');
