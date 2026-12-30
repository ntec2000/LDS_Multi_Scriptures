// Set this to the verified Play application ID only after the listing is live.
const playPackage = '';
const distribution = Object.freeze({
  play: Boolean(playPackage),
  android: playPackage ? 'https://play.google.com/store/apps/details?id='+encodeURIComponent(playPackage)
    : 'https://github.com/ntec2000/LDS_Multi_Scriptures/releases/tag/v3.2.13-test.1',
  web: 'https://ntec2000.github.io/LDS_Multi_Scriptures/'
});
const guideLocales = {kor:'ko',eng:'en',jpn:'ja',spa:'es',por:'pt',fra:'fr',deu:'de',zhs:'zh-Hans',zho:'zh-Hant'};
