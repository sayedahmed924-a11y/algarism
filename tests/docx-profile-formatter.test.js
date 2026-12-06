const assert=require('node:assert/strict');
const F=require('../docx-profile-formatter.js');
assert.equal(F.version,'1.0.0');
assert.throws(()=>F.applyXml('<w:document/>',{}, {},{}),/DOMParser/);
(async()=>{
 await assert.rejects(F.formatArrayBuffer('bad',{}),/ArrayBuffer/);
 await assert.rejects(F.formatArrayBuffer(new ArrayBuffer(4),{}),/JSZip/);
 console.log('DOCX profile formatter validation tests: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
