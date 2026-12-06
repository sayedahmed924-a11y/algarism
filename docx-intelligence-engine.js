/* =========================================================================
 * DOCX Intelligence Engine - additive module 1.0.0
 * Understands existing OOXML structure and applies conservative semantic
 * formatting while preserving package parts and source content.
 * Requires JSZip, DOMParser, XMLSerializer and DocxStructurePreserver.
 * ========================================================================= */
(function(root) {
  'use strict';
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
  const R = 'http://schemas.openxmlformats.org/package/2006/relationships';

  function assert(ok, message) { if (!ok) throw new Error(message); }
  function entriesForPackage(names) {
    return names.filter(name => /^word\/(document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml$/i.test(name));
  }
  function classifyParagraphStyle(styleId, outlineLevel) {
    const id = String(styleId || '').toLowerCase();
    if (id === 'title') return 'title';
    if (id === 'subtitle') return 'subtitle';
    if (/^heading[1-9]$/.test(id)) return 'heading';
    if (outlineLevel !== null && outlineLevel !== undefined && /^\d+$/.test(String(outlineLevel))) return 'heading';
    return 'body';
  }
  function parse(xml, env) {
    assert(env && env.DOMParser && env.XMLSerializer, 'واجهات XML DOM غير متاحة.');
    const doc = new env.DOMParser().parseFromString(xml, 'application/xml');
    assert(!doc.getElementsByTagName('parsererror').length, 'تعذر تحليل أحد أجزاء XML.');
    return doc;
  }
  function localChildren(parent, namespace, local) {
    return Array.from(parent.childNodes).filter(n => n.nodeType === 1 && n.namespaceURI === namespace && n.localName === local);
  }
  function ensure(parent, namespace, qname, insertFirst) {
    const local = qname.split(':').pop();
    let node = localChildren(parent, namespace, local)[0];
    if (!node) {
      node = parent.ownerDocument.createElementNS(namespace, qname);
      if (insertFirst && parent.firstChild) parent.insertBefore(node, parent.firstChild);
      else parent.appendChild(node);
    }
    return node;
  }
  function insertAfter(parent, node, anchor) {
    if (anchor && anchor.parentNode === parent) {
      if (anchor.nextSibling) parent.insertBefore(node, anchor.nextSibling);
      else parent.appendChild(node);
    } else if (parent.firstChild) parent.insertBefore(node, parent.firstChild);
    else parent.appendChild(node);
  }
  function setW(node, key, value) { node.setAttributeNS(W, 'w:' + key, value); }

  function inspectXml(xml, env) {
    const doc = parse(xml, env);
    const paragraphs = Array.from(doc.getElementsByTagNameNS(W, 'p'));
    const tables = Array.from(doc.getElementsByTagNameNS(W, 'tbl'));
    const rows = Array.from(doc.getElementsByTagNameNS(W, 'tr'));
    const cells = Array.from(doc.getElementsByTagNameNS(W, 'tc'));
    const headings = [];
    paragraphs.forEach((p, index) => {
      const pPr = localChildren(p, W, 'pPr')[0];
      const pStyle = pPr && localChildren(pPr, W, 'pStyle')[0];
      const outline = pPr && localChildren(pPr, W, 'outlineLvl')[0];
      const styleId = pStyle && (pStyle.getAttributeNS(W, 'val') || pStyle.getAttribute('w:val'));
      const level = outline && (outline.getAttributeNS(W, 'val') || outline.getAttribute('w:val'));
      const kind = classifyParagraphStyle(styleId, level);
      if (kind !== 'body') headings.push({ paragraph: index + 1, styleId: styleId || '', kind });
    });
    return {
      paragraphCount: paragraphs.length,
      tableCount: tables.length,
      rowCount: rows.length,
      cellCount: cells.length,
      headingCount: headings.length,
      headings,
      drawingCount: doc.getElementsByTagNameNS(W, 'drawing').length,
      legacyPictureCount: doc.getElementsByTagNameNS(W, 'pict').length,
      hyperlinkCount: doc.getElementsByTagNameNS(W, 'hyperlink').length,
      sectionCount: doc.getElementsByTagNameNS(W, 'sectPr').length,
      textNodeCount: doc.getElementsByTagNameNS(W, 't').length
    };
  }

  function enhanceSemanticXml(xml, env, options) {
    const doc = parse(xml, env);
    const opts = options || {};
    const paragraphs = Array.from(doc.getElementsByTagNameNS(W, 'p'));
    const tables = Array.from(doc.getElementsByTagNameNS(W, 'tbl'));
    let headingKeepNext = 0;
    let rtlTables = 0;

    paragraphs.forEach(p => {
      const pPr = localChildren(p, W, 'pPr')[0];
      if (!pPr) return;
      const pStyle = localChildren(pPr, W, 'pStyle')[0];
      const outline = localChildren(pPr, W, 'outlineLvl')[0];
      const styleId = pStyle && (pStyle.getAttributeNS(W, 'val') || pStyle.getAttribute('w:val'));
      const level = outline && (outline.getAttributeNS(W, 'val') || outline.getAttribute('w:val'));
      if (classifyParagraphStyle(styleId, level) === 'body') return;
      if (!localChildren(pPr, W, 'keepNext').length) {
        const keep = doc.createElementNS(W, 'w:keepNext');
        setW(keep, 'val', '1');
        const styleNode = localChildren(pPr, W, 'pStyle')[0];
        insertAfter(pPr, keep, styleNode);
      }
      headingKeepNext++;
    });

    if (opts.enableRtlTables !== false) {
      tables.forEach(table => {
        const tblPr = localChildren(table, W, 'tblPr')[0] || ensure(table, W, 'w:tblPr', true);
        if (!localChildren(tblPr, W, 'bidiVisual').length) {
          const bidi = doc.createElementNS(W, 'w:bidiVisual');
          setW(bidi, 'val', '1');
          const anchors = ['tblStyle', 'tblpPr', 'tblOverlap'].map(name => localChildren(tblPr, W, name)[0]).filter(Boolean);
          insertAfter(tblPr, bidi, anchors.length ? anchors[anchors.length - 1] : null);
        }
        rtlTables++;
      });
    }
    return {
      xml: new env.XMLSerializer().serializeToString(doc),
      headingKeepNext,
      rtlTables
    };
  }

  async function formatArrayBuffer(arrayBuffer, libraries, options) {
    assert(arrayBuffer instanceof ArrayBuffer || ArrayBuffer.isView(arrayBuffer), 'يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
    assert(libraries && libraries.JSZip && typeof libraries.JSZip.loadAsync === 'function', 'مكتبة JSZip مطلوبة.');
    assert(libraries.DOMParser && libraries.XMLSerializer, 'واجهات XML DOM غير متاحة.');
    assert(libraries.DocxStructurePreserver && typeof libraries.DocxStructurePreserver.formatDocumentXml === 'function',
      'محرك الحفاظ على بنية DOCX غير متاح.');

    const zip = await libraries.JSZip.loadAsync(arrayBuffer);
    const names = Object.keys(zip.files).filter(name => !zip.files[name].dir);
    const xmlParts = entriesForPackage(names);
    assert(xmlParts.includes('word/document.xml'), 'الملف لا يحتوي على word/document.xml صالح.');
    const opts = options || {};
    const summary = {
      xmlPartsProcessed: 0, paragraphCount: 0, runCount: 0, tableCount: 0,
      rowCount: 0, cellCount: 0, headingCount: 0, headingKeepNext: 0,
      drawingCount: 0, legacyPictureCount: 0, hyperlinkCount: 0,
      sectionCount: 0, textNodeCount: 0, rtlTables: 0,
      processedParts: [], preservedPackageParts: names.length - xmlParts.length
    };

    for (const name of xmlParts) {
      const part = zip.file(name);
      if (!part) continue;
      const original = await part.async('string');
      const inspected = inspectXml(original, libraries);
      const formatted = libraries.DocxStructurePreserver.formatDocumentXml(original, libraries, opts);
      const semantic = enhanceSemanticXml(formatted.xml, libraries, opts);
      zip.file(name, semantic.xml);
      summary.xmlPartsProcessed++;
      summary.paragraphCount += formatted.paragraphCount;
      summary.runCount += formatted.runCount;
      summary.tableCount += inspected.tableCount;
      summary.rowCount += inspected.rowCount;
      summary.cellCount += inspected.cellCount;
      summary.headingCount += inspected.headingCount;
      summary.headingKeepNext += semantic.headingKeepNext;
      summary.drawingCount += inspected.drawingCount;
      summary.legacyPictureCount += inspected.legacyPictureCount;
      summary.hyperlinkCount += inspected.hyperlinkCount;
      summary.sectionCount += inspected.sectionCount;
      summary.textNodeCount += inspected.textNodeCount;
      summary.rtlTables += semantic.rtlTables;
      summary.processedParts.push(name);
    }

    const stylesPart = zip.file('word/styles.xml');
    if (stylesPart) {
      const styles = libraries.DocxStructurePreserver.formatStylesXml(
        await stylesPart.async('string'), libraries, opts
      );
      if (styles.updated) zip.file('word/styles.xml', styles.xml);
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    return {
      blob,
      analysis: summary,
      sourceStructurePreserved: true,
      note: 'تمت معالجة أجزاء النص الموجودة فقط. لم يتم إنشاء محتوى جديد أو حذف عناصر من حزمة DOCX.'
    };
  }

  const api = {
    version: '1.0.0',
    entriesForPackage,
    classifyParagraphStyle,
    inspectXml,
    enhanceSemanticXml,
    formatArrayBuffer
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DocxIntelligenceEngine = api;
})(typeof window !== 'undefined' ? window : this);
