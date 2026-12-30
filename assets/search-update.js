(function(){
  'use strict';
  function L(ko,en){return S.st.ui==='eng'?en:ko;}
  var timer,run=0,page=0,busy=false,scope='all',recent=[];
  try{recent=JSON.parse(localStorage.getItem('lds-search-recent')||'[]');if(!Array.isArray(recent))recent=[];recent=recent.filter(function(x){return typeof x==='string';}).slice(0,8);}catch(e){}
  function recentButtons(){
    if(!recent.length)return '';
    return '<div class="recent-head"><strong>'+L('최근 검색','Recent searches')+'</strong>'+
      '<button type="button" onclick="clearRecentSearch()">'+L('전체 삭제','Clear all')+'</button></div>'+
      '<div class="recent-terms">'+recent.map(function(q,i){
        return '<button type="button" onclick="useRecentSearch('+i+')">'+eh(q)+'</button>';
      }).join('')+'</div>';
  }
  window.buildSearch=function(){
    var options=(window.SCRIPTURE_SECTIONS||[]).map(function(s){
      return '<option value="'+eh(s.id)+'"'+(scope===s.id?' selected':'')+'>'+eh(L(s.name_kor,s.name_eng)||s.id)+'</option>';
    }).join('');
    return '<div class="s-head"><h1 class="s-head-title">'+L('경전 검색','Scripture search')+'</h1></div>'+
      '<div class="find-wrap"><form class="search-tools" role="search" onsubmit="event.preventDefault();document.getElementById(\'srch-in\').blur();doSearch(S.srch.q)">'+
      '<label for="srch-in">'+L('검색어 또는 성구','Words or scripture reference')+'</label>'+
      '<div class="find-field"><input id="srch-in" type="search" enterkeyhint="search" maxlength="160" value="'+eh(S.srch.q||'')+'" placeholder="'+L('신앙 소망, 니파이전서 1:1','Faith, hope or John 3:16')+'" oninput="doSearch(this.value)">'+
      '<button aria-label="'+L('검색','Search')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button></div>'+
      '<label for="search-scope">'+L('검색 범위','Search scope')+'</label>'+
      '<select id="search-scope" onchange="setSearchScope(this.value)"><option value="all">'+L('전체 경전 · 한국어와 영어','All scriptures · Korean & English')+'</option>'+options+'</select>'+
      '<p>'+L('정확한 문구는 "영생"처럼 큰따옴표로 묶으세요.','Use quotation marks for an exact phrase, like "eternal life".')+'</p></form>'+
      '<div class="recent-box">'+(!S.srch.q?recentButtons():'')+'</div><div class="sr-area" aria-live="polite">'+results()+'</div></div>';
  };
  window.useRecentSearch=function(i){var e=document.getElementById('srch-in');if(e){e.value=recent[i];doSearch(e.value);}};
  window.clearRecentSearch=function(){recent=[];try{localStorage.removeItem('lds-search-recent');}catch(e){}updSR();};
  window.setSearchScope=function(v){scope=v;doSearch(S.srch.q);};
  function results(){if(busy)return '<p class="search-status">'+L('경전을 검색하고 있습니다…','Searching scriptures…')+'</p>';var a=S.srch.res;if(!a)return '';if(!a.length)return '<p class="search-status">'+L('일치하는 절이 없습니다. 단어 수를 줄이거나 검색 범위를 확인하세요.','No matching verses. Try fewer words or a wider scope.')+'</p>';return '<p class="search-status">'+a.length+L('개 결과 · ',' results · ')+(page+1)+' / '+Math.ceil(a.length/30)+L('쪽',' pages')+'</p>'+a.slice(page*30,page*30+30).map(function(r,i){return '<button class="sr-item search-result" onclick="openSR('+(page*30+i)+')"><span class="sr-ref">'+eh(r.ref)+'</span><span class="sr-txt">'+eh(r.text)+'</span></button>';}).join('')+'<div class="search-pages" '+(a.length<=30?'hidden':'')+'><button onclick="searchPage(-1)" '+(!page?'disabled':'')+'>'+L('이전','Previous')+'</button><button onclick="searchPage(1)" '+((page+1)*30>=a.length?'disabled':'')+'>'+L('다음','Next')+'</button></div>';}
  window.updSR=function(){var el=document.querySelector('.sr-area');var box=document.querySelector('.recent-box');if(box)box.innerHTML=S.srch.q?'':recentButtons();if(el)el.innerHTML=results();};
  window.searchPage=function(d){if(!S.srch.res||!S.srch.res.length)return;page=Math.max(0,Math.min(Math.ceil((S.srch.res||[]).length/30)-1,page+d));updSR();var e=document.querySelector('.sr-area');if(e)e.scrollIntoView({block:'start'});};
  window.doSearch=function(q){clearTimeout(timer);var id=++run;q=String(q||'').slice(0,160);S.srch.q=q;page=0;if(!q.trim()){busy=false;S.srch.res=null;updSR();return;}busy=true;updSR();timer=setTimeout(function(){scan(q,id);},220);};
  function scan(q,id){
    var jobs=[],out=[],ref=ScriptureSearch.parseReference(q);
    var terms=ScriptureSearch.parse(q).filter(Boolean),pos=0;
    (window.SCRIPTURE_SECTIONS||[]).forEach(function(sec){
      if(scope!=='all'&&scope!==sec.id)return;
      (sec.books||[]).forEach(function(b){
        var bn=getBN(b);
        if(ref&&!ScriptureSearch.bookMatches(ref,[bn.kor,bn.eng,b.name_kor,b.name_eng,b.id]))return;
        var declaration=b.id==='od/1'||b.id==='od/2';
        var book=SCRIPTURE_DB[b.id]||(declaration?SCRIPTURE_DB.dc:null);
        if(!book)return;
        var keys=declaration?[b.id]:ref?[String(ref.chapter)]:Object.keys(book);
        keys.forEach(function(ch){
          if(!declaration&&ch.indexOf('od/')===0)return;
          if(ref&&Number(ch)!==ref.chapter)return;
          jobs.push({sid:sec.id,b:b,bn:bn,ch:ch,book:book});
        });
      });
    });
    function chunk(){
      if(id!==run)return;
      var until=performance.now()+8;
      while(pos<jobs.length&&terms.length){
        var j=jobs[pos++],cd=j.book[j.ch];
        if(!cd)continue;
        var ko=cd.kor||[],en=cd.eng||[];
        var end=Math.max(ko.length,en.length);
        if(ref)end=Math.min(end,ref.end);
        for(var v=ref?Math.max(0,ref.start-1):0;v<end;v++){
          var text;
          if(ref)text=ko[v]||en[v];
          else if(ScriptureSearch.matches(ko[v],terms))text=ko[v];
          else if(ScriptureSearch.matches(en[v],terms))text=en[v];
          else continue;
          out.push({ref:L(j.bn.kor,j.bn.eng)+' '+j.ch+':'+(v+1),text:text,
            sid:j.sid,book:j.b,ch:j.ch,vn:v+1});
        }
        if(performance.now()>=until)break;
      }
      if(terms.length&&pos<jobs.length){timer=setTimeout(chunk,0);return;}
      busy=false;S.srch.res=out;
      recent=[q].concat(recent.filter(function(x){return x!==q;})).slice(0,8);
      try{localStorage.setItem('lds-search-recent',JSON.stringify(recent));}catch(e){}
      updSR();
    }
    chunk();
  }
})();
