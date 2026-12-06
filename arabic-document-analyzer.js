/* =========================================================================
 * Arabic Document Analyzer - additive module 1.0.0
 * Read-only analysis: never edits, reorders, removes, or rewrites source text.
 * CommonJS + browser global. No external dependencies.
 * ========================================================================= */
(function (root) {
  'use strict';

  const TYPES = [
    { type: 'official_letter', label: 'خطاب رسمي', patterns: [/السيد\s*\//, /تحية طيبة/, /وتفضلوا بقبول/, /مرفق لسيادتكم/] },
    { type: 'administrative_decision', label: 'قرار إداري', patterns: [/قَرَّرَ|قرر/, /قرار رقم/, /بناءً على/, /يُعمل بهذا القرار/, /المادة الأولى/] },
    { type: 'meeting_minutes', label: 'محضر اجتماع', patterns: [/محضر اجتماع/, /جدول الأعمال/, /الحاضرون/, /التوصيات/, /رئيس الاجتماع/] },
    { type: 'report', label: 'تقرير', patterns: [/التقرير/, /النتائج/, /التوصيات/, /نسبة الإنجاز/, /ملخص تنفيذي/] },
    { type: 'academic_statement', label: 'بيان أكاديمي', patterns: [/الفرقة/, /الفصل الدراسي/, /المعدل التراكمي/, /المقررات/, /الحالة الدراسية/] },
    { type: 'financial_statement', label: 'بيان مالي', patterns: [/إجمالي المبلغ/, /جنيه/, /المصروفات/, /المدفوع/, /المتبقي/] }
  ];

  const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const normalize = value => String(value == null ? '' : value)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ').trim();

  function classify(text) {
    const source = String(text || '');
    const normalized = normalize(source);
    const scores = TYPES.map(item => {
      const hits = item.patterns.filter(pattern => pattern.test(normalized)).length;
      return { type: item.type, label: item.label, hits, confidence: Math.min(1, hits / Math.max(2, item.patterns.length)) };
    }).sort((a, b) => b.hits - a.hits);
    const winner = scores[0];
    return {
      type: winner && winner.hits ? winner.type : 'general_document',
      label: winner && winner.hits ? winner.label : 'مستند عام',
      confidence: winner && winner.hits ? winner.confidence : 0,
      scores
    };
  }

  function analyze(text) {
    if (typeof text !== 'string') throw new TypeError('يجب إدخال محتوى نصي للتحليل.');
    const lines = text.split(/\r?\n/);
    const nonEmpty = lines.map((line, index) => ({ text: line, index }))
      .filter(item => item.text.trim().length > 0);
    const headings = nonEmpty.filter(item => {
      const line = item.text.trim();
      return line.length <= 100 && (
        /^(?:الموضوع|العنوان|مقدمة|تمهيد|الخاتمة|التوصيات|النتائج|أولاً|ثانياً|ثالثاً|رابعاً|خامساً)\s*[:：]?/.test(line) ||
        /^\d+[.)-]\s*\S/.test(line) ||
        /^#{1,3}\s+/.test(line) ||
        (line.length < 65 && /^[^،؛.!؟]+:$/.test(line))
      );
    });
    const dates = [];
    const datePattern = /(?:\d{1,4}[\/.-]\d{1,2}[\/.-]\d{2,4}|[٠-٩۰-۹]{1,4}[\/.-][٠-٩۰-۹]{1,2}[\/.-][٠-٩۰-۹]{2,4})/g;
    nonEmpty.forEach(item => {
      let match;
      while ((match = datePattern.exec(item.text)) !== null) dates.push({ value: match[0], line: item.index + 1 });
      datePattern.lastIndex = 0;
    });
    const tableLikeLines = nonEmpty.filter(item => (item.text.match(/[|\t]/g) || []).length >= 2)
      .map(item => ({ line: item.index + 1, text: item.text }));
    const numberedItems = nonEmpty.filter(item => /^(?:\s*)(?:\d+|[٠-٩]+)[.)-]\s+/.test(item.text));
    const paragraphs = nonEmpty.filter(item => item.text.trim().length > 80);
    const recommendations = [];
    if (!headings.length) recommendations.push('لم تُكتشف عناوين واضحة؛ راجع تقسيم المستند إلى أقسام.');
    if (text.length > 0 && !/[\u0600-\u06FF]/.test(text)) recommendations.push('المحتوى لا يحتوي على أحرف عربية؛ قد يحتاج إلى قالب لغة مختلف.');
    if (tableLikeLines.length) recommendations.push('تم اكتشاف أسطر تشبه الجداول؛ راجع حدود الأعمدة قبل التنسيق.');
    if (!dates.length) recommendations.push('لم يتم اكتشاف تاريخ رقمي واضح.');
    return {
      version: '1.0.0',
      sourcePreserved: true,
      sourceLength: text.length,
      lineCount: lines.length,
      nonEmptyLineCount: nonEmpty.length,
      paragraphCount: paragraphs.length,
      headingCount: headings.length,
      headings: headings.map(item => ({ text: item.text.trim(), line: item.index + 1 })),
      dates,
      tableLikeLines,
      numberedItemCount: numberedItems.length,
      classification: classify(text),
      recommendations
    };
  }

  const api = { version: '1.0.0', normalize, classify, analyze };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArabicDocumentAnalyzer = api;
})(typeof window !== 'undefined' ? window : this);
