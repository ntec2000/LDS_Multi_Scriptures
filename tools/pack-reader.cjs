'use strict';
// Keep the source assets unchanged. Generate only in the APK staging directory.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function installChapters(books, korean, english) {
  const db = {};
  let i = 0;
  for (const [id, chapters] of books) {
    const book = db[id] = {};
    for (const key of chapters) {
      const slot = i++;
      Object.defineProperty(book, key, {
        enumerable: true, configurable: true,
        get() {
          const value = {kor:JSON.parse(korean[slot]), eng:JSON.parse(english[slot])};
          Object.defineProperty(book, key, {value, enumerable:true, writable:true, configurable:true});
          korean[slot] = english[slot] = null;
          return value;
        }
      });
    }
  }
  window.SCRIPTURE_DB = db;
}

function libraryIndex(files, bySlug) {
  const pending = [];
  window.LDS_LIBRARY_DATA = {};
  window.ldsHasStored = slug => Object.prototype.hasOwnProperty.call(bySlug, slug);
  window.ldsEnsureStored = function(slug) {
    if (!window.ldsHasStored(slug)) return Promise.resolve();
    const part = bySlug[slug];
    if (!pending[part]) {
      pending[part] = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.onload = () => { script.remove(); resolve(); };
        script.onerror = () => { script.remove(); reject(new Error('Missing library part')); };
        script.src = files[part];
        document.head.appendChild(script);
      }).catch(error => { pending[part] = null; throw error; });
    }
    return pending[part];
  };
}

module.exports = function pack(out, scripts) {
  const read = file => fs.readFileSync(path.join(out,file),'utf8');
  const write = (file,text) => fs.writeFileSync(path.join(out,file),text);
  const run = file => {
    const window = {};
    vm.runInNewContext(read(file), {window});
    return window;
  };
  const file = 'assets/data.js';
  const source = run(file);
  const books = [], ko = [], en = [];
  for (const [id, chapters] of Object.entries(source.SCRIPTURE_DB)) {
    books.push([id, Object.keys(chapters)]);
    for (const chapter of Object.values(chapters)) {
      ko.push(JSON.stringify(chapter.kor));
      en.push(JSON.stringify(chapter.eng));
    }
  }
  const json = JSON.stringify;
  write(file, '('+installChapters+')('+json(books)+','+json(ko)+','+json(en)+');\n'+
    Object.keys(source).filter(k=>k!=='SCRIPTURE_DB').map(k=>'window['+json(k)+']='+json(source[k])+';').join('\n'));
  const packed = run(file);
  for (const key of Object.keys(source)) {
    assert(json(source[key]) === json(packed[key]), 'Pack mismatch: '+key);
  }

  const parts = scripts.filter(p=>/^assets\/library-data(?:-\d+)?\.js$/.test(p));
  assert(parts.length > 0);
  const bySlug = Object.create(null);
  let html = read('index.html');
  parts.forEach((part,i) => {
    const data = run(part).LDS_LIBRARY_DATA;
    for (const slug of Object.keys(data)) {
      assert(!(slug in bySlug),'Duplicate library page '+slug);
      bySlug[slug] = i;
    }
    // Each part may now arrive in any order.
    write(part,'Object.assign(window.LDS_LIBRARY_DATA,'+json(data)+');');
    const check = {LDS_LIBRARY_DATA:{}};
    vm.runInNewContext(read(part),{window:check});
    assert(json(check.LDS_LIBRARY_DATA)===json(data),part);
    const tag = '<script src="./'+part+'"></script>';
    assert(html.includes(tag),part);
    html = html.replace(tag,i?'':'<script src="./assets/library-index.js"></script>');
  });
  write('assets/library-index.js','('+libraryIndex+')('+json(parts)+','+json(bySlug)+');');
  write('index.html',html.replace(/^<link rel="(?:manifest|apple-touch-icon)" .*$/gm,''));
  console.log('Verified',ko.length,'chapters and',Object.keys(bySlug).length,'library pages');
};
