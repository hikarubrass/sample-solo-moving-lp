// 荷物と軽トラの絵を SVG の文字列で作る。1マスは40。荷物は左上が原点。
// 斜線（#hatch）と荷台の切り抜き（#bed）は、index.html の最初の絵の中に1つだけ定義してある
const Drawing = (() => {
  const { MAX, find } = typeof module !== "undefined" ? require("./pack.js") : Pack;
  const U = 40;
  const DX = 9; // 奥行きの面を、右と上にずらす量
  const DY = 7;
  const INK = "#1D1C20";
  const DARK_TIRE = "#33343B"; // 明るい所に置いた自転車のタイヤ
  const r = (x, y, w, h, f, rx = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${rx ? ` rx="${rx}"` : ""} ${more}/>`;
  const p = (d, f, more = "") => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w, more = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${more}/>`;
  // 箱に刷った平たい文字
  const print = (t, x, y, size, f) => `<text transform="translate(${x} ${y}) scale(1.32 1)" text-anchor="middle" font-size="${size}" font-weight="900" fill="${f}">${t}</text>`;

  // 奥行き（上の面と右の面）。ほかの荷物より先に描く
  const solid = (w, h, top, side, in_ = 1, round = 0) => {
    const x2 = w * U - in_, y2 = h * U, y1 = in_;
    return p(`M${in_ + round},${y1 + round} L${in_ + DX + round},${y1 - DY} H${x2 + DX - round / 2} L${x2},${y1 + round}Z`, top) +
      p(`M${x2 - round},${y1} L${x2 + DX - round / 2},${y1 - DY} V${y2 - DY} L${x2},${y2}Z`, side);
  };

  const SIDE = {
    bike: () => "",
    fridge: () => solid(2, 4, "#FFFFFF", "#A9ABB4", 2, 3),
    washer: () => solid(2, 3, "#FFFFFF", "#9FADB6", 2, 3),
    sofa: () => solid(3, 4, "#6E9DBB", "#23475E", 3, 6),
    futon: () => solid(3, 2, "#FFC3B4", "#B8503F", 3, 8),
    book: () => solid(1, 1, "#D79F69", "#7E4C27"),
    desk: () => solid(3, 1, "#A2694A", "#4B2A1B", 2),
    clear: () => solid(1, 1, "#F2FAFC", "#8FB0BC"),
    box: () => solid(1, 1, "#F0CA9C", "#AC7743"),
    tv: () => solid(2, 1, "#8B8E98", "#3C3E46", 3),
    range: () => solid(1, 1, "#EDEFF2", "#878C97", 2),
  };

  const wheel = (cx, cy, R, tire) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${tire}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${R - 5}" fill="none" stroke="#9A9DA6" stroke-width="2"/>`;
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 8, c = Math.cos(a) * (R - 5), d = Math.sin(a) * (R - 5); s += l(`M${cx - c},${cy - d}L${cx + c},${cy + d}`, "#9A9DA6", 0.9); }
    return s + `<circle cx="${cx}" cy="${cy}" r="4" fill="${tire}"/>`;
  };

  const FRONT = {
    bike(o = {}) {
      const t = o.tire || "#F3E9D8", c = o.frame || "#F4735E";
      return wheel(34, 166, 30, t) + wheel(126, 166, 30, t) +
        l("M4,150 A34,34 0 0 1 50,136 M96,150 A34,34 0 0 1 154,148", t, 3.5) +
        l("M126,166 L104,166 M126,166 L76,164 M126,166 L98,120", c, 5, 'stroke-linecap="round"') +
        l("M34,166 L52,104 M50,116 C54,150 66,160 77,164 L94,106 M52,126 C58,146 72,150 84,142", c, 7, 'stroke-linecap="round" stroke-linejoin="round"') +
        l("M52,106 L56,92 C58,86 70,86 80,90", t, 5, 'stroke-linecap="round"') +
        r(74, 86, 13, 6, "#8A5A3A", 3) +
        p("M80,102 C92,96 104,94 114,96 C118,97 118,103 112,104 L84,107Z", "#8A5A3A") +
        p("M8,96 H46 L42,126 H14Z", "#C9A06C") + l("M10,104H45 M12,112H44 M13,119H43 M18,96L20,126 M27,96V126 M36,96L34,126", "#8A5A3A", 1.6) + r(5, 93, 44, 5, "#8A5A3A", 2) +
        l("M104,122 H146 M112,122 L126,160 M142,122 L128,160", t, 3) +
        `<circle cx="77" cy="164" r="10" fill="none" stroke="${t}" stroke-width="4"/>` + l("M77,164 L86,180 M80,181H92", t, 4, 'stroke-linecap="round"');
    },
    fridge: () =>
      r(2, 1, 76, 155, "#F1F0EE", 5, 'stroke="#BFC0C4" stroke-width="2"') + r(8, 155, 14, 5, "#5B5D66") + r(58, 155, 14, 5, "#5B5D66") +
      p("M2,6 a5,5 0 0 1 5,-5 h6 V156 H7 a5,5 0 0 1 -5,-5Z", "#FFFFFF") + r(68, 1, 10, 155, "#D8D8DB", 4) +
      r(2, 50, 76, 5, "#7C7E88") + r(2, 55, 76, 2, "#FFFFFF") +
      r(62, 24, 6, 24, "#7C7E88", 3) + r(62, 62, 6, 40, "#7C7E88", 3) +
      r(15, 10, 20, 4, "#B4B6BD", 2) +
      p("M16,72 h24 v28 h-24z", "#FFFFFF") + p("M16,72 h24 v7 h-24z", "#F4735E") + l("M20,86h16M20,92h11", "#B4B6BD", 2),
    washer: () =>
      r(2, 1, 76, 115, "#E3EAEE", 6, 'stroke="#B4C0C8" stroke-width="2"') + r(8, 115, 14, 5, "#5B5D66") + r(58, 115, 14, 5, "#5B5D66") +
      p("M2,7 a6,6 0 0 1 6,-6 h5 V116 H8 a6,6 0 0 1 -6,-6Z", "#FFFFFF") + r(69, 1, 9, 115, "#C3CED5", 4) +
      r(2, 26, 76, 2.5, "#8F9BA4") + r(10, 8, 24, 11, "#FFFFFF", 2) + r(10, 8, 24, 11, "none", 2, 'stroke="#8F9BA4" stroke-width="1.5"') +
      `<circle cx="62" cy="13.5" r="6.5" fill="#5B6670"/><path d="M62,13.5V8" stroke="#fff" stroke-width="2"/><circle cx="46" cy="13.5" r="2.5" fill="#5B6670"/>` +
      `<circle cx="40" cy="70" r="31" fill="#8F9BA4"/><circle cx="39" cy="69" r="29" fill="#FBFCFD"/><circle cx="40" cy="70" r="22.5" fill="#2E4656"/>` +
      p("M18,74 C26,66 34,82 44,74 C52,68 58,74 62,72 A22.5,22.5 0 0 1 18,74Z", "#7FB0C6") + p("M25,60 A18,18 0 0 1 42,51 L44,56 A14,14 0 0 0 30,63Z", "#FFFFFF", 'opacity=".85"') + r(66, 64, 7, 13, "#5B6670", 3),
    // 横向きのソファ（選ぶ所）。荷台では左に90度回して立てる
    sofaFlat: () =>
      r(14, 6, 132, 72, "#3D7090", 14) + r(14, 6, 132, 14, "#5C8FAE", 12) + r(78, 14, 4, 50, "#23475E") +
      r(22, 60, 116, 32, "#5C8FAE", 9) + r(78, 60, 4, 32, "#23475E") + r(22, 60, 116, 7, "#7FAFCB", 5) +
      r(14, 88, 132, 20, "#2D5872", 5) +
      r(2, 40, 28, 68, "#4C80A0", 12) + r(130, 40, 28, 68, "#2D5872", 12) + r(2, 40, 28, 13, "#7FAFCB", 7) + r(130, 40, 28, 13, "#5C8FAE", 7) +
      r(16, 107, 9, 13, "#B98455") + r(135, 107, 9, 13, "#8A5A3A") + r(94, 38, 32, 28, "#F7E9E4", 6, 'transform="rotate(10 110 52)"'),
    sofa: () => `<g transform="translate(0 160) rotate(-90)">${FRONT.sofaFlat()}</g>` + r(0, 104, 120, 7, "#F7E9E4") + r(104, 100, 9, 15, "#5B5D66", 1),
    futon: () =>
      // 下: 三つ折りマットレス
      r(3, 50, 114, 30, "#EDE4DE", 6) + r(3, 59, 107, 3, "#B7A79F") + r(10, 69, 107, 3, "#B7A79F") + r(3, 50, 114, 4, "#FFFFFF", 2) +
      // 上: たたんだふとん
      r(4, 2, 112, 25, "#F08873", 12) + r(2, 25, 116, 26, "#E4745F", 12) +
      l("M16,8 H96 M14,31 H98", "#FFC3B4", 4, 'stroke-linecap="round"') + l("M104,14 H26 a5,5 0 0 0 0,10 M108,38 H24", "#B8503F", 2.5, 'stroke-linecap="round"') +
      [30, 48, 66, 84].map((x) => `<circle cx="${x}" cy="20" r="2.4" fill="#FFE9E2"/><circle cx="${x + 8}" cy="44.5" r="2.4" fill="#FFE9E2"/>`).join("") +
      r(26, 1, 8, 79, "#FFF7F2") + r(86, 1, 8, 79, "#FFF7F2"),
    book: () =>
      r(1, 1, 38, 39, "#B97B47") + r(1, 1, 38, 3, "#D79F69") + r(1, 36, 38, 4, "#9A6236") +
      r(6, 1, 3, 39, "#FFF7F2") + r(31, 1, 3, 39, "#FFF7F2") + print("本", 20, 28, 17, "#2F190B"),
    desk: () =>
      r(2, 2, 116, 14, "#8B5638", 2) + r(2, 2, 116, 4, "#A2694A", 2) + l("M12,11 H52 M64,9 H104", "#6C3E27", 1.4) +
      [6, 14, 66, 74].map((x, i) => r(x, 18 + (i % 2) * 10.5, 40, 9.5, i % 2 ? "#4D5058" : "#767A85", 4.5) + `<circle cx="${x + 5}" cy="${22.7 + (i % 2) * 10.5}" r="2.4" fill="#C9CCD3"/>`).join("") +
      r(2, 38, 116, 2, "#4B2A1B") + r(30, 1, 6, 39, "#FFF7F2") + r(86, 1, 6, 39, "#FFF7F2"),
    clear: () =>
      r(1, 1, 38, 39, "#C7DFE7", 2) + r(4, 10, 32, 9, "#F4735E", 2) + r(4, 19, 32, 6, "#FFFFFF", 2) + r(4, 25, 32, 9, "#3D7090", 2) +
      r(1, 1, 38, 6, "#8FB0BC", 2) + r(1, 35, 38, 5, "#8FB0BC", 2) + r(14, 2.5, 12, 3, "#F2FAFC", 1.5) + p("M6,8 h7 l-7,24z", "#fff", 'opacity=".55"') + l("M1.8,1.8h36.4v37.4h-36.4z", "#7497A5", 1.4),
    box(o = {}) {
      const t = ["服", "皿", "服", "鍋", "靴"][(o.n || 0) % 5];
      return r(1, 1, 38, 39, "#DBA66E") + r(1, 1, 38, 3, "#F0CA9C") + r(1, 37, 38, 3, "#BD8750") + r(16, 1, 8, 11, "#F3DDBE") + print(t, 20, 32, 16, "#5A3719");
    },
    tv: () =>
      r(12, 35, 14, 5, "#8B8E98") + r(54, 35, 14, 5, "#8B8E98") + r(1, 1, 78, 35, "#8B8E98", 3) + r(4, 4, 72, 28, "#15161A", 1) +
      p("M4,4 H34 L18,32 H4Z", "#33505F") + p("M40,4 H48 L32,32 H24Z", "#33505F") + r(70, 33, 4, 1.6, "#F4735E"),
    range: () =>
      r(1, 2, 38, 35, "#C6CAD1", 3) + r(1, 2, 38, 4, "#EDEFF2", 2) + r(4, 9, 23, 22, "#2A2C33", 2) + p("M6,11h9l-9,16z", "#5B7685") + r(25.5, 9, 2.6, 22, "#F2F3F5", 1) +
      `<circle cx="33" cy="14" r="3.6" fill="#5B5D66"/><circle cx="33" cy="25" r="3.6" fill="#5B5D66"/>` + r(5, 37, 6, 3, "#5B5D66") + r(29, 37, 6, 3, "#5B5D66"),
  };

  // 荷物を選ぶ所に1つだけ描く。cell は1マスの大きさ
  function one(id, cell) {
    const g = find(id);
    let w = g.w * U, h = g.h * U, top = 0, body;
    if (id === "sofa") { w = 160; h = 120; body = FRONT.sofaFlat(); }
    else if (id === "bike") { top = 80; h = 120; body = FRONT.bike({ tire: DARK_TIRE }); }
    else body = SIDE[id]() + FRONT[id]();
    const k = cell / U;
    return `<svg viewBox="0 ${top - DY} ${w + DX} ${h + DY}" width="${(w + DX) * k}" height="${(h + DY) * k}" aria-hidden="true">${body}</svg>`;
  }

  const tire = (cx, cy, R) =>
    `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#26262B"/><circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="#D9DBE0"/><circle cx="${cx}" cy="${cy}" r="${R - 12}" fill="#8B8E98"/><circle cx="${cx}" cy="${cy}" r="5" fill="#ECEDF0"/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${cx}" cy="${cy - (R - 17)}" r="2" fill="#26262B" transform="rotate(${a} ${cx} ${cy})"/>`).join("");

  const cab = () =>
    p("M-16,40 V-116 Q-16,-134 -34,-134 H-92 Q-102,-134 -107,-125 L-143,-52 Q-154,-44 -156,-20 V40Z", "#FBFAF8") +
    p("M-16,40 V-116 Q-16,-134 -34,-134 H-92 Q-102,-134 -107,-125 L-109,-121 H-34 Q-26,-121 -26,-112 V40Z", "#FFFFFF") +
    p("M-16,40 V-116 Q-16,-124 -20,-129 V40Z", "#C9C8CC") +
    p("M-156,14 H-16 V40 H-156Z", "#DDDCDF") +
    // 窓
    p("M-34,-114 H-92 Q-96,-114 -98,-110 L-126,-54 H-34Z", "#2E4656") +
    p("M-72,-54 V-78 Q-72,-90 -62,-90 H-54 Q-46,-90 -46,-80 V-54Z", "#1D2E39") + r(-66, -104, 15, 13, "#1D2E39", 4) +
    l("M-104,-54 L-94,-78", "#1D2E39", 5, 'stroke-linecap="round"') +
    p("M-60,-114 H-78 L-108,-54 H-90Z", "#8FB9CB", 'opacity=".75"') + p("M-50,-114 H-54 L-84,-54 H-80Z", "#8FB9CB", 'opacity=".75"') +
    // ドア
    l("M-29,-121 V26 H-70 M-122,-20 L-128,-52 L-100,-118", "#A9A8AE", 2) + r(-52, -34, 17, 6, "#33343B", 3) +
    r(-153, -14, 21, 17, "#F4F7F8", 4, 'stroke="#8B8E98" stroke-width="2"') + r(-153, 5, 14, 6, "#F39A3E", 2) +
    r(-160, 22, 34, 18, "#33343B", 4) +
    r(-141, -86, 11, 25, "#33343B", 4) + l("M-132,-66 L-124,-60", "#33343B", 4) +
    p("M-126,40 A30,30 0 0 1 -66,40Z", "#26262B");

  // 荷台つきの軽トラ1台。床が y=0、地面が y=78。
  // o.fresh は上から下ろす荷物（id と番号）、o.plain は空いている所の点線を描かない
  const GROUND = 78;
  function truck(load, o = {}) {
    const sink = (load.kg / MAX) * 5; // 重いほど沈む
    let s = "";
    s += `<path d="M-168,${GROUND} L-150,${GROUND - 7} H330 L352,${GROUND} L336,${GROUND + 7} H-156Z" fill="#000" opacity=".28"/>`;
    s += r(-120, 40, 430, 12, "#33343B");
    s += `<g class="body" transform="translate(0 ${sink.toFixed(1)})">`;
    // 幌の中（奥の布）
    s += r(-8, -214, 340, 214, "#3B3C45") + r(-8, -214, 340, 44, "#2E2F37");
    for (const x of [78, 160, 242]) s += r(x - 3, -214, 6, 214, "#50525D");
    s += r(-8, -106, 340, 4, "#50525D") + r(-8, -30, 340, 30, "#474953") + r(-8, -30, 340, 3, "#6A6C78");
    // 空いている所
    if (!o.plain) {
      load.gaps.forEach((g) => (s += r(g.x * U + 2, -(g.y + g.h) * U + 2, U - 4, g.h * U - 4, `url(#hatch)`)));
      for (let c = 0; c < 8; c++) for (let y = load.tops[c]; y < 5; y++)
        s += r(c * U + 5, -(y + 1) * U + 5, 30, 30, "none", 2, 'class="slot" stroke="#A3A6B4" stroke-width="1.6" stroke-dasharray="5 4"');
      load.put.filter((g) => g.id === "bike").forEach((g) => (s += r(g.x * U + 4, -200 + 4, 152, 72, "url(#hatch)")));
    }
    const at = (g) => `translate(${g.x * U} ${-(g.y + g.h) * U})`;
    const fresh = (g) => (o.fresh === g.id + g.n ? " fresh" : "");
    // 右下から左上へ奥行きを描き、そのあと正面を描く
    s += '<g clip-path="url(#bed)">';
    s += load.put.map((g) => `<g transform="${at(g)}"><g class="good${fresh(g)}">${SIDE[g.id]()}</g></g>`).join("");
    s += load.put.map((g) => `<g transform="${at(g)}"><g class="good${fresh(g)}">${FRONT[g.id]({ n: g.n })}</g></g>`).join("") + "</g>";
    // 柱と幌の屋根、巻き上げた横の布
    s += r(-14, -214, 11, 214, "#ECEAE8") + r(-6, -214, 3, 214, "#A9A8AE") + r(324, -214, 11, 214, "#ECEAE8") + r(324, -214, 3, 214, "#A9A8AE");
    s += p("M-20,-206 V-222 Q-20,-240 -2,-240 H323 Q341,-240 341,-222 V-206Z", "#FBFAF8") + p("M-20,-214 V-222 Q-20,-240 -2,-240 H323 Q341,-240 341,-222 V-219 H-20Z", "#FFFFFF");
    s += r(-20, -219, 361, 17, "#D6D3D2", 8) + r(-14, -210, 349, 3, "#B1ADAE", 1.5);
    for (const x of [34, 118, 201, 285]) s += r(x, -222, 7, 23, "#33343B", 2);
    // 床と、下に開いたあおり
    s += r(-16, 0, 356, 9, "#FFFFFF") + r(-16, 7, 356, 3, "#8B8E98") + r(-14, 10, 352, 32, "#F1EFEE") + r(-14, 37, 352, 5, "#CBC9CC");
    s += [4, 104, 212, 312].map((x) => r(x, 5, 9, 11, "#8B8E98", 2)).join("") + r(327, 14, 9, 20, "#E4573F", 2);
    s += `<text transform="translate(20 33) scale(1.32 1)" font-size="19" font-weight="900" fill="${INK}" letter-spacing="1">ホロイチ引越便</text>`;
    s += cab() + `</g>`;
    s += tire(-96, GROUND - 26, 26) + p("M206,42 H266 V50 H206Z", "#26262B") + tire(236, GROUND - 26, 26);
    return s;
  }

  const DEFS = `<defs><clipPath id="bed"><rect x="-8" y="-213" width="340" height="214"/></clipPath><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#2E2F37"/><rect width="3.4" height="9" fill="#747785"/></pattern></defs>`;

  const piano = () =>
    p("M6,6 L18,-6 H214 L204,6Z", "#55565F") + p("M204,6 L214,-6 V146 L204,160Z", "#121215") + r(6, 6, 198, 154, "#26262B", 3) + r(6, 6, 198, 7, "#4A4B54", 3) +
    r(18, 24, 174, 44, "#33343B", 2) + p("M22,28h50l-30,36h-20z", "#4A4B54") + r(88, 30, 34, 34, "#F7F3F0", 1) + l("M93,38h24M93,44h24M93,50h24M93,56h16", "#8B8E98", 1.6) +
    r(0, 78, 210, 9, "#4A4B54", 2) + r(4, 87, 202, 14, "#FFFFFF") + Array.from({ length: 25 }, (_, i) => r(4 + i * 8, 87, 1, 14, "#8B8E98") + ([2, 6].includes(i % 7) ? "" : r(10 + i * 8, 87, 4.4, 9, "#121215"))).join("") +
    r(0, 100, 210, 7, "#121215") + r(6, 107, 12, 53, "#33343B") + r(192, 107, 12, 53, "#33343B") + r(32, 116, 146, 34, "#33343B", 2) + r(96, 152, 8, 6, "#D9B26A", 2) + r(108, 152, 8, 6, "#D9B26A", 2);

  // 道に置いた荷物。ソファと自転車は、置いた向きで描く
  const onRoad = (g) => {
    if (g.id === "sofa") return `<g transform="translate(0 40)">${FRONT.sofaFlat()}</g>`;
    if (g.id === "bike") return FRONT.bike({ tire: DARK_TIRE });
    return SIDE[g.id]() + FRONT[g.id]({ n: g.n });
  };
  const drop = (g, x, fresh) =>
    `<g transform="translate(${x} ${GROUND + 2 - g.h * U})"><g${fresh ? ' class="drop"' : ""}>${onRoad(g)}</g></g>`;

  // 2台でも残った荷物を、1台目と2台目のあいだに積む。描くのは3列に収まる5つまで
  function leftovers(left, fresh) {
    const tops = [0, 0, 0];
    const small = left.every((g) => g.w === 1);
    return left.slice(0, 5).map((g) => {
      let x = 0, y = Infinity;
      for (let c = 0; c + g.w <= 3; c++) {
        const top = Math.max(...tops.slice(c, c + g.w));
        if (top < y) { x = c; y = top; }
      }
      if (y + g.h > 5) return "";
      tops.fill(y + g.h, x, x + g.w);
      return `<g transform="translate(${346 + x * 43 + (small && y ? 21 : 0)} ${GROUND + 2 - (y + g.h) * U})"><g${fresh === g.id + g.n ? ' class="drop"' : ""}>${onRoad(g)}</g></g>`;
    }).join("");
  }

  const svg = (x, y, w, h, label, body) =>
    `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMax meet" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

  // 荷台の場面。o.fresh は足した荷物、o.arrive は2台目が入ってくる、
  // o.before は、2台目が来る前に見せる1台目（足した荷物は道に下りる）
  function scene(plan, label, o = {}) {
    const height = GROUND + 253;
    if (!plan.second) return svg(-172, -246, 524, height, label, truck(plan.first, o));
    const more = plan.left.length ? 145 : 0;
    const body = o.before
      ? truck(o.before) + drop(o.added, 400, true)
      : truck(plan.first, o) +
        `<g transform="translate(${520 + more} 0)"><g${o.arrive ? ' class="arrive"' : ""}>${truck(plan.second, o)}</g></g>` +
        leftovers(plan.left, o.fresh);
    return svg(-30, -246, 895 + more, height, label, body);
  }

  return { DEFS, GROUND, SIDE, FRONT, one, truck, piano, line: l, scene };
})();

if (typeof module !== "undefined") module.exports = Drawing;
