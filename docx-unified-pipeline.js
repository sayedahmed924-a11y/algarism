/* Unified DOCX pipeline: additive orchestration of existing independent engines.
 * Analysis is read-only. Formatting is opt-in and delegates to existing engines.
 */
(function(root){
 'use strict';
 const REQUIRED=['DocxSemanticDocumentEngine','DocxTableIntelligence','DocxIntelligenceEngine'];
 function getEngines(injected){
  const source=injected||root, result={};
  REQUIRED.forEach(name=>{result[name]=source[name];if(!result[name])throw new Error('المحرك المطلوب غير متاح: '+name);});
  return result;
 }
 function analyzeText(text, injected){
  const engines=getEngines(injected);
  const semantic=engines.DocxSemanticDocumentEngine.analyzeText(text);
  const contextual=(injected||root).HumanContextEngine;
  if(!contextual||typeof contextual.analyzeParagraphs!=='function')throw new Error('محرك الفهم السياقي غير متاح.');
  const context=contextual.analyzeParagraphs(semantic.paragraphs);
  const languageEngine=(injected||root).ArabicLanguageEngine;
  const language=languageEngine&&typeof languageEngine.analyze==='function'?languageEngine.analyze(text):null;
  return {version:'1.6.0',semantic,context,language,sourcePreserved:semantic.sourcePreserved===true&&context.sourcePreserved===true&&(!language||language.sourcePreserved===true),readOnly:true,
   pipeline:['semantic-paragraph-analysis','contextual-intent-inference','discourse-role-analysis','fact-and-reference-extraction','arabic-tokenization','arabic-lexicon-matching'],warnings:context.warnings};
 }
 async function analyzeArrayBuffer(buffer,libraries){
  if(!(buffer instanceof ArrayBuffer)&&!ArrayBuffer.isView(buffer))throw new Error('يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  if(!libraries||!libraries.JSZip||typeof libraries.JSZip.loadAsync!=='function')throw new Error('مكتبة JSZip مطلوبة.');
  const engines=getEngines(libraries), zip=await libraries.JSZip.loadAsync(buffer);
  const names=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  if(!names.includes('word/document.xml'))throw new Error('الملف لا يحتوي على word/document.xml.');
  const parts=[];
  for(const name of names){
   const xml=await zip.file(name).async('string');
   const semantic=engines.DocxSemanticDocumentEngine.analyzeXml(xml,libraries);
   const table=engines.DocxTableIntelligence.analyzeXml(xml,libraries,{formatDetectedHeaders:false});
   const contextual=engines.HumanContextEngine;
   if(!contextual||typeof contextual.analyzeParagraphs!=='function')throw new Error('محرك الفهم السياقي غير متاح.');
   const context=contextual.analyzeParagraphs(semantic.paragraphs);
   const languageEngine=libraries.ArabicLanguageEngine||root.ArabicLanguageEngine;
   const language=languageEngine&&typeof languageEngine.analyze==='function'?languageEngine.analyze(semantic.paragraphs.map(p=>p.text).join('\\n')):null;
   parts.push({part:name,semantic,context,language,tables:table.tables});
  }
  return {version:'1.6.0',parts,partCount:parts.length,
   paragraphCount:parts.reduce((n,p)=>n+p.semantic.paragraphCount,0),
   tableCount:parts.reduce((n,p)=>n+p.tables.length,0),
   sourcePreserved:true,readOnly:true,
   pipeline:['semantic-paragraph-analysis','contextual-intent-inference','discourse-role-analysis','fact-and-reference-extraction','arabic-tokenization','arabic-lexicon-matching','table-classification','docx-structure-inventory'],
   warning:'التصنيفات تقديرية قائمة على قواعد؛ لا يوجد OCR أو فهم بصري للصور والأختام والتوقيعات.'};
 }
 async function formatArrayBuffer(buffer,libraries,options){
  if(!libraries||!libraries.DocxIntelligenceEngine||typeof libraries.DocxIntelligenceEngine.formatArrayBuffer!=='function')
   throw new Error('محرك ذكاء بنية DOCX غير متاح.');
  const formatted=await libraries.DocxIntelligenceEngine.formatArrayBuffer(buffer,libraries,options||{});
  return {blob:formatted.blob,analysis:formatted.analysis,sourceContentPreserved:true,
   pipeline:['docx-structure-preserver','docx-semantic-heading-enhancement'],
   note:'تم التفويض إلى محرك التنسيق الموجود؛ لا يجري هذا المسار إعادة صياغة النص.'};
 }
 async function formatTables(buffer,libraries,options){
  const engine=(libraries&&libraries.DocxTableFormatter)||root.DocxTableFormatter;
  if(!engine||typeof engine.formatArrayBuffer!=='function')throw new Error('محرك تنسيق الجداول غير متاح.');
  return engine.formatArrayBuffer(buffer,libraries,options||{});
 }
 async function formatTableLayout(buffer,libraries,options){
  const engine=(libraries&&libraries.DocxTableLayoutEngine)||root.DocxTableLayoutEngine;
  if(!engine||typeof engine.formatArrayBuffer!=='function')throw new Error('محرك تخطيط أعمدة الجداول غير متاح.');
  return engine.formatArrayBuffer(buffer,libraries,options||{});
 }
 async function formatWithProfile(buffer,libraries,options){
  const engine=(libraries&&libraries.DocxProfileFormatter)||root.DocxProfileFormatter;
  if(!engine||typeof engine.formatArrayBuffer!=='function')throw new Error('محرك تطبيق التنسيق غير متاح.');
  return engine.formatArrayBuffer(buffer,libraries,options||{});
 }
 function recommendStyles(semanticReport,tableReport,options,styleEngine){
  const engine=styleEngine||root.DocxStyleRecommendationEngine;
  if(!engine||typeof engine.recommend!=='function')throw new Error('محرك اقتراح التصميم غير متاح.');
  return engine.recommend(semanticReport,tableReport,options||{});
 }
 const api={version:'1.6.0',analyzeText,analyzeArrayBuffer,formatArrayBuffer,recommendStyles,formatWithProfile,formatTables,formatTableLayout};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxUnifiedPipeline=api;
})(typeof window!=='undefined'?window:this);
