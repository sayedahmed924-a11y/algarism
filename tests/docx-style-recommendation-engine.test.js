const assert=require('node:assert/strict');
const E=require('../docx-style-recommendation-engine.js');
const semantic={classification:{type:'official_letter'},paragraphs:[
 {index:1,type:'document_title',label:'عنوان',confidence:.9},
 {index:2,type:'recipient',label:'مخاطب',confidence:.8},
 {index:3,type:'body',label:'متن',confidence:.4},
 {index:4,type:'signature',label:'توقيع',confidence:.7}
]};
const tables={tables:[{index:1,type:'academic',label:'جدول أكاديمي',confidence:.8,headerDetected:true}]};
const r=E.recommend(semantic,tables);
assert.equal(r.profile,'official_letter');
assert.equal(r.direction,'rtl');
assert.equal(r.sourcePreserved,true);
assert.equal(r.appliesChanges,false);
assert.equal(r.paragraphStyles.length,4);
assert.equal(r.paragraphStyles[0].style,'title');
assert.equal(r.paragraphStyles[2].reviewRequired,true);
assert.equal(r.tables[0].headerStyle,'detected_header');
assert.equal(E.listProfiles().length,6);
assert.equal(E.chooseProfile({classification:{type:'financial'}}),'financial_statement');
assert.equal(E.chooseProfile({paragraphs:[{text:'المصروفات الدراسية والمبلغ المدفوع'}]}),'financial_statement');
console.log('DOCX style recommendation tests: PASS');
