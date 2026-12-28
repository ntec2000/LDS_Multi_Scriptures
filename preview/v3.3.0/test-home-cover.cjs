// 최종본 v3.1.6: 이후 추가 기능(커버 메뉴·데스크톱 플랫폼·P0 학습 패널)은
// Peter 지시로 제거됐다. 이 검사는 제거 상태가 유지되는지 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(!index.includes('home-cover'), 'final app must not link home-cover');
assert(!index.includes('platform.css'), 'final app must not link platform.css');
assert(index.includes('assets/v315-final.js'), 'final app must load v315-final.js');
console.log('final-315 removed-feature checks passed');
