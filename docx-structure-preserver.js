/* =========================================================================
 * DOCX Structure Preserver - additive module 1.0.0
 * Updates RTL/font properties inside an existing DOCX package.
 * Keeps the OOXML document tree, tables, drawings, images, hyperlinks,
 * headers, footers, relationships and embedded parts in place.
 * Requires JSZip + browser XML DOM APIs to be injected by the caller.
 * ========================================================================= */
(function(root) {
  'use strict';
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function parseXml(xml, Parser) {
    const doc = new Parser().parseFromString(xml, 'application/xml');
    assert(!doc.getElementsByTagName('parsererror').length, 'تعذر تحليل ملف XML داخل مستند Word.');
    return doc;
  }

  function firstChildElement(parent, namespace, localName) {
    return Array.from(parent.childNodes).find(node =>
      node.nodeType === 1 && node.namespaceURI === namespace && node.localName === localName
    ) || null;
  }

  function ensureFirst(parent, namespace, qualifiedName) {
    const local = qualifiedName.split(':').pop();
    let element = firstChildElement(parent, namespace, local);
    if (!element) {
      element = parent.ownerDocument.createElementNS(namespace, qualifiedName);
      parent.insertBefore(element, parent.firstChild);
    }
    return element;
  }

  function setWordAttribute(element, name, value) {
    element.setAttributeNS(W, 'w:' + name, value);
  }

  function formatDocumentXml(xml, env, options) {
    const Parser = env.DOMParser;
    const Serializer = env.XMLSerializer;
    assert(Parser && Serializer, 'واجهات XML DOM غير متاحة في هذا المتصفح.');
    const documentXml = parseXml(xml, Parser);
    const paragraphs = Array.from(documentXml.getElementsByTagNameNS(W, 'p'));
    const runs = Array.from(documentXml.getElementsByTagNameNS(W, 'r'));
    const opts = options || {};
    const font = String(opts.fontFamily || 'Tahoma');
    let paragraphCount = 0;
    let runCount = 0;

    paragraphs.forEach(paragraph => {
      const pPr = ensureFirst(paragraph, W, 'w:pPr');
      const bidi = ensureFirst(pPr, W, 'w:bidi');
      setWordAttribute(bidi, 'val', '1');
      if (opts.forceRightAlignment) {
        const jc = ensureFirst(pPr, W, 'w:jc');
        setWordAttribute(jc, 'val', 'right');
      }
      paragraphCount++;
    });

    runs.forEach(run => {
      const rPr = ensureFirst(run, W, 'w:rPr');
      const rtl = ensureFirst(rPr, W, 'w:rtl');
      setWordAttribute(rtl, 'val', '1');
      const fonts = ensureFirst(rPr, W, 'w:rFonts');
      ['ascii', 'hAnsi', 'eastAsia', 'cs'].forEach(key => setWordAttribute(fonts, key, font));
      runCount++;
    });

    return {
      xml: new Serializer().serializeToString(documentXml),
      paragraphCount,
      runCount
    };
  }

  function formatStylesXml(xml, env, options) {
    assert(env && env.DOMParser && env.XMLSerializer, 'واجهات XML DOM غير متاحة.');
    const doc = parseXml(xml, env.DOMParser);
    const styles = Array.from(doc.getElementsByTagNameNS(W, 'style'));
    const normal = styles.find(style => style.getAttributeNS(W, 'styleId') === 'Normal');
    if (!normal) return { xml, updated: false };
    const rPr = ensureFirst(normal, W, 'w:rPr');
    const fonts = ensureFirst(rPr, W, 'w:rFonts');
    const font = String(options && options.fontFamily || 'Tahoma');
    ['ascii', 'hAnsi', 'eastAsia', 'cs'].forEach(key => setWordAttribute(fonts, key, font));
    const rtl = ensureFirst(rPr, W, 'w:rtl');
    setWordAttribute(rtl, 'val', '1');
    return { xml: new env.XMLSerializer().serializeToString(doc), updated: true };
  }

  async function formatArrayBuffer(arrayBuffer, libraries, options) {
    assert(arrayBuffer instanceof ArrayBuffer || ArrayBuffer.isView(arrayBuffer),
      'يجب تمرير ملف DOCX بصيغة ArrayBuffer أو TypedArray.');
    assert(libraries && libraries.JSZip && typeof libraries.JSZip.loadAsync === 'function',
      'مكتبة JSZip مطلوبة لمعالجة حزمة Word.');
    assert(libraries.DOMParser && libraries.XMLSerializer,
      'واجهات XML DOM غير متاحة.');
    const zip = await libraries.JSZip.loadAsync(arrayBuffer);
    const documentPart = zip.file('word/document.xml');
    assert(documentPart, 'الملف لا يحتوي على word/document.xml صالح.');
    const documentXml = await documentPart.async('string');
    const formatted = formatDocumentXml(documentXml, libraries, options);
    zip.file('word/document.xml', formatted.xml);

    const stylesPart = zip.file('word/styles.xml');
    let stylesUpdated = false;
    if (stylesPart) {
      const stylesXml = await stylesPart.async('string');
      const stylesResult = formatStylesXml(stylesXml, libraries, options);
      if (stylesResult.updated) {
        zip.file('word/styles.xml', stylesResult.xml);
        stylesUpdated = true;
      }
    }

    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    return {
      blob,
      paragraphCount: formatted.paragraphCount,
      runCount: formatted.runCount,
      stylesUpdated,
      sourceStructurePreserved: true,
      modifiedParts: stylesUpdated ? ['word/document.xml', 'word/styles.xml'] : ['word/document.xml'],
      note: 'تم تعديل خصائص اتجاه النص والخط فقط؛ لم تُحذف أجزاء المستند أو عناصره.'
    };
  }

  const api = {
    version: '1.0.0',
    formatDocumentXml,
    formatStylesXml,
    formatArrayBuffer
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DocxStructurePreserver = api;
})(typeof window !== 'undefined' ? window : this);
