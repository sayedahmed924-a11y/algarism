const assert=require('node:assert/strict');
const E=require('../docx-table-layout-engine.js');
assert.equal(E.version,'1.0.0');
assert.equal(E.detectColumn(['١٢٣','456']).type,'number');
assert.equal(E.detectColumn(['2026/12/06','2025-01-02']).type,'date');
assert.equal(E.detectColumn(['1250 جنيه','300 جم']).type,'money');
assert.equal(E.detectColumn(['أحمد محمد','سارة علي']).type,'name');
assert.equal(E.detectColumn(['001245','002311']).type,'code');
assert.equal(E.detectColumn(['١٢٣','456']).type,'number');
assert.equal(E.detectColumn(['نص طويل','عبارة عامة']).type,'text');
assert.throws(()=>E.analyzeXml('<w:document/>',{}),/واجهات XML DOM/);
(async()=>{
 await assert.rejects(E.formatArrayBuffer('bad',{}),/ArrayBuffer/);
 await assert.rejects(E.formatArrayBuffer(new ArrayBuffer(8),{}),/JSZip/);
 console.log('DOCX table layout engine tests: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
