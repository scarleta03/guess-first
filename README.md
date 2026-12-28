# Guess first

A small rebuild of a real front-end problem: should an app wait for the server, or show its best guess and check later? Based on [Xuanji Li's post on the Duolingo blog](https://blog.duolingo.com/frontend-prediction/). Not connected to Duolingo.

Two leaderboards get the same tap. You can slow the server down, make it fail, go offline, or make it disagree with the guess. Then compare three ways to fix a wrong guess: now, on refresh, or never.

## How to use it

Press **Show me how** on the page for a guided tour, or:

1. Press **Finish a session**. The right board moves at once. The left one waits.
2. Tick **Server disagrees** and finish another session. Watch the right board drop.
3. Pick **Fix it on refresh** and do it again. The wrong number stays until you press **Refresh the app**.
4. Go offline, finish a few sessions, then come back online.

## Run it

```
npm test                 # 8 tests, no installs needed
python -m http.server    # then open http://localhost:8000
```

`predict.js` holds all the logic and has no page code, so it can be tested alone. `index.html` draws it.

The server is simulated in the browser.

Built with Claude Code.
