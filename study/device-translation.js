/* Android ML Kit runs locally; no translation API key or remote text submission. */
(()=>{
  const pending=new Map();let serial=0,ready=false;
  const bridge=window.DeviceTranslator;
  if(bridge)bridge.onmessage=e=>{try{const r=JSON.parse(e.data),p=pending.get(r.id);if(!p)return;clearTimeout(p.timer);pending.delete(r.id);r.ok?p.resolve(r.text):p.reject(Error(r.text));}catch{}};
  function request(action,text=''){
    if(!bridge)return Promise.reject(Error('기기 번역은 Android 앱에서 사용할 수 있습니다.'));
    return new Promise((resolve,reject)=>{const id=String(++serial);const timer=setTimeout(()=>{pending.delete(id);reject(Error('기기 번역 대기 시간이 초과되었습니다.'));},action==='prepare'?300000:60000);pending.set(id,{resolve,reject,timer});bridge.postMessage(JSON.stringify({id,action,text}));});
  }
  // Fixed glossary applies to entire-term inputs. Contextual terminology still needs human review.
  const glossary={'prophet':'선지자','sermon on the mount':'산상 수훈','relief society':'상호부조회','endowment':'엔다우먼트','kolob':'콜롭','bountiful':'풍요','holy of holies':'지성소','book of mormon':'몰몬경','doctrine and covenants':'교리와 성약','pearl of great price':'값진 진주'};
  async function translate(text){if(!text.trim())return '';const exact=glossary[text.trim().toLowerCase()];return exact||request('translate',text);}
  async function article(source){
    if(!ready)throw Error('먼저 Wi-Fi에서 기기 번역 모델을 준비해 주세요.');
    const a=structuredClone(source);a.titleKo=a.titleKo||await translate(a.title);
    for(const b of a.blocks){
      if(b.type==='scripture'){if(!b.officialKo)throw Error('공식 한국어 경전 대조가 필요한 글입니다.');b.ko=b.officialKo;}
      else if(b.type==='image'){b.altKo=b.altKo||await translate(b.altEn);b.captionKo=b.captionKo||await translate(b.captionEn);}
      else {b.ko=b.ko||await translate(b.en);if(b.type==='table')for(const row of b.rows)for(const c of row)c.ko=c.ko||await translate(c.en);}
    }
    a.status='draft';a.translationEngine='ML Kit on-device';return a;
  }
  window.StudyDevice={available:!!bridge,get ready(){return ready;},async prepare(){await request('prepare');ready=true;},translate,article,exportArchive:text=>request('export',text)};
})();
