import { create, shown, finish, answer, refresh } from './predict.js';

const $ = (id) => document.getElementById(id);

const POINTS = 20;
const OTHERS = [
  { name: 'Maya', score: 70 },
  { name: 'Jo', score: 45 },
  { name: 'Tess', score: 15 },
];

let apps; // the red app waits, the blue app guesses
let workouts;
let round = 0; // goes up on every reset, so late answers from before are ignored

const tick = (id) => $('try-' + id).classList.add('done');
const chosenFix = () => document.querySelector('[name=fix]:checked').value;
const updateBoth = (change) => (apps = apps.map(change));

function reset() {
  round++;
  apps = [create({ predict: false }), create({ rollback: chosenFix() })];
  workouts = [];
  draw();
}

function finishWorkout() {
  const workout = { id: workouts.length + 1, start: performance.now(), sent: false };
  workouts.push(workout);
  updateBoth((app) => finish(app, workout.id, POINTS));
  if (!$('offline').checked) send(workout);
  tick('first');
  draw();
}

// The pretend server. It answers after a delay with however many points it feels like.
function send(workout) {
  workout.sent = true;
  const points = $('fail').checked ? 0 : $('disagree').checked ? POINTS / 2 : POINTS;
  const sentIn = round;

  setTimeout(() => {
    if (sentIn !== round) return;
    workout.points = points;
    if (points < POINTS && chosenFix() === 'now') tick('drop');
    workout.seconds = (performance.now() - workout.start) / 1000;
    updateBoth((app) => answer(app, workout.id, points));
    draw();
  }, $('delay').value * 1000);
}

function drawCards(box, score) {
  const digits = String(score).padStart(2, '0');
  const before = box.dataset.digits || '';
  if (digits === before) return;
  box.dataset.digits = digits;
  box.innerHTML = [...digits]
    .map((digit, i) => `<div class="card ${before && digit !== before[i] ? 'flip' : ''}"><span>${digit}</span></div>`)
    .join('');
}

function statusText(app, guesses) {
  const score = shown(app);
  const waiting = app.pending.length;
  if (waiting && guesses) return `Still checking ${waiting === 1 ? 'the last one' : waiting + ' workouts'}.`;
  if (waiting) return 'Waiting for the server…';
  if (score !== app.server) return `This is wrong. The server says ${app.server}.`;
  return score ? 'The server agrees.' : 'No workouts yet.';
}

function draw() {
  apps.forEach((app, i) => {
    const score = shown(app);
    drawCards($('cards-' + i), score);
    $('status-' + i).textContent = statusText(app, i === 1);
    $('ranks-' + i).innerHTML = [...OTHERS, { name: 'You', score, you: true }]
      .sort((a, b) => b.score - a.score)
      .map((p) => `<li ${p.you ? 'class="you"' : ''}><span>${p.name}</span><span>${p.score}</span></li>`)
      .join('');
  });

  const seconds = +$('delay').value;
  $('delay-text').textContent = seconds === 1 ? '1 second' : seconds + ' seconds';
  $('log').innerHTML = workouts.map((w) => `<li>${logText(w)}</li>`).join('') || 'Nothing yet.';
}

function logText(workout) {
  if (!workout.sent) return 'Saved on your phone until you’re back online.';
  if (workout.seconds === undefined) return 'No answer yet.';
  const time = workout.seconds.toFixed(1) + ' seconds later: ';
  if (workout.points === POINTS) return time + POINTS + ' points.';
  return time + `<span class="wrong">${workout.points || 'no'} points.</span>`;
}

$('finish').onclick = finishWorkout;
$('reset').onclick = reset;
$('refresh').onclick = () => {
  if (apps[1].drift && chosenFix() === 'refresh') tick('hide');
  updateBoth(refresh);
  draw();
};
$('delay').oninput = draw;
$('offline').onchange = () => {
  // Back online, so send everything that was waiting
  if (!$('offline').checked) {
    const saved = workouts.filter((w) => !w.sent);
    if (saved.length > 1) tick('offline');
    saved.forEach(send);
  }
  draw();
};
for (const option of document.querySelectorAll('[name=fix]')) {
  option.onchange = () => {
    const [red, blue] = apps;
    const changed = { ...blue, rollback: option.value };
    apps = [red, option.value === 'now' ? refresh(changed) : changed];
    draw();
  };
}

reset();
