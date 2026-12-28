# Guess first

**Should an app wait for the server, or show its best guess and check later?** Tap once and watch two leaderboards answer that question side by side.

**[Try it live](https://guess-first.vercel.app)**

![Two leaderboards after one tap. The left still shows 0, the right already shows 20](preview.png)

## Why it matters

When you like a post, the heart turns red before the server knows about it. That's called an optimistic update. It makes an app feel fast, but sometimes the guess is wrong. This project lets you cause that on purpose and compare three ways to fix it.

## How to use it

Press **Show me how** on the page for a guided tour, or:

1. Press **Finish a session**. The right board moves at once. The left one waits.
2. Tick **Server disagrees** and finish another session. Watch the right board drop.
3. Pick **Fix it on refresh** and do it again. The wrong number stays until you press **Refresh the app**.
4. Go offline, finish a few sessions, then come back online.

## How it works

Each board keeps two things: the last score the server confirmed, and a list of guesses still waiting for an answer. The score you see is the two added together. When an answer comes back, its guess leaves the list.

| Fix | Good | Bad |
|---|---|---|
| Now | Always honest | The number drops in front of you |
| On refresh | Nobody sees a drop | The screen is wrong for a while |
| Never | Simple | You can see a rank you don't have |

My rule: guess for likes and points. Wait for payments and final results.

| File | What it does |
|---|---|
| `predict.js` | All the logic, with no page code, so it can be tested alone |
| `predict.test.js` | 8 tests |
| `index.html` | The page |
| `tour.js` | The guided tour |

**Built with:** JavaScript, HTML, CSS, Node's test runner, Claude Code

## Run it

```
npm test                 # 8 tests, no installs needed
python -m http.server    # then open http://localhost:8000
```

## Limits

- The server is simulated in the browser, and the other players are made up.
- The idea comes from [Xuanji Li's post on the Duolingo blog](https://blog.duolingo.com/frontend-prediction/). This isn't connected to Duolingo.

## Next

- Use a real server and database.
- Handle two devices guessing at the same time.
