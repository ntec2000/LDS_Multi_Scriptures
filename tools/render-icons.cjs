// Render from the vector master with sharp. Run from the project root.
const sharp = require('sharp');
const fs = require('node:fs');
const svg = fs.readFileSync('icons/scriptures.svg','utf8');
const outputs = {'icons/icon-512.png':512,'icons/icon-512-maskable.png':512,
  'icons/icon-192.png':192,'icons/apple-touch-icon.png':180,'icons/favicon-32.png':32,
  'assets/img/logo.png':256,'store/play-icon-512.png':512};
['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'].forEach((dpi,i)=>{
  outputs['android/app/src/main/res/mipmap-'+dpi+'/ic_launcher.png']=[48,72,96,144,192][i];
});
(async()=>{
  for(const [file,size] of Object.entries(outputs)){
    const source=file.includes('maskable')?svg.replace('<g id="art">','<g id="art" transform="translate(36 36) scale(.86)">'):svg;
    await sharp(Buffer.from(source),{density:288}).resize(size,size).ensureAlpha().png().toFile(file);
  }
  await sharp('docs/play-store/images/feature-graphic-1024x500.svg').removeAlpha().png().toFile('store/feature-graphic-1024x500.png');
})();
