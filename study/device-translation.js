/* Android ML Kit runs locally; no translation API key or remote text submission. */
(()=>{
  const pending=new Map();let serial=0,ready=false;
  const bridge=window.DeviceTranslator;
  if(bridge)bridge.onmessage=e=>{try{const r=JSON.parse(e.data),p=pending.get(r.id);if(!p)return;clearTimeout(p.timer);pending.delete(r.id);r.ok?p.resolve(r.text):p.reject(Error(r.text));}catch{}};
  function request(action,text=''){
    if(!bridge)return Promise.reject(Error('기기 번역은 Android 앱에서 사용할 수 있습니다.'));
    return new Promise((resolve,reject)=>{const id=String(++serial);const timer=setTimeout(()=>{pending.delete(id);reject(Error('기기 번역 대기 시간이 초과되었습니다.'));},action==='prepare'?300000:60000);pending.set(id,{resolve,reject,timer});try{bridge.postMessage(JSON.stringify({id,action,text}));}catch(e){clearTimeout(timer);pending.delete(id);reject(Error('기기 번역 연결에 실패했습니다. 앱을 다시 열어 주세요.'));}});
  }
  // 고정 용어는 번역 규칙(translation-rules.js)을 따른다. 문맥 용어는 사람 검수가 필요하다.
  const glossary=(window.TranslationRules&&TranslationRules.GLOSSARY)||{'prophet':'선지자','book of mormon':'몰몬경'};
  async function translate(text){if(!text.trim())return '';const exact=glossary[text.trim().toLowerCase()];if(exact)return exact;const out=await request('translate',text);return window.TranslationRules?TranslationRules.applyTerminology(out):out;}
  let articleBusy=false;
  async function article(source,progress){
    if(!ready)throw Error('먼저 Wi-Fi에서 기기 번역 모델을 준비해 주세요.');
    if(articleBusy)throw Error('다른 글을 번역하고 있습니다. 완료 후 다시 시도해 주세요.');
    articleBusy=true;
    try{return await ArticleTranslation.article(source,translate,progress);}
    finally{articleBusy=false;}
  }
  let preparation=null;
  window.StudyDevice={available:!!bridge,get ready(){return ready;},async prepare(){if(ready)return;if(!preparation)preparation=request('prepare').then(()=>{ready=true;}).finally(()=>{preparation=null;});await preparation;},translate,article,exportArchive:text=>request('export',text)};
})();
