const assert=require('node:assert/strict');
const Pipeline=require('../docx-unified-pipeline.js');
const Semantic=require('../docx-semantic-document-engine.js');
const Tables=require('../docx-table-intelligence.js');
assert.equal(Pipeline.version,'1.0.0');
const engines={DocxSemanticDocumentEngine:Semantic,DocxTableIntelligence:Tables,DocxIntelligenceEngine:{}};
const source='جامعة القاهرة\nالسيد الأستاذ/ عميد الكلية\nالموضوع: طلب إفادة\nيرجى التكرم باتخاذ اللازم.';
const result=Pipeline.analyzeText(source,engines);
assert.equal(result.sourcePreserved,true);
assert.equal(result.readOnly,true);
assert.equal(result.semantic.paragraphCount,4);
assert.equal(result.semantic.paragraphs.map(p=>p.text).join('\n'),source);
assert.throws(()=>Pipeline.analyzeText(source,{}),/المحرك المطلوب/);
(async()=>{
 await assert.rejects(Pipeline.analyzeArrayBuffer('bad',{}),/ArrayBuffer/);
 await assert.rejects(Pipeline.analyzeArrayBuffer(new ArrayBuffer(8),{JSZip:{loadAsync:async()=>({files:{}})}}),/المحرك المطلوب/);
 console.log('DOCX Unified Pipeline tests: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
