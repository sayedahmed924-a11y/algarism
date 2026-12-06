/* DOCX Table Intelligence - additive, conservative OOXML table analysis */
(function(root){
 'use strict';
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const CATEGORIES=[
  {type:'academic',label:'جدول أكاديمي',words:['المقرر','المادة','الفرقة','الترم','الفصل الدراسي','التقدير','الدرجة','الساعات المعتمدة','كود المقرر','gpa','credit']},
  {type:'financial',label:'جدول مالي',words:['المبلغ','الرسوم','المصروفات','المدفوع','المتبقي','الإجمالي','الخصم','السداد','جنيه','رقم الإيصال']},
  {type:'student_roster',label:'كشف طلاب',words:['اسم الطالب','الاسم','رقم الجلوس','رقم الطالب','كود الطالب','الرقم القومي','الحالة','القسم']},
  {type:'administrative',label:'جدول إداري',words:['التاريخ','الإجراء','الموضوع','المسؤول','جهة الاختصاص','رقم القرار','رقم الصادر','التوقيع']}
 ];
 function textOf(node){
  return Array.from(node.getElementsByTagNameNS(W,'t')).map(n=>n.textContent||'').join(' ').replace(/\s+/g,' ').trim();
 }
 function normalize(s){
  return String(s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').replace(/\s+/g,' ').trim();
 }
 function classifyTable(cellsText){
  const all=normalize(cellsText.join(' | '));
  const scores=CATEGORIES.map(cat=>({type:cat.type,label:cat.label,score:cat.words.reduce((n,w)=>n+(all.includes(normalize(w))?1:0),0)}));
  scores.sort((a,b)=>b.score-a.score);
  const top=scores[0], second=scores[1];
  return top.score===0||top.score===(second&&second.score)?{type:'general',label:'جدول عام',confidence:0,scores}:{type:top.type,label:top.label,confidence:Math.min(.98,.45+top.score*.12),scores};
 }
 function parse(xml,env){
  if(!env||!env.DOMParser||!env.XMLSerializer) throw new Error('واجهات XML DOM غير متاحة.');
  const doc=new env.DOMParser().parseFromString(xml,'application/xml');
  if(doc.getElementsByTagName('parsererror').length) throw new Error('تعذر تحليل XML الخاص بالجداول.');
  return doc;
 }
 function children(parent,local){
  return Array.from(parent.childNodes).filter(n=>n.nodeType===1&&n.namespaceURI===W&&n.localName===local);
 }
 function ensure(parent,local,qname,first){
  let node=children(parent,local)[0];
  if(!node){node=parent.ownerDocument.createElementNS(W,qname);if(first&&parent.firstChild)parent.insertBefore(node,parent.firstChild);else parent.appendChild(node);}
  return node;
 }
 function after(parent,node,anchor){
  if(anchor&&anchor.parentNode===parent){if(anchor.nextSibling)parent.insertBefore(node,anchor.nextSibling);else parent.appendChild(node);}
  else if(parent.firstChild)parent.insertBefore(node,parent.firstChild);else parent.appendChild(node);
 }
 function setW(node,key,value){node.setAttributeNS(W,'w:'+key,value);}
 function setHeaderCell(cell,doc,fill){
  const tcPr=children(cell,'tcPr')[0]||ensure(cell,'tcPr','w:tcPr',true);
  if(!children(tcPr,'shd').length){
   const shd=doc.createElementNS(W,'w:shd');setW(shd,'val','clear');setW(shd,'color','auto');setW(shd,'fill',fill);
   const anchors=['tcW','gridSpan','hMerge','vMerge','tcBorders'].map(name=>children(tcPr,name)[0]).filter(Boolean);
   after(tcPr,shd,anchors.length?anchors[anchors.length-1]:null);
  }
  const runs=Array.from(cell.getElementsByTagNameNS(W,'r'));
  runs.forEach(run=>{
   const rPr=children(run,'rPr')[0]||ensure(run,'rPr','w:rPr',true);
   if(!children(rPr,'b').length){
    const bold=doc.createElementNS(W,'w:b');setW(bold,'val','1');
    const fonts=children(rPr,'rFonts')[0];after(rPr,bold,fonts);
   }
  });
 }
 function analyzeXml(xml,env,options){
  const doc=parse(xml,env),tables=Array.from(doc.getElementsByTagNameNS(W,'tbl'));
  const opts=options||{},report=[];let formattedHeaders=0;
  tables.forEach((table,index)=>{
   const rows=children(table,'tr');
   const matrix=rows.map(row=>children(row,'tc').map(textOf));
   const flat=matrix.reduce((a,b)=>a.concat(b),[]);
   const classification=classifyTable(flat);
   const first=matrix[0]||[];
   const headerWords=['اسم','المقرر','المادة','التاريخ','البيان','المبلغ','الإجمالي','الرقم','الكود','الطالب','الفرقة','القسم','الدرجة','الحالة','الإجراء'];
   const headerScore=first.reduce((n,cell)=>n+(headerWords.some(word=>normalize(cell).includes(normalize(word)))?1:0),0);
   const headerDetected=first.length>1&&headerScore>=Math.max(2,Math.ceil(first.length*.35));
   if(opts.formatDetectedHeaders&&headerDetected){
    children(rows[0],'tc').forEach(cell=>setHeaderCell(cell,doc,opts.headerFill||'DCE6F1'));
    formattedHeaders++;
   }
   report.push({index:index+1,type:classification.type,label:classification.label,confidence:classification.confidence,
    rowCount:rows.length,columnCount:first.length,cellCount:matrix.reduce((n,row)=>n+row.length,0),
    headerDetected,headerScore,preview:first.slice(0,8),scores:classification.scores});
  });
  return {xml:new env.XMLSerializer().serializeToString(doc),tables:report,formattedHeaders};
 }
 async function processArrayBuffer(buffer,libraries,options){
  if(!(buffer instanceof ArrayBuffer)&&!ArrayBuffer.isView(buffer))throw new Error('يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  if(!libraries||!libraries.JSZip||typeof libraries.JSZip.loadAsync!=='function')throw new Error('مكتبة JSZip مطلوبة.');
  const zip=await libraries.JSZip.loadAsync(buffer);
  const names=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  if(!names.includes('word/document.xml'))throw new Error('الملف لا يحتوي على word/document.xml صالح.');
  const all=[];
  for(const name of names){
   const part=zip.file(name);const result=analyzeXml(await part.async('string'),libraries,options);
   zip.file(name,result.xml);result.tables.forEach(t=>all.push(Object.assign({part:name},t)));
  }
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
  return {blob,tables:all,tableCount:all.length,formattedHeaders:options&&options.formatDetectedHeaders?all.filter(t=>t.headerDetected).length:0,
   modifiedParts:names,sourceStructurePreserved:true};
 }
 const api={version:'1.0.0',normalize,classifyTable,analyzeXml,processArrayBuffer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxTableIntelligence=api;
})(typeof window!=='undefined'?window:this);
