const assert = require('node:assert/strict');
const { run } = require('./helpers.cjs');
const examples = require('./改版指令回归.json');

run(async ({ goto, ev, ok }) => {
  await goto('/');
  // 从实际页面调用解析函数，避免固定的样例输出掩盖打包遗漏。
  for (const [input, expected] of examples['提交版']) {
    const result = await ev(text => readDirections(text), input);
    assert.deepStrictEqual(result, expected, input);
    ok('改版原话 · ' + input, true, result);
  }
});
