import { create, shown, finish, answer, refresh } from './predict.js';
import { tour } from './tour.js';
const $ = (i) => document.getElementById(i),
  RIVALS = [
    ['Maya', 70],
    ['Jo', 45],
    ['Tess', 15],
  ];
let boards,
  log,
  id = 0,
  run = 0;
const rollback = () => document.querySelector('[name=rb]:checked').value;
function reset() {
  run++;
  boards = [create({ predict: false }), create({ rollback: rollback() })];
  log = [];
  draw();
}
const each = (f) => {
  boards = boards.map(f);
};
function draw() {
  boards.forEach((b, i) => {
    const n = shown(b),
      gap = n - b.server - b.pending.reduce((a, p) => a + p.guess, 0);
    $('p' + i).textContent = n;
    $('s' + i).textContent = b.pending.length
      ? i
        ? `${b.pending.length} still being checked`
        : `Waiting for the server (${b.pending.length})…`
      : i && gap
        ? `Wrong by ${gap}. The server says ${b.server}.`
        : n
          ? 'Matches the server'
          : 'No points yet';
    $('l' + i).innerHTML = [...RIVALS, ['You', n]]
      .sort((x, y) => y[1] - x[1])
      .map(
        ([a, p]) =>
          `<div class="r ${a === 'You' ? 'me' : ''}"><span>${a}</span><span>${p}</span></div>`,
      )
      .join('');
  });
  $('dv').textContent = $('delay').value + ' s';
  $('log').innerHTML = log.length
    ? log
        .slice(-5)
        .reverse()
        .map(
          (e) =>
            `<li>Session ${e.id}: guess showed right away. ${e.done == null ? (e.sent ? 'Server is still thinking.' : 'Not sent yet, you’re offline.') : `Server answered after ${e.done.toFixed(1)} s with <b class="${e.got < 20 ? 'bad' : ''}">${e.got ? '+' + e.got : 'an error, so 0'}</b>.`}</li>`,
        )
        .join('')
    : '<li class="s">Finish a session to start.</li>';
}
function send(e) {
  e.sent = true;
  const got = $('fail').checked ? 0 : $('less').checked ? 10 : 20,
    mine = run;
  setTimeout(
    () => {
      if (mine !== run) return;
      e.done = (performance.now() - e.at) / 1000;
      e.got = got;
      each((b) => answer(b, e.id, got));
      draw();
    },
    $('delay').value * 1000,
  );
}
$('tap').onclick = () => {
  const e = { id: ++id, at: performance.now() };
  log.push(e);
  each((b) => finish(b, e.id, 20));
  if (!$('off').checked) send(e);
  draw();
};
$('ref').onclick = () => {
  each(refresh);
  draw();
};
$('zero').onclick = () => {
  id = 0;
  reset();
};
$('off').onchange = () => {
  if (!$('off').checked) log.filter((e) => !e.sent).forEach(send);
  draw();
};
$('delay').oninput = draw;
document.querySelectorAll('[name=rb]').forEach(
  (r) =>
    (r.onchange = () => {
      boards[1] = { ...boards[1], rollback: rollback() };
      if (r.value === 'now') boards[1] = refresh(boards[1]);
      draw();
    }),
);
const set = (i, v) => {
    $(i).checked = v;
    $(i).dispatchEvent(new Event('change'));
  },
  tap = () => $('tap').click();
$('how').onclick = () => {
  ['less', 'fail', 'off'].forEach((i) => set(i, false));
  set('rb-now', true);
  $('zero').click();
  tour(
    [
      {
        at: '#boards',
        h: 'Two apps, one tap',
        p: 'Tap “Finish a session”. Both boards get the same 20 points. Watch which number moves first.',
        go: tap,
        label: 'Finish a session',
      },
      {
        at: '#hist',
        h: 'What the server said',
        p: 'This list shows when each answer came back. The right board didn’t wait for it. That’s called an optimistic update.',
      },
      {
        at: '#boards',
        h: 'Now make the guess wrong',
        p: 'Press the button below. The right board shows +20 at once, then the server says it was only 10 and the number drops.',
        go: () => {
          set('less', true);
          tap();
        },
        label: 'Make the server disagree',
      },
      {
        at: '#boards',
        h: 'Hide the mistake instead',
        p: 'This time the wrong number stays on the right board until you press “Refresh the app”. Nobody sees a drop, but the screen is wrong for a while.',
        go: () => {
          set('rb-refresh', true);
          set('less', true);
          tap();
        },
        label: 'Try fix on refresh',
      },
      {
        at: '#break',
        h: 'Your turn',
        p: 'Use these settings to go offline, make requests fail, or slow the server to 5 seconds. Ask yourself which board you’d trust with a payment. The answer is the left one.',
      },
    ],
    $('how'),
  );
};
reset();
