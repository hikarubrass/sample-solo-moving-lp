// 見積もりの入力の確かめ。画面のことは何も知らない
const Check = (() => {
  const NAME_MAX = 50;
  const NOTE_MAX = 300;
  // 欄の並び。最初のまちがいへ移るときも、この順に見る
  const FIELDS = ['now', 'next', 'when', 'note', 'name', 'mail'];

  // 「見本の内容を入れる」で入る、架空の内容
  const SAMPLE = {
    now: '3階以上でエレベーターなし',
    next: '1・2階',
    when: '1か月以内',
    note: '折りたためないマットレスがあります',
    name: '見本 花子',
    mail: 'hanako@example.com',
  };

  const lengthOf = (text) => [...text].length;

  // 入力から、まちがいのある欄だけの言葉を返す
  function findErrors(input) {
    const errors = {};
    const note = lengthOf(input.note.trim());
    const name = input.name.trim();
    const mail = input.mail.trim();
    if (note > NOTE_MAX) errors.note = `300字までで書いてください。今は${note}字です。`;
    if (!name) errors.name = 'お名前を入れてください。例）見本 花子';
    else if (lengthOf(name) > NAME_MAX) errors.name = 'お名前は50字までで入れてください。';
    if (!mail) errors.mail = 'メールアドレスを入れてください。例）hanako@example.com';
    else if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(mail)) {
      errors.mail = 'メールアドレスの形を確かめてください。例）hanako@example.com';
    }
    return errors;
  }

  return { FIELDS, SAMPLE, findErrors };
})();

if (typeof module !== 'undefined') module.exports = Check;
