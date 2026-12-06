/* Semantic Document Engine - additive, read-only semantic analysis for Arabic DOCX */
(function(root){
 'use strict';
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const RULES=[
  ['document_title',[/^(?:جمهورية مصر العربية|جامعة\s|كلية\s|وزارة\s)/,/^(?:عنوان|الموضوع)\s*[:：]/]],
  ['date',[/^(?:التاريخ|تحريرا في|حرر في)\s*[:：]?/ ,/^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/]],
  ['recipient',[/^(?:السيد|السادة|السيدة|السيد الأستاذ|السيد الدكتور|إلى)\s*/]],
  ['greeting',[/^(?:تحية طيبة|السلام عليكم|بعد التحية|وبعد)\s*[,،：:]?$/]],
  ['subject',[/^(?:الموضوع|بشأن|مذكرة بشأن)\s*[:：]/]],
  ['signature',[/^(?:وتفضلوا بقبول|وتفضلوا بقبول فائق|مقدمه لسيادتكم|مع خالص التقدير|التوقيع|يعتمد|رئيس القسم|عميد الكلية|مدير عام)\b/]],
  ['attachment',[/^(?:المرفقات|المرفق|صورة إلى|صورته إلى)\s*[:：]?/]],
  ['numbered_item',[/^(?:[٠-٩0-9]+[.)、-]|[-•▪])\s*/]],
  ['closing',[/^(?:ولسيادتكم جزيل الشكر|وتفضلوا بقبول|شاكرين حسن تعاونكم)\b/]]
 ];
 function normalize(value){
  return String(value==null?'':value).replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
 }
 function classifyParagraph(value,context){
  const raw=String(value==null?'':value), text=raw.replace(/\s+/g,' ').trim(), n=normalize(text);
  if(!text)return {type:'empty',label:'سطر فارغ',confidence:1,text,signals:[]};
  for(const [type,patterns] of RULES){
   if(patterns.some(p=>p.test(n)))return {type,label:label(type),confidence:.82,text,signals:[type]};
  }
  if(/^(?:بسم الله الرحمن الرحيم|الحمد لله)/.test(n))return {type:'opening',label:label('opening'),confidence:.9,text,signals:['opening_phrase']};
  if(text.length<90&&/(?:جامعة|كلية|وزارة|الإدارة العامة|مراقبة)/.test(text)&&context&&context.index<4)
   return {type:'letterhead',label:label('letterhead'),confidence:.72,text,signals:['institutional_terms','early_position']};
  if(text.length>140)return {type:'body',label:label('body'),confidence:.62,text,signals:['long_paragraph']};
  return {type:'body',label:label('body'),confidence:.48,text,signals:['default']};
 }
 function label(type){
  return ({document_title:'عنوان مستند',date:'تاريخ',recipient:'جهة مخاطبة',greeting:'تحية',subject:'موضوع',signature:'توقيع أو اعتماد',attachment:'مرفقات أو توزيع',numbered_item:'بند مرقم',closing:'خاتمة',opening:'افتتاحية',letterhead:'ترويسة',body:'متن',empty:'سطر فارغ'})[type]||'عنصر مستند';
 }
 function analyzeText(text){
  const lines=String(text==null?'':text).replace(/\r\n?/g,'\n').split('\n');
  const paragraphs=lines.map((line,index)=>Object.assign({index:index+1},classifyParagraph(line,{index})));
  const counts={};paragraphs.forEach(p=>{counts[p.type]=(counts[p.type]||0)+1;});
  const important=paragraphs.filter(p=>['document_title','date','recipient','subject','signature','attachment'].includes(p.type));
  return {version:'1.0.0',paragraphCount:paragraphs.length,paragraphs,counts,important,sourcePreserved:true,mode:'heuristic-read-only'};
 }
 function parseXml(xml,env){
  if(!env||!env.DOMParser)throw new Error('DOMParser غير متاح.');
  const doc=new env.DOMParser().parseFromString(xml,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw new Error('تعذر تحليل OOXML.');
  return doc;
 }
 function analyzeXml(xml,env){
  const doc=parseXml(xml,env),nodes=Array.from(doc.getElementsByTagNameNS(W,'p'));
  const paragraphs=nodes.map((node,index)=>{
   const text=Array.from(node.getElementsByTagNameNS(W,'t')).map(t=>t.textContent||'').join('');
   return Object.assign({index:index+1},classifyParagraph(text,{index}));
  });
  const counts={};paragraphs.forEach(p=>{counts[p.type]=(counts[p.type]||0)+1;});
  return {paragraphs,counts,paragraphCount:paragraphs.length,sourceXmlUnchanged:true};
 }
 async function analyzeArrayBuffer(buffer,libraries){
  if(!(buffer instanceof ArrayBuffer)&&!ArrayBuffer.isView(buffer))throw new Error('يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  if(!libraries||!libraries.JSZip||typeof libraries.JSZip.loadAsync!=='function')throw new Error('مكتبة JSZip مطلوبة.');
  if(!libraries.DOMParser)throw new Error('DOMParser غير متاح.');
  const zip=await libraries.JSZip.loadAsync(buffer),parts=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  if(!parts.includes('word/document.xml'))throw new Error('ملف DOCX لا يحتوي على document.xml.');
  const reports=[];
  for(const part of parts){const xml=await zip.file(part).async('string');const report=analyzeXml(xml,libraries);reports.push({part,...report});}
  return {version:'1.0.0',parts:reports,paragraphCount:reports.reduce((n,p)=>n+p.paragraphCount,0),sourceStructurePreserved:true,readOnly:true};
 }
 const api={version:'1.0.0',normalize,classifyParagraph,analyzeText,analyzeXml,analyzeArrayBuffer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxSemanticDocumentEngine=api;
})(typeof window!=='undefined'?window:this);
