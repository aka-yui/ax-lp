// 1 = AX後にAIへ移る工程、0 = 人に残る工程
const jobs = [
  [['数値を集める', 1], ['表とグラフにする', 1], ['変化の要因を洗い出す', 1], ['要因を見極める', 0], ['次の打ち手を決める', 0]],
  [['伝える相手を決める', 0], ['過去の広告文を整理する', 1], ['案を幅広く出す', 1], ['表記の誤りを探す', 1], ['選んで仕上げる', 0]],
  [['課題を聞き取る', 0], ['市場の情報を集める', 1], ['提案の軸を決める', 0], ['構成の下書きをつくる', 1], ['事実を確かめて仕上げる', 0]],
];
const steps = [...document.querySelectorAll('#steps li')];
let job = 0;
let ax = 1;

function render() {
  steps.forEach((li, i) => {
    const [name, toAi] = jobs[job][i];
    li.firstElementChild.textContent = name;
    li.classList.toggle('ai', Boolean(ax && toAi));
    li.setAttribute('aria-label', `${name}：${ax && toAi ? 'AI' : '人'}`);
  });
  document.querySelectorAll('[data-job]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.job === job)));
  document.querySelectorAll('[data-ax]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.ax === ax)));
}

document.getElementById('board').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.job) job = +b.dataset.job;
  if (b.dataset.ax) ax = +b.dataset.ax;
  render();
});
render();

// 送信先はGoogle Apps ScriptのウェブアプリのURL
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwLqekYC2zex80AtmAmagSNuxy31zr2V4XWE89UDL4pGCGFHuDP0nqKsM2whyvrF43L/exec';
const form = document.getElementById('form');
const statusBox = document.getElementById('status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button');
  btn.disabled = true;
  btn.textContent = '送信中…';
  statusBox.textContent = '';
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    form.reset();
    statusBox.textContent = '送信しました。お問い合わせありがとうございます。';
  } catch (err) {
    statusBox.textContent = err.message === 'invalid'
      ? 'メールアドレスなどの入力内容をご確認ください。'
      : '送信できませんでした。入力内容は残っています。時間をおいてもう一度お試しください。';
  } finally {
    btn.disabled = false;
    btn.textContent = '送信する';
  }
});
