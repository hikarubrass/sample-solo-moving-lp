// 見た目を確かめるための、かんたんな動き。
const $ = (q) => document.querySelector(q);
const BIG = [["fridge", "冷蔵庫（2ドア）"], ["washer", "洗濯機"], ["sofa", "ソファ（2人がけ）"], ["bike", "自転車"], ["futon", "ふとんと三つ折りマットレス"], ["desk", "机（脚を外す）"], ["tv", "テレビ（32型くらい）"], ["range", "電子レンジ"]];
const MANY = [["box", "服や台所の箱", "（1箱8kgくらい）"], ["book", "本の箱", "（1箱20kgくらい）"], ["clear", "衣装ケース", "（1つ8kgくらい）"]];
let pick = { ...Pack.ROOM }, before = null;
const G = Art.GROUND;

const scenes = { t1: Pack.ROOM, bike: { bike: 1 }, t7: { fridge: 1, washer: 1, book: 13 } };
document.querySelectorAll("[data-scene]").forEach((el) => {
  const k = el.dataset.scene, load = Pack.plan(scenes[k]).first;
  const label = el.closest(".hero") ? "横から見た軽トラの荷台。冷蔵庫、洗濯機、ふとん、机、テレビ、電子レンジ、衣装ケース、箱が積まれ、上に少しすきまがある。" : k === "t7" ? "冷蔵庫と洗濯機と、本の箱が13個積まれた荷台。上のほうは空いている。" : "";
  const box = [-172, -246, 524, G + 253];
  el.innerHTML = Art.wrap(...box, Art.truck(load), "", label);
});
$("#piano").innerHTML = Art.wrap(-2, -8, 220, 170, Art.piano());
$("#fridge").innerHTML = Art.wrap(-4, -10, 150, 172, Art.SIDE.fridge() + Art.FRONT.fridge() +
  Art.l("M84,140 C104,140 96,157 112,157 C132,157 118,128 128,118", "#33343B", 4, 'stroke-linecap="round"') +
  '<g transform="translate(128 112) rotate(16)"><rect x="-8" y="-6" width="16" height="13" rx="3" fill="#33343B"/><path d="M-4,-6v-9M4,-6v-9" stroke="#8B8E98" stroke-width="3"/></g>' +
  '<rect x="112" y="40" width="26" height="36" rx="3" fill="#FCE9E6" stroke="#8B8E98" stroke-width="2"/><path d="M121,53v10M129,53v10" stroke="#33343B" stroke-width="3"/><path d="M-4,161H146" stroke="#33343B" stroke-width="3"/>');

$("#floor").innerHTML = BIG.map(([id, nm]) => `<label class="item"><input type="checkbox" data-id="${id}"><span class="pic">${Art.one(id, 17)}</span><span class="ck"></span><span class="nm">${nm.replace(/（.*）/, "<wbr><span class=par>$&</span>").replace("三つ折り", "<wbr>三つ折り<wbr>")}</span></label>`).join("");
$("#counts").innerHTML = MANY.map(([id, nm, s]) => `<div class="count"><span class="pic">${Art.one(id, 36)}</span><span>${nm}<small>${s}</small></span><span class="step"><button aria-label="${nm}を1つ減らす" data-d="-1" data-id="${id}">−</button><output data-out="${id}"></output><button aria-label="${nm}を1つ増やす" data-d="1" data-id="${id}">＋</button></span></div>`).join("");

const num = (n, unit) => `あと<span class="num d${String(n).length}">${n}</span>${unit}`;
function gauges(p) {
  const one = (t) => `<div class="gauge${t.space ? "" : " zero"}"><span class="k">場所</span><span class="v">${num(t.space, "箱分")}</span><i class="meter sp" style="--f:${100 - t.space * 2.5}%"></i></div>` +
    `<div class="gauge${t.rest ? "" : " zero"}"><span class="k">重さ</span><span class="v">${num(t.rest, "kg")}</span><i class="meter kg" style="--f:${(t.kg / 350) * 100}%"></i></div>`;
  const two = (t, n) => `<div class="gauge"><h3>${n}台目</h3><span class="row">場所<span>あと<b>${t.space}</b>箱分</span></span><span class="row">重さ<span>あと<b>${t.rest}</b>kg</span></span></div>`;
  const n = {};
  p.left.forEach((g) => (n[g.name] = (n[g.name] || 0) + 1));
  const out = p.left.length ? `<p class="out">載らなかったもの　${Object.entries(n).map(([k, v]) => k + v + "個").join("、")}</p>` : "";
  $("#gauges").innerHTML = p.second ? two(p.first, 1) + two(p.second, 2) + out : one(p.first);
}
function talk(p) {
  const empty = !p.first.put.length;
  if (empty) return ["…", "荷台は空です。冷蔵庫から積んでみてください。", 0];
  if (!p.second) return ["1", p.first.space ? "軽トラ1台に載ります。" : "軽トラ1台に、ちょうど載ります。箱が増えそうなら、見積もりのときに教えてください。", 1];
  if (p.left.length) return ["!", "2台でも載りきりません。このまま見積もりを頼んでもらえれば、分けて運ぶ方法を考えます。", 0];
  return ["2", (p.first.why === "weight" ? "場所は空いていますが、1台で運べる350kgを超えます。2台なら載ります。" : "1台では、場所が足りません。2台なら載ります。") + (p.without ? `${p.without}を別にすれば、1台で足ります。` : ""), 2];
}
// 車のしるし。1台・2台・載りきらない（!）を形で分ける
const kei = (x, y) => `<path d="M${x},${y + 9} v-4 l3,-4 h3 v-5 h11 v13z" fill="#fff"/><circle cx="${x + 4}" cy="${y + 9.5}" r="2.4" fill="#fff" stroke="#33343B"/><circle cx="${x + 13}" cy="${y + 9.5}" r="2.4" fill="#fff" stroke="#33343B"/>`;
const mark = (m) => `<svg class="mark" viewBox="0 0 30 30" aria-hidden="true">${m === "1" ? `<g transform="translate(-2 -4) scale(1.6)">${kei(1, 7)}</g>` : m === "2" ? kei(0, 5) + kei(12, 19) : m === "!" ? '<path d="M15,2 L29,28 H1Z" fill="#fff"/><path d="M15,11v8M15,22v3" stroke="#33343B" stroke-width="3"/>' : '<rect x="3" y="5" width="24" height="20" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 4"/>'}</svg>`;

function show() {
  const p = Pack.plan(pick), keys = (t) => t ? t.put.map((g) => g.id + g.n) : [];
  const now = new Set([...keys(p.first), ...keys(p.second)]);
  const fresh = before ? new Set([...now].filter((k) => !before.has(k))) : new Set();
  const had2 = $("#stage").classList.contains("two");
  before = now;
  const el = $("#scene");
  $("#stage").classList.toggle("two", !!p.second);
  el.classList.toggle("pair", !!p.second);
  const names = Pack.GOODS.filter((g) => pick[g.id]).map((g) => g.name + (g.max ? pick[g.id] + "個" : "")).join("、");
  if (!p.second) el.innerHTML = Art.wrap(-172, -246, 524, G + 253, Art.truck(p.first, { fresh }), "", names ? "荷台に積んだもの、" + names + "。" : "");
  else {
    // 残った荷物は道に置く
    const counts = {};
    p.left.forEach((g) => (counts[g.id] = (counts[g.id] || 0) + 1));
    const rest = p.left.slice(0, 5).map((g, i) => `<g transform="translate(${346 + (i % 3) * 43 - (i > 2 ? -21 : 0)} ${G - 38 - (i > 2 ? 39 : 0)})">${Art.SIDE[g.id]()}${Art.FRONT[g.id]({ n: g.n })}</g>`).join("");
    const more = p.left.length ? 145 : 0, gap = 520 + more;
    el.innerHTML = Art.wrap(-30, -246, 895 + more, G + 253, Art.truck(p.first, { fresh, name: true }) + `<g transform="translate(${gap} 0)"><g class="${had2 ? "" : "arrive"}">${Art.truck(p.second, { fresh: had2 ? fresh : null })}</g></g>` + rest, "", "荷台に積んだもの、" + names + "。").replace("<svg", '<svg preserveAspectRatio="xMidYMax meet"');
  }
  gauges(p);
  const [m, t, n] = talk(p);
  $("#result").innerHTML = mark(m) + `<span>${t}</span>`;
  $("#yen").innerHTML = n ? `平日・同じ市内なら ${(22000 * n).toLocaleString("ja-JP")}円<span class="nw">（見本の金額・税込）</span>` : "";
  document.querySelectorAll("[type=checkbox][data-id]").forEach((i) => (i.checked = !!pick[i.dataset.id]));
  document.querySelectorAll("[data-out]").forEach((o) => (o.textContent = pick[o.dataset.out] || 0));
  document.querySelectorAll("[data-d]").forEach((b) => { const v = pick[b.dataset.id] || 0, g = Pack.GOODS.find((x) => x.id === b.dataset.id); b.disabled = b.dataset.d < 0 ? v < 1 : v >= g.max; });
}
document.addEventListener("change", (e) => { if (e.target.matches(".item input")) { pick[e.target.dataset.id] = +e.target.checked; show(); } });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-d]");
  if (b) { pick[b.dataset.id] = (pick[b.dataset.id] || 0) + +b.dataset.d; show(); }
  if (e.target.id === "empty") { pick = {}; show(); }
  if (e.target.id === "reset") { pick = { ...Pack.ROOM }; show(); }
  if (e.target.id === "addbike") { pick.bike = 1; show(); }
});
window.setPick = (o) => { pick = { ...o }; show(); };
show();
