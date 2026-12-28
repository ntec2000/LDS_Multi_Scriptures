const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..', '..');
const cover = require(path.join(root, 'assets', 'home-cover.js'));

// Every extra feature lives in the one cover menu; scriptures do not,
// because the five scripture covers stay first on the home page.
const ids = cover.featureIds();
for (const id of ['search', 'language', 'history', 'bookmarks', 'notes',
  'highlights', 'study', 'memorize', 'guide', 'library', 'share',
  'settings', 'about']) {
  assert(ids.includes(id), 'cover menu missing feature: ' + id);
}
assert.equal(new Set(ids).size, ids.length, 'duplicate cover feature');
for (const id of ['bible-ot', 'bible-nt', 'bom', 'dc', 'pgp', 'home']) {
  assert(!ids.includes(id), 'scripture/home must not be in cover menu: ' + id);
}
for (const f of cover.FEATURES) {
  assert(f.icon && f.ko && f.en, 'feature needs icon and ko/en label: ' + f.id);
}

// Wiring: stylesheet + script loaded, script after the card injectors
// (p0-study, memorize) and platform so it can gather their cards.
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(index.includes('assets/home-cover.css'), 'home-cover.css not linked');
assert(index.includes('assets/home-cover.js'), 'home-cover.js not loaded');
const at = (s) => index.indexOf(s);
assert(at('assets/home-cover.js') > at('assets/p0-study.js'));
assert(at('assets/home-cover.js') > at('assets/memorize.js'));
assert(at('assets/home-cover.js') > at('assets/platform.js'));

// Offline set includes the new files.
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
assert(sw.includes("'assets/home-cover.js'"), 'sw CORE missing home-cover.js');
assert(sw.includes("'assets/home-cover.css'"), 'sw CORE missing home-cover.css');

// Organizer keeps scripture grid above the cover and moves extras in.
const js = fs.readFileSync(path.join(root, 'assets', 'home-cover.js'), 'utf8');
assert(js.includes('selSc'), 'scripture grid detection missing');
assert(js.includes('p0-home-cards'), 'extra cards must move into cover panel');
assert(js.includes('home-cover-panel'), 'cover panel missing');
assert(js.includes('aria-expanded'), 'cover toggle must expose expanded state');

console.log('PASS home cover menu: scriptures first, extras gathered');
