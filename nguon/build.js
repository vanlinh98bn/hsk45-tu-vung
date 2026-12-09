// Ghép dữ liệu vào template.html -> ../index.html.  Chạy: node nguon/build.js
// Dữ liệu (mỗi dòng một mục, phân cách bằng |, dòng bắt đầu bằng # là chú thích):
//   hsk4.txt   chữ|pinyin|nghĩa              ex4.txt  chữ|câu ví dụ|dịch   (HSK 4, cùng thứ tự)
//   hsk5a/b/c.txt, bosung4.txt, bosung5.txt  chữ|pinyin|nghĩa|câu ví dụ|dịch
//   baihoc.txt  bài|chữ|pinyin   từ mới của từng bài trong HSK 标准教程 (4.01 = HSK 4 bài 1)
//   morong.txt  bài|loại|chữ|pinyin|nghĩa   từ ngoài đề cương (X) và tên riêng (P) của từng bài
//   tenbai.txt  bài|quyển|tên bài
//   hanviet.txt chữ|pinyin|âm Hán Việt
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const lines = f => fs.readFileSync(path.join(D, f), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#'));
const cols = (f, n) => lines(f).map(l => { const x = l.split('|'); if (x.length !== n) throw new Error(f + ' sai định dạng (cần ' + n + ' cột): ' + l); return x.map(s => s.trim()); });
const tl = p => p.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/gi, '').toLowerCase(); // pinyin bỏ dấu
const pk = p => p.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, '');                          // pinyin giữ dấu thanh

// ---- từ vựng ----
const words = [];
const a = cols('hsk4.txt', 3), b = cols('ex4.txt', 3);
if (a.length !== b.length) throw new Error('hsk4.txt (' + a.length + ') và ex4.txt (' + b.length + ') lệch số dòng');
a.forEach((x, i) => { if (x[0] !== b[i][0]) throw new Error('Dòng ' + (i + 1) + ' lệch: ' + x[0] + ' / ' + b[i][0]); words.push({ h: x[0], p: x[1], m: x[2], e: b[i][1], v: b[i][2], l: 4 }); });
for (const f of ['hsk5a.txt', 'hsk5b.txt', 'hsk5c.txt']) cols(f, 5).forEach(x => words.push({ h: x[0], p: x[1], m: x[2], e: x[3], v: x[4], l: 5 }));
for (const [f, l] of [['bosung4.txt', 4], ['bosung5.txt', 5]]) cols(f, 5).forEach(x => {
  if (words.some(w => w.h === x[0] && pk(w.p) === pk(x[1]))) throw new Error(f + ': ' + x[0] + ' ' + x[1] + ' đã có');
  words.push({ h: x[0], p: x[1], m: x[2], e: x[3], v: x[4], l, add: 1 });
});
// khóa lưu tiến độ: chữ Hán; từ trùng chữ khác âm thì thêm pinyin
words.forEach(w => { w.key = words.some(o => o !== w && o.h === w.h && !o.add) && w.add ? w.h + '#' + pk(w.p) : w.h; });
const keys = new Set(); words.forEach(w => { if (keys.has(w.key)) throw new Error('Trùng khóa ' + w.key); keys.add(w.key); });

// ---- Hán Việt ----
const HV = new Map(); cols('hanviet.txt', 3).forEach(x => HV.set(x[0] + '|' + pk(x[1]), x[2]));
const hvOf = (h, p) => HV.get(h + '|' + pk(p)) || '';
const noHv = [];
words.forEach(w => { w.hv = hvOf(w.h, w.p); if (!w.hv) noHv.push(w.h); });

// ---- bài học ----
const find = (h, p) => { const c = words.filter(w => w.h === h); return c.find(w => pk(w.p) === pk(p)) || c.find(w => tl(w.p) === tl(p)) || c[0]; };
const titles = new Map(cols('tenbai.txt', 3).map(x => [x[0], x]));
const lessons = new Map();
for (const [id, book, t] of titles.values()) lessons.set(id, { lv: +id[0], n: +id.split('.')[1], b: book, t, w: [], x: [] });
const firstLv = new Map();
cols('baihoc.txt', 3).forEach(([id, h, p]) => {
  const L = lessons.get(id); if (!L) throw new Error('baihoc.txt: không có tên bài ' + id);
  const w = find(h, p); if (!w) throw new Error('baihoc.txt: không có từ ' + h + ' (bài ' + id + ')');
  const i = words.indexOf(w); if (!L.w.includes(i)) L.w.push(i);
  if (!firstLv.has(i)) firstLv.set(i, L.lv);
});
words.forEach((w, i) => { if (firstLv.has(i)) w.l = firstLv.get(i); });
cols('morong.txt', 5).forEach(([id, t, h, p, m]) => {
  const L = lessons.get(id); if (!L) throw new Error('morong.txt: không có bài ' + id);
  const w = find(h, p); const r = [h, p, hvOf(h, p), m, t];
  if (w && tl(w.p) === tl(p)) r.push(words.indexOf(w));
  L.x.push(r);
});

// ---- xuất ----
const W = words.map(w => { const o = { h: w.h, p: w.p, m: w.m, e: w.e, v: w.v, l: w.l, hv: w.hv }; if (w.key !== w.h) o.key = w.key; return o; });
const LS = [...lessons.values()].sort((x, y) => x.lv - y.lv || x.n - y.n);
const OLD = words.filter(w => !w.add).map(w => w.h).join(',');  // thứ tự của bản cũ, để chuyển tiến độ
const js = s => JSON.stringify(s).replace(/</g, '\\u003c');
const tpl = fs.readFileSync(path.join(D, 'template.html'), 'utf8');
const html = tpl.replace('/*__WORDS__*/', () => js(W)).replace('/*__LESSONS__*/', () => js(LS)).replace('/*__OLD__*/', () => js(OLD));
const dest = path.join(D, '..', 'index.html');
fs.writeFileSync(dest, html);
const inLesson = new Set(LS.flatMap(L => L.w));
console.log('Đã tạo ' + dest);
console.log(words.length + ' từ (' + words.filter(w => w.add).length + ' từ bổ sung theo giáo trình), ' + LS.length + ' bài, ' + inLesson.size + ' từ nằm trong bài, ' + (words.length - inLesson.size) + ' từ ngoài giáo trình, ' + LS.reduce((s, L) => s + L.x.length, 0) + ' từ mở rộng');
if (noHv.length) console.log('Thiếu Hán Việt: ' + noHv.join(' '));
