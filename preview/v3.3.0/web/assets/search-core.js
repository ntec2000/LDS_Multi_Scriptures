(function(root){
  'use strict';
  function normalize(s){return String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();}
  function parse(q){var terms=[],m,re=/"([^"]+)"|(\S+)/g;while((m=re.exec(normalize(q))))terms.push(m[1]||m[2]);return terms;}
  function matches(text,terms){text=normalize(text);return terms.every(function(t){return text.indexOf(t)>=0;});}
  function reference(q,names,ch,verse){
    var m=normalize(q).match(/^(.+?)\s*(\d+)\s*[:：]\s*(\d+)(?:\s*[-–]\s*(\d+))?$/);
    return !!m&&names.some(function(n){return normalize(n).replace(/\s/g,'')===m[1].replace(/\s/g,'');})&&Number(ch)===Number(m[2])&&verse>=Number(m[3])&&verse<=Number(m[4]||m[3]);
  }
  var api={normalize:normalize,parse:parse,matches:matches,reference:reference};
  if(typeof module==='object')module.exports=api;else root.ScriptureSearch=api;
})(typeof window==='object'?window:this);
