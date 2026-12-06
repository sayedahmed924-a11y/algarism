/* Explainable Arabic lexical and lightweight language engine. Read-only by design. */
(function(root){
 'use strict';
 const DEFAULT=typeof module!=='undefined'&&module.exports?require('./arabic-lexicon.js'):(root.ArabicLexicon||{entries:[]});
 let dictionary=DEFAULT.entries.slice();
 const STOP=new Set(['من','في','على','الى','إلى','عن','هذا','هذه','ذلك','تلك','هو','هي','تم','قد','كان','كانت','مع','و','او','أو','ثم','أن','إن','ما','لا','لم','لن','بها','به','له','لها','هم','هن','كل','بعد','قبل','بين','عند','حتى','كما','حيث']);
 function normalize(value){
  return String(value==null?'':value).normalize('NFKC').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[ـ]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase();
 }
 function tokenize(text,options){
  const opts=options||{},raw=String(text==null?'':text).match(/[\p{L}\p{N}]+(?:[ـ'][\p{L}\p{N}]+)*/gu)||[];
  return raw.map((surface,index)=>({surface,normalized:normalize(surface),index})).filter(t=>t.normalized&&!(opts.removeStopWords!==false&&STOP.has(t.normalized)));
 }
 function setDictionary(source){
  const entries=Array.isArray(source)?source:(source&&Array.isArray(source.entries)?source.entries:null);
  if(!entries)throw new Error('القاموس يجب أن يحتوي على مصفوفة entries.');
  dictionary=entries.filter(e=>e&&typeof e.term==='string'&&e.term.trim()).map(e=>Object.assign({category:'عام',definition:'',synonyms:[],antonyms:[],related:[],examples:[]},e));
  return {count:dictionary.length,version:source.version||'custom'};
 }
 function lookup(term,options){
  const q=normalize(term),opts=options||{};if(!q)return [];
  const found=[];
  dictionary.forEach(entry=>{
   const terms=[entry.term].concat(entry.synonyms||[],entry.related||[]);
   const matched=terms.filter(t=>normalize(t)===q);
   if(matched.length)found.push({term:entry.term,category:entry.category,definition:entry.definition,synonyms:entry.synonyms||[],antonyms:entry.antonyms||[],related:entry.related||[],examples:entry.examples||[],matchedAs:matched[0],matchType:normalize(entry.term)===q?'exact':'synonym_or_related',confidence:normalize(entry.term)===q?1:.94});
  });
  if(opts.fuzzy&&found.length===0){
   dictionary.forEach(entry=>{const key=normalize(entry.term);if(key.includes(q)||q.includes(key))found.push({term:entry.term,category:entry.category,definition:entry.definition,synonyms:entry.synonyms||[],antonyms:entry.antonyms||[],related:entry.related||[],examples:entry.examples||[],matchedAs:entry.term,matchType:'partial',confidence:.65});});
  }
  return found;
 }
 function findPhrases(text){
  const source=String(text==null?'':text),n=normalize(source),matches=[];
  dictionary.forEach(entry=>{const key=normalize(entry.term);if(key&&n.includes(key))matches.push({term:entry.term,category:entry.category,definition:entry.definition,synonyms:entry.synonyms||[],antonyms:entry.antonyms||[],start:n.indexOf(key),confidence:.96});});
  return matches.sort((a,b)=>a.start-b.start||b.term.length-a.term.length);
 }
 function analyze(text,options){
  const source=String(text==null?'':text),tokens=tokenize(source,options),phrases=findPhrases(source),seen=new Set(),unique=[];
  tokens.forEach(t=>{if(!seen.has(t.normalized)){seen.add(t.normalized);const entries=lookup(t.surface);unique.push({surface:t.surface,normalized:t.normalized,frequency:tokens.filter(x=>x.normalized===t.normalized).length,known:entries.length>0,entries});}});
  const categories={};phrases.forEach(p=>categories[p.category]=(categories[p.category]||0)+1);
  const unknown=unique.filter(x=>!x.known);
  return {version:'1.0.0',language:'ar',tokenCount:tokens.length,uniqueTokenCount:unique.length,tokens,phrases,vocabulary:unique,unknownTerms:unknown.map(x=>x.surface),categoryCounts:categories,dictionarySize:dictionary.length,sourcePreserved:source===String(text==null?'':text),readOnly:true,
   notes:['التعرف على المفردات قائم على القاموس والتطبيع العربي؛ لا يمثل تحليلًا صرفيًا كاملًا ولا فهمًا بشريًا.','الكلمات غير الموجودة في القاموس ليست بالضرورة أخطاء لغوية.']};
 }
 function suggestTerms(term){return lookup(term,{fuzzy:true});}
 const api={version:'1.0.0',normalize,tokenize,setDictionary,lookup,findPhrases,analyze,suggestTerms,getDictionaryInfo:()=>({version:DEFAULT.version||'1.0.0',size:dictionary.length})};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ArabicLanguageEngine=api;
})(typeof window!=='undefined'?window:this);
