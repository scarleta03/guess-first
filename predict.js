// The whole idea in one file, with no page code, so it can be tested on its own.
//
// server   points the server has confirmed
// pending  sessions sent (or waiting to be sent) with our guess for each
// drift    how far the screen is from the truth because we chose not to fix it yet
//
// rollback: what to do when the server disagrees with our guess
//   'now'      fix the number straight away
//   'refresh'  leave it until the next refresh
//   'never'    leave it for good

export const create = ({ predict = true, rollback = 'now' } = {}) =>
  ({ predict, rollback, server: 0, pending: [], drift: 0 });

const waiting = s => s.pending.reduce((sum, p) => sum + p.guess, 0);

// What the person sees
export const shown = s => (s.predict ? s.server + waiting(s) + s.drift : s.server);

export const finish = (s, id, guess) => ({ ...s, pending: [...s.pending, { id, guess }] });

// The server answered. A failed request is an answer of 0 points.
export function answer(s, id, actual) {
  const p = s.pending.find(p => p.id === id);
  if (!p) return s; // same answer twice: ignore it
  const miss = p.guess - actual;
  const keep = s.predict && s.rollback !== 'now';
  return {
    ...s,
    server: s.server + actual,
    pending: s.pending.filter(q => q !== p),
    drift: keep ? s.drift + miss : s.drift,
  };
}

export const refresh = s => (s.rollback === 'never' ? s : { ...s, drift: 0 });
