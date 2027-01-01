'use strict';
try { S.reading=JSON.parse(localStorage.getItem('lds_reading'))||{}; } catch(e){ S.reading={}; }
function lastPosition(bid,sid,ch){
  var last=null;
  for(var r of Object.values(S.reading)){
    if((bid?r.bid===bid:r.sid===sid)&&(!ch||r.ch===+ch)&&(!last||r.ts>last.ts))last=r;
  }
  if(last)return last;
  var old=(S.rc||[]).find(r=>r.book&&(bid?r.book.id===bid:r.sid===sid)&&(!ch||+r.ch===+ch));
  return old?{bid:old.book.id,ch:+old.ch,vn:1}:null;
}
function trackPosition(vc){
  var sc=document.getElementById('screen'),bid=S.book.id,ch=+S.ch;
  var sid=(window.SCRIPTURE_SECTIONS||[]).find(s=>s.books.some(b=>b.id===bid))?.id||S.sid;
  var timer;
  function remember(vn){
    if(!vc.isConnected||!vc.querySelector('#v'+vn))return;
    var d=new Date(), day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    S.reading[[day,sid,bid,ch].join('|')]={sid,bid,ch,vn,ts:d.getTime()};
    try{localStorage.setItem('lds_reading',JSON.stringify(S.reading));}catch(e){console.warn('Reading history storage full');}
  }
  remember(S.pendingVerse||1);S.pendingVerse=0;
  vc.addEventListener('click',function(e){var v=e.target.closest('.vi');if(v){clearTimeout(timer);remember(+v.id.slice(1));}});
  sc.onscroll=function(){
    if(!vc.isConnected)return;
    clearTimeout(timer);
    timer=setTimeout(function(){
      if(!vc.isConnected)return;
      var lines=vc.querySelectorAll('.vi'),top=sc.getBoundingClientRect().top+12;
      var line=sc.scrollHeight-sc.clientHeight-sc.scrollTop<2?lines[lines.length-1]:Array.from(lines).find(v=>v.getBoundingClientRect().bottom>top);
      if(line)remember(+line.id.slice(1));
    },160);
  };
}
