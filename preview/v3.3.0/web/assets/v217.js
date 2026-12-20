/* Official language catalog and library navigation. Rendering lives in v320.js. */
(function(){
  /* ── 교회 공식 지원 언어 (languages API 기준, 154개) ── */
  var CH_LANGS = [["kor","한국어"],["eng","English"],["orm","Afaan Oromoo"],["afr","Afrikaans"],["ase","American Sign Language"],["asf","Auslan"],["aym","Aymar Aru"],["ind","Bahasa Indonesia"],["msa","Bahasa Melayu"],["bam","Bamanankan"],["tzo","Bats'i k'op"],["bik","Bikol"],["bis","Bislama"],["bfi","British Sign Language"],["cak","Cakchiquel"],["cat","Català"],["ceb","Cebuano"],["cha","Chamoru"],["nya","Chichewa"],["cym","Cymraeg"],["dan","Dansk"],["deu","Deutsch"],["nav","Diné bizaad"],["cuk","Dulegaya"],["est","Eesti"],["efi","Efik"],["guz","EkeGusii"],["spa","Español"],["eus","Euskera"],["ton","Faka-Tonga"],["fat","Fante"],["hif","Fiji Hindi"],["chk","Fosun Chuuk"],["fra","Français"],["rtm","Fäeag Rotųam"],["fon","Fɔngbè"],["smo","Gagana Samoa"],["tvl","gana Tuvalu"],["grn","Guaraní (Avañe'ẽ)"],["hil","Hiligaynon"],["hmn","Hmoob"],["hrv","Hrvatski"],["ibb","Ibibio"],["bem","Icibemba"],["ibo","Igbo"],["ilo","Ilokano"],["nbl","isiNdebele"],["xho","isiXhosa"],["zul","isiZulu"],["ita","Italiano"],["iba","Jaku Iban"],["kos","Kahs Kosrae"],["mah","Kajin Majōl"],["qvi","Kichwa"],["kam","Kikamba"],["kin","Kinyarwanda"],["gil","Kiribati"],["swa","Kiswahili"],["hat","Kreyòl Ayisyen"],["kea","Kriol, Crioulo"],["lav","Latviešu"],["lit","Lietuvių"],["lin","Lingála"],["lug","Luganda"],["ltz","Lëtzebuergesch"],["yua","maayaʼ tʼàan"],["hun","Magyar"],["pon","Mahsen en Pohnpei"],["mlg","Malagasy"],["mlt","Malti"],["mam","Mam"],["meu","Motu"],["rar","Māori Kuki Airani"],["apw","Ndee biyáti’"],["nld","Nederlands"],["bla","Nitsi’powahsin"],["cag","Nivacle"],["nor","Norsk"],["pau","Palauan"],["pam","Pampango"],["pag","Pangasinan"],["pap","Papiamento"],["pol","Polski"],["por","Português (Brasil)"],["ept","Português (Europeu)"],["quh","Qhichwa Boliviamanta"],["quc","Quiché"],["kek","Q’eqchi’"],["tah","Reo Tahiti"],["ron","Română"],["nso","sePêdi"],["sot","Sesotho"],["tsn","Setswana"],["sna","Shona"],["alb","Shqip"],["ssw","siSwati"],["slk","Slovenčina"],["slv","Slovenščina"],["fin","Suomi"],["swe","Svenska"],["tgl","Tagalog"],["mri","Te Reo Māori"],["yap","Thin Nu Wa'ab"],["vie","Tiếng Việt"],["tpi","Tok Pisin"],["lua","Tshiluba"],["twi","Twi"],["tur","Türkçe"],["niu","Vagahau Niue"],["fij","Vosa vakaviti"],["war","Waray Waray"],["quz","Yunkay Quechua"],["yor","Èdè Yorùbá"],["isl","íslenska"],["sto","Îethka (Yethka)"],["ces","Česky"],["haw","ʻŌlelo Hawaiʻi"],["ell","Ελληνικά"],["bel","Беларуская"],["bul","Български"],["mkd","Македонски"],["mon","Монгол"],["rus","Русский"],["srp","Српски"],["ukr","Українська"],["kaz","Қазақ"],["hyw","արեւմտահայերէն"],["hye","Հայերեն"],["urd","اردو"],["ara","العربية"],["pes","فارسی"],["ckb","کوردی سۆرانی"],["nep","नेपाली"],["mar","मराठी‎"],["hin","हिन्दी"],["ben","বাংলা"],["guj","ગુજરાત"],["tam","தமிழ்"],["tel","తెలుగు"],["kan","ಕನ್ನಡ"],["mal","മലയാളം"],["sin","සිංහල"],["tha","ภาษาไทย"],["lao","ພາສາລາວ"],["ksw","ကညီလံာ်ခီၣ်ထံ"],["mya","ဗမာစာ"],["kat","ქართული"],["amh","አማርኛ"],["khm","ភាសាខ្មែរ"],["jpn","日本語"],["cmn-Latn","漢語拼音"],["zhs","简体中文 - 普通话"],["zho","繁體中文 - 國語"],["yue","繁體中文 - 廣東話"]];
  try{
    var prev = {};
    (window.LANGS || []).forEach(function(l){ prev[l.c] = l; });
    window.LANGS = CH_LANGS.map(function(x){
      var o = prev[x[0]];
      return { c: x[0], n: (o && o.n) || x[1], bundled: !!(o && o.bundled) };
    });
    LANGS = window.LANGS; // eslint-disable-line no-undef
  }catch(e){}

  function tt(){return ({kor:'자료실',eng:'Library',jpn:'ライブラリー'})[S.st.ui]||'Library';}
  function esc(s){return eh(s);}
  ['kor','eng','jpn'].forEach(function(u){if(UI_STRINGS[u])UI_STRINGS[u].library=({kor:'자료실',eng:'Library',jpn:'ライブラリー'})[u];});
  window.libGo=function(kind,uri,title){navTo('lib',{sp:{uri:kind+':'+uri,title:title||tt()}});};
  window.openLibrary=function(){closeSidebar();window.libGo('col','/',tt());};
  window.libHandleBack=function(){return false;};
  /* 사이드 메뉴에 자료실 */
  function addSidebar(){
    if(document.getElementById('sb-lib')) return;
    var nav = document.getElementById('sb-nav'); if(!nav) return;
    var b = document.createElement('button');
    b.className = 'sb-item'; b.id = 'sb-lib';
    b.setAttribute('onclick', 'openLibrary()');
    b.innerHTML = '<span class="sb-icon">📚</span><span data-ui="library">' + esc(tt('lib')) + '</span>';
    var items = nav.querySelectorAll('.sb-item');
    var ref = items.length > 1 ? items[1].nextSibling : null; // 홈·검색 다음
    nav.insertBefore(b, ref);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addSidebar); else addSidebar();
  setTimeout(addSidebar, 600);
})();
