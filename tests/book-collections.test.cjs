const assert = require('node:assert');
const { COLLECTIONS } = require('../assets/book-collections.js');

assert.deepStrictEqual(
  COLLECTIONS.map((c) => c.id),
  ['lds-authors', 'apocrypha', 'jst', 'dead-sea-scrolls'],
  'four collections in order'
);
assert.strictEqual(COLLECTIONS[0].ko, '후기성도 저자의 서적');
assert.strictEqual(COLLECTIONS[2].ko, '조셉 스미스역 성경');
assert.strictEqual(COLLECTIONS[3].ko, '사해 두루마리 사본');

for (const collection of COLLECTIONS) {
  assert.ok(collection.books.length > 0, collection.id + ' has books');
  for (const book of collection.books) {
    assert.ok(book.ko && book.en && book.author && book.rights, book.id + ' catalogue complete');
    if (book.status === 'permission-pending') {
      assert.strictEqual(book.paragraphs.length, 0, book.id + ' must not carry text before permission');
    }
    if (book.status === 'translation-pending') {
      assert.ok(book.source, book.id + ' records its public-domain source');
    }
    for (const p of book.paragraphs) {
      assert.ok(p.ko && p.en, book.id + ' paragraph pair complete');
    }
  }
}
const jasher = COLLECTIONS[1].books.find((b) => b.id === 'jasher');
assert.strictEqual(jasher.chapters, 91);
const apocrypha = COLLECTIONS[1].books.find((b) => b.id === 'kjv-apocrypha');
assert.strictEqual(apocrypha.titles.length, 15);

const authorIds = COLLECTIONS[0].books.map((b) => b.id);
for (const id of ['jesus-the-christ', 'articles-of-faith', 'marvelous-work', 'key-to-the-science-of-theology', 'spencer-letters']) {
  assert.ok(authorIds.includes(id), id + ' in Latter-day Saint authors collection');
}
const marvelous = COLLECTIONS[0].books.find((b) => b.id === 'marvelous-work');
assert.strictEqual(marvelous.status, 'permission-pending');
assert.strictEqual(marvelous.paragraphs.length, 0);
for (const id of ['jesus-the-christ', 'articles-of-faith', 'key-to-the-science-of-theology', 'spencer-letters']) {
  const b = COLLECTIONS[0].books.find((x) => x.id === id);
  assert.strictEqual(b.status, 'translation-pending', id);
  assert.strictEqual(b.paragraphs.length, 0, id + ' no body before translation review');
}

for (const id of ['the-life-beyond', 'mormon-doctrine', 'rough-stone-rolling']) {
  assert.ok(authorIds.includes(id), id + ' in Latter-day Saint authors collection');
  const b = COLLECTIONS[0].books.find((x) => x.id === id);
  assert.strictEqual(b.status, 'permission-pending', id);
  assert.strictEqual(b.paragraphs.length, 0, id + ' no body before permission');
}

console.log('book-collections tests passed');

const scrolls = COLLECTIONS[3].books;
assert.strictEqual(scrolls.length, 10, 'ten major scrolls catalogued');
for (const id of ['great-isaiah-scroll', 'community-rule', 'war-scroll', 'thanksgiving-hymns', 'habakkuk-pesher', 'damascus-document', 'temple-scroll', 'psalms-scroll', 'copper-scroll', 'mmt']) {
  const b = scrolls.find((x) => x.id === id);
  assert.ok(b, id + ' in Dead Sea Scrolls collection');
  // Ancient manuscripts are not under copyright, but modern
  // decipherments/reconstructions, translations and photographs are:
  // no text or photo may be carried before a recorded licence.
  assert.strictEqual(b.status, 'permission-pending', id);
  assert.strictEqual(b.paragraphs.length, 0, id + ' no text before licence');
  assert.ok(b.source, id + ' links to the manuscript source instead of copying it');
}
