// 見積もりの入力の確かめ
const test = require('node:test');
const assert = require('node:assert/strict');
const Check = require('../js/check.js');

const errors = (change) => Check.findErrors({ ...Check.SAMPLE, ...change });

test('見本の内容は通る', () => assert.deepEqual(errors({}), {}));

test('空のときは、必須の2つだけに言葉が出る', () => {
  const empty = Object.fromEntries(Check.FIELDS.map((key) => [key, '']));
  assert.deepEqual(Check.findErrors(empty), {
    name: 'お名前を入れてください。例）見本 花子',
    mail: 'メールアドレスを入れてください。例）hanako@example.com',
  });
  assert.ok(errors({ name: ' 　' }).name);
});

test('文字数は、ちょうどまで通り、1字こえると止まる', () => {
  assert.deepEqual(errors({ name: '花'.repeat(50), note: '𠮷'.repeat(300) }), {});
  assert.deepEqual(errors({ name: '花'.repeat(51), note: 'あ'.repeat(301) }), {
    name: 'お名前は50字までで入れてください。',
    note: '300字までで書いてください。今は301字です。',
  });
});

test('メールアドレスの形', () => {
  for (const mail of ['hanako@', 'hanako', '@example.com', 'hanako@example', 'a b@example.com', 'a@example..com']) {
    assert.match(errors({ mail }).mail ?? '', /形を確かめて/, mail);
  }
  assert.deepEqual(errors({ mail: ' hanako+1@mail.example.co.jp ' }), {});
});
