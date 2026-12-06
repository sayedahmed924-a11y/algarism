/* =========================================================================
 * Arabic DOCX Formatter - additive module 1.0.0
 * Applies the Arabic layout recommendations to a real DOCX document.
 * The input text is never rewritten, summarized, reordered, or removed.
 * Requires the caller to provide the docx library (no hidden CDN dependency).
 * CommonJS + browser global.
 * ========================================================================= */
(function(root) {
  'use strict';

  function requireApi(value, name) {
    if (!value || typeof value !== 'object') throw new TypeError(name + ' is required.');
  }

  function buildDocument(sourceText, options, libraries) {
    if (typeof sourceText !== 'string') throw new TypeError('يجب إدخال نص المستند كسلسلة نصية.');
    requireApi(libraries, 'libraries');
    const docx = libraries.docx || libraries;
    requireApi(docx, 'docx');
    ['Document', 'Paragraph', 'TextRun', 'AlignmentType', 'HeadingLevel'].forEach(key => {
      if (!docx[key]) throw new Error('مكتبة DOCX لا تحتوي على ' + key);
    });
    const analyzer = libraries.analyzer || root.ArabicDocumentAnalyzer;
    const layoutEngine = libraries.layout || root.ArabicLayoutEngine;
    requireApi(analyzer, 'ArabicDocumentAnalyzer');
    requireApi(layoutEngine, 'ArabicLayoutEngine');

    const analysis = analyzer.analyze(sourceText);
    const opts = options && typeof options === 'object' ? options : {};
    const layout = layoutEngine.suggestLayout(analysis, opts);
    const lines = sourceText.split(/\r\n|\n|\r/);
    const headingByLine = new Map((analysis.headings || []).map(item => [item.line, item.text]));
    const colors = {
      navy: '17365D', blue: '245A91', burgundy: '7F1D3A',
      teal: '0F766E', green: '166534'
    };
    const accent = colors[layout.header.accent] || colors.navy;
    const alignment = layout.paragraphs.alignment === 'right'
      ? docx.AlignmentType.RIGHT : docx.AlignmentType.JUSTIFIED;
    const children = lines.map((line, index) => {
      const lineNumber = index + 1;
      const isHeading = headingByLine.has(lineNumber);
      const isFirstContent = index === 0 && line.trim().length > 0;
      const textRun = new docx.TextRun({
        text: line,
        font: opts.fontFamily || layout.fontFamily,
        size: isHeading ? (layout.heading.level1 * 2) : (layout.bodyFontSizePt * 2),
        bold: isHeading || isFirstContent,
        color: isHeading ? accent : '202938',
        rightToLeft: true
      });
      return new docx.Paragraph({
        children: [textRun],
        heading: isHeading ? docx.HeadingLevel.HEADING_1 : undefined,
        alignment: isHeading ? docx.AlignmentType.RIGHT : alignment,
        bidirectional: true,
        keepNext: isHeading,
        spacing: {
          before: isHeading ? 260 : 0,
          after: isHeading ? 120 : Math.round(layout.paragraphSpacingPt * 20),
          line: Math.round(layout.lineSpacing * 240)
        },
        indent: !isHeading && layout.paragraphs.indentFirstLineMm
          ? { firstLine: Math.round(layout.paragraphs.indentFirstLineMm * 56.7) }
          : undefined
      });
    });

    const doc = new docx.Document({
      creator: 'Algarism Arabic DOCX Formatter',
      title: opts.title || 'مستند عربي منسق',
      description: 'تم تطبيق قالب تنسيق مع الحفاظ على نص المصدر.',
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: {
              top: 1247, bottom: 1247,
              right: 1361, left: 1361,
              header: 567, footer: 567
            }
          }
        },
        children
      }]
    });

    return {
      document: doc,
      analysis,
      layout,
      sourceText,
      sourcePreserved: true,
      lineCount: lines.length
    };
  }

  async function toBlob(sourceText, options, libraries) {
    const result = buildDocument(sourceText, options, libraries);
    const docx = libraries.docx || libraries;
    if (!docx.Packer || typeof docx.Packer.toBlob !== 'function') {
      throw new Error('Packer.toBlob غير متاح في إصدار مكتبة DOCX الحالي.');
    }
    const blob = await docx.Packer.toBlob(result.document);
    return { blob, analysis: result.analysis, layout: result.layout,
      sourcePreserved: true, lineCount: result.lineCount };
  }

  const api = { version: '1.0.0', buildDocument, toBlob };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ArabicDocxFormatter = api;
})(typeof window !== 'undefined' ? window : this);
