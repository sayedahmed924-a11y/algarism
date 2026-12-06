/* =========================================================================
 * Arabic Layout Engine - additive module 1.0.0
 * Produces presentation guidance only. It never edits source text.
 * CommonJS + browser global; no external dependencies.
 * ========================================================================= */
(function(root) {
  'use strict';

  const clone = value => JSON.parse(JSON.stringify(value));
  const BASE = {
    direction: 'rtl',
    language: 'ar',
    fontFamily: 'Tahoma, Arial, sans-serif',
    bodyFontSizePt: 14,
    lineSpacing: 1.6,
    paragraphSpacingPt: 6,
    page: { size: 'A4', marginMm: { top: 22, right: 24, bottom: 22, left: 24 } },
    header: { enabled: true, alignment: 'center', accent: 'navy' },
    footer: { enabled: true, pageNumbers: true },
    tables: { direction: 'rtl', headerEmphasis: true, borders: 'light', repeatHeader: true },
    signature: { enabled: false, alignment: 'left', reservedLines: 3 },
    preserveSource: true
  };

  const TEMPLATES = {
    official_letter: {
      name: 'خطاب رسمي',
      heading: { alignment: 'center', level1: 17, level2: 15, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'justify', indentFirstLineMm: 5 },
      header: { enabled: true, alignment: 'center', accent: 'navy' },
      signature: { enabled: true, alignment: 'left', reservedLines: 4 },
      sections: ['جهة الإصدار', 'الجهة المرسل إليها', 'الموضوع', 'نص الخطاب', 'التوقيع']
    },
    administrative_decision: {
      name: 'قرار إداري',
      heading: { alignment: 'center', level1: 18, level2: 15, bold: true },
      title: { alignment: 'center', bold: true, underline: true },
      paragraphs: { alignment: 'justify', indentFirstLineMm: 0 },
      header: { enabled: true, alignment: 'center', accent: 'burgundy' },
      signature: { enabled: true, alignment: 'left', reservedLines: 4 },
      sections: ['جهة الإصدار', 'رقم القرار وتاريخه', 'الديباجة', 'مواد القرار', 'التوقيعات']
    },
    meeting_minutes: {
      name: 'محضر اجتماع',
      heading: { alignment: 'right', level1: 16, level2: 14, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'justify', indentFirstLineMm: 0 },
      header: { enabled: true, alignment: 'center', accent: 'teal' },
      signature: { enabled: true, alignment: 'center', reservedLines: 3 },
      sections: ['بيانات الاجتماع', 'الحاضرون', 'جدول الأعمال', 'المناقشات', 'التوصيات', 'التوقيعات']
    },
    report: {
      name: 'تقرير',
      heading: { alignment: 'right', level1: 18, level2: 15, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'justify', indentFirstLineMm: 4 },
      header: { enabled: true, alignment: 'right', accent: 'blue' },
      signature: { enabled: true, alignment: 'left', reservedLines: 3 },
      sections: ['عنوان التقرير', 'الملخص التنفيذي', 'المقدمة', 'العرض والتحليل', 'النتائج', 'التوصيات']
    },
    academic_statement: {
      name: 'بيان أكاديمي',
      heading: { alignment: 'center', level1: 16, level2: 14, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'right', indentFirstLineMm: 0 },
      header: { enabled: true, alignment: 'center', accent: 'navy' },
      tables: { direction: 'rtl', headerEmphasis: true, borders: 'grid', repeatHeader: true },
      signature: { enabled: true, alignment: 'left', reservedLines: 3 },
      sections: ['بيانات الطالب', 'القيد والتسجيل', 'النتائج الدراسية', 'المقررات', 'الحالة الدراسية', 'اعتماد البيان']
    },
    financial_statement: {
      name: 'بيان مالي',
      heading: { alignment: 'center', level1: 16, level2: 14, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'right', indentFirstLineMm: 0 },
      header: { enabled: true, alignment: 'center', accent: 'green' },
      tables: { direction: 'rtl', headerEmphasis: true, borders: 'grid', repeatHeader: true },
      signature: { enabled: true, alignment: 'left', reservedLines: 3 },
      sections: ['بيانات صاحب الشأن', 'تفاصيل الرسوم', 'المدفوعات', 'المتبقي', 'اعتماد الإدارة المالية']
    },
    general_document: {
      name: 'مستند عام',
      heading: { alignment: 'right', level1: 16, level2: 14, bold: true },
      title: { alignment: 'center', bold: true, underline: false },
      paragraphs: { alignment: 'justify', indentFirstLineMm: 0 },
      signature: { enabled: false, alignment: 'left', reservedLines: 0 },
      sections: ['العنوان', 'المحتوى', 'الخاتمة']
    }
  };

  function getTemplate(type) {
    return clone(TEMPLATES[type] || TEMPLATES.general_document);
  }

  function suggestLayout(analysis, options) {
    if (!analysis || typeof analysis !== 'object') throw new TypeError('نتيجة التحليل مطلوبة.');
    const opts = options && typeof options === 'object' ? options : {};
    const detected = analysis.classification && analysis.classification.type;
    const type = opts.type && TEMPLATES[opts.type] ? opts.type :
      (detected && TEMPLATES[detected] ? detected : 'general_document');
    const template = getTemplate(type);
    const config = Object.assign({}, clone(BASE), {
      heading: template.heading,
      title: template.title,
      paragraphs: template.paragraphs,
      sections: template.sections,
      header: Object.assign({}, BASE.header, template.header || {}),
      tables: Object.assign({}, BASE.tables, template.tables || {}),
      signature: Object.assign({}, BASE.signature, template.signature || {})
    });
    if (Number(analysis.tableLikeLines && analysis.tableLikeLines.length) > 0) {
      config.tables.recommended = true;
    } else {
      config.tables.recommended = false;
    }
    config.source = {
      detectedType: detected || 'general_document',
      selectedType: type,
      classificationConfidence: Number(analysis.classification && analysis.classification.confidence) || 0,
      headingCount: Number(analysis.headingCount) || 0,
      dateCount: Array.isArray(analysis.dates) ? analysis.dates.length : 0,
      sourcePreserved: true
    };
    config.warnings = [];
    if (!config.source.headingCount) config.warnings.push('لم تُكتشف عناوين؛ لن يتم اختراع عناوين داخل النص.');
    if (config.source.detectedType !== type) config.warnings.push('تم اختيار قالب مختلف عن التصنيف المكتشف.');
    if (opts.accent) config.header.accent = String(opts.accent);
    return config;
  }

  const api = {
    version: '1.0.0',
    listTemplates: () => Object.keys(TEMPLATES).map(key => ({ type: key, name: TEMPLATES[key].name })),
    getTemplate,
    suggestLayout
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArabicLayoutEngine = api;
})(typeof window !== 'undefined' ? window : this);
