(function(root){
  'use strict';
  // References only; scripture text remains the existing official-language bundle.
  // Official course list checked 2026-12-28 against the current Doctrinal
  // Mastery Core Document: 24 passages per course, 96 total, exact match.
  // (Older material listed 25 per course / 100 total; see
  // docs/doctrinal-mastery-reconciliation.md.)
  var source='https://www.churchofjesuschrist.org/study/manual/doctrinal-mastery-core-document-2023/doctrinal-mastery-passages-and-key-phrases';
  var courses={
    ot:'moses 1:39;moses 7:18;abr 2:9-11;abr 3:22-23;gen 1:26-27;gen 2:24;gen 39:9;ex 20:3-17;josh 24:15;ps 24:3-4;prov 3:5-6;isa 1:18;isa 5:20;isa 29:13-14;isa 53:3-5;isa 58:6-7;isa 58:13-14;jer 1:4-5;ezek 3:16-17;ezek 37:15-17;dan 2:44-45;amos 3:7;mal 3:8-10;mal 4:5-6',
    nt:'matt 5:14-16;matt 11:28-30;matt 16:15-19;matt 22:36-39;luke 2:10-12;luke 22:19-20;luke 24:36-39;john 3:5;john 3:16;john 7:17;john 17:3;1-cor 6:19-20;1-cor 11:11;1-cor 15:20-22;1-cor 15:40-42;eph 1:10;eph 2:19-20;2-thes 2:1-3;2-tim 3:15-17;heb 12:9;james 1:5-6;james 2:17-18;1-pet 4:6;rev 20:12',
    bom:'1-ne 3:7;2-ne 2:25;2-ne 2:27;2-ne 26:33;2-ne 28:30;2-ne 32:3;2-ne 32:8-9;mosiah 2:17;mosiah 2:41;mosiah 3:19;mosiah 4:9;mosiah 18:8-10;alma 7:11-13;alma 34:9-10;alma 39:9;alma 41:10;hel 5:12;3-ne 11:10-11;3-ne 12:48;3-ne 27:20;ether 12:6;ether 12:27;moro 7:45-48;moro 10:4-5',
    dc:'js-h 1:15-20;dc 1:30;dc 1:37-38;dc 6:36;dc 8:2-3;dc 13:1;dc 18:10-11;dc 18:15-16;dc 19:16-19;dc 21:4-6;dc 29:10-11;dc 49:15-17;dc 58:42-43;dc 64:9-11;dc 76:22-24;dc 82:10;dc 84:20-22;dc 88:118;dc 89:18-21;dc 107:8;dc 121:36,41-42;dc 130:22-23;dc 131:1-4;dc 135:3'
  };
  var entries=[];
  Object.keys(courses).forEach(function(course){courses[course].split(';').forEach(function(ref){var m=ref.match(/^(\S+) (\d+):(.+)$/);entries.push({course:course,book:m[1],chapter:Number(m[2]),ranges:m[3].split(',').map(function(r){var n=r.split('-').map(Number);return[n[0],n[1]||n[0]];})});});});
  function contains(book,chapter,verse){return entries.some(function(e){return e.book===book&&e.chapter===Number(chapter)&&e.ranges.some(function(r){return verse>=r[0]&&verse<=r[1];});});}
  function decorate(html,book,chapter,lang){return html.replace(/(<div class="vi [\s\S]*?id="v(\d+)"[\s\S]*?<div class="vtexts"[^>]*>)/g,function(all,prefix,verse){if(!contains(book,chapter,Number(verse)))return all;var label=lang==='eng'?'Doctrinal Mastery':'교리 익히기';return prefix+'<a class="dm-badge" href="'+source+'?lang='+(lang==='eng'?'eng':'kor')+'" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()"><span aria-hidden="true">◆</span> '+label+'</a>';});}
  var api={entries:entries,contains:contains,decorate:decorate,source:source,checked:'2026-12-28'};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else {root.DoctrinalMastery=api;var previous=root.buildCV;root.buildCV=function(){var html=previous.apply(this,arguments);return root.S&&S.book?decorate(html,S.book.id,S.ch,S.st.ui):html;};}
})(typeof window==='object'?window:this);
