/* Applies conservative profile styling to existing DOCX OOXML without rebuilding content. */
(function(root){
 'use strict';
 const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const P_ORDER=['pStyle','keepNext','keepLines','pageBreakBefore','framePr','widowControl','numPr','suppressLineNumbers','pBdr','shd','tabs','suppressAutoHyphens','kinsoku','wordWrap','overflowPunct','topLinePunct','autoSpaceDE','autoSpaceDN','bidi','adjustRightInd','snapToGrid','spacing','ind','contextualSpacing','mirrorIndents','suppressOverlap','jc','textDirection','textAlignment','textboxTightWrap','outlineLvl','divId','cnfStyle','rPr','sectPr','pPrChange'];
 const R_ORDER=['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath','rPrChange'];
 function assert(v,m){if(!v)throw new Error(m);}
 function parse(xml,env){const d=new env.DOMParser().parseFromString(xml,'application/xml');assert(!d.getElementsByTagName('parsererror').length,'تعذر تحليل OOXML.');return d;}
 function children(parent,local){return Array.from(parent.childNodes).filter(n=>n.nodeType===1&&n.namespaceURI===W&&n.localName===local);}
 function ordered(parent,local,order){
  let node=children(parent,local)[0];if(node)return node;
  node=parent.ownerDocument.createElementNS(W,'w:'+local);
  const rank=order.indexOf(local);let before=null;
  for(const child of Array.from(parent.childNodes)){
   if(child.nodeType!==1||child.namespaceURI!==W)continue;
   const r=order.indexOf(child.localName);
   if(r>=0&&r>rank){before=child;break;}
  }
  parent.insertBefore(node,before);return node;
 }
 function attr(el,key,val){el.setAttributeNS(W,'w:'+key,String(val));}
 function setP(p,profile,kind,counts){
  const pp=ordered(p,'pPr',P_ORDER);
  const bidi=ordered(pp,'bidi',P_ORDER);attr(bidi,'val','1');
  const align=kind==='title'?'center':kind==='signature'?profile.signature.alignment:profile.body.alignment;
  const jc=ordered(pp,'jc',P_ORDER);attr(jc,'val',align==='justify'?'both':align);
  const spacing=ordered(pp,'spacing',P_ORDER);
  attr(spacing,'after',kind==='title'?'240':'120');
  attr(spacing,'line',Math.round((profile.body.lineSpacing||1.2)*240));
  attr(spacing,'lineRule','auto');
  if(kind==='title'||kind==='heading'||kind==='signature')counts.emphasized++;
 }
 function setRun(run,profile,kind,counts){
  const rp=ordered(run,'rPr',R_ORDER),fonts=ordered(rp,'rFonts',R_ORDER);
  ['ascii','hAnsi','eastAsia','cs'].forEach(k=>attr(fonts,k,profile.font));
  const size=kind==='title'?profile.title.sizePt:kind==='heading'?profile.heading.sizePt:profile.body.sizePt;
  const half=Math.round(size*2);
  attr(ordered(rp,'sz',R_ORDER),'val',half);attr(ordered(rp,'szCs',R_ORDER),'val',half);
  if(kind==='title'||kind==='heading'||kind==='signature'){
   attr(ordered(rp,'b',R_ORDER),'val','1');attr(ordered(rp,'bCs',R_ORDER),'val','1');
  }
  attr(ordered(rp,'rtl',R_ORDER),'val','1');counts.runs++;
 }
 function classify(text,engine,index){
  const p=engine.classifyParagraph(text,{index:index-1});
  return p.type==='document_title'||p.type==='letterhead'?'title':
   ['subject','recipient','date'].includes(p.type)?'heading':
   p.type==='signature'||p.type==='closing'?'signature':'body';
 }
 function applyXml(xml,env,profile,semanticEngine){
  const doc=parse(xml,env),paras=Array.from(doc.getElementsByTagNameNS(W,'p'));
  const counts={paragraphs:0,runs:0,emphasized:0};
  paras.forEach((p,i)=>{
   const text=Array.from(p.getElementsByTagNameNS(W,'t')).map(n=>n.textContent||'').join('');
   const kind=classify(text,semanticEngine,i+1);setP(p,profile,kind,counts);
   Array.from(p.getElementsByTagNameNS(W,'r')).forEach(run=>setRun(run,profile,kind,counts));
   counts.paragraphs++;
  });
  const sections=Array.from(doc.getElementsByTagNameNS(W,'sectPr'));
  sections.forEach(s=>{const pg=children(s,'pgMar')[0];if(pg){const m=profile.page.marginMm;['top','bottom','right','left'].forEach(k=>attr(pg,k,Math.round(m[k]*56.7)));}});
  return {xml:new env.XMLSerializer().serializeToString(doc),counts,sections:sections.length};
 }
 async function formatArrayBuffer(buffer,libraries,options){
  assert(buffer instanceof ArrayBuffer||ArrayBuffer.isView(buffer),'يجب تمرير ملف DOCX بصيغة ArrayBuffer.');
  assert(libraries&&libraries.JSZip&&typeof libraries.JSZip.loadAsync==='function','مكتبة JSZip مطلوبة.');
  assert(libraries.DOMParser&&libraries.XMLSerializer,'واجهات XML DOM غير متاحة.');
  assert(libraries.DocxStyleRecommendationEngine&&libraries.DocxSemanticDocumentEngine,'محركات التوصية والتحليل الدلالي مطلوبة.');
  const zip=await libraries.JSZip.loadAsync(buffer),names=Object.keys(zip.files).filter(n=>!zip.files[n].dir&&/^word\/(document|header\d*|footer\d*)\.xml$/i.test(n));
  assert(names.includes('word/document.xml'),'الملف لا يحتوي على word/document.xml.');
  const opts=options||{},semantic=await libraries.DocxSemanticDocumentEngine.analyzeArrayBuffer(buffer,libraries);
  const main=semantic.parts.find(p=>p.part==='word/document.xml');
  const recommendation=libraries.DocxStyleRecommendationEngine.recommend(main,null,{profile:opts.profile});
  const profile={
   font:recommendation.font,body:recommendation.styles.body,title:recommendation.styles.title,
   heading:recommendation.styles.heading,signature:recommendation.styles.signature,page:recommendation.page
  };
  const summary={profile:recommendation.profile,profileLabel:recommendation.profileLabel,parts:[],paragraphs:0,runs:0,emphasized:0,sections:0};
  for(const name of names){
   const original=await zip.file(name).async('string'),result=applyXml(original,libraries,profile,libraries.DocxSemanticDocumentEngine);
   zip.file(name,result.xml);summary.parts.push(name);summary.paragraphs+=result.counts.paragraphs;
   summary.runs+=result.counts.runs;summary.emphasized+=result.counts.emphasized;summary.sections+=result.sections;
  }
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
  return {blob,analysis:summary,recommendation,sourceTextPreserved:true,
   modifiedParts:names,note:'تم تطبيق تنسيق الفقرات والخطوط والهوامش على الأجزاء النصية الموجودة. لم يُعَد بناء النص أو حذف أجزاء الحزمة.'};
 }
 const api={version:'1.0.0',applyXml,formatArrayBuffer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DocxProfileFormatter=api;
})(typeof window!=='undefined'?window:this);
