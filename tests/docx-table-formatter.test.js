const assert=require('node:assert/strict');
const T=require('../docx-table-formatter.js');
assert.equal(T.version,'1.0.0');
assert.throws(()=>T.enhanceXml('<w:document/>',{},{}),/محرك تحليل الجداول غير متاح/);
(async()=>{
 await assert.rejects(T.formatArrayBuffer('bad',{}),/ArrayBuffer/);
 await assert.rejects(T.formatArrayBuffer(new ArrayBuffer(4),{}),/JSZip/);
 console.log('DOCX table formatter validation tests: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
