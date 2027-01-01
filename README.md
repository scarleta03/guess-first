# Guess first

When you like a post, the heart turns red before the app has heard back from the server. It's guessing that the like went through. I read [a post about this on the Duolingo blog](https://blog.duolingo.com/frontend-prediction/) and wanted to see what happens when the guess is wrong, so I made a small version I could break.

https://guess-first.vercel.app

![Two flip scoreboards on a gym floor. The red one says 00 and the blue one says 20](preview.png)

Both scoreboards get the same workout. The red one waits for the server and the blue one guesses. You can slow the server down, make it crash, make it disagree, or go offline. The page has four things to try and ticks them off when you've done them.

I'd guess for points and likes. I'd wait for payments.

## How it works

Each app remembers the score the server confirmed and a list of guesses it hasn't heard back about. The blue one shows both added together. When an answer comes in, that guess comes off the list. If the guess was too high, you choose whether the score gets fixed now, on the next refresh, or never.

That's all in `predict.js`. It knows nothing about the page, so the tests in `predict.test.js` can check it without a browser. `app.js` does the scoreboards and the pretend server.

    npm test
    python -m http.server

The second one runs the page at http://localhost:8000.

Next I want to try it with a real server and two phones at once.

Built with Claude Code. Not connected to Duolingo.
