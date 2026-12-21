/* Leave the original home renderer intact. Keep private history for the existing menu. */
(function(){
'use strict';
var init=window.initCV;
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
