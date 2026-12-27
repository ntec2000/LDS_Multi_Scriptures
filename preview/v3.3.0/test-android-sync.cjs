'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { listFiles, diff, sync } = require('./sync-android-web.cjs');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lds-sync-'));
const root = path.join(tmp, 'root');
const dest = path.join(tmp, 'web');
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
fs.mkdirSync(path.join(root, 'study', 'qa'), { recursive: true });
fs.mkdirSync(dest, { recursive: true });
fs.writeFileSync(path.join(root, 'index.html'), '<html>3.3.10</html>');
fs.writeFileSync(path.join(root, 'assets', 'app.js'), 'new');
fs.writeFileSync(path.join(root, 'study', 'qa', 'skip.txt'), 'skip');
fs.writeFileSync(path.join(dest, 'index.html'), '<html>old</html>');

assert.deepStrictEqual(listFiles(root), ['assets/app.js', 'index.html']);
assert.deepStrictEqual(diff(root, dest), ['assets/app.js', 'index.html']);
assert.deepStrictEqual(sync(root, dest), ['assets/app.js', 'index.html']);
assert.deepStrictEqual(diff(root, dest), []);
assert.strictEqual(fs.readFileSync(path.join(dest, 'assets', 'app.js'), 'utf8'), 'new');
assert.ok(!fs.existsSync(path.join(dest, 'study', 'qa', 'skip.txt')));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('test-android-sync: ok');
