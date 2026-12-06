/* Conservative table formatting layer: detected header + totals row; preserves cell text/order. */
(function(root){
 'use strict';
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 function assert(v,m){if(!v)throw new Error(m);}
 function parse(xml,env){const d=new env.DOMParser().parseFromString(xml,'application/xml');assert(!d.getElementsByTagName('parsererror').length,'تعذر تحليل XML الخاص بالجداول.');return d;}
 function kids(parent,local){return Array.from(parent.childNodes).filter(n=>n.nodeType===1&&n.namespaceURI===W&&n.localName===local);}
 function ensure(parent,local,first){let n=kids(parent,local)[0];if(!n){n=parent.ownerDocument.createElementNS(W,'w:'+local);if(first&&parent.firstChild)parent.insertBefore(n,parent.firstChild);else parent.appendChild(n);}return n;}
 function set(n,k,v){n.setAttributeNS(W,'w:'+k,String(v));}
 function insertOrdered(parent,node,order){const rank=order.indexOf(node.localName);let before=null;for(const c of Array.from(parent.childNodes)){if(c.nodeType!==1||c.namespaceURI!==W)continue;const r=order.indexOf(c.localName);if(r>=0&&r>rank){before=c;break;}}parent.insertBefore(node,before);}
 const TR_ORDER=['cnfStyle','divId','gridBefore','gridAfter','wBefore','wAfter','cantSplit','trHeight','tblHeader','tblCellSpacing','jc','hidden','ins','del','trPrChange'];
 function shadeCell(cell,doc,fill){
  const tcPr=kids(cell,'tcPr')[0]||ensure(cell,'tcPr',true);
  let shd=kids(tcPr,'shd')[0];if(!shd){shd=doc.createElementNS(W,'w:shd');insertOrdered(tcPr,shd,['cnfStyle','tcW','gridSpan','hMerge','vMerge','tcBorders','shd','noWrap','tcMar','textDirection','tcFitText','vAlign','hideMark','headers','cellIns','cellDel','cellMerge','tcPrChange']);}
  set(shd,'val','clear');set(shd,'color','auto');set(shd,'fill',fill);
  Array.from(cell.getElementsByTagNameNS(W,'r')).forEach(run=>{
   const rp=kids(run,'rPr')[0]||ensure(run,'rPr',true);let b=kids(rp,'b')[0];
   if(!b){b=doc.createElementNS(W,'w:b');insertOrdered(rp,b,['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath','rPrChange']);}
   set(b,'val','1');
  });
 }
 function rowText(row){return Array.from(row.getElementsByTagNameNS(W,'t')).map(n=>n.textContent||'').join(' ').replace(/\s+/g,' ').trim();}
 function enhanceXml(xml,env,tableAI,options){
  assert(tableAI&&typeof tableAI.analyzeXml==='function','محرك تحليل الجداول غير متاح.');
  const opts=options||{},analysis=tableAI.analyzeXml(xml,env,{formatDetectedHeaders:false});
  const doc=parse(xml,env),tables=Array.from(doc.getElementsByTagNameNS(W,'tbl'));
  let headers=0,totals=0;
  tables.forEach((table,i)=>{
   const report=analysis.tables[i];if(!report)return;
   const rows=kids(table,'tr');if(!rows.length)return;
   if(report.headerDetected&&opts.formatHeaders!==false){
    const trPr=kids(rows[0],'trPr')[0]||ensure(rows[0],'trPr',true);
    if(!kids(trPr,'tblHeader').length){const marker=doc.createElementNS(W,'w:tblHeader');set(marker,'val','true');insertOrdered(trPr,marker,TR_ORDER);}
    kids(rows[0],'tc').forEach(cell=>shadeCell(cell,doc,opts.headerFill||'DCE6F1'));headers++;
   }
   if(opts.formatTotals!==false&&rows.length>1){
    const last=rows[rows.length-1],txt=rowText(last);
    if(/(?:الإجمالي|المجموع|المتبقي الكلي|grand\s*total|total)\s*[:：]?/i.test(txt)){
     kids(last,'tc').forEach(cell=>shadeCell(cell,doc,opts.totalFill||'E2F0D9'));totals++;
    }
   }
  });
  return {xml:new env.XMLSerializer().serializeToString(doc),analysis,formattedHeaders:headers,formattedTotals:totals};
 }
 async function formatArrayBuffer(buffer,libraries,options){
  assert(buffer instanceof ArrayBuffer||ArrayBuffer.isView(buffer),'يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  assert(libraries&&libraries.JSZip&&typeof libraries.JSZip.loadAsync==='function','مكتبة JSZip مطلوبة.');
  assert(libraries.DOMParser&&libraries.XMLSerializer,'واجهات XML DOM غير متاحة.');
  assert(libraries.DocxTableIntelligence,'محرك تحليل الجداول مطلوب.');
  const zip=await libraries.JSZip.loadAsync(buffer),names=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  assert(names.includes('word/document.xml'),'الملف لا يحتوي على word/document.xml.');
  const summary={parts:[],tableCount:0,formattedHeaders:0,formattedTotals:0};
  for(const name of names){const result=enhanceXml(await zip.file(name).async('string'),libraries,libraries.DocxTableIntelligence,options);zip.file(name,result.xml);summary.parts.push(name);summary.tableCount+=result.analysis.tables.length;summary.formattedHeaders+=result.formattedHeaders;summary.formattedTotals+=result.formattedTotals;}
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
  return {blob,analysis:summary,sourceCellTextPreserved:true,note:'تم تمييز صفوف العناوين المكتشفة وتحديد صف الإجمالي عند التعرف عليه. لم يتم تغيير قيم الخلايا أو ترتيب الصفوف والأعمدة.'};
 }
 const api={version:'1.0.0',enhanceXml,formatArrayBuffer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxTableFormatter=api;
})(typeof window!=='undefined'?window:this);
