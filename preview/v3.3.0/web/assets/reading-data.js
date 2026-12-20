/* Pure data interface shared by reader UI and regression checks. No network or storage writes. */
(function(root){
  'use strict';
  root.LDSReadingData = {
    chapter: function(lang, book, chapter) {
      var key=lang+'__'+book+'__'+chapter;
      var headings=(root.LDS_CHAPTER_META||{})[key]||null;
      return {headings:headings, audio:(root.LDS_AUDIO_INDEX||{})[key]||[], known:!!headings};
    },
    officialUrl: function(uri,lang) {
      if(!/^\/(?:scriptures(?:\/|$)|[a-z0-9/-]*$)/i.test(uri) && uri!=='')throw new Error('Invalid study path');
      return 'https://www.churchofjesuschrist.org/study'+uri+'?lang='+encodeURIComponent(lang);
    }
  };
})(window);
