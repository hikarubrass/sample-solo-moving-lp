// 結果・金額・読み上げの文の確かめ
const test = require('node:test');
const assert = require('node:assert/strict');
const Pack = require('../js/pack.js');
const Words = require('../js/words.js');

const { ROOM } = Pack;
const result = (pick) => Words.result(Pack.plan(pick));

test('結果の文と金額', () => {
  assert.deepEqual(result({}), { kind: 'empty', text: '荷台は空です。冷蔵庫から積んでみてください。', price: 0 });
  assert.deepEqual(result(ROOM), { kind: 'one', text: '軽トラ1台に載ります。', price: 22000 });
  assert.match(result({ ...ROOM, box: 10 }).text, /^軽トラ1台に、ちょうど載ります。/);
  assert.deepEqual(result({ ...ROOM, bike: 1 }), {
    kind: 'two',
    text: '1台では、場所が足りません。2台なら載ります。自転車を別にすれば、1台で足ります。',
    price: 44000,
  });
  assert.match(result({ ...ROOM, box: 11 }).text, /机を別にすれば/);
  assert.match(result({ ...ROOM, sofa: 1 }).text, /ソファを別にすれば/);
  assert.equal(result({ fridge: 1, washer: 1, book: 14 }).text, '場所は空いていますが、1台で運べる350kgを超えます。2台なら載ります。');
  const over = result({ book: 20, box: 40 });
  assert.equal(over.kind, 'over');
  assert.equal(over.price, 0);
});

test('荷台の絵の代わりの文は、積んだものだけを数える', () => {
  assert.equal(Words.picture(Pack.plan({})), '');
  assert.equal(
    Words.picture(Pack.plan({ ...ROOM, bike: 1 })),
    '荷台に積んだもの、自転車、冷蔵庫（2ドア）、洗濯機、ふとんと三つ折りマットレス、本の箱2個、机（脚を外す）、衣装ケース2個、服や台所の箱7個、テレビ（32型くらい）、電子レンジ。',
  );
  assert.equal(Words.picture(Pack.plan({ book: 20, box: 40 })), '荷台に積んだもの、本の箱20個、服や台所の箱37個。');
});

test('読み上げは、残りと結果を1つにまとめる', () => {
  assert.equal(Words.speech(Pack.plan(ROOM)), '場所 あと3箱分、重さ あと118kg。軽トラ1台に載ります。');
  assert.match(Words.speech(Pack.plan({ ...ROOM, bike: 1 })), /^1台目 場所 あと0箱分、重さ あと194kg。2台目 場所 あと23箱分、重さ あと256kg。1台では/);
  assert.match(Words.speech(Pack.plan({ book: 20, box: 40 })), /載らなかったもの 服や台所の箱3個。/);
});

test('見積もりに入れる台数と重さは、選んだ荷物の全部', () => {
  const amount = (pick) => Words.amount(Pack.plan(pick), Pack.weigh(pick));
  assert.equal(amount(ROOM), '軽トラ1台・約232kg');
  assert.equal(amount({ ...ROOM, bike: 1 }), '軽トラ2台・約250kg');
  assert.equal(amount({ book: 20, box: 40 }), '軽トラ2台に載りきらない量・約720kg');
});
