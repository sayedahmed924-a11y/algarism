const assert=require('node:assert/strict');
const TableAI=require('../docx-table-intelligence.js');
assert.equal(TableAI.version,'1.0.0');
assert.equal(TableAI.classifyTable(['اسم الطالب','رقم الطالب','القسم']).type,'student_roster');
assert.equal(TableAI.classifyTable(['المقرر','الساعات المعتمدة','التقدير']).type,'academic');
assert.equal(TableAI.classifyTable(['المبلغ','المدفوع','المتبقي']).type,'financial');
assert.equal(TableAI.classifyTable(['التاريخ','رقم القرار','الإجراء']).type,'administrative');
assert.equal(TableAI.classifyTable(['أ','ب','ج']).type,'general');
assert.throws(()=>TableAI.analyzeXml('<w:document/>',{}),/واجهات XML DOM/);
(async()=>{
 await assert.rejects(TableAI.processArrayBuffer('x',{}),/ArrayBuffer/);
 await assert.rejects(TableAI.processArrayBuffer(new ArrayBuffer(4),{}),/JSZip/);
 console.log('DOCX Table Intelligence tests: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
