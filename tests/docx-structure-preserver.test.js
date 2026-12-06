const assert = require('node:assert/strict');
const Preserver = require('../docx-structure-preserver.js');

(async () => {
  assert.equal(Preserver.version, '1.0.0');
  assert.throws(() => Preserver.formatDocumentXml('<w:document/>', {}, {}), /واجهات XML DOM/);
  assert.throws(() => Preserver.formatStylesXml('<w:styles/>', {}, {}), /DOM DOM|واجهات XML DOM/);
  await assert.rejects(Preserver.formatArrayBuffer('not-a-buffer', {}), /ArrayBuffer/);
  await assert.rejects(Preserver.formatArrayBuffer(new ArrayBuffer(8), {}), /JSZip/);
  await assert.rejects(
    Preserver.formatArrayBuffer(new ArrayBuffer(8), {
      JSZip: { loadAsync: async () => ({ file: () => null }) },
      DOMParser: function(){},
      XMLSerializer: function(){}
    }),
    /لا يحتوي على word\\/document.xml/
  );
  console.log('DOCX Structure Preserver validation tests: PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
