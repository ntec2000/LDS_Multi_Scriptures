'use strict';
/* Reader 3.3.13: app/web/desktop platform detection and shortcuts. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const platform = require(path.join(root, 'assets', 'platform.js'));
const desktop = require(path.join(root, 'desktop', 'main.cjs'));

assert.strictEqual(platform.version, '3.3.13');
assert.strictEqual(platform.detect({ electron: true }), 'desktop');
assert.strictEqual(platform.detect({ userAgent: 'Mozilla Electron/33.0' }), 'desktop');
assert.strictEqual(platform.detect({ androidBridge: true }), 'android-app');
assert.strictEqual(platform.detect({ userAgent: 'Mozilla (Linux; Android 14; wv)' }), 'android-app');
assert.strictEqual(platform.detect({ standalone: true }), 'installed-web-app');
assert.strictEqual(platform.detect({ userAgent: 'Mozilla Chrome/130' }), 'web');

assert.strictEqual(platform.shortcutAction({ key: 'k', ctrlKey: true }), 'search');
assert.strictEqual(platform.shortcutAction({ key: 'K', metaKey: true }), 'search');
assert.strictEqual(platform.shortcutAction({ key: '/' }), 'search');
assert.strictEqual(platform.shortcutAction({ key: 'h', ctrlKey: true }), 'home');
assert.strictEqual(platform.shortcutAction({ key: ',', ctrlKey: true }), 'settings');
assert.strictEqual(platform.shortcutAction({ key: 'Escape' }), 'close');
assert.strictEqual(platform.shortcutAction({ key: 'a' }), null);
assert.strictEqual(platform.shortcutAction({ key: 'k', altKey: true, ctrlKey: true }), null);
assert.strictEqual(platform.isTyping({ tagName: 'TEXTAREA' }), true);
assert.strictEqual(platform.isTyping({ tagName: 'DIV' }), false);

assert.strictEqual(desktop.isExternal('https://www.churchofjesuschrist.org/'), true);
assert.strictEqual(desktop.isExternal('file:///index.html'), false);
assert.ok(fs.existsSync(path.join(desktop.resolveWebRoot(null), 'index.html')));

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'desktop', 'package.json'), 'utf8'));
assert.strictEqual(pkg.version, '3.3.13');
assert.strictEqual(pkg.main, 'main.cjs');

const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(index.includes('assets/platform.css'), 'index links platform.css');
assert.ok(index.includes('assets/platform.js'), 'index loads platform.js');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
assert.ok(sw.includes('assets/platform.js') && sw.includes('assets/platform.css'),
  'offline cache includes platform files');
console.log('test-platform: ok');
