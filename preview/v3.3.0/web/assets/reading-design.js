/* Original book-cover home with persistent last-read history. */
(function(){
'use strict';
var home=window.buildHome,init=window.initCV;
function en(){return S.st.ui==='eng';}
window.buildHome=function(){
var h=home.apply(this,arguments),r=Array.isArray(S.rc)?S.rc.find(function(x){return x&&x.book&&x.book.id&&Number(x.ch)>0&&typeof x.k==='string';}):null;
var top='<section class="home-recent" aria-label="'+(en()?'Last read':'마지막으로 읽은 경전')+'">';
if(r){var bn=getBN(r.book),label=(en()?bn.eng:bn.kor)+' '+r.ch+(en()?'':'장');
top+='<button class="home-resume" onclick="openRC(\''+eh(ea(r.k))+'\')"><span><small>'+(en()?'Last read · Continue reading':'마지막으로 읽은 경전 · 이어 읽기')+'</small><strong>'+eh(label)+'</strong></span><span aria-hidden="true">→</span></button><button class="home-history" onclick="navTo(\'history\')">'+(en()?'Reading history':'읽기 기록')+'</button>';
}else top+='<p class="home-recent-empty">'+(en()?'Your last-read scripture will appear here.':'경전을 읽으면 마지막으로 읽은 위치가 여기에 표시됩니다.')+'</p>';
top+='<a class="home-apocrypha" href="study/books.html?lang='+(en()?'eng':'kor')+'#apocrypha">'+(en()?'Apocrypha · Jasher & Enoch':'외경 모음 · 야살의 책과 에녹서')+' →</a>';
h=h.replace('<div class="sec-label">',top+'</section><div class="sec-label">');
h+='<nav class="home-tools" aria-label="'+(en()?'Study menu':'학습 메뉴')+'"><a href="study/hub.html?lang='+(en()?'eng':'kor')+'">'+(en()?'Study resources · Reading plans':'경전 연구 · 읽기 계획')+' →</a>';
h+='<a href="study/books.html?lang='+(en()?'eng':'kor')+'">'+(en()?'Study library · Books & Apocrypha':'학습 서재 · 후기 성도 개인 저서 · 외경 모음')+' →</a>';
[['bookmarks','북마크','Bookmarks'],['notes','노트','Notes'],['highlights','형광펜','Highlights'],['about','도움말 · 업데이트','Help · Updates']].forEach(function(x){h+='<button onclick="navTo(\''+x[0]+'\')">'+x[en()?2:1]+'</button>';});
return h+'</nav>';
};
// Record all reader entry points, including search, plans and older history items.
window.initCV=function(){
var out=init.apply(this,arguments);
if(S.nav==='cv'&&S.book&&S.vs&&((S.vs.l1&&S.vs.l1.length)||(S.vs.l2&&S.vs.l2.length))){
if(!Array.isArray(S.rc))S.rc=[];
addRC(S.sid,S.book,S.ch);
}
return out;
};
})();
