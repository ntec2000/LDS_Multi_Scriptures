(function(){
  'use strict';
  function L(ko,en){return S.st.ui==='eng'?en:ko;}
  var timer,run=0,page=0,busy=false,scope='all',recent=[];
  try{recent=JSON.parse(localStorage.getItem('lds-search-recent')||'[]');if(!Array.isArray(recent))recent=[];recent=recent.filter(function(x){return typeof x==='string';}).slice(0,8);}catch(e){}
  function scopes(){
    return [['all',L('전체','All')]].concat((window.SCRIPTURE_SECTIONS||[]).map(function(s){return [s.id,L(s.name_kor,s.name_eng)||s.id];}));
  }
  function scopeButtons(){
    return scopes().map(function(s){
      return '<button type="button" class="'+(scope===s[0]?'on':'')+'" aria-pressed="'+(scope===s[0])+'" onclick="setSearchScope(\''+ea(s[0])+'\')">'+eh(s[1])+'</button>';
    }).join('');
  }
  /* 검색어가 없을 때: 최근 검색과 검색 방법 */
  function start(){
    var tip='<p class="find-tip">'+L('장과 절로 찾으려면 "니파이전서 3:7"처럼 입력하세요. 정확한 문구는 큰따옴표로 묶으세요.','To open a verse, type a reference such as 1 Nephi 3:7. Use quotation marks for an exact phrase.')+'</p>';
    if(!recent.length)return tip;
    return '<h2 class="group-title"><span>'+L('최근 검색','Recent searches')+'</span>'+
      '<button type="button" class="btn-text" onclick="clearRecentSearch()">'+L('전체 삭제','Clear all')+'</button></h2>'+
      '<ul class="find-recent">'+recent.map(function(q,i){
        return '<li><button type="button" onclick="useRecentSearch('+i+')">'+uiIcon('clock')+'<span>'+eh(q)+'</span></button></li>';
      }).join('')+'</ul>'+tip;
  }
  window.buildSearch=function(){
    return '<div class="s-head"><h1 class="s-head-title">'+L('경전 검색','Scripture search')+'</h1></div>'+
      '<div class="find"><form class="find-bar" role="search" onsubmit="event.preventDefault();document.getElementById(\'srch-in\').blur();doSearch(S.srch.q)">'+
      '<div class="find-field">'+uiIcon('search')+
      '<input id="srch-in" type="search" enterkeyhint="search" autocomplete="off" maxlength="160" value="'+eh(S.srch.q||'')+'" aria-label="'+L('검색어 또는 성구','Words or scripture reference')+'" placeholder="'+L('단어 또는 성구','Words or reference')+'" oninput="doSearch(this.value)">'+
      '<button type="button" class="find-clear" aria-label="'+L('검색어 지우기','Clear search text')+'" onclick="clearSearchText()"'+(S.srch.q?'':' hidden')+'>'+uiIcon('close')+'</button></div></form>'+
      '<div class="find-scope"><div class="pick" id="search-scope" role="group" aria-label="'+L('검색 범위','Search scope')+'">'+scopeButtons()+'</div></div>'+
      '<div class="find-body sr-area" aria-live="polite">'+results()+'</div></div>';
  };
  window.useRecentSearch=function(i){var e=document.getElementById('srch-in');if(e){e.value=recent[i];doSearch(e.value);}};
  window.clearRecentSearch=function(){recent=[];try{localStorage.removeItem('lds-search-recent');}catch(e){}updSR();};
  window.setSearchScope=function(v){scope=v;var e=document.getElementById('search-scope');if(e)e.innerHTML=scopeButtons();doSearch(S.srch.q);};
  window.clearSearchText=function(){var e=document.getElementById('srch-in');if(e){e.value='';doSearch('');e.focus();}};
  /* 찾은 낱말에 표시한다. 찾는 방식은 ScriptureSearch가 정한다 */
  function mark(text){
    var terms=ScriptureSearch.parse(S.srch.q).filter(Boolean).sort(function(a,b){return b.length-a.length;});
    if(!terms.length)return eh(text);
    var re=new RegExp('('+terms.map(function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+');}).join('|')+')','gi');
    return String(text).split(re).map(function(part,i){return i%2?'<mark>'+eh(part)+'</mark>':eh(part);}).join('');
  }
  function results(){
    if(busy)return '<p class="search-status">'+L('경전을 검색하고 있습니다…','Searching scriptures…')+'</p>';
    var a=S.srch.res;
    if(!a)return start();
    if(!a.length)return uiEmpty('search',L('일치하는 절이 없습니다. 단어 수를 줄이거나 검색 범위를 확인하세요.','No matching verses. Try fewer words or a wider scope.'));
    var pages=Math.ceil(a.length/30);
    return '<p class="search-status"><span>'+a.length+L('개 결과',a.length===1?' result':' results')+'</span>'+(pages>1?'<span>'+(page+1)+' / '+pages+L('쪽','')+'</span>':'')+'</p>'+
      a.slice(page*30,page*30+30).map(function(r,i){
        return '<button type="button" class="search-result" onclick="openSR('+(page*30+i)+')"><span class="sr-ref">'+eh(r.ref)+'</span><span class="sr-txt">'+mark(r.text)+'</span></button>';
      }).join('')+
      '<div class="search-pages"'+(pages>1?'':' hidden')+'><button type="button" class="btn" onclick="searchPage(-1)"'+(page?'':' disabled')+'>'+uiIcon('left')+L('이전','Previous')+'</button>'+
      '<button type="button" class="btn" onclick="searchPage(1)"'+(page+1<pages?'':' disabled')+'>'+L('다음','Next')+uiIcon('chevron')+'</button></div>';
  }
  window.updSR=function(){
    var el=document.querySelector('.sr-area'),x=document.querySelector('.find-clear');
    if(x)x.hidden=!S.srch.q;
    if(el)el.innerHTML=results();
  };
  window.searchPage=function(d){if(!S.srch.res||!S.srch.res.length)return;page=Math.max(0,Math.min(Math.ceil((S.srch.res||[]).length/30)-1,page+d));updSR();var e=document.getElementById('screen');if(e)e.scrollTop=0;};
  window.doSearch=function(q){clearTimeout(timer);var id=++run;q=String(q||'').slice(0,160);S.srch.q=q;page=0;if(!q.trim()){busy=false;S.srch.res=null;updSR();return;}busy=true;updSR();timer=setTimeout(function(){scan(q,id);},220);};
  function scan(q,id){var jobs=[],out=[],terms=ScriptureSearch.parse(q);(window.SCRIPTURE_SECTIONS||[]).forEach(function(sec){if(scope!=='all'&&scope!==sec.id)return;(sec.books||[]).forEach(function(b){var bd=SCRIPTURE_DB[b.id]||((b.id==='od/1'||b.id==='od/2')?SCRIPTURE_DB.dc:null);if(!bd)return;var keys=b.id.indexOf('od/')===0?[b.id]:Object.keys(bd).filter(function(k){return k.indexOf('od/')!==0;});keys.forEach(function(ch){jobs.push({sec:sec,b:b,ch:ch,cd:bd[ch]});});});});var pos=0;
    function chunk(){if(id!==run)return;var end=Math.min(pos+12,jobs.length);for(;pos<end;pos++){var j=jobs[pos];if(!j.cd)continue;var bn=getBN(j.b),names=[bn.kor,bn.eng,j.b.name_kor,j.b.name_eng,j.b.id],ko=j.cd.kor||[],en=j.cd.eng||[];for(var v=0;v<Math.max(ko.length,en.length);v++){var ref=ScriptureSearch.reference(q,names,j.ch,v+1),k=ScriptureSearch.matches(ko[v],terms),e=ScriptureSearch.matches(en[v],terms);if(ref||k||e)out.push({ref:L(bn.kor,bn.eng)+' '+j.ch+':'+(v+1),text:k?ko[v]:(e?en[v]:(ko[v]||en[v])),sid:j.sec.id,book:j.b,ch:j.ch,vn:v+1});}}if(pos<jobs.length){setTimeout(chunk,0);return;}busy=false;S.srch.res=out;recent=[q].concat(recent.filter(function(x){return x!==q;})).slice(0,8);try{localStorage.setItem('lds-search-recent',JSON.stringify(recent));}catch(e){}updSR();}chunk();
  }
})();
