#!/usr/bin/env node
/* 출시 전 점검 (Reader 3.3.12): AAB 빌드 전에 버전·자료·이미지가
   서로 맞는지 한 번에 확인한다. 서명 키 값은 읽지 않고, 환경변수
   존재 여부만 본다. --strict면 Peter 몫 항목도 실패로 센다. */
'use strict';
const fs = require('fs');
const path = require('path');
function read(root, rel) { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch (e) { return null; } }
function check(root, env) {
  env = env || process.env;
  const items = [];
  const add = (ok, label, owner) => items.push({ ok: !!ok, label, owner: owner || 'code' });
  const gradle = read(root, 'preview/v3.3.0/android/app/build.gradle') || '';
  const vn = (gradle.match(/versionName\s+"([^"]+)"/) || [])[1];
  const vc = (gradle.match(/versionCode\s+(\d+)/) || [])[1];
  add(vn && vc, 'Android versionName/versionCode 있음 (' + vn + ' / ' + vc + ')');
  const appInfo = read(root, 'assets/app-info.js') || '';
  add(vn && appInfo.includes('READER ' + vn), '앱 소개 버전이 Android 버전과 같음');
  const changelog = read(root, 'CHANGELOG.md') || '';
  add(vn && changelog.includes('Reader ' + vn), 'CHANGELOG에 현재 버전 기록 있음');
  for (const f of ['docs/play-store/store-listing-ko.md','docs/play-store/store-listing-en.md',
    'docs/play-store/privacy-and-data-safety.md','docs/play-store/checklist.md',
    'docs/play-store/screenshots-guide.md','docs/privacy-policy.md','docs/android-release.md'])
    add(read(root, f), '출시 자료 있음: ' + f);
  for (const f of ['docs/play-store/images/icon-512.svg','docs/play-store/images/feature-graphic-1024x500.svg'])
    add(read(root, f), '스토어 이미지 원본 있음: ' + f);
  const idx = read(root, 'study/data/index.json');
  let idxOk = false; try { idxOk = Array.isArray(JSON.parse(idx).articles); } catch (e) {}
  add(idxOk, 'KnoWhy·Evidence 수집 목록이 올바른 형식임');
  add(/applicationId\s+"com\.lds\.scripture"/.test(gradle) === false,
    '패키지 이름 com.lds.scripture 유지/변경 확정 (첫 업로드 전)', 'peter');
  add(env.LDS_UPLOAD_KS && env.LDS_UPLOAD_PW && env.LDS_UPLOAD_ALIAS,
    '서명 AAB 환경변수 준비됨 (값은 확인하지 않음)', 'peter');
  return { version: vn, versionCode: vc, items,
    codeOk: items.filter(i => i.owner === 'code').every(i => i.ok),
    peterLeft: items.filter(i => i.owner === 'peter' && !i.ok).map(i => i.label) };
}
if (require.main === module) {
  const root = path.resolve(__dirname, '../..');
  const r = check(root);
  for (const i of r.items) console.log((i.ok ? 'OK  ' : '남음') + ' [' + i.owner + '] ' + i.label);
  console.log(r.codeOk ? '코드·자료 점검 통과. Peter 몫 ' + r.peterLeft.length + '개 남음.'
                       : '코드·자료 점검 실패 항목이 있습니다.');
  process.exit(r.codeOk && (!process.argv.includes('--strict') || r.peterLeft.length === 0) ? 0 : 1);
}
module.exports = { check };
