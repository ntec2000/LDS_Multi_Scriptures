/* 화면 공통 부품: 선 아이콘, 기록 목록 행, 빈 화면. app.js보다 먼저 불러온다. */
(function(root){
  'use strict';
  var P={
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    chevron:'<path d="m9.5 6 6 6-6 6"/>',
    left:'<path d="m14.5 6-6 6 6 6"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clock:'<path d="M4 12a8 8 0 1 1 2.3 5.6M4 12H2.8M4 12l2-2M12 8v4l3 2"/>',
    bookmark:'<path d="M7 4h10v16l-5-3.5L7 20z"/>',
    note:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6"/>',
    pen:'<path d="m5 19 1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18zM14.5 6.5l3 3"/>',
    word:'<path d="M4 19.5h16M7 15.5 12 4l5 11.5M8.8 11.5h6.4"/>',
    share:'<path d="M12 3v12M8 7l4-4 4 4M5 13v7h14v-7"/>',
    copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
    book:'<path d="M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
    alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2h.01"/>',
    refresh:'<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15"/>',
    play:'<path class="solid" d="M8.5 5.5v13l10.5-6.5z"/>',
    pause:'<path class="solid" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/>'
  };
  root.uiIcon=function(name,cls){
    return '<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[name]||'')+'</svg>';
  };
  root.uiEmpty=function(icon,text){
    return '<div class="empty"><div class="empty-icon">'+uiIcon(icon)+'</div><div class="empty-txt">'+text+'</div></div>';
  };
  /* title·sub·text는 이미 이스케이프된 문자열이다 */
  root.uiRow=function(o){
    return '<button type="button" class="rec-row" onclick="'+o.click+'">'+(o.lead||'')+
      '<span class="rec-main"><span class="rec-title">'+o.title+'</span>'+
      (o.sub?'<span class="rec-sub">'+o.sub+'</span>':'')+
      (o.text?'<span class="rec-text">'+o.text+'</span>':'')+'</span>'+uiIcon('chevron','rec-go')+'</button>';
  };
  root.uiDot=function(color){return '<span class="rec-dot" style="background:'+color+'"></span>';};
  root.uiCover=function(src){return '<img class="rec-cover" src="'+src+'" alt="" onerror="this.style.visibility=\'hidden\'">';};

  /* 기록 화면의 성구 이름과 본문 첫머리. 표시 언어와 제1 언어를 따른다 */
  root.uiVerse=function(bid,ch,vn,fallback){
    var book=null,sid='';
    (root.SCRIPTURE_SECTIONS||[]).some(function(s){
      book=(s.books||[]).find(function(b){return b.id===bid;})||null;
      if(book)sid=s.id;
      return !!book;
    });
    var name=book?bookNames(book).p:(fallback||bid),ref=/^od\//.test(String(ch))?name:name+' '+ch;
    var raw={};try{raw=getRawChapter(bid,ch)||{};}catch(e){}
    var arr=raw[S.st.l1]||raw[S.st.ui]||raw.kor||[];
    var text=arr[vn-1]?cleanVerse(arr[vn-1]):'';
    return {ref:ref+':'+vn,text:text,sid:sid};
  };

  /* 카드처럼 쓰는 요소도 키보드로 열 수 있게 한다 */
  document.addEventListener('keydown',function(e){
    var el=e.target;
    if((e.key==='Enter'||e.key===' ')&&el&&el.getAttribute&&el.getAttribute('role')==='button'&&el.tagName!=='BUTTON'){
      e.preventDefault();el.click();
    }
  });
})(window);
