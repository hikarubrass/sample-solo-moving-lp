// 荷台に積む所の画面。選んだ荷物を持ち、変わるたびに絵・残り・結果をまとめて描き直す
const Deck = (() => {
  const $ = (id) => document.getElementById(id);
  const DROP_MS = 400; // 道に下りる250ミリ秒と、2台目が来るまでの間
  const SPEECH_MS = 300; // 続けて押したときは、最後の1回だけ読み上げる
  const ARRIVE_MS = 1500; // 荷台まで送る動きを待つ、いちばん長い時間

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('stage');
  const boxes = [...document.querySelectorAll('input[data-goods]')];
  const steps = [...document.querySelectorAll('button[data-step]')];

  let pick = { ...Pack.ROOM };
  let touched = false; // 開いただけの荷物は、見積もりに入れない
  let plan = Pack.plan(pick);
  let dropTimer = 0;
  let speechTimer = 0;

  // 結果のしるし。車の数と形で、色を使わずに分ける
  const smallTruck = (x, y) =>
    `<path d="M${x},${y + 9} v-4 l3,-4 h3 v-5 h11 v13z" fill="#fff"/><circle cx="${x + 4}" cy="${y + 9.5}" r="2.4" fill="#fff" stroke="#33343B"/><circle cx="${x + 13}" cy="${y + 9.5}" r="2.4" fill="#fff" stroke="#33343B"/>`;
  const MARKS = {
    empty: '<rect x="3" y="5" width="24" height="20" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 4"/>',
    one: `<g transform="translate(-2 -4) scale(1.6)">${smallTruck(1, 7)}</g>`,
    two: smallTruck(0, 5) + smallTruck(12, 19),
    over: '<path d="M15,2 L29,28 H1Z" fill="#fff"/><path d="M15,11v8M15,22v3" stroke="#33343B" stroke-width="3"/>',
  };

  function gauge(name, value, unit, meter, full) {
    const number = `<span class="num d${String(value).length}">${value}</span>`;
    return `<div class="gauge${value ? '' : ' zero'}"><span class="k">${name}</span><span class="v">あと${number}${unit}</span><i class="meter ${meter}" style="--f:${full}%"></i></div>`;
  }

  function showGauges() {
    const { first, second, left } = plan;
    if (!second) {
      const cells = Pack.COLS * Pack.ROWS;
      $('gauges').innerHTML =
        gauge('場所', first.space, '箱分', 'sp', 100 - (first.space / cells) * 100) +
        gauge('重さ', first.rest, 'kg', 'kg', (first.kg / Pack.MAX) * 100);
      return;
    }
    const truck = ({ space, rest }, n) =>
      `<div class="gauge"><h3>${n}台目</h3><span class="row">場所<span>あと<b>${space}</b>箱分</span></span><span class="row">重さ<span>あと<b>${rest}</b>kg</span></span></div>`;
    const out = left.length ? `<p class="out">載らなかったもの　${Words.names(Words.count(left))}</p>` : '';
    $('gauges').innerHTML = truck(first, 1) + truck(second, 2) + out;
  }

  // 1台だったところへ2台目が要るときだけ、先に荷物を道に下ろし、それから2台目を呼ぶ
  function showScene(before, added) {
    clearTimeout(dropTimer);
    const label = Words.picture(plan);
    const move = added && !calm.matches;
    const draw = (options) => ($('scene').innerHTML = Drawing.scene(plan, label, options));
    if (move && plan.second && !before.second) {
      draw({ before: before.first, added });
      dropTimer = setTimeout(() => draw({ arrive: true }), DROP_MS);
    } else {
      draw(move ? { fresh: added.id + added.n } : {});
    }
  }

  function showControls() {
    for (const box of boxes) box.checked = Boolean(pick[box.dataset.goods]);
    for (const out of document.querySelectorAll('[data-count]')) out.textContent = pick[out.dataset.count] || 0;
    for (const button of steps) {
      const count = pick[button.dataset.goods] || 0;
      const end = button.dataset.step < 0 ? count <= 0 : count >= Pack.find(button.dataset.goods).max;
      const lost = end && document.activeElement === button;
      button.disabled = end;
      // 押せなくなると今いる所が消えるので、反対側のボタンへ移す
      if (lost) steps.find((other) => other !== button && other.dataset.goods === button.dataset.goods).focus();
    }
  }

  function show(before = plan, added = null) {
    const { kind, text, price } = Words.result(plan);
    stage.classList.toggle('two', Boolean(plan.second));
    showGauges();
    showScene(before, added);
    $('result').innerHTML = `<svg class="mark" viewBox="0 0 30 30" aria-hidden="true">${MARKS[kind]}</svg><span>${text}</span>`;
    $('yen').innerHTML = price
      ? `平日・同じ市内なら ${Words.yen(price)}<span class="nw">（見本の金額・<span class="nb">税込）</span></span>`
      : '';
    showControls();
  }

  function speak() {
    clearTimeout(speechTimer);
    $('speech').textContent = '';
    speechTimer = setTimeout(() => ($('speech').textContent = Words.speech(plan)), SPEECH_MS);
  }

  // added は、足した荷物。動かして見せるのはこれだけ
  function change(next, added = null) {
    const before = plan;
    pick = next;
    plan = Pack.plan(pick);
    touch();
    show(before, added);
    speak();
  }

  function touch() {
    touched = true;
    queueMicrotask(() => document.dispatchEvent(new Event('deck:change')));
  }

  function setCount(id, count) {
    const now = pick[id] || 0;
    const next = Math.min(Math.max(count, 0), Pack.find(id).max || 1);
    if (next === now) return;
    change({ ...pick, [id]: next }, next > now ? { ...Pack.find(id), n: next - 1 } : null);
  }

  // 荷台が画面の上に来るのを待つ。来ないときも、決めた時間で進む
  function whenShown(then) {
    const start = performance.now();
    const look = () => {
      const near = Math.abs($('deck').getBoundingClientRect().top) < 2;
      if (near || performance.now() - start > ARRIVE_MS) then();
      else requestAnimationFrame(look);
    };
    look();
  }

  for (const place of document.querySelectorAll('[data-art]')) {
    const id = place.dataset.art;
    place.innerHTML = Drawing.one(id, Pack.find(id).max ? 36 : 17);
  }
  for (const box of boxes) box.addEventListener('change', () => setCount(box.dataset.goods, box.checked ? 1 : 0));
  for (const button of steps) {
    button.addEventListener('click', () => {
      const id = button.dataset.goods;
      setCount(id, (pick[id] || 0) + Number(button.dataset.step));
    });
  }
  $('empty').addEventListener('click', () => change({}));
  $('reset').addEventListener('click', () => change({ ...Pack.ROOM }));
  // 「この荷物で」と押したら、見本の部屋のままでも選んだことにする
  $('take').addEventListener('click', touch);

  $('add-bike').addEventListener('click', () => {
    $('deck').scrollIntoView();
    boxes.find((box) => box.dataset.goods === 'bike').focus({ preventScroll: true });
    whenShown(() => setCount('bike', 1));
  });

  // 「戻る」で開き直したときも、覚えている荷物で全部を描き直して、食いちがいをなくす
  window.addEventListener('pageshow', () => show());
  show();

  return {
    // 見積もりに入れる荷物。触っていないときと空のときは null
    chosen: () =>
      touched && plan.first.put.length
        ? { names: Words.names(pick), amount: Words.amount(plan, Pack.weigh(pick)) }
        : null,
  };
})();
