// 積み方の計算。絵を正しい位置に描くための見本。
(function (root) {
  const COLS = 8, ROWS = 5, MAX = 350;
  const GOODS = [
    { id: "bike", w: 4, h: 5, kg: 18, name: "自転車", drop: "自転車" },
    { id: "fridge", w: 2, h: 4, kg: 42, name: "冷蔵庫（2ドア）" },
    { id: "washer", w: 2, h: 3, kg: 33, name: "洗濯機" },
    { id: "sofa", w: 3, h: 4, kg: 35, name: "ソファ（2人がけ）", drop: "ソファ" },
    { id: "futon", w: 3, h: 2, kg: 10, name: "ふとんと三つ折りマットレス" },
    { id: "book", w: 1, h: 1, kg: 20, name: "本の箱", max: 20 },
    { id: "desk", w: 3, h: 1, kg: 15, name: "机（脚を外す）", drop: "机" },
    { id: "clear", w: 1, h: 1, kg: 8, name: "衣装ケース", max: 10 },
    { id: "box", w: 1, h: 1, kg: 8, name: "服や台所の箱", max: 40 },
    { id: "tv", w: 2, h: 1, kg: 8, name: "テレビ（32型くらい）" },
    { id: "range", w: 1, h: 1, kg: 12, name: "電子レンジ" },
  ];
  const ROOM = { fridge: 1, washer: 1, futon: 1, book: 2, desk: 1, clear: 2, box: 7, tv: 1, range: 1 };
  const units = (pick) => GOODS.flatMap((g) => Array.from({ length: pick[g.id] || 0 }, (_, n) => ({ ...g, n })));

  function loadOne(list) {
    const top = Array(COLS).fill(0), put = [], left = [], gaps = [];
    let kg = 0, why = "";
    for (const g of list) {
      let best = null;
      const from = g.id === "bike" ? COLS - g.w : 0;
      for (let x = from; x + g.w <= COLS; x++) {
        const y = Math.max(...top.slice(x, x + g.w));
        if (y + g.h <= ROWS && (!best || y < best.y)) best = { x, y };
      }
      if (!best || kg + g.kg > MAX) {
        why = why || (best ? "weight" : "space");
        left.push(g);
        continue;
      }
      for (let c = best.x; c < best.x + g.w; c++) {
        if (best.y > top[c]) gaps.push({ x: c, y: top[c], h: best.y - top[c] });
        top[c] = best.y + g.h;
      }
      kg += g.kg;
      put.push({ ...g, ...best });
    }
    return { put, left, gaps, top, kg, why, space: COLS * ROWS - top.reduce((a, b) => a + b, 0), rest: MAX - kg };
  }

  function plan(pick) {
    const first = loadOne(units(pick));
    const second = first.left.length ? loadOne(first.left) : null;
    let without = "";
    if (second && !second.left.length)
      for (const id of ["bike", "sofa", "desk"])
        if (pick[id] && !loadOne(units({ ...pick, [id]: 0 })).left.length) { without = GOODS.find((g) => g.id === id).drop; break; }
    return { first, second, without, left: second ? second.left : [] };
  }
  root.Pack = { GOODS, ROOM, plan, COLS, ROWS, MAX };
})(typeof window === "undefined" ? globalThis : window);
