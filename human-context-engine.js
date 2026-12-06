/* Contextual Arabic document understanding engine.
 * Explainable, deterministic inference; read-only and content-preserving.
 */
(function(root){
 'use strict';
 const INTENTS=[
  {id:'official_letter',label:'خطاب رسمي',terms:['السيد','سيادتكم','تحية طيبة','وتفضلوا بقبول','الموضوع','مرفق لسيادتكم']},
  {id:'administrative_decision',label:'قرار إداري',terms:['قرار رقم','قرر','بناء على','المادة الأولى','يعتمد','يعمل بهذا القرار','تكليف','إلغاء القرار']},
  {id:'academic_record',label:'مستند أكاديمي',terms:['الطالب','الفرقة','المعدل التراكمي','المقررات','الساعات المعتمدة','النتيجة','القيد','شؤون الطلاب']},
  {id:'financial_record',label:'مستند مالي',terms:['المصروفات','المبلغ','جنيه','المدفوع','المتبقي','الإجمالي','سداد','رسوم']},
  {id:'meeting_minutes',label:'محضر اجتماع',terms:['محضر اجتماع','الحاضرون','جدول الأعمال','التوصيات','رئيس الاجتماع','انتهى الاجتماع']},
  {id:'analytical_report',label:'تقرير تحليلي',terms:['النتائج','التوصيات','نسبة الإنجاز','ملخص تنفيذي','تحليل','مؤشرات','أولويات']}
 ];
 const ROLE_TERMS={
  request:['نرجو','يرجى','نلتمس','برجاء','التكرم','طلب'],
  obligation:['يلتزم','يتعين','يجب','على أن','يتوجب','لا يجوز'],
  decision:['قرر','تقرر','يعتمد','الموافقة على','رفض','إلغاء','يكلف'],
  reason:['حيث إن','نظرًا','بناء على','استنادًا إلى','لما كان','طبقًا'],
  result:['وبناء عليه','لذلك','مما سبق','يترتب على','وعليه'],
  date:['التاريخ','تحريرًا في','حرر في'],
  amount:['جنيه','جم','المبلغ','الإجمالي','المدفوع','المتبقي'],
  person:['السيد','الطالب','الموظف','الأستاذ','الدكتور']
 };
 const LABELS={opening:'افتتاحية',context:'خلفية أو تمهيد',request:'طلب أو إجراء مطلوب',obligation:'التزام أو قاعدة',decision:'قرار أو إجراء معتمد',reason:'سبب أو سند',result:'نتيجة أو أثر',date:'تاريخ',amount:'معلومة مالية',person:'شخص أو جهة',question:'استفسار',list:'بند أو تعداد',signature:'اعتماد أو توقيع',heading:'عنوان قسم',body:'متن'};
 function norm(s){return String(s==null?'':s).replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/\s+/g,' ').trim().toLowerCase();}
 function countHits(text,terms){const n=norm(text);return terms.reduce((a,t)=>a+(n.includes(norm(t))?1:0),0);}
 function sentenceRole(text,previous){
  const n=norm(text),scores=[];
  Object.keys(ROLE_TERMS).forEach(k=>{const hits=countHits(n,ROLE_TERMS[k]);if(hits){const matched=ROLE_TERMS[k].filter(t=>n.includes(norm(t)));scores.push({role:k,score:hits,specificity:matched.reduce((sum,t)=>sum+norm(t).length,0),signals:matched});}});
  if(/[؟?]\s*$/.test(text))scores.push({role:'question',score:2,signals:['question_mark']});
  if(/^(?:[٠-٩0-9]+[.)、-]|[-•▪])/.test(text.trim()))scores.push({role:'list',score:2,signals:['list_marker']});
  if(/(?:وتفضلوا بقبول|مع خالص التقدير|التوقيع|يعتمد|رئيس القسم|عميد الكلية)/.test(n))scores.push({role:'signature',score:3,signals:['closing_or_approval']});
  if(text.trim().length<75&&/[:：]$/.test(text.trim()))scores.push({role:'heading',score:1,signals:['short_label']});
  scores.sort((a,b)=>b.score-a.score||(b.specificity||0)-(a.specificity||0));
  if(scores.length)return {role:scores[0].role,label:LABELS[scores[0].role]||'عنصر',confidence:Math.min(.98,.55+scores[0].score*.12),signals:scores[0].signals};
  if(previous&&previous.role==='reason')return {role:'context',label:LABELS.context,confidence:.58,signals:['follows_reason']};
  return {role:'body',label:LABELS.body,confidence:.42,signals:['default_body']};
 }
 function classifyIntent(text){
  const ranked=INTENTS.map(item=>{const hits=countHits(text,item.terms);return {id:item.id,label:item.label,hits,confidence:Math.min(1,hits/Math.max(3,item.terms.length))};}).sort((a,b)=>b.hits-a.hits);
  const top=ranked[0],second=ranked[1]||{hits:0};
  return {id:top&&top.hits?top.id:'general',label:top&&top.hits?top.label:'مستند عام',confidence:top&&top.hits?Math.min(.98,.35+top.hits*.11):.2,ambiguous:!!(top&&top.hits&&top.hits-second.hits<=1),alternatives:ranked.slice(0,3)};
 }
 function extractFacts(text){
  const facts=[];
  const patterns=[
   {type:'date',re:/(?:التاريخ\s*[:：]?\s*)?([0-9٠-٩۰-۹]{1,4}[\/.-][0-9٠-٩۰-۹]{1,2}[\/.-][0-9٠-٩۰-۹]{2,4})/g},
   {type:'money',re:/([0-9٠-٩۰-۹][0-9٠-٩۰-۹,.٬٫]*)\s*(جنيه|جم|EGP)/gi},
   {type:'decision_number',re:/(?:قرار|رقم)\s*(?:رقم)?\s*([0-9٠-٩۰-۹/-]+)/g},
   {type:'student_code',re:/(?:كود الطالب|الرقم الجامعي|رقم الطالب)\s*[:：]?\s*([0-9٠-٩۰-۹]+)/g}
  ];
  patterns.forEach(p=>{let m;while((m=p.re.exec(text))!==null)facts.push({type:p.type,value:m[1],unit:m[2]||null,index:m.index});});
  return facts;
 }
 function analyzeParagraphs(paragraphs,options){
  const source=paragraphs.map(p=>String(p.text==null?'':p.text)),joined=source.join('\n'),intent=classifyIntent(joined);
  let previous=null;
  const enriched=paragraphs.map((p,i)=>{
   const text=source[i],role=sentenceRole(text,previous);
   const base={index:p.index==null?i+1:p.index,text,role:role.role,roleLabel:role.label,confidence:role.confidence,signals:role.signals,
    semanticType:p.type||'unknown',semanticConfidence:typeof p.confidence==='number'?p.confidence:null};
   previous=role;return base;
  });
  const facts=extractFacts(joined);
  const refs=[];
  enriched.forEach((p,i)=>{
   if(/(?:هذا القرار|ذلك القرار|المذكور أعلاه|المشار إليه|المرفق|السابق|بشأنه|بموجبه)/.test(norm(p.text))){
    let anchor=null;for(let j=i-1;j>=0;j--)if(enriched[j].role==='decision'||enriched[j].semanticType==='subject'||enriched[j].semanticType==='recipient'){anchor={index:enriched[j].index,text:enriched[j].text};break;}
    refs.push({paragraphIndex:p.index,referenceText:p.text,possibleAnchor:anchor,confidence:anchor?0.7:0.35,needsReview:!anchor});
   }
  });
  const missing=[];
  const roleCount={};enriched.forEach(p=>roleCount[p.role]=(roleCount[p.role]||0)+1);
  if(intent.id==='official_letter'&&!roleCount.request)missing.push({item:'الطلب أو الإجراء المطلوب',reason:'لم يظهر تعبير واضح يحدد المطلوب من الجهة المخاطبة.'});
  if(intent.id==='administrative_decision'&&!roleCount.reason)missing.push({item:'السند أو سبب القرار',reason:'لم يظهر سبب أو سند واضح في النص.'});
  if(intent.id==='administrative_decision'&&!roleCount.decision)missing.push({item:'منطوق القرار',reason:'لم يظهر فعل قرار واضح.'});
  if(!facts.some(f=>f.type==='date')&&intent.id!=='general')missing.push({item:'التاريخ',reason:'لم يتم العثور على تاريخ رقمي واضح.'});
  const warnings=[];
  if(intent.ambiguous)warnings.push('المستند يجمع مؤشرات متقاربة لأكثر من نوع؛ راجع التصنيف.');
  if(refs.some(r=>r.needsReview))warnings.push('توجد إحالة نصية لم يتضح مرجعها السابق بصورة كافية.');
  if(enriched.some(p=>p.confidence<.5))warnings.push('توجد فقرات منخفضة الثقة وتحتاج مراجعة بشرية.');
  const sourceRebuilt=enriched.map(p=>p.text).join('\n');
  return {version:'1.0.0',intent,paragraphs:enriched,facts,references:refs,missingElements:missing,roleCounts:roleCount,warnings,
   sourcePreserved:sourceRebuilt===joined,readOnly:true,explainable:true,
   limitations:['الاستدلال لغوي سياقي قائم على قواعد وأوزان قابلة للتفسير، وليس نموذجًا لغويًا ضخمًا أو فهمًا بشريًا واعيًا.','استخراج الوقائع لا يثبت صحتها؛ يجب مراجعة الأرقام والتواريخ والقرارات قبل الاستخدام الرسمي.']};
 }
 function analyzeText(text,options){
  const lines=String(text==null?'':text).replace(/\r\n?/g,'\n').split('\n');
  return analyzeParagraphs(lines.map((line,index)=>({index:index+1,text:line})),options);
 }
 const api={version:'1.0.0',classifyIntent,analyzeParagraphs,analyzeText,extractFacts};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HumanContextEngine=api;
})(typeof window!=='undefined'?window:this);
