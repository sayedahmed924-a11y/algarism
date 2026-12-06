/* Rule-based Arabic DOCX style recommendation engine. Pure analysis; never edits source. */
(function(root){
 'use strict';
 const PROFILES={
  official_letter:{label:'خطاب رسمي',page:{size:'A4',orientation:'portrait',marginMm:{top:25,bottom:25,right:25,left:25}},font:'Tahoma',body:{sizePt:14,lineSpacing:1.25,alignment:'justify'},title:{sizePt:17,bold:true,alignment:'center'},heading:{sizePt:15,bold:true},table:{headerFill:'DCE6F1',border:'single',headerBold:true},signature:{alignment:'left',bold:true}},
  administrative_decision:{label:'قرار إداري',page:{size:'A4',orientation:'portrait',marginMm:{top:25,bottom:25,right:25,left:25}},font:'Tahoma',body:{sizePt:14,lineSpacing:1.35,alignment:'justify'},title:{sizePt:18,bold:true,alignment:'center'},heading:{sizePt:15,bold:true},table:{headerFill:'E2E8F0',border:'single',headerBold:true},signature:{alignment:'center',bold:true}},
  academic_report:{label:'تقرير أكاديمي',page:{size:'A4',orientation:'portrait',marginMm:{top:22,bottom:22,right:22,left:22}},font:'Tahoma',body:{sizePt:12,lineSpacing:1.2,alignment:'right'},title:{sizePt:18,bold:true,alignment:'center'},heading:{sizePt:15,bold:true},table:{headerFill:'D9EAD3',border:'single',headerBold:true},signature:{alignment:'left',bold:true}},
  financial_statement:{label:'بيان مالي',page:{size:'A4',orientation:'portrait',marginMm:{top:20,bottom:20,right:18,left:18}},font:'Tahoma',body:{sizePt:12,lineSpacing:1.15,alignment:'right'},title:{sizePt:17,bold:true,alignment:'center'},heading:{sizePt:14,bold:true},table:{headerFill:'FCE4D6',border:'single',headerBold:true},signature:{alignment:'left',bold:true}},
  meeting_minutes:{label:'محضر اجتماع',page:{size:'A4',orientation:'portrait',marginMm:{top:22,bottom:22,right:24,left:24}},font:'Tahoma',body:{sizePt:13,lineSpacing:1.25,alignment:'justify'},title:{sizePt:17,bold:true,alignment:'center'},heading:{sizePt:14,bold:true},table:{headerFill:'DDEBF7',border:'single',headerBold:true},signature:{alignment:'center',bold:true}},
  general:{label:'مستند عام',page:{size:'A4',orientation:'portrait',marginMm:{top:22,bottom:22,right:22,left:22}},font:'Tahoma',body:{sizePt:13,lineSpacing:1.2,alignment:'right'},title:{sizePt:16,bold:true,alignment:'center'},heading:{sizePt:14,bold:true},table:{headerFill:'E7E6E6',border:'single',headerBold:true},signature:{alignment:'left',bold:true}}
 };
 const TYPE_STYLE={
  document_title:'title',letterhead:'letterhead',date:'date',recipient:'recipient',greeting:'body',
  subject:'heading',numbered_item:'list_item',signature:'signature',closing:'closing',attachment:'attachment',
  body:'body',opening:'opening',empty:'empty'
 };
 function chooseProfile(report){
  const c=(report&&report.classification)||report||{}, t=String(c.type||c.category||'').toLowerCase();
  const text=String(c.label||c.name||'');
  const corpus=[text,...((report&&Array.isArray(report.paragraphs))?report.paragraphs.map(p=>p.text||''):[])].join(' ').toLowerCase();
  if(/decision|قرار|administrative|يقرر|بناء على/.test(t+' '+corpus))return 'administrative_decision';
  if(/financial|مالي|مصروف|حساب|المبلغ|الرسوم|المدفوع|المتبقي/.test(t+' '+corpus))return 'financial_statement';
  if(/academic|اكاديمي|أكاديمي|كشف|درجات|الطالب|المقرر|الساعات المعتمدة/.test(t+' '+corpus))return 'academic_report';
  if(/meeting|محضر|اجتماع|الحاضرون|جدول الاعمال/.test(t+' '+corpus))return 'meeting_minutes';
  if(/letter|خطاب|مكاتبة|السيد|تحية طيبة|الموضوع/.test(t+' '+corpus))return 'official_letter';
  return 'general';
 }
 function recommend(semanticReport, tableReport, options){
  const opts=options||{}, paragraphs=semanticReport&&Array.isArray(semanticReport.paragraphs)?semanticReport.paragraphs:[];
  const profileId=opts.profile&&PROFILES[opts.profile]?opts.profile:chooseProfile(opts.documentAnalysis||semanticReport);
  const profile=PROFILES[profileId];
  const paragraphStyles=paragraphs.map(p=>({index:p.index,type:p.type,label:p.label,style:TYPE_STYLE[p.type]||'body',
   confidence:typeof p.confidence==='number'?p.confidence:0,reviewRequired:(p.confidence||0)<.55,
   preserveText:true}));
  const tables=(tableReport&&Array.isArray(tableReport.tables)?tableReport.tables:[]).map(t=>({
   index:t.index,type:t.type,label:t.label,style:'table',headerStyle:t.headerDetected?'detected_header':'manual_review',
   headerFill:profile.table.headerFill,confidence:t.confidence||0,reviewRequired:!t.headerDetected||!(t.confidence>=.55)
  }));
  const review=paragraphStyles.filter(p=>p.reviewRequired).length+tables.filter(t=>t.reviewRequired).length;
  return {version:'1.0.0',profile:profileId,profileLabel:profile.label,direction:'rtl',font:profile.font,
   page:profile.page,styles:{body:profile.body,title:profile.title,heading:profile.heading,table:profile.table,signature:profile.signature},
   paragraphStyles,tables,reviewCount:review,sourcePreserved:true,appliesChanges:false,
   warnings:['هذه توصيات تنسيق فقط ولا تعدل ملف DOCX.','التصنيف قائم على قواعد؛ راجع العناصر منخفضة الثقة قبل اعتماد التنسيق.']};
 }
 function listProfiles(){return Object.keys(PROFILES).map(id=>({id,label:PROFILES[id].label}));}
 const api={version:'1.0.0',listProfiles,recommend,chooseProfile};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxStyleRecommendationEngine=api;
})(typeof window!=='undefined'?window:this);
