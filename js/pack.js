// 荷台への積み方の計算。画面のことは何も知らない。同じ荷物なら、いつも同じ積み方になる
const Pack = (() => {
  const COLS = 8; // 荷台の横のマス。1マスは箱1つ分
  const ROWS = 5; // 荷台の高さのマス
  const MAX = 350; // 1台で運べる重さ（kg）

  // 並びが積む順。max があるものは数で選ぶ。short は「◯◯を別にすれば」で使う名前
  const GOODS = [
    { id: 'bike', w: 4, h: 5, kg: 18, name: '自転車', short: '自転車' },
    { id: 'fridge', w: 2, h: 4, kg: 42, name: '冷蔵庫（2ドア）' },
    { id: 'washer', w: 2, h: 3, kg: 33, name: '洗濯機' },
    { id: 'sofa', w: 3, h: 4, kg: 35, name: 'ソファ（2人がけ）', short: 'ソファ' },
    { id: 'futon', w: 3, h: 2, kg: 10, name: 'ふとんと三つ折りマットレス' },
    { id: 'book', w: 1, h: 1, kg: 20, name: '本の箱', max: 20 },
    { id: 'desk', w: 3, h: 1, kg: 15, name: '机（脚を外す）', short: '机' },
    { id: 'clear', w: 1, h: 1, kg: 8, name: '衣装ケース', max: 10 },
    { id: 'box', w: 1, h: 1, kg: 8, name: '服や台所の箱', max: 40 },
    { id: 'tv', w: 2, h: 1, kg: 8, name: 'テレビ（32型くらい）' },
    { id: 'range', w: 1, h: 1, kg: 12, name: '電子レンジ' },
  ];

  // 開いたときの、見本の部屋の荷物
  const ROOM = { fridge: 1, washer: 1, futon: 1, book: 2, desk: 1, clear: 2, box: 7, tv: 1, range: 1 };

  // 外せば1台で足りるかを、この順に試す
  const DROPS = ['bike', 'sofa', 'desk'];

  const find = (id) => GOODS.find((goods) => goods.id === id);

  // 選んだ数を、荷物1つずつの並びにする。n は同じ荷物の中の番号
  const list = (pick) =>
    GOODS.flatMap((goods) => Array.from({ length: pick[goods.id] || 0 }, (_, n) => ({ ...goods, n })));

  const weigh = (pick) => list(pick).reduce((sum, goods) => sum + goods.kg, 0);

  // 置ける場所のうち、いちばん低い所。同じ高さなら運転席側
  function findPlace(tops, goods) {
    let best = null;
    // 自転車だけは後ろの端に置く
    const from = goods.id === 'bike' ? COLS - goods.w : 0;
    for (let x = from; x + goods.w <= COLS; x++) {
      const y = Math.max(...tops.slice(x, x + goods.w));
      if (y + goods.h <= ROWS && (!best || y < best.y)) best = { x, y };
    }
    return best;
  }

  function loadTruck(goodsList) {
    const tops = Array(COLS).fill(0); // 各列の高さ
    const put = [];
    const left = [];
    const gaps = []; // 荷物の下にできた、使えないすきま
    let kg = 0;
    let why = ''; // 最初に残った荷物の理由。space か weight
    for (const goods of goodsList) {
      const place = findPlace(tops, goods);
      if (!place || kg + goods.kg > MAX) {
        why ||= place ? 'weight' : 'space';
        left.push(goods);
        continue;
      }
      for (let x = place.x; x < place.x + goods.w; x++) {
        if (place.y > tops[x]) gaps.push({ x, y: tops[x], h: place.y - tops[x] });
        tops[x] = place.y + goods.h;
      }
      kg += goods.kg;
      put.push({ ...goods, ...place });
    }
    const space = COLS * ROWS - tops.reduce((sum, top) => sum + top, 0);
    return { put, left, gaps, tops, kg, why, space, rest: MAX - kg };
  }

  // first は1台目、second は2台目（いらなければ null）、left は2台でも残った荷物、
  // without は、それだけ外せば1台で足りる荷物の id（なければ空）
  function plan(pick) {
    const first = loadTruck(list(pick));
    const second = first.left.length ? loadTruck(first.left) : null;
    const left = second ? second.left : [];
    const fitsWithout = (id) => pick[id] && !loadTruck(list({ ...pick, [id]: 0 })).left.length;
    const without = (second && !left.length && DROPS.find(fitsWithout)) || '';
    return { first, second, left, without };
  }

  return { COLS, ROWS, MAX, GOODS, ROOM, find, plan, weigh };
})();

if (typeof module !== 'undefined') module.exports = Pack;
