// 見積もりの見本。入力した内容は、送らず、保存もしない
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('quote-form');
  const done = $('done');
  const NONE = '書いていません';
  const read = () => Object.fromEntries(Check.FIELDS.map((key) => [key, form.elements[key].value]));
  const out = (key) => done.querySelector(`[data-out="${key}"]`);

  // 荷札と、押したあとの内容の両方に、今の荷物を入れる
  function showLoad() {
    const load = Deck.chosen();
    $('tag-text').textContent = load ? load.names : '荷物はまだ選んでいません。このままでも頼めます。';
    setPhrases($('tag-sum'), load ? load.amount : '');
    $('tag-sum').hidden = !load;
    $('tag-link').textContent = load ? '積み直す' : '荷物を積む';
    if (!done.hidden) out('load').textContent = load ? `${load.names}／${load.amount}` : NONE;
  }

  // 言葉の途中で折れないように、区切りごとに包む。長いメールアドレスだけは、包まずに途中でも折る
  function setPhrases(place, text) {
    const phrases = text.match(/メール|載りきらない|.+?(?:までで|て(?=ください)|に(?=載り)|[。、・をはの）]|$)/g) || [];
    place.replaceChildren(...phrases.map((phrase) => {
      if (phrase.includes('@')) return phrase;
      const part = document.createElement('span');
      part.className = 'nb';
      part.textContent = phrase;
      return part;
    }));
  }

  // まちがいの出る欄は、文字を書く欄だけ
  function showError(key, text = '') {
    const line = $(`${key}-error`);
    if (!line) return;
    const input = form.elements[key];
    form.querySelector(`[data-field="${key}"]`).classList.toggle('bad', Boolean(text));
    const words = document.createElement('span');
    setPhrases(words, text);
    line.replaceChildren(words);
    line.hidden = !text;
    input.setAttribute('aria-describedby', text ? `${key}-hint ${key}-error` : `${key}-hint`);
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  // まちがいを出している欄だけ、直すたびに確かめ直す
  function recheck() {
    const errors = Check.findErrors(read());
    for (const key of Check.FIELDS) {
      if ($(`${key}-error`)?.hidden === false) showError(key, errors[key]);
    }
  }

  form.addEventListener('input', recheck);

  // Tab で欄に移ると、ブラウザは欄の一部だけを見せて止まることがある。画面に入る高さなら、欄の端まで見せる
  form.addEventListener('keyup', (event) => {
    const input = event.target;
    if (event.key !== 'Tab' || !input.matches('input, textarea')) return;
    if (input.offsetHeight < window.innerHeight) input.scrollIntoView({ block: 'nearest' });
  });

  $('fill').addEventListener('click', () => {
    for (const key of Check.FIELDS) {
      if (!form.elements[key].value.trim()) form.elements[key].value = Check.SAMPLE[key];
    }
    recheck();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = read();
    const errors = Check.findErrors(input);
    for (const key of Check.FIELDS) showError(key, errors[key]);
    const first = Check.FIELDS.find((key) => errors[key]);
    if (first) {
      form.elements[first].focus();
      return;
    }
    for (const key of Check.FIELDS) out(key).textContent = input[key].trim() || NONE;
    form.hidden = true;
    $('fill').hidden = true;
    done.hidden = false;
    showLoad();
    done.querySelector('h3').focus();
  });

  $('again').addEventListener('click', () => {
    form.reset();
    for (const cell of done.querySelectorAll('[data-out]')) cell.textContent = '';
    done.hidden = true;
    form.hidden = false;
    $('fill').hidden = false;
    form.querySelector('input').focus();
  });

  document.addEventListener('deck:change', showLoad);
  window.addEventListener('pageshow', showLoad);
})();
