// ページの中身の確かめ。つながり・絵と計算のずれ・金額・見本だと分かること
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Pack = require('../js/pack.js');
const Words = require('../js/words.js');
const Check = require('../js/check.js');
const Drawing = require('../js/drawing.js');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const PAGES = { 'index.html': read('index.html'), '404.html': read('404.html') };
const index = PAGES['index.html'];
const text = index.replace(/<(script|style|svg)[\s\S]*?<\/\1>|<[^>]+>/g, '');
const idsOf = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const number = (yen) => Number(yen.replace(/\D/g, ''));

test('共有用の URL と画像は、公開する場所を指す', () => {
  const site = 'https://hikarubrass.github.io/sample-solo-moving-lp/';
  const meta = (name) => index.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)">`))?.[1] ?? '';
  assert.equal(meta('og:url'), site);
  assert.ok(index.includes(`<link rel="canonical" href="${site}">`));
  assert.ok(meta('og:title') && meta('og:description') && meta('og:image:alt') && meta('description'));
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.ok(meta('og:image').startsWith(site));
  const image = fs.readFileSync(path.join(root, meta('og:image').slice(site.length)));
  assert.equal(image.readUInt32BE(16), Number(meta('og:image:width')));
  assert.equal(image.readUInt32BE(20), Number(meta('og:image:height')));
  assert.doesNotMatch(PAGES['404.html'], /canonical|og:/);
});

for (const [file, html] of Object.entries(PAGES)) {
  test(`${file}: リンク・絵・説明のつながり先があり、id が重ならない`, () => {
    const ids = idsOf(html);
    assert.equal(new Set(ids).size, ids.length, '同じ id がある');
    for (const [, value] of html.replace(/<link rel="canonical"[^>]*>/, '').matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (value.startsWith('data:')) continue;
      assert.doesNotMatch(value, /^([a-z]+:|\/)/i, `相対ではない ${value}`);
      const [target, id] = value.split('#');
      assert.ok(!target || fs.existsSync(path.join(root, target)), `ファイルがない ${value}`);
      if (id) assert.ok(ids.includes(id), `id がない ${value}`);
    }
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id), id);
    for (const [, value] of html.matchAll(/\s(?:for|aria-describedby|aria-labelledby)="([^"]+)"/g)) {
      assert.ok(ids.includes(value), value);
    }
  });

  test(`${file}: 見出しは h1 が1つで、段を飛ばさない`, () => {
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    assert.equal(levels[0], 1);
    assert.equal(levels.filter((level) => level === 1).length, 1);
    levels.forEach((level, i) => assert.ok(!i || level <= levels[i - 1] + 1));
  });

  test(`${file}: 見本だと分かり、検索に出ず、外と通信しない`, () => {
    assert.match(html, /<meta name="robots" content="noindex">/);
    assert.match(html, /connect-src 'none'; form-action 'none'/);
    assert.match(html, /<title>[^<]*【制作サンプル】<\/title>/);
    assert.match(html.replace(/<[^>]+>/g, ''), /制作サンプル・架空の会社です/);
    assert.equal(html.includes('href="#made"'), file === 'index.html');
  });
}

test('design/ の見本のページも、全部 noindex になっている', () => {
  for (const file of fs.readdirSync(path.join(root, 'design')).filter((name) => name.endsWith('.html'))) {
    assert.match(read(`design/${file}`), /<meta name="robots" content="noindex">/, file);
  }
});

test('スクリプトとスタイルに、通信・保存・外の読み込みがない', () => {
  const files = ['style.css', ...fs.readdirSync(path.join(root, 'js')).map((file) => `js/${file}`)];
  for (const file of files) {
    const code = read(file).replaceAll('http://www.w3.org/2000/svg', '');
    assert.doesNotMatch(code, /https?:|fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie/, file);
  }
  for (const [, url] of read('style.css').matchAll(/url\((fonts\/[^)]+)\)/g)) assert.ok(fs.existsSync(path.join(root, url)), url);
  assert.ok(fs.existsSync(path.join(root, 'fonts/OFL.txt')));
});

test('ページに書いてある絵は、計算どおりの積み方になっている', () => {
  const truck = (pick) => Drawing.truck(Pack.plan(pick).first);
  assert.ok(index.includes(`${Drawing.DEFS}<g id="truck">${truck(Pack.ROOM)}</g>`), '最初の画面');
  assert.ok(index.includes(truck({ bike: 1 })), '自転車');
  const books = Pack.plan({ fridge: 1, washer: 1, book: 13 }).first;
  assert.ok(index.includes(Drawing.truck(books)), '本');
  assert.ok(text.includes(`あと${books.space}箱分`) && text.includes(`あと${books.rest}kg`));
});

test('言葉を分ける wbr は、もとの見出しと荷物の名前だけ。ボタンや欄の名前は、空白の入らない nb で分ける', () => {
  for (const [, inner] of index.matchAll(/<(?:a|button|label|legend|dt|th|h3)\b(?! class="item")[^>]*>(.*?)<\/(?:a|button|label|legend|dt|th|h3)>/g)) {
    assert.doesNotMatch(inner, /<wbr/);
  }
});

test('節の見出しは文節ごとに分かれ、文節は、幅いっぱいに収まる9字まで', () => {
  const headings = [...index.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
  assert.equal(headings.length, index.match(/<h2/g).length);
  for (const heading of headings) {
    const phrases = [...heading.matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]);
    assert.equal(heading, `<span class="hira">${phrases.map((phrase) => `<span>${phrase}</span>`).join('<wbr>')}</span>`);
    for (const phrase of phrases) assert.ok(phrase.length <= 9, phrase);
  }
});

test('荷物を選ぶ所は、計算の荷物と最初の数に合う', () => {
  const boxes = [...index.matchAll(/type="checkbox"[^>]*data-goods="(\w+)"( checked)?/g)];
  const counts = [...index.matchAll(/data-count="(\w+)">(\d+)</g)];
  assert.deepEqual([...boxes, ...counts].map((m) => m[1]).sort(), Pack.GOODS.map((goods) => goods.id).sort());
  for (const [, id, checked] of boxes) assert.equal(Boolean(checked), Boolean(Pack.ROOM[id]), id);
  for (const [, id, count] of counts) assert.equal(Number(count), Pack.ROOM[id], id);
  for (const { name, kg, max } of Pack.GOODS) {
    assert.ok(text.includes(name), name);
    if (max) assert.match(text, new RegExp(`${name}（1[箱つ]${kg}kgくらい）`));
  }
});

test('金額は、どこでも同じ', () => {
  const { price } = Words.result(Pack.plan(Pack.ROOM));
  assert.ok(text.includes(`平日・同じ市内なら、1台${Words.yen(price)}（見本の金額・税込）`));
  const row = index.match(/<th[^>]*>(?:<span[^>]*>)*同じ市内.*?<\/th><td[^>]*>([^<]+)<\/td><td[^>]*>([^<]+)</);
  assert.deepEqual([number(row[1]), number(row[2])], [price, price * 2]);
  const slip = [...index.match(/class="slip"[\s\S]*?<\/dl>/)[0].matchAll(/<dd>([^<]+)<\/dd>/g)].map((m) => number(m[1]));
  assert.equal(slip[0], price);
  assert.equal(slip[0] + slip[1], slip[2]);
});

test('フォームの欄は、確かめる欄と見本の内容に合う', () => {
  for (const key of Check.FIELDS) {
    assert.ok(index.includes(`name="${key}"`), key);
    assert.ok(index.includes(`data-out="${key}"`), key);
  }
  for (const key of ['now', 'next', 'when']) {
    assert.ok(index.includes(`name="${key}" value="${Check.SAMPLE[key]}"`), key);
  }
  assert.doesNotMatch(index, /<form[^>]*action/);
});

test('実績に見える言葉や、当てはまらない約束がない', () => {
  assert.doesNotMatch(text, /最安|No\.?1|受賞|必ず載|満足度|お客様の声(?!は載せていません)/);
});
