// 積み方のきまりの確かめ。期待する値は、きまりどおりに手で計算したもの
const test = require('node:test');
const assert = require('node:assert/strict');
const Pack = require('../js/pack.js');

const { ROOM } = Pack;
const tops = (truck) => truck.tops.join('・');
const ids = (goodsList) => goodsList.map((goods) => goods.id);

function checkTruck(truck, expected) {
  if (expected.tops) assert.equal(tops(truck), expected.tops);
  assert.equal(truck.space, expected.space);
  assert.equal(truck.rest, expected.rest);
}

const ONE = [
  ['T1 見本の部屋', ROOM, { tops: '5・5・5・5・5・4・4・4', space: 3, rest: 118, kg: 232 }],
  ['T2 服や台所の箱が10個で、ちょうど', { ...ROOM, box: 10 }, { tops: '5・5・5・5・5・5・5・5', space: 0, rest: 94, kg: 256 }],
  ['T6 冷蔵庫・洗濯機・ソファ・服や台所の箱10個', { fridge: 1, washer: 1, sofa: 1, box: 10 }, { tops: '5・5・5・5・4・4・4・4', space: 4, rest: 160, kg: 190 }],
  ['T7 冷蔵庫・洗濯機・本の箱13個', { fridge: 1, washer: 1, book: 13 }, { tops: '4・4・4・3・3・3・3・3', space: 13, rest: 15, kg: 335 }],
  ['T9 本の箱17個だけ', { book: 17 }, { tops: '3・2・2・2・2・2・2・2', space: 23, rest: 10, kg: 340 }],
  ['T11 なし', {}, { tops: '0・0・0・0・0・0・0・0', space: 40, rest: 350, kg: 0 }],
];
for (const [name, pick, expected] of ONE) {
  test(name, () => {
    const plan = Pack.plan(pick);
    checkTruck(plan.first, expected);
    assert.equal(plan.first.kg, expected.kg);
    assert.equal(plan.second, null);
    assert.equal(plan.without, '');
  });
}

test('T3 服や台所の箱が11個だと、電子レンジだけ残る', () => {
  const plan = Pack.plan({ ...ROOM, box: 11 });
  checkTruck(plan.first, { tops: '5・5・5・5・5・5・5・5', space: 0, rest: 98 });
  assert.deepEqual(ids(plan.second.put), ['range']);
  assert.equal(plan.first.why, 'space');
  assert.equal(plan.without, 'desk');
});

test('T4 自転車を足すと、場所が足りずに2台', () => {
  const plan = Pack.plan({ ...ROOM, bike: 1 });
  checkTruck(plan.first, { tops: '5・5・5・5・5・5・5・5', space: 0, rest: 194 });
  checkTruck(plan.second, { tops: '3・2・2・2・2・2・2・2', space: 23, rest: 256 });
  assert.equal(plan.first.why, 'space');
  assert.equal(plan.without, 'bike');
});

test('T5 ソファを足すと、場所が足りずに2台', () => {
  const plan = Pack.plan({ ...ROOM, sofa: 1 });
  assert.ok(plan.second && !plan.left.length);
  assert.equal(plan.first.why, 'space');
  assert.equal(plan.without, 'sofa');
});

test('T8 本の箱14個は、場所が空いていても重さで2台', () => {
  const plan = Pack.plan({ fridge: 1, washer: 1, book: 14 });
  checkTruck(plan.first, { tops: '4・4・4・3・3・3・3・3', space: 13, rest: 15 });
  assert.equal(plan.first.why, 'weight');
  assert.deepEqual(ids(plan.second.put), ['book']);
  assert.equal(plan.without, '');
});

test('T10 本の箱20個と服や台所の箱40個は、2台でも箱が3個残る', () => {
  const plan = Pack.plan({ book: 20, box: 40 });
  assert.deepEqual(ids(plan.left), ['box', 'box', 'box']);
  assert.equal(plan.without, '');
});

test('どの組み合わせでも、はみ出さず、重ならず、重さを超えず、荷物がなくならない', () => {
  const singles = Pack.GOODS.filter((goods) => !goods.max).map((goods) => goods.id);
  for (let bits = 0; bits < 2 ** singles.length; bits++) {
    const big = Object.fromEntries(singles.map((id, i) => [id, (bits >> i) & 1]));
    for (const [book, clear, box] of [[0, 0, 0], [2, 2, 7], [20, 0, 0], [0, 10, 40], [20, 10, 40]]) {
      const pick = { ...big, book, clear, box };
      const plan = Pack.plan(pick);
      const trucks = plan.second ? [plan.first, plan.second] : [plan.first];
      for (const truck of trucks) {
        const cells = new Set();
        for (const goods of truck.put) {
          for (let x = goods.x; x < goods.x + goods.w; x++) {
            for (let y = goods.y; y < goods.y + goods.h; y++) {
              assert.ok(x < Pack.COLS && y < Pack.ROWS);
              assert.ok(!cells.has(`${x},${y}`));
              cells.add(`${x},${y}`);
            }
          }
          if (goods.id === 'bike') assert.equal(goods.x, 4);
        }
        assert.ok(truck.kg <= Pack.MAX && truck.space >= 0);
      }
      const total = Object.values(pick).reduce((sum, count) => sum + count, 0);
      assert.equal(trucks.reduce((sum, truck) => sum + truck.put.length, 0) + plan.left.length, total);
    }
  }
});
