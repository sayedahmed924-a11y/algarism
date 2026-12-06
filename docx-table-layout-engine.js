/* Conservative DOCX table column intelligence. Text and cell order are never changed. */
(function(root){
 'use strict';
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const RULES=[
  {type:'date',label:'تاريخ',re:/^(?:\d{1,4}[\/-]\d{1,2}[\/-]\d{1,4}|\d{1,2}\s+[\p{L}]+\s+\d{4}|\d{4}年\d{1,2}月\d{1,2}日)$/u,align:'center',weight:1.15},
  {type:'code',label:'كود أو رقم جامعي',re:/^(?:(?=.*[\p{L}])[\p{L}\d/_-]{2,}|0\d{4,}|[\d٠-٩۰-۹]{5,}[-/][\d٠-٩۰-۹]+)$/u,align:'center',weight:1.0},
  {type:'money',label:'مبلغ مالي',re:/^(?:[\d٠-٩۰-۹][\d٠-٩۰-۹,.٬٫]*\s*(?:جنيه|جم|egp|le)|(?:جنيه|جم)\s*[\d٠-٩۰-۹,.٬٫]+)$/iu,align:'left',weight:1.25},
  {type:'number',label:'قيمة رقمية',re:/^[+-]?[\d٠-٩۰-۹۰-۹]+(?:[.,٫][\d٠-٩۰-۹]+)?$/u,align:'center',weight:0.9},
  {type:'name',label:'اسم',re:/^[\p{Script=Arabic}][\p{Script=Arabic} .'-]{2,}$/u,align:'right',weight:1.8}
 ];
 function assert(v,m){if(!v)throw new Error(m);}
 function kids(n,name){return Array.from(n.childNodes||[]).filter(x=>x.nodeType===1&&x.namespaceURI===W&&x.localName===name);}
 function parse(xml,env){assert(env&&env.DOMParser&&env.XMLSerializer,'واجهات XML DOM غير متاحة.');const d=new env.DOMParser().parseFromString(xml,'application/xml');assert(!d.getElementsByTagName('parsererror').length,'تعذر تحليل XML.');return d;}
 function txt(n){return Array.from(n.getElementsByTagNameNS(W,'t')).map(x=>x.textContent||'').join('').trim();}
 function norm(s){return String(s||'').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/\s+/g,' ').trim();}
 function detect(values){
  const samples=values.map(norm).filter(Boolean),scores=RULES.map(r=>({rule:r,count:samples.filter(v=>r.re.test(v)&&!(r.type==='name'&&/(?:^|\\s)(?:نص|طويل|عبارة|عامة|بيان|معلومات|تفاصيل|ملاحظات)(?:\\s|$)/u.test(v))).length}));
  scores.sort((a,b)=>b.count-a.count);
  const best=scores[0],ratio=samples.length?best.count/samples.length:0;
  if(!best||ratio<.65)return {type:'text',label:'نص عام',confidence:0,align:'right',weight:2.2,samples:samples.length};
  return {type:best.rule.type,label:best.rule.label,confidence:Math.round(ratio*100)/100,align:best.rule.align,weight:best.rule.weight,samples:samples.length};
 }
 function analyzeXml(xml,env){
  const d=parse(xml,env),tables=Array.from(d.getElementsByTagNameNS(W,'tbl'));
  const reports=tables.map((table,i)=>{
   const rows=kids(table,'tr'),matrix=rows.map(r=>kids(r,'tc').map(txt));
   const count=matrix[0]?matrix[0].length:0,merged=rows.some(r=>kids(r,'tc').some(c=>kids(c,'tcPr').some(p=>kids(p,'gridSpan').length||kids(p,'hMerge').length||kids(p,'vMerge').length)));
   const inconsistent=matrix.some(r=>r.length!==count);
   const columns=Array.from({length:count},(_,col)=>detect(matrix.map(r=>r[col]||'')));
   return {index:i+1,rowCount:rows.length,columnCount:count,merged,inconsistent,skipped:merged||inconsistent||!count,
    skipReason:merged?'جدول يحتوي خلايا مدمجة':inconsistent?'عدد خلايا الصفوف غير متطابق':'جدول فارغ',
    columns,sourceTextPreserved:true};
  });
  return {tables:reports,tableCount:reports.length,sourceTextPreserved:true,readOnly:true};
 }
 function setW(el,k,v){el.setAttributeNS(W,'w:'+k,String(v));}
 function ordered(parent,name,order){
  let n=kids(parent,name)[0];if(n)return n;n=parent.ownerDocument.createElementNS(W,'w:'+name);
  const rank=order.indexOf(name);let before=null;
  for(const c of Array.from(parent.childNodes)){if(c.nodeType!==1||c.namespaceURI!==W)continue;const r=order.indexOf(c.localName);if(r>=0&&r>rank){before=c;break;}}
  parent.insertBefore(n,before);return n;
 }
 const TC_ORDER=['cnfStyle','tcW','gridSpan','hMerge','vMerge','tcBorders','shd','noWrap','tcMar','textDirection','tcFitText','vAlign','hideMark','headers','cellIns','cellDel','cellMerge','tcPrChange'];
 const P_ORDER=['pStyle','keepNext','keepLines','pageBreakBefore','framePr','widowControl','numPr','suppressLineNumbers','pBdr','shd','tabs','suppressAutoHyphens','kinsoku','wordWrap','overflowPunct','topLinePunct','autoSpaceDE','autoSpaceDN','bidi','adjustRightInd','snapToGrid','spacing','ind','contextualSpacing','mirrorIndents','suppressOverlap','jc','textDirection','textAlignment','textboxTightWrap','outlineLvl','divId','cnfStyle','rPr','sectPr','pPrChange'];
 function alignCell(cell,kind){
  const tcPr=ordered(cell,'tcPr',TC_ORDER),v=ordered(tcPr,'vAlign',TC_ORDER);setW(v,'val','center');
  Array.from(cell.getElementsByTagNameNS(W,'p')).forEach(p=>{const pp=ordered(p,'pPr',P_ORDER),jc=ordered(pp,'jc',P_ORDER);setW(jc,'val',kind==='text'||kind==='name'?'right':kind==='money'?'left':'center');});
 }
 function applyXml(xml,env,options){
  const report=analyzeXml(xml,env),doc=parse(xml,env),tables=Array.from(doc.getElementsByTagNameNS(W,'tbl'));let applied=0,skipped=0;
  tables.forEach((table,i)=>{const r=report.tables[i];if(!r||r.skipped){skipped++;return;}
   const rows=kids(table,'tr');rows.forEach(row=>kids(row,'tc').forEach((cell,col)=>{alignCell(cell,r.columns[col].type);applied++;}));
  });
  return {xml:new env.XMLSerializer().serializeToString(doc),analysis:report,formattedCells:applied,skippedTables:skipped,sourceTextPreserved:true};
 }
 async function formatArrayBuffer(buffer,libraries,options){
  assert(buffer instanceof ArrayBuffer||ArrayBuffer.isView(buffer),'يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  assert(libraries&&libraries.JSZip&&typeof libraries.JSZip.loadAsync==='function','مكتبة JSZip مطلوبة.');
  const zip=await libraries.JSZip.loadAsync(buffer),names=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  assert(names.includes('word/document.xml'),'الملف لا يحتوي على word/document.xml.');
  const summary={parts:[],tableCount:0,formattedCells:0,skippedTables:0,tables:[]};
  for(const name of names){const result=applyXml(await zip.file(name).async('string'),libraries,options);zip.file(name,result.xml);summary.parts.push(name);summary.tableCount+=result.analysis.tableCount;summary.formattedCells+=result.formattedCells;summary.skippedTables+=result.skippedTables;summary.tables.push(...result.analysis.tables.map(t=>Object.assign({part:name},t)));}
  return {blob:await zip.generateAsync({type:'blob',compression:'DEFLATE'}),analysis:summary,sourceTextPreserved:true,note:'تم ضبط محاذاة الخلايا حسب نوع البيانات. تم تجاوز الجداول ذات الخلايا المدمجة أو البنية غير المنتظمة دون تغييرها.'};
 }
 const api={version:'1.0.0',detectColumn:detect,analyzeXml,applyXml,formatArrayBuffer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxTableLayoutEngine=api;
})(typeof window!=='undefined'?window:this);
