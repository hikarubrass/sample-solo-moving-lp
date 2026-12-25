// 荷物と計算の結果を、文にする。画面・読み上げ・見積もりで同じ言葉を使う
const Words = (() => {
  const { GOODS, find } = typeof module !== 'undefined' ? require('./pack.js') : Pack;
  const PRICE = 22000; // 平日・同じ市内の1台分

  // { box: 3, tv: 1 } → 服や台所の箱3個、テレビ（32型くらい）
  const names = (pick) =>
    GOODS.filter((goods) => pick[goods.id])
      .map((goods) => goods.name + (goods.max ? `${pick[goods.id]}個` : ''))
      .join('、');

  const count = (goodsList) => {
    const pick = {};
    for (const { id } of goodsList) pick[id] = (pick[id] || 0) + 1;
    return pick;
  };

  // 結果。kind は empty・one・two・over。金額は1台か2台に載るときだけ
  function result({ first, second, left, without }) {
    if (!first.put.length) return { kind: 'empty', text: '荷台は空です。冷蔵庫から積んでみてください。', price: 0 };
    if (left.length) {
      return {
        kind: 'over',
        text: '2台でも載りきりません。このまま見積もりを頼んでもらえれば、分けて運ぶ方法を考えます。',
        price: 0,
      };
    }
    if (second) {
      const why = first.why === 'weight'
        ? '場所は空いていますが、1台で運べる350kgを超えます。2台なら載ります。'
        : '1台では、場所が足りません。2台なら載ります。';
      const drop = without ? `${find(without).short}を別にすれば、1台で足ります。` : '';
      return { kind: 'two', text: why + drop, price: PRICE * 2 };
    }
    const text = first.space
      ? '軽トラ1台に載ります。'
      : '軽トラ1台に、ちょうど載ります。箱が増えそうなら、見積もりのときに教えてください。';
    return { kind: 'one', text, price: PRICE };
  }

  const yen = (price) => `${price.toLocaleString('ja-JP')}円`;

  // 荷台の絵の代わりの文。道に残ったものは入れない
  function picture({ first, second }) {
    const put = names(count([...first.put, ...(second ? second.put : [])]));
    return put && `荷台に積んだもの、${put}。`;
  }

  // 1回押すごとに読み上げる、残りと結果
  function speech(plan) {
    const rest = (truck) => `場所 あと${truck.space}箱分、重さ あと${truck.rest}kg。`;
    const trucks = plan.second
      ? `1台目 ${rest(plan.first)}2台目 ${rest(plan.second)}`
      : rest(plan.first);
    const left = plan.left.length ? `載らなかったもの ${names(count(plan.left))}。` : '';
    return trucks + left + result(plan).text;
  }

  // 見積もりに入れる、台数と全部の重さ
  function amount(plan, kg) {
    const trucks = plan.left.length ? '軽トラ2台に載りきらない量' : `軽トラ${plan.second ? 2 : 1}台`;
    return `${trucks}・約${kg}kg`;
  }

  return { names, count, result, yen, picture, speech, amount };
})();

if (typeof module !== 'undefined') module.exports = Words;
