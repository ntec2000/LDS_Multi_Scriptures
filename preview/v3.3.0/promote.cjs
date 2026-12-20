// Promote a reviewed phone export to the next app's bundled archive.
const fs=require('node:fs'),path=require('node:path'),C=require('./web/study/core.js');
const input=process.argv[2];if(!input)throw Error('Usage: node promote.cjs reviewed-export.json');
const data=C.validate(JSON.parse(fs.readFileSync(input,'utf8')));
if(data.articles.some(a=>a.status!=='reviewed'))throw Error('Review every draft before bundling');
const study=path.join(__dirname,'web/study'),old=C.validate(JSON.parse(fs.readFileSync(path.join(study,'bundled.json'),'utf8')));
if(data.generation<old.generation)throw Error('Cannot replace a newer bundle');
for(const a of data.articles)for(const b of a.blocks)if(b.type==='image'&&!fs.existsSync(path.join(study,b.src)))throw Error('Missing licensed image: '+b.src);
const merged=C.merge(old,data),dest=path.join(study,'bundled.json');fs.writeFileSync(dest+'.tmp',JSON.stringify(merged));fs.renameSync(dest+'.tmp',dest);console.log('Bundled articles:',merged.articles.length);
