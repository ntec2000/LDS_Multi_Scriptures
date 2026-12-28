'use strict';
/* Sync the Android WebView assets from the repository root (Reader 3.3.10).
 * The old preview/v3.3.0/web copy went stale, so builds must not use it
 * without syncing first. Usage:
 *   node preview/v3.3.0/sync-android-web.cjs [--check] [--root <dir>] [--dest <dir>]
 * --check only reports differences and exits 1 when out of sync. */
const fs = require('fs');
const path = require('path');

const ENTRIES = ['index.html', 'assets', 'library-data', 'study', 'sw.js', 'manifest.webmanifest', 'icons', 'install.html'];
const SKIP = new Set(['qa', '.git']);

function walk(dir, base, out) {
  for (const name of fs.readdirSync(dir).sort()) {
    if (SKIP.has(name)) continue;
    const full = path.join(dir, name);
    const rel = base ? base + '/' + name : name;
    if (fs.statSync(full).isDirectory()) walk(full, rel, out);
    else out.push(rel);
  }
  return out;
}

function listFiles(root) {
  const out = [];
  for (const entry of ENTRIES) {
    const full = path.join(root, entry);
    if (!fs.existsSync(full)) continue;
    if (fs.statSync(full).isDirectory()) walk(full, entry, out);
    else out.push(entry);
  }
  return out.sort();
}

function diff(root, dest) {
  const changed = [];
  for (const rel of listFiles(root)) {
    const target = path.join(dest, rel);
    if (!fs.existsSync(target) ||
        !fs.readFileSync(path.join(root, rel)).equals(fs.readFileSync(target))) {
      changed.push(rel);
    }
  }
  return changed;
}

function sync(root, dest) {
  const changed = diff(root, dest);
  for (const rel of changed) {
    const target = path.join(dest, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, rel), target);
  }
  return changed;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = (name, fallback) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? path.resolve(args[i + 1]) : fallback;
  };
  const root = opt('--root', path.resolve(__dirname, '..', '..'));
  const dest = opt('--dest', path.join(__dirname, 'web'));
  if (args.includes('--check')) {
    const changed = diff(root, dest);
    if (changed.length) {
      console.error('Android web assets out of sync (' + changed.length + '):');
      changed.forEach((f) => console.error('  ' + f));
      console.error('Run: node preview/v3.3.0/sync-android-web.cjs');
      process.exit(1);
    }
    console.log('Android web assets in sync.');
  } else {
    const changed = sync(root, dest);
    console.log('Synced ' + changed.length + ' file(s) to ' + dest);
  }
}

module.exports = { ENTRIES, listFiles, diff, sync };
