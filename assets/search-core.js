(function(root){
  'use strict';
  function normalize(s){return String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();}
  function parse(q){var terms=[],m,re=/"([^"]+)"|(\S+)/g;while((m=re.exec(normalize(q))))terms.push(m[1]||m[2]);return terms;}
  function matches(text,terms){text=normalize(text);return terms.every(function(t){return text.indexOf(t)>=0;});}
  function parseReference(q){
    var m=normalize(q).match(/^(.+?)\s*(\d+)\s*:\s*(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if(!m)return null;
    return {name:m[1].replace(/\s/g,''),chapter:Number(m[2]),start:Number(m[3]),end:Number(m[4]||m[3])};
  }
  function bookMatches(ref,names){
    return names.some(function(n){return n&&normalize(n).replace(/\s/g,'')===ref.name;});
  }
  function reference(q,names,ch,verse){
    var ref=parseReference(q);
    return !!ref&&bookMatches(ref,names)&&Number(ch)===ref.chapter&&verse>=ref.start&&verse<=ref.end;
  }
  var api={normalize:normalize,parse:parse,matches:matches,reference:reference,
    parseReference:parseReference,bookMatches:bookMatches};
  if(typeof module==='object')module.exports=api;else root.ScriptureSearch=api;
})(typeof window==='object'?window:this);
